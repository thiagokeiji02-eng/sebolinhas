"use client";

import { useId, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { LayoutGroup, motion } from "motion/react";
import {
  BookOpen,
  CalendarCheck,
  CalendarPlus,
  Check,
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
import { livroPorId, livros } from "@/data/dashboard";
import { MOLA } from "../movimento";
import { Checklist } from "./Checklist";
import { diaLongo, relativo } from "./datas";
import { EditorBlocos, ajustarAltura } from "./EditorBlocos";
import { CLIENT_ID, baixarIcs, google, linkGoogleAgenda, useGoogle } from "./google";
import { acoes } from "./loja";
import { ChipAtraso, ICONE_ETAPA, ICONE_REDE } from "./Marcas";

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
  const mudar = (patch: Partial<Postagem>) => acoes.atualizar(p.id, patch);
  const titulo = useRef<HTMLTextAreaElement>(null);
  const ids = useId();
  const iEtapa = etapas.findIndex((e) => e.id === p.etapa);
  const atrasada = estaAtrasada(p, hoje);
  const vencido = prazoVencido(p, hoje);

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

      <div className="ct-detalhe__selos">
        {atrasada && vencido && <ChipAtraso desde={vencido} hoje={hoje} />}
        {p.status === "alteracoes" && <span className="chip chip--aviso">Alterações pedidas</span>}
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
                  type="button"
                  role="radio"
                  aria-checked={atual}
                  className="ct-trilha__passo"
                  data-feito={i < iEtapa || undefined}
                  onClick={() => acoes.moverEtapa(p.id, e.id)}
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

      {/* Propriedades em lista, como no Notion */}
      <dl className="ct-props">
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

        <Prop icone={<Clock size={16} strokeWidth={1.75} />} rotulo="Publicação" id={`${ids}-pub`} campo>
          <input
            type="datetime-local"
            className="ct-prop-campo"
            value={p.publicacao}
            aria-labelledby={`${ids}-pub`}
            aria-describedby={`${ids}-pub-rel`}
            onChange={(e) => e.target.value && mudar({ publicacao: e.target.value })}
          />
          <span className="ct-props__dica" id={`${ids}-pub-rel`}>
            {diaLongo(diaDe(p.publicacao))} · {relativo(diaDe(p.publicacao), hoje)}
          </span>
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

        <Prop icone={<User size={16} strokeWidth={1.75} />} rotulo="Responsável" id={`${ids}-resp`} campo>
          <input
            className="ct-prop-campo"
            value={p.responsavel ?? ""}
            placeholder="Vazio"
            aria-labelledby={`${ids}-resp`}
            onChange={(e) => mudar({ responsavel: e.target.value || undefined })}
          />
        </Prop>

        <Prop icone={<BookOpen size={16} strokeWidth={1.75} />} rotulo="Livros" id={`${ids}-livros`}>
          <div className="ct-props__livros">
            {p.livros.map((id) => {
              const l = livroPorId(id);
              return (
                <span key={id} className="ct-livro">
                  <span className="ct-livro__titulo">{l.titulo}</span>
                  <button
                    type="button"
                    className="ct-livro__tirar"
                    aria-label={`Tirar ${l.titulo}`}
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
              {livros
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

      {/* Prazos por etapa */}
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
                  <input
                    id={`${ids}-prazo-${e.id}`}
                    type="date"
                    className="ct-prop-campo"
                    value={valor}
                    onChange={(ev) => mudar({ prazos: { ...p.prazos, [e.id]: ev.target.value || undefined } })}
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

      <section className="ct-secao" aria-labelledby={`${ids}-legenda`}>
        <h2 className="ct-secao__titulo" id={`${ids}-legenda`}>
          Legenda
        </h2>
        <textarea
          className="ct-legenda"
          value={p.legenda}
          rows={3}
          placeholder="Texto que vai junto do post"
          aria-labelledby={`${ids}-legenda`}
          aria-describedby={`${ids}-legenda-conta`}
          onChange={(e) => mudar({ legenda: e.target.value })}
        />
        <p className="ct-props__dica tabular" id={`${ids}-legenda-conta`}>
          {p.legenda.length} de 2.200 caracteres (limite do Instagram)
        </p>
        <div className="ct-hashtags">
          <Hash size={16} strokeWidth={1.75} aria-hidden="true" />
          <input
            className="ct-prop-campo"
            aria-label="Hashtags, separadas por espaço"
            placeholder="hashtags separadas por espaço"
            defaultValue={p.hashtags.map((h) => `#${h}`).join(" ")}
            key={p.hashtags.join(" ")}
            onBlur={(e) =>
              mudar({
                hashtags: e.target.value
                  .split(/[\s,]+/)
                  .map((h) => h.replace(/^#+/, "").trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
      </section>

      <section className="ct-secao" aria-labelledby={`${ids}-checklist`}>
        <h2 className="ct-secao__titulo" id={`${ids}-checklist`}>
          <ListChecks size={16} strokeWidth={1.75} aria-hidden="true" />
          Checklist de produção
        </h2>
        <Checklist itens={p.checklist} aoMudar={(checklist) => mudar({ checklist })} />
      </section>

      <section className="ct-secao" aria-labelledby={`${ids}-roteiro`}>
        <h2 className="ct-secao__titulo" id={`${ids}-roteiro`}>
          Roteiro e anotações
        </h2>
        <EditorBlocos blocos={p.blocos} aoMudar={(blocos) => mudar({ blocos })} rotulo="Roteiro e anotações" />
      </section>

      <AgendaDaPostagem p={p} etapas={etapas} />
    </article>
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
