"use client";

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { LayoutGroup, motion } from "motion/react";
import {
  BookOpen,
  CalendarCheck,
  CalendarPlus,
  Check,
  ChevronDown,
  Clock,
  Download,
  Hash,
  Layers,
  ListChecks,
  RefreshCw,
  Share2,
  TriangleAlert,
  Unlink,
  User,
  X,
} from "lucide-react";
import {
  FORMATOS,
  ORDEM_REDES,
  REDES,
  STATUS,
  diaDe,
  estaAtrasada,
  prazoVencido,
  type Etapa,
  type Postagem,
  type StatusPostagem,
} from "@/data/conteudo";
import { livroPorId, livros as livrosExemplo } from "@/data/dashboard";
import { useAcervo } from "@/lib/acervo/loja";
import { MOLA } from "../movimento";
import { CampoData } from "./CampoData";
import { Checklist } from "./Checklist";
import { Conflitos } from "./Conflitos";
import { diaLongo, relativo } from "./datas";
import { EditorBlocos, ajustarAltura } from "./EditorBlocos";
import { CLIENT_ID, baixarIcs, google, linkGoogleAgenda, useGoogle } from "./google";
import { acoes, useEquipe } from "./loja";
import { ChipAtraso, ChipStatus, ICONE_ETAPA, ICONE_REDE } from "./Marcas";

