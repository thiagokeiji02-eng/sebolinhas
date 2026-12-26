"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  defaultDropAnimationSideEffects,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimation,
} from "@dnd-kit/core";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, Download, Ellipsis, Plus, RotateCcw, Search, Undo2, X } from "lucide-react";
import {
  ORDEM_REDES,
  REDES,
  estaAtrasada,
  type EtapaId,
  type Postagem,
  type RedeId,
} from "@/data/conteudo";
import { Abas } from "../Abas";
import { CabecalhoPagina } from "../CabecalhoPagina";
import { CURVA, MOLA_RAPIDA } from "../movimento";
import { CartaoQuadro, ChipCalendario, ContextoTela, type DadosArraste, type Tela, type Visao } from "./Cartoes";
import { Conflitos } from "./Conflitos";
import { diaLongo, somarDias, useHoje, useMidia } from "./datas";
import { Flutuante, raizPainel } from "./Flutuante";
import { GoogleConexao } from "./GoogleConexao";
import { CLIENT_ID, baixarIcs, google, useGoogle } from "./google";
import { IndicadorSincronizacao } from "./IndicadorSincronizacao";
import { acoes, lerEstado, recarregarConteudo, useConteudo, useStatusSincronizacao } from "./loja";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { PainelLateral } from "./PainelLateral";
import { VisaoCalendario } from "./VisaoCalendario";
import { VisaoLinhaTempo } from "./VisaoLinhaTempo";
import { VisaoLista } from "./VisaoLista";
import { VisaoQuadro } from "./VisaoQuadro";
import "./conteudo.css";

type Filtro = "todas" | "atrasadas" | "producao" | "alteracoes" | "publicadas";

const FILTROS: { id: Filtro; rotulo: string }[] = [
  { id: "todas", rotulo: "Todas" },
  { id: "atrasadas", rotulo: "Atrasadas" },
  { id: "producao", rotulo: "Em produção" },
  { id: "alteracoes", rotulo: "Alterações" },
  { id: "publicadas", rotulo: "Publicadas" },
];

const normalizar = (s: string) =>
  s
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const pertence = (p: Postagem, f: Filtro, hoje: string) => {
  switch (f) {
    case "todas":
      return true;
    case "atrasadas":
      return estaAtrasada(p, hoje);
    case "producao":
      return p.etapa !== "publicado" && !estaAtrasada(p, hoje);
    case "alteracoes":
      return p.status === "alteracoes";
    case "publicadas":
      return p.etapa === "publicado";
  }
};

const queda: DropAnimation = {
  duration: 260,
  easing: "cubic-bezier(0.2, 0, 0, 1)",
  sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: "0.35" } } }),
};

