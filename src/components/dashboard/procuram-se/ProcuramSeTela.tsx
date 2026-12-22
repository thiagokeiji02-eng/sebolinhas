"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Ellipsis, MessageCircle, RotateCcw, Search, Trash2, WifiOff } from "lucide-react";
import { Abas, idAba } from "../Abas";
import { EstadoVazio } from "../CabecalhoPagina";
import { CURVA, SAIDA } from "../movimento";
import { useAcervo } from "@/lib/acervo/loja";
import { livroCombina, normalizar } from "@/lib/busca";
import { formatarWhatsapp, type PedidoProcura } from "@/lib/procuramSe";
import type { Livro } from "@/data/livros";
import { apagar, recarregarProcuramSe, trocarSituacao, useProcuramSe } from "./dados";
import "./procuram-se.css";

type AbaPs = "novo" | "avisado" | "todos";

const ABAS: { id: AbaPs; rotulo: string }[] = [
  { id: "novo", rotulo: "Novos" },
  { id: "avisado", rotulo: "Avisados" },
  { id: "todos", rotulo: "Todos" },
];

const UM_DIA = 86_400_000;

/** "hoje, 14:32" · "ontem, 09:10" · "há 3 dias, 17/12". */
function quando(iso: string, agora: number) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "";
  const meiaNoite = (t: number) => {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  const dias = Math.round((meiaNoite(agora) - meiaNoite(data.getTime())) / UM_DIA);
  const hora = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const diaMes = data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  if (dias <= 0) return `hoje, ${hora}`;
  if (dias === 1) return `ontem, ${hora}`;
  return `há ${dias} dias, ${diaMes}`;
}

/** O livro pedido que está no acervo. Reservado para outra pessoa ainda não "chegou" para quem pediu. */
type Achado = { livro: Livro; reservado: boolean };

function linkWhatsapp(pedido: PedidoProcura, achado: Achado | undefined) {
  const texto = !achado
    ? `Oi! Aqui é do sebolinhas. Você pediu *${pedido.livro}* no nosso site. Ainda estamos procurando e avisamos assim que ele chegar.`
    : achado.reservado
      ? `Oi! Aqui é do sebolinhas. Você pediu *${pedido.livro}* no nosso site. Temos um, mas ele está reservado agora. Se ficar livre, avisamos você.`
      : `Oi! Aqui é do sebolinhas. Você pediu *${pedido.livro}* no nosso site e ele chegou! Quer que a gente separe para você?`;
  return `https://wa.me/55${pedido.whatsapp}?text=${encodeURIComponent(texto)}`;
}

type Aviso = { texto: string; desfazer?: () => void; erro?: boolean };