export function PostagemDetalhe({
  postagem: p,
  etapas,
  hoje,
  modo,
  idTitulo,
}: {
  postagem: Postagem;
  etapas: Etapa[];
  hoje: string;
  modo: "peek" | "pagina";
  idTitulo: string;
}) {
  const { livrosPainel } = useAcervo();
  const equipe = useEquipe();
  const [maisAberto, setMaisAberto] = useState(false);
  const livrosAcervo = livrosPainel.length > 0 ? livrosPainel : livrosExemplo;
  const mudar = (patch: Partial<Postagem>) => acoes.atualizar(p.id, patch);
  const titulo = useRef<HTMLTextAreaElement>(null);
  const radios = useRef<(HTMLButtonElement | null)[]>([]);
  const ids = useId();
  const iEtapa = etapas.findIndex((e) => e.id === p.etapa);
  const atrasada = estaAtrasada(p, hoje);
  const vencido = prazoVencido(p, hoje);

  const pessoasBase = [...(equipe.length > 0 ? equipe : ["Thiago", "Esposa"]), "Os dois"];
  const pessoas = p.responsavel && !pessoasBase.includes(p.responsavel) ? [...pessoasBase, p.responsavel] : pessoasBase;
  const qtdPrazos = Object.values(p.prazos).filter(Boolean).length;
  const partesResumo = [
    p.status !== "em-dia" ? STATUS[p.status] : null,
    qtdPrazos > 0 ? `${qtdPrazos} ${qtdPrazos === 1 ? "prazo" : "prazos"}` : null,
  ].filter(Boolean) as string[];
  const resumoMais = partesResumo.length > 0 ? partesResumo.join(" · ") : "Formato, prazos por etapa e agenda";
  const checklistFeitas = p.checklist.filter((item) => item.feito).length;

  const teclarEtapa = (e: KeyboardEvent, i: number) => {
    let alvo = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") alvo = (i + 1) % etapas.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") alvo = (i - 1 + etapas.length) % etapas.length;
    else if (e.key === "Home") alvo = 0;
    else if (e.key === "End") alvo = etapas.length - 1;
    if (alvo < 0) return;
    e.preventDefault();
    acoes.moverEtapa(p.id, etapas[alvo].id);
    radios.current[alvo]?.focus();
  };

  useLayoutEffect(() => ajustarAltura(titulo.current), [p.titulo]);

  return (
    <article className={`ct-detalhe ct-detalhe--${modo}`}>
      <textarea
        ref={titulo}
        id={idTitulo}
        rows={1}
        className="ct-detalhe__titulo"
        value={p.titulo}
        placeholder="Postagem sem título"
        aria-label="Título da postagem"
        onChange={(e) => mudar({ titulo: e.target.value.replace(/\n/g, " ") })}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
      />

      <Conflitos id={p.id} />

      <div className="ct-detalhe__selos">
        {atrasada && vencido && <ChipAtraso desde={vencido} hoje={hoje} />}
        {p.status !== "em-dia" && <ChipStatus status={p.status} />}
        {p.googleEventId && (
          <span className="chip chip--info">
            <CalendarCheck size={14} strokeWidth={1.75} aria-hidden="true" />
            No Google Agenda
          </span>
        )}
      </div>

      {/* Etapas: trilha clicável, o fundo da etapa atual desliza */}
      <section className="ct-secao" aria-labelledby={`${ids}-etapas`}>
        <h2 className="ct-secao__titulo" id={`${ids}-etapas`}>
          Etapa
        </h2>
        <LayoutGroup id={`trilha-${modo}-${p.id}`}>
          <div className="ct-trilha" role="radiogroup" aria-labelledby={`${ids}-etapas`}>
            {etapas.map((e, i) => {
              const Icone = ICONE_ETAPA[e.id];
              const atual = e.id === p.etapa;
              return (
                <button
                  key={e.id}
                  ref={(el) => {
                    radios.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={atual}
                  tabIndex={atual || (iEtapa < 0 && i === 0) ? 0 : -1}
                  className="ct-trilha__passo"
                  data-feito={i < iEtapa || undefined}
                  onClick={() => acoes.moverEtapa(p.id, e.id)}
                  onKeyDown={(ev) => teclarEtapa(ev, i)}
                >
                  {atual && <motion.span layoutId="ct-trilha-ativa" className="ct-trilha__fundo" transition={MOLA} aria-hidden="true" />}
                  <span className="ct-trilha__icone" aria-hidden="true">
                    {i < iEtapa ? <Check size={14} strokeWidth={2} /> : <Icone size={14} strokeWidth={1.75} />}
                  </span>
                  <span className="ct-trilha__nome">{e.nome}</span>
                  {i < iEtapa && <span className="sr-only"> (concluída)</span>}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </section>

      {/* Propriedades essenciais para o dia a dia */}
      <dl className="ct-props">
        <Prop icone={<Clock size={16} strokeWidth={1.75} />} rotulo="Publicação" id={`${ids}-pub`} campo>
          <CampoData
            tipo="datetime-local"
            className="ct-prop-campo"
            valor={p.publicacao}
            aria-labelledby={`${ids}-pub`}
            aria-describedby={`${ids}-pub-rel`}
            aoMudar={(publicacao) => mudar({ publicacao })}
          />
          <span className="ct-props__dica" id={`${ids}-pub-rel`}>
            {diaLongo(diaDe(p.publicacao))} · {relativo(diaDe(p.publicacao), hoje)}
          </span>
        </Prop>

        <Prop icone={<Share2 size={16} strokeWidth={1.75} />} rotulo="Redes" id={`${ids}-redes`}>
          <div className="ct-props__redes" role="group" aria-labelledby={`${ids}-redes`}>
            {ORDEM_REDES.map((r) => {
              const Icone = ICONE_REDE[r];
              const ativa = p.redes.includes(r);
              return (
                <button
                  key={r}
                  type="button"
                  className="ct-alternar"
                  data-rede={r}
                  aria-pressed={ativa}
                  style={{ "--rede": REDES[r].cor } as CSSProperties}
                  onClick={() => {
                    const redes = ativa ? p.redes.filter((x) => x !== r) : [...p.redes, r];
                    if (redes.length) mudar({ redes: ORDEM_REDES.filter((x) => redes.includes(x)) });
                  }}
                >
                  <Icone size={14} strokeWidth={1.75} aria-hidden="true" />
                  {REDES[r].curto}
                </button>
              );
            })}
          </div>
        </Prop>

        <Prop icone={<User size={16} strokeWidth={1.75} />} rotulo="Quem faz" id={`${ids}-resp`}>
          <div className="ct-quem-faz" role="group" aria-labelledby={`${ids}-resp`}>
            {pessoas.map((nome) => {
              const ativo = p.responsavel === nome;
              return (
                <button
                  key={nome}
                  type="button"
                  className="ct-pessoa"
                  aria-pressed={ativo}
                  onClick={() => mudar({ responsavel: ativo ? undefined : nome })}
                >
                  {nome}
                </button>
              );
            })}
          </div>
        </Prop>

        <Prop icone={<BookOpen size={16} strokeWidth={1.75} />} rotulo="Livros" id={`${ids}-livros`}>
          <div className="ct-props__livros">
            {p.livros.map((id) => {
              const l = livrosAcervo.find((x) => x.id === id) ?? livroPorId(id);
              const tituloLivro = l?.titulo ?? id;
              return (
                <span key={id} className="ct-livro">
                  <span className="ct-livro__titulo">{tituloLivro}</span>
                  <button
                    type="button"
                    className="ct-livro__tirar"
                    aria-label={`Tirar ${tituloLivro}`}
                    onClick={() => mudar({ livros: p.livros.filter((x) => x !== id) })}
                  >
                    <X size={12} strokeWidth={2} aria-hidden="true" />
                  </button>
                </span>
              );
            })}
            <select
              className="ct-prop-campo ct-prop-campo--pequeno"
              value=""
              aria-label="Adicionar livro do acervo"
              onChange={(e) => e.target.value && mudar({ livros: [...p.livros, e.target.value] })}
            >
              <option value="">+ Livro do acervo</option>
              {livrosAcervo
                .filter((l) => !p.livros.includes(l.id))
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.titulo} · {l.autor}
                  </option>
                ))}
            </select>
          </div>
        </Prop>
      </dl>

      <section className="ct-secao" aria-labelledby={`${ids}-legenda`}>
        <div className="ct-secao__cabecalho">
          <h2 className="ct-secao__titulo" id={`${ids}-legenda`}>
            Legenda
          </h2>
          <span className="ct-props__dica tabular" id={`${ids}-legenda-conta`}>
            {p.legenda.length}/2.200
          </span>
        </div>
        <textarea
          className="ct-legenda"
          value={p.legenda}
          rows={3}
          placeholder="Texto que vai junto do post"
          aria-labelledby={`${ids}-legenda`}
          aria-describedby={`${ids}-legenda-conta`}
          onChange={(e) => mudar({ legenda: e.target.value })}
        />
        <div className="ct-hashtags">
          <Hash size={16} strokeWidth={1.75} aria-hidden="true" />
          <CampoHashtags hashtags={p.hashtags} aoMudar={(hashtags) => mudar({ hashtags })} />
        </div>
      </section>

      <section className="ct-secao" aria-labelledby={`${ids}-roteiro`}>
        <h2 className="ct-secao__titulo" id={`${ids}-roteiro`}>
          Roteiro e anotações
        </h2>
        <EditorBlocos blocos={p.blocos} aoMudar={(blocos) => mudar({ blocos })} rotulo="Roteiro e anotações" />
      </section>

      <section className="ct-secao" aria-labelledby={`${ids}-checklist`}>
        <div className="ct-secao__cabecalho">
          <h2 className="ct-secao__titulo" id={`${ids}-checklist`}>
            <ListChecks size={16} strokeWidth={1.75} aria-hidden="true" />
            Checklist
          </h2>
          {p.checklist.length > 0 && (
            <span className="ct-props__dica tabular">
              {checklistFeitas}/{p.checklist.length}
            </span>
          )}
        </div>
        <Checklist itens={p.checklist} aoMudar={(checklist) => mudar({ checklist })} />
      </section>

      {/* Opções avançadas recolhidas por padrão para manter o editor leve */}
      <div className="ct-mais-opcoes">
        <button
          type="button"
          className="ct-mais-opcoes__gatilho"
          aria-expanded={maisAberto}
          aria-controls={`${ids}-mais-painel`}
          onClick={() => setMaisAberto((a) => !a)}
        >
          <span className="ct-mais-opcoes__titulo">Mais opções</span>
          <span className="ct-mais-opcoes__lado">
            {!maisAberto && <span className="ct-mais-opcoes__resumo">{resumoMais}</span>}
            <ChevronDown size={16} strokeWidth={1.75} className="ct-mais-opcoes__seta" aria-hidden="true" />
          </span>
        </button>

        <div id={`${ids}-mais-painel`} className="ct-mais-opcoes__painel" data-aberto={maisAberto ? "true" : undefined}>
          <div className="ct-mais-opcoes__interno" inert={!maisAberto || undefined}>
            <div className="ct-mais-opcoes__corpo">
              <dl className="ct-props">
                <Prop icone={<Layers size={16} strokeWidth={1.75} />} rotulo="Formato" id={`${ids}-formato`} campo>
                  <input
                    className="ct-prop-campo"
                    list={`${ids}-formatos`}
                    value={p.formato}
                    aria-labelledby={`${ids}-formato`}
                    onChange={(e) => mudar({ formato: e.target.value })}
                  />
                  <datalist id={`${ids}-formatos`}>
                    {FORMATOS.map((f) => (
                      <option key={f} value={f} />
                    ))}
                  </datalist>
                </Prop>

                <Prop icone={<TriangleAlert size={16} strokeWidth={1.75} />} rotulo="Situação" id={`${ids}-status`} campo>
                  <select
                    className="ct-prop-campo"
                    value={p.status}
                    aria-labelledby={`${ids}-status`}
                    onChange={(e) => mudar({ status: e.target.value as StatusPostagem })}
                  >
                    {(Object.keys(STATUS) as StatusPostagem[]).map((s) => (
                      <option key={s} value={s}>
                        {STATUS[s]}
                      </option>
                    ))}
                  </select>
                </Prop>
              </dl>

              <section className="ct-secao" aria-labelledby={`${ids}-prazos`}>
                <h2 className="ct-secao__titulo" id={`${ids}-prazos`}>
                  Prazos por etapa
                </h2>
                <ul className="ct-prazos">
                  {etapas
                    .filter((e) => e.id !== "publicado")
                    .map((e, i) => {
                      const valor = p.prazos[e.id] ?? "";
                      const passou = i < iEtapa || p.etapa === "publicado";
                      const vencida = !passou && !!valor && valor < hoje;
                      const Icone = ICONE_ETAPA[e.id];
                      return (
                        <li key={e.id} className="ct-prazos__item" data-vencido={vencida || undefined} data-feito={passou || undefined}>
                          <label htmlFor={`${ids}-prazo-${e.id}`} className="ct-prazos__nome">
                            <Icone size={14} strokeWidth={1.75} aria-hidden="true" />
                            {e.nome}
                          </label>
                          <CampoData
                            id={`${ids}-prazo-${e.id}`}
                            tipo="date"
                            className="ct-prop-campo"
                            valor={valor}
                            podeLimpar
                            aoMudar={(data) => mudar({ prazos: { ...p.prazos, [e.id]: data || undefined } })}
                          />
                          <span className="ct-prazos__estado">
                            {passou ? (
                              <>
                                <Check size={14} strokeWidth={2} aria-hidden="true" /> feita
                              </>
                            ) : vencida ? (
                              <>
                                <TriangleAlert size={14} strokeWidth={1.75} aria-hidden="true" /> venceu {relativo(valor, hoje)}
                              </>
                            ) : valor ? (
                              relativo(valor, hoje)
                            ) : (
                              "sem prazo"
                            )}
                          </span>
                        </li>
                      );
                    })}
                </ul>
              </section>

              <AgendaDaPostagem p={p} etapas={etapas} />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

const lerHashtags = (texto: string) =>
  texto
    .split(/[\s,]+/)
    .map((h) => h.replace(/^#+/, "").trim())
    .filter(Boolean);

/** Grava enquanto se digita, sem mexer nos espaços e "#" soltos do meio do caminho. */
function CampoHashtags({ hashtags, aoMudar }: { hashtags: string[]; aoMudar: (h: string[]) => void }) {
  const [rascunho, setRascunho] = useState<string | null>(null);
  // Se as hashtags já não são as deste rascunho, vieram de outra pessoa: mostra as atuais.
  const valendo = rascunho !== null && lerHashtags(rascunho).join(" ") === hashtags.join(" ");
  return (
    <input
      className="ct-prop-campo"
      aria-label="Hashtags, separadas por espaço"
      placeholder="hashtags separadas por espaço"
      value={valendo ? rascunho : hashtags.map((h) => `#${h}`).join(" ")}
      onChange={(e) => {
        setRascunho(e.target.value);
        aoMudar(lerHashtags(e.target.value));
      }}
      onBlur={() => setRascunho(null)}
    />
  );
}

function Prop({
  icone,
  rotulo,
  id,
  children,
  campo,
}: {
  icone: ReactNode;
  rotulo: string;
  id: string;
  children: ReactNode;
  campo?: boolean;
}) {
  return (
    <div className="ct-props__linha" data-campo={campo || undefined}>
      <dt id={id} className="ct-props__rotulo">
        <span aria-hidden="true">{icone}</span>
        {rotulo}
      </dt>
      <dd className="ct-props__valor">{children}</dd>
    </div>
  );
}

function AgendaDaPostagem({ p, etapas }: { p: Postagem; etapas: Etapa[] }) {
  const g = useGoogle();
  return (
    <section className="ct-secao ct-agenda" aria-label="Google Agenda">
      <h2 className="ct-secao__titulo">
        <CalendarPlus size={16} strokeWidth={1.75} aria-hidden="true" />
        Google Agenda
      </h2>
      <div className="ct-agenda__acoes">
        <a className="botao botao--secundario botao--p" href={linkGoogleAgenda(p, etapas)} target="_blank" rel="noopener noreferrer">
          <CalendarPlus size={16} strokeWidth={1.75} aria-hidden="true" />
          Adicionar ao Google Agenda
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
        <button
          type="button"
          className="botao botao--discreto botao--p"
          onClick={() => baixarIcs([p], etapas, `${p.titulo || "postagem"}.ics`.replace(/[\\/:*?"<>|]/g, ""))}
        >
          <Download size={16} strokeWidth={1.75} aria-hidden="true" />
          Baixar .ics
        </button>
        {CLIENT_ID && g.conectado && (
          <>
            <button type="button" className="botao botao--discreto botao--p" disabled={g.carregando} onClick={() => google.tentar(() => google.enviar(p))}>
              <RefreshCw size={16} strokeWidth={1.75} aria-hidden="true" />
              {p.googleEventId ? "Atualizar evento" : "Criar evento"}
            </button>
            {p.googleEventId && (
              <button type="button" className="botao botao--discreto botao--p" disabled={g.carregando} onClick={() => google.tentar(() => google.remover(p))}>
                <Unlink size={16} strokeWidth={1.75} aria-hidden="true" />
                Tirar da agenda
              </button>
            )}
          </>
        )}
      </div>
      {g.erro && (
        <p className="ct-erro" role="alert">
          {g.erro}
        </p>
      )}
    </section>
  );
}