export function ConteudoTela() {
  const { etapas, postagens } = useConteudo();
  const sync = useStatusSincronizacao();
  const hoje = useHoje();
  const celular = useMidia("(max-width: 767px)");
  const reduzido = useReducedMotion();
  const router = useRouter();
  const g = useGoogle();

  const [visaoEscolhida, setVisao] = useState<Visao>("calendario");
  const visao: Visao = celular && visaoEscolhida === "linha" ? "lista" : visaoEscolhida;
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [rede, setRede] = useState<RedeId | "todas">("todas");
  const [busca, setBusca] = useState("");
  const [aberta, setAberta] = useState<{ id: string; chave?: string } | null>(null);
  const [aviso, setAviso] = useState<{ texto: string; desfazer?: Postagem } | null>(null);
  const [arrastando, setArrastando] = useState<DadosArraste | null>(null);
  const [raiz, setRaiz] = useState<HTMLElement | null>(null);
  const ancoraRaiz = useRef<HTMLDivElement>(null);
  const idBusca = useId();
  const idRede = useId();

  useEffect(() => {
    setRaiz(raizPainel(ancoraRaiz.current));
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), 5000);
    return () => window.clearTimeout(t);
  }, [aviso]);

  // ---------- Filtros ----------
  const base = useMemo(() => {
    const q = normalizar(busca.trim());
    return postagens.filter((p) => {
      if (rede !== "todas" && !p.redes.includes(rede)) return false;
      if (q && !normalizar(`${p.titulo} ${p.legenda} ${p.hashtags.join(" ")} ${p.responsavel ?? ""}`).includes(q)) return false;
      return true;
    });
  }, [postagens, rede, busca]);
  const contagem = (f: Filtro) => base.filter((p) => pertence(p, f, hoje)).length;
  const visiveis = base.filter((p) => pertence(p, filtro, hoje));

  // ---------- Ações ----------
  const abrir = useCallback((id: string, chave?: string) => setAberta({ id, chave }), []);
  const fechar = useCallback(() => setAberta(null), []);
  const expandir = useCallback((id: string) => router.push(`/dashboard/conteudo/postagem?id=${encodeURIComponent(id)}`), [router]);
  const excluir = useCallback(
    (id: string) => {
      const p = lerEstado().postagens.find((x) => x.id === id);
      if (!p) return;
      setAberta((a) => (a?.id === id ? null : a));
      acoes.excluir(id);
      if (p.googleEventId && CLIENT_ID && g.conectado) google.tentar(() => google.remover(p));
      setAviso({ texto: `"${p.titulo || "Postagem sem título"}" foi excluída.`, desfazer: { ...p, googleEventId: undefined } });
    },
    [g.conectado],
  );
  const criar = (dados: Partial<Postagem>) => {
    const id = acoes.criar(dados);
    setAberta({ id });
  };
  const criarNoDia = (dia: string) => criar({ publicacao: `${dia}T18:00`, redes: rede !== "todas" ? [rede] : ["ig-reels"] });
  const criarNaEtapa = (etapa: EtapaId) => criar({ etapa, publicacao: `${somarDias(hoje, 7)}T18:00` });

  const tela: Tela = useMemo(
    () => ({ hoje, etapas, visao, abrir, expandir, excluir, aberta: aberta?.id ?? null }),
    [hoje, etapas, visao, abrir, expandir, excluir, aberta],
  );

  // ---------- Arrastar ----------
  const sensores = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 6 } }),
  );
  const nomeAlvo = (id: string | number | undefined) => {
    const s = String(id ?? "");
    if (s.startsWith("dia:")) return diaLongo(s.slice(4));
    if (s.startsWith("etapa:")) return `etapa ${etapas.find((e) => e.id === s.slice(6))?.nome}`;
    return "lugar nenhum";
  };
  const titulo = (d: unknown) => (d as DadosArraste | undefined)?.postagem.titulo || "postagem";
  const anuncios: Announcements = {
    onDragStart: ({ active }) => `Pegou ${titulo(active.data.current)}.`,
    onDragOver: ({ active, over }) => `${titulo(active.data.current)} sobre ${nomeAlvo(over?.id)}.`,
    onDragEnd: ({ active, over }) => (over ? `${titulo(active.data.current)} movida para ${nomeAlvo(over.id)}.` : "Nada mudou."),
    onDragCancel: ({ active }) => `Arraste de ${titulo(active.data.current)} cancelado.`,
  };
  const aoComecar = (e: DragStartEvent) => setArrastando(e.active.data.current as DadosArraste);
  const aoSoltar = (e: DragEndEvent) => {
    setArrastando(null);
    const dados = e.active.data.current as DadosArraste | undefined;
    const alvo = String(e.over?.id ?? "");
    if (!dados || !alvo) return;
    if (alvo.startsWith("dia:")) acoes.moverData(dados.postagem.id, alvo.slice(4));
    if (alvo.startsWith("etapa:")) acoes.moverEtapa(dados.postagem.id, alvo.slice(6) as EtapaId);
  };

  const abertaPostagem = aberta ? (postagens.find((p) => p.id === aberta.id) ?? null) : null;
  const eventos = CLIENT_ID && g.conectado && g.camada ? g.eventos : [];

  const abasVisao = [
    { id: "calendario" as const, rotulo: "Calendário" },
    { id: "quadro" as const, rotulo: "Quadro" },
    { id: "lista" as const, rotulo: "Lista" },
    ...(celular ? [] : [{ id: "linha" as const, rotulo: "Linha do tempo" }]),
  ];

  return (
    <ContextoTela.Provider value={tela}>
      <div ref={ancoraRaiz} className="ct-tela" data-arrastando={arrastando ? "sim" : undefined}>
          <CabecalhoPagina
            titulo="Conteúdo"
            descricao="Planejamento das postagens do sebo."
            acoes={
              <>
                <IndicadorSincronizacao />
                {CLIENT_ID && <GoogleConexao />}
                <MaisAcoes
                  aoExportar={() => baixarIcs(visiveis, etapas, "postagens-sebolinhas.ics")}
                  aoRestaurar={() => {
                    if (supabaseConfigurado()) {
                      void recarregarConteudo();
                      setAviso({ texto: "Lista atualizada." });
                      return;
                    }
                    setAberta(null);
                    acoes.restaurarExemplo();
                    setAviso({ texto: "Exemplo restaurado." });
                  }}
                />
                <Link href="/dashboard/conteudo/plano" className="botao botao--secundario">
                  Categorias
                </Link>
                <button type="button" className="botao botao--principal" onClick={() => criarNoDia(somarDias(hoje, 3))}>
                  <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
                  Nova postagem
                </button>
              </>
            }
          />

          {sync.erro && (
            <p className="ct-erro ct-erro--faixa" role="alert">
              {sync.erro}
            </p>
          )}

          <Conflitos />

          {CLIENT_ID && !g.conectado && g.erro && (
            <p className="ct-erro ct-erro--faixa" role="alert">
              {g.erro}
            </p>
          )}

          <section className="cartao ct-quadro-geral entra" style={{ "--i": 1 } as CSSProperties} aria-label="Postagens">
            <div className="ct-ferramentas">
              <Abas<Visao> grupo="ct-visoes" abas={abasVisao} ativa={visao} aoTrocar={setVisao} controla="ct-visao" rotulo="Visão" />
              <div className="ct-ferramentas__filtros">
                <div className="campo__caixa ct-busca">
                  <label htmlFor={idBusca} className="sr-only">
                    Buscar postagem
                  </label>
                  <Search size={18} strokeWidth={1.75} aria-hidden="true" />
                  <input id={idBusca} type="search" placeholder="Buscar postagem" value={busca} onChange={(e) => setBusca(e.target.value)} />
                </div>
                <label htmlFor={idRede} className="sr-only">
                  Filtrar por rede
                </label>
                <select id={idRede} className="ct-select" value={rede} onChange={(e) => setRede(e.target.value as RedeId | "todas")}>
                  <option value="todas">Todas as redes</option>
                  {ORDEM_REDES.map((r) => (
                    <option key={r} value={r}>
                      {REDES[r].nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <LayoutGroup id="ct-filtros">
              <div className="ct-filtros" role="group" aria-label="Filtrar por situação">
                {FILTROS.filter((f) => {
                  if (f.id === "atrasadas") return contagem("atrasadas") > 0 || filtro === "atrasadas";
                  if (f.id === "alteracoes") return contagem("alteracoes") > 0 || filtro === "alteracoes";
                  return true;
                }).map((f) => {
                  const n = contagem(f.id);
                  const ativo = filtro === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      className="ct-filtro"
                      data-tipo={f.id}
                      aria-pressed={ativo}
                      onClick={() => setFiltro(f.id)}
                    >
                      {ativo && <motion.span layoutId="ct-filtro-ativo" className="ct-filtro__fundo" transition={MOLA_RAPIDA} />}
                      <span className="ct-filtro__texto">{f.rotulo}</span>
                      <span className="ct-filtro__n tabular">{n}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <DndContext
              sensors={sensores}
              onDragStart={aoComecar}
              onDragEnd={aoSoltar}
              onDragCancel={() => setArrastando(null)}
              accessibility={{
                announcements: anuncios,
                screenReaderInstructions: {
                  draggable: "Para mover sem arrastar, use o botão de mais opções do cartão e escolha Mover para.",
                },
              }}
            >
              <div id="ct-visao" role="tabpanel" aria-label={abasVisao.find((a) => a.id === visao)?.rotulo} className="ct-visao">
                <motion.div
                  key={visao}
                  className="ct-visao__quadro"
                  initial="fora"
                  animate="dentro"
                  variants={{
                    fora: { opacity: 0, y: 4 },
                    dentro: { opacity: 1, y: 0, transition: { duration: 0.18, ease: CURVA, staggerChildren: 0.015 } },
                  }}
                >
                  {visao === "calendario" && <VisaoCalendario postagens={visiveis} eventos={eventos} celular={celular} aoCriar={criarNoDia} />}
                  {visao === "quadro" && <VisaoQuadro postagens={visiveis} aoCriar={criarNaEtapa} />}
                  {visao === "lista" && <VisaoLista postagens={visiveis} celular={celular} />}
                  {visao === "linha" && <VisaoLinhaTempo postagens={visiveis} />}
                </motion.div>
              </div>

              {raiz &&
                createPortal(
                  <DragOverlay dropAnimation={queda} zIndex={90}>
                    {arrastando && (
                      <motion.div
                        className={`ct-erguido ct-erguido--${arrastando.origem}`}
                        initial={{ scale: 1, rotate: 0 }}
                        animate={{ scale: 1.03, rotate: reduzido ? 0 : arrastando.origem === "quadro" ? 1.5 : -1.5 }}
                        transition={MOLA_RAPIDA}
                      >
                        <motion.span className="ct-erguido__sombra" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} />
                        {arrastando.origem === "quadro" ? (
                          <CartaoQuadro p={arrastando.postagem} fantasma />
                        ) : (
                          <ChipCalendario p={arrastando.postagem} fantasma />
                        )}
                      </motion.div>
                    )}
                  </DragOverlay>,
                  raiz,
                )}
            </DndContext>
          </section>

          <PainelLateral
            aberta={aberta}
            postagem={abertaPostagem}
            etapas={etapas}
            hoje={hoje}
            aoFechar={fechar}
            aoExpandir={expandir}
            aoExcluir={excluir}
          />

          {raiz &&
            createPortal(
              <div className="ct-avisos" aria-live="polite">
                <AnimatePresence>
                  {aviso && (
                    <motion.div
                      key={aviso.texto}
                      className="aviso ct-aviso"
                      role="status"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: CURVA } }}
                      exit={{ opacity: 0, y: 8, transition: { duration: 0.16, ease: CURVA } }}
                    >
                      <CheckCircle2 size={20} strokeWidth={1.75} aria-hidden="true" />
                      <span>{aviso.texto}</span>
                      {aviso.desfazer && (
                        <button
                          type="button"
                          className="botao botao--discreto botao--p"
                          onClick={() => {
                            acoes.reinserir(aviso.desfazer!);
                            setAviso(null);
                          }}
                        >
                          <Undo2 size={16} strokeWidth={1.75} aria-hidden="true" />
                          Desfazer
                        </button>
                      )}
                      <button type="button" className="botao-icone botao-icone--p" aria-label="Fechar aviso" onClick={() => setAviso(null)}>
                        <X size={16} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>,
              raiz,
            )}
        </div>
      </ContextoTela.Provider>
  );
}

function MaisAcoes({ aoExportar, aoRestaurar }: { aoExportar: () => void; aoRestaurar: () => void }) {
  const [aberto, setAberto] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const fechar = useCallback(() => {
    setAberto(false);
    setConfirmar(false);
  }, []);
  return (
    <>
      <button
        ref={botao}
        type="button"
        className="botao-icone ct-mais-acoes"
        aria-label="Mais ações"
        title="Mais ações"
        aria-haspopup="menu"
        aria-expanded={aberto}
        onClick={() => setAberto((a) => !a)}
      >
        <Ellipsis size={20} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <Flutuante aberto={aberto} aoFechar={fechar} ancora={botao} rotulo="Mais ações" largura={260} alinhar="fim">
        <div className="ct-menu">
          <button
            type="button"
            role="menuitem"
            className="ct-menu__item"
            onClick={() => {
              aoExportar();
              fechar();
            }}
          >
            <Download size={16} strokeWidth={1.75} aria-hidden="true" />
            Exportar .ics (postagens visíveis)
          </button>
          <button
            type="button"
            role="menuitem"
            className={`ct-menu__item ${supabaseConfigurado() ? "" : "ct-menu__item--perigo"}`}
            onClick={() => {
              if (!supabaseConfigurado() && !confirmar) return setConfirmar(true);
              aoRestaurar();
              fechar();
            }}
          >
            <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />
            {supabaseConfigurado()
              ? "Atualizar da nuvem"
              : confirmar
                ? "Clique de novo: apaga suas edições"
                : "Restaurar exemplo"}
          </button>
        </div>
      </Flutuante>
    </>
  );
}