export function ProcuramSeTela() {
  const { pedidos, carregando, semConexao } = useProcuramSe();
  const { livrosSite } = useAcervo();
  const [aba, setAba] = useState<AbaPs>("novo");
  const [busca, setBusca] = useState("");
  const [agora, setAgora] = useState(() => Date.now());
  const [menuAberto, setMenuAberto] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const reduzir = useReducedMotion();

  // "há 2 dias" continua certo com a tela aberta por muito tempo.
  useEffect(() => {
    const id = window.setInterval(() => setAgora(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // O aviso some sozinho (o de erro fica um pouco mais).
  useEffect(() => {
    if (!aviso) return;
    const id = window.setTimeout(() => setAviso(null), aviso.erro ? 8000 : 6000);
    return () => window.clearTimeout(id);
  }, [aviso]);

  // "Temos no acervo?": mesma busca tolerante do site, só para pedidos ainda não avisados.
  // Um exemplar livre vence um reservado; só reservado aparece como "Reservado agora" até ficar livre.
  const chegados = useMemo(() => {
    const mapa = new Map<string, Achado>();
    for (const p of pedidos) {
      if (p.situacao !== "novo" || normalizar(p.livro).length < 3) continue;
      const achados = livrosSite.filter((l) => livroCombina(l, p.livro));
      const livre = achados.find((l) => !l.reservado);
      if (achados.length > 0) mapa.set(p.id, { livro: livre ?? achados[0], reservado: !livre });
    }
    return mapa;
  }, [pedidos, livrosSite]);

  const base = useMemo(() => {
    const termo = normalizar(busca);
    const digitos = busca.replace(/\D/g, "");
    if (!termo) return pedidos;
    return pedidos.filter(
      (p) => normalizar(p.livro).includes(termo) || (digitos.length >= 3 && p.whatsapp.includes(digitos)),
    );
  }, [pedidos, busca]);

  const lista = aba === "todos" ? base : base.filter((p) => p.situacao === aba);

  const marcar = async (p: PedidoProcura, situacao: PedidoProcura["situacao"]) => {
    setMenuAberto(null);
    const ok = await trocarSituacao(p.id, situacao);
    if (!ok) {
      setAviso({ texto: "Não deu para salvar. Confira a internet e tente de novo.", erro: true });
      return;
    }
    setAviso(
      situacao === "avisado"
        ? { texto: `“${p.livro}” foi para Avisados.`, desfazer: () => void marcar(p, "novo") }
        : { texto: `“${p.livro}” voltou para Novos.` },
    );
  };

  const confirmarApagar = async (p: PedidoProcura) => {
    setConfirmando(null);
    setMenuAberto(null);
    const ok = await apagar(p.id);
    setAviso(
      ok
        ? { texto: `Pedido de “${p.livro}” apagado.` }
        : { texto: "Não deu para apagar. Confira a internet e tente de novo.", erro: true },
    );
  };

  if (carregando) {
    return (
      <div className="cartao ps-cartao" aria-busy="true" aria-label="Carregando pedidos">
        <div className="ps-esqueleto">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="esqueleto__bloco ps-esqueleto__linha" />
          ))}
        </div>
      </div>
    );
  }

  if (pedidos.length === 0 && !semConexao) {
    return (
      <EstadoVazio
        frase="Nenhum pedido por aqui."
        detalhe="Quando alguém pedir um livro no acervo, ele aparece nesta lista."
      />
    );
  }

  return (
    <>
      {semConexao && (
        <div className="ps-faixa" role="status">
          <WifiOff size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>Sem conexão com o banco agora. A lista abaixo é a última que carregou.</span>
          <button type="button" className="botao botao--secundario botao--p" onClick={() => void recarregarProcuramSe()}>
            Tentar de novo
          </button>
        </div>
      )}

      <section className="cartao cartao--tabela ps-cartao entra" style={{ "--i": 1 } as CSSProperties} aria-label="Pedidos de livros">
        <div className="filtros">
          <div className="campo campo--busca">
            <label htmlFor="busca-procuram-se">Buscar</label>
            <span className="campo__caixa">
              <Search size={18} strokeWidth={1.75} aria-hidden="true" />
              <input
                id="busca-procuram-se"
                type="search"
                placeholder="Nome do livro ou WhatsApp"
                value={busca}
                maxLength={120}
                onChange={(e) => setBusca(e.target.value)}
              />
            </span>
          </div>
        </div>

        <div className="tabela-topo ps-abas">
          <Abas
            grupo="procuram-se"
            idBase="aba-ps"
            rotulo="Situação do pedido"
            controla="painel-procuram-se"
            ativa={aba}
            aoTrocar={(a) => {
              setAba(a);
              setMenuAberto(null);
              setConfirmando(null);
            }}
            abas={ABAS.map((a) => ({
              id: a.id,
              rotulo: a.rotulo,
              contador: a.id === "todos" ? base.length : base.filter((p) => p.situacao === a.id).length,
            }))}
          />
        </div>

        <div id="painel-procuram-se" role="tabpanel" aria-labelledby={idAba("aba-ps", aba)}>
          {lista.length === 0 ? (
            <p className="vazio-curto">
              {busca.trim()
                ? "Nenhum pedido com essa busca."
                : aba === "novo"
                  ? "Nenhum pedido novo. Tudo avisado por aqui."
                  : "Nenhum pedido nesse filtro."}
            </p>
          ) : (
            <>
              <div className="ps-cabeca" aria-hidden="true">
                <span>Livro</span>
                <span>WhatsApp</span>
                <span>Pedido em</span>
                <span className="ps-cabeca__acoes">Ações</span>
              </div>
              <ul className="ps-lista">
                <AnimatePresence initial={false}>
                  {lista.map((p) => {
                    const achado = chegados.get(p.id);
                    const chegou = achado && !achado.reservado ? achado.livro : undefined;
                    const avisado = p.situacao === "avisado";
                    return (
                      <motion.li
                        key={p.id}
                        layout={reduzir ? false : "position"}
                        className="ps-item"
                        data-situacao={p.situacao}
                        initial={reduzir ? { opacity: 0 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0, transition: { duration: 0.22, ease: CURVA } }}
                        exit={{ opacity: 0, transition: SAIDA }}
                      >
                        <div className="ps-item__livro">
                          <span className="ps-item__titulo">{p.livro}</span>
                          <span className="ps-item__extras">
                            {chegou && (
                              <a
                                className="ps-selo"
                                href={`/acervo?q=${encodeURIComponent(chegou.titulo)}`}
                                target="_blank"
                                rel="noreferrer"
                                title={`${chegou.titulo} (${chegou.id}) está no acervo. Abrir no site.`}
                              >
                                Chegou: {chegou.id}
                                <span className="sr-only"> ({chegou.titulo}), abre o site em nova aba</span>
                              </a>
                            )}
                            {achado?.reservado && (
                              <span
                                className="chip chip--aviso"
                                title={`${achado.livro.titulo} (${achado.livro.id}) está reservado para outra pessoa. Se ficar livre, aparece "Chegou".`}
                              >
                                Reservado agora: {achado.livro.id}
                                <span className="sr-only"> ({achado.livro.titulo}), reservado para outra pessoa</span>
                              </span>
                            )}
                            {avisado && <span className="chip chip--sucesso">Avisado</span>}
                          </span>
                        </div>
                        <span className="ps-item__whats tabular">
                          <span className="ps-rotulo-estreito">WhatsApp </span>
                          {formatarWhatsapp(p.whatsapp)}
                        </span>
                        <span className="ps-item__data texto-2">
                          <span className="ps-rotulo-estreito">Pedido </span>
                          {quando(p.criadoEm, agora)}
                        </span>

                        <div className="ps-item__acoes">
                          {confirmando === p.id ? (
                            <div className="ps-confirma" role="group" aria-label={`Apagar o pedido de ${p.livro}?`}>
                              <span>Apagar este pedido?</span>
                              <button type="button" className="botao botao--secundario botao--p ps-perigo" onClick={() => void confirmarApagar(p)}>
                                Apagar
                              </button>
                              <button
                                type="button"
                                className="botao botao--discreto botao--p"
                                autoFocus
                                onClick={() => setConfirmando(null)}
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <>
                              <a
                                className="botao botao--principal botao--p ps-acao"
                                href={linkWhatsapp(p, achado)}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Chamar no WhatsApp quem pediu ${p.livro}`}
                              >
                                <MessageCircle size={16} strokeWidth={1.75} aria-hidden="true" />
                                <span className="ps-acao__longo">Chamar no WhatsApp</span>
                                <span className="ps-acao__curto">WhatsApp</span>
                              </a>
                              <button
                                type="button"
                                className="botao botao--secundario botao--p ps-acao"
                                onClick={() => void marcar(p, avisado ? "novo" : "avisado")}
                                aria-label={avisado ? `Voltar ${p.livro} para Novos` : `Marcar ${p.livro} como avisado`}
                              >
                                {avisado ? (
                                  <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />
                                ) : (
                                  <Check size={16} strokeWidth={1.75} aria-hidden="true" />
                                )}
                                <span className="ps-acao__longo">{avisado ? "Voltar para novos" : "Marcar como avisado"}</span>
                                <span className="ps-acao__curto">{avisado ? "Voltar" : "Avisado"}</span>
                              </button>
                              <MenuMais
                                aberto={menuAberto === p.id}
                                livro={p.livro}
                                aoAbrir={(abrir) => setMenuAberto(abrir ? p.id : null)}
                                aoApagar={() => {
                                  setMenuAberto(null);
                                  setConfirmando(p.id);
                                }}
                              />
                            </>
                          )}
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </>
          )}
        </div>
      </section>

      <div className="ps-aviso-area" role="status" aria-live="polite">
        <AnimatePresence>
          {aviso && (
            <motion.div
              key={aviso.texto}
              className="ps-aviso"
              data-erro={aviso.erro ? "sim" : undefined}
              initial={reduzir ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: CURVA } }}
              exit={{ opacity: 0, transition: SAIDA }}
            >
              <span>{aviso.texto}</span>
              {aviso.desfazer && (
                <button
                  type="button"
                  className="ps-aviso__desfazer"
                  onClick={() => {
                    const desfazer = aviso.desfazer;
                    setAviso(null);
                    desfazer?.();
                  }}
                >
                  Desfazer
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

/** Botão "…" com a ação menos usada (Apagar). Fecha com Esc ou clique fora. */
function MenuMais({
  aberto,
  livro,
  aoAbrir,
  aoApagar,
}: {
  aberto: boolean;
  livro: string;
  aoAbrir: (abrir: boolean) => void;
  aoApagar: () => void;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const item = useRef<HTMLButtonElement>(null);
  // A função muda a cada render da lista; o efeito só deve rodar ao abrir/fechar.
  const aoAbrirRef = useRef(aoAbrir);
  useEffect(() => {
    aoAbrirRef.current = aoAbrir;
  });

  useEffect(() => {
    if (!aberto) return;
    const aoAbrir = (v: boolean) => aoAbrirRef.current(v);
    item.current?.focus();
    const fora = (e: PointerEvent) => {
      if (!caixa.current?.contains(e.target as Node)) aoAbrir(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        aoAbrir(false);
        botao.current?.focus();
      }
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  return (
    <div className="ps-mais" ref={caixa}>
      <button
        ref={botao}
        type="button"
        className="botao-icone ps-mais__botao"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label={`Mais ações para ${livro}`}
        onClick={() => aoAbrir(!aberto)}
      >
        <Ellipsis size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {aberto && (
        <div className="ps-mais__menu" role="menu">
          <button
            ref={item}
            type="button"
            role="menuitem"
            className="ps-mais__item"
            onClick={aoApagar}
            onBlur={(e) => {
              if (!caixa.current?.contains(e.relatedTarget as Node | null)) aoAbrir(false);
            }}
          >
            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
            Apagar pedido
          </button>
        </div>
      )}
    </div>
  );
}
