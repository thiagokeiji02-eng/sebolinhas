"use client";

import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { useDraggable } from "@dnd-kit/core";
import { motion } from "motion/react";
import { CalendarCheck, Clock, ListChecks, RotateCcw, TriangleAlert, User } from "lucide-react";
import {
  REDES,
  diaDe,
  estaAtrasada,
  horaDe,
  prazoAtual,
  prazoVencido,
  type Etapa,
  type Postagem,
} from "@/data/conteudo";
import { MOLA_RAPIDA } from "../movimento";
import { diaCurto, relativo } from "./datas";
import { ChipAtraso, ChipEtapa, PontosRedes } from "./Marcas";
import { MenuMover } from "./MenuMover";

// ---------- Contexto da tela ----------

export type Visao = "calendario" | "quadro" | "lista" | "linha";

export type Tela = {
  hoje: string;
  etapas: Etapa[];
  visao: Visao;
  /** Abre o painel lateral. `chave` é o layoutId do cartão de origem. */
  abrir: (id: string, chave?: string) => void;
  expandir: (id: string) => void;
  excluir: (id: string) => void;
  /** Id da postagem aberta no painel (o cartão dela some e "vira" o painel). */
  aberta: string | null;
};

export const ContextoTela = createContext<Tela | null>(null);
export function useTela() {
  const t = useContext(ContextoTela);
  if (!t) throw new Error("useTela fora da tela de conteúdo");
  return t;
}

/** layoutId do cartão: muda junto com o lugar (dia/etapa), para mover não virar "voo" de layout. */
export const chaveLayout = (visao: Visao, p: Postagem) =>
  `ct-${visao}-${p.id}-${visao === "quadro" ? p.etapa : diaDe(p.publicacao)}`;

/** Fundo do cartão que se transforma no painel lateral (transição compartilhada). */
export function Superficie({ chave, raio = 10, ativa = true }: { chave: string; raio?: number; ativa?: boolean }) {
  return (
    <motion.span
      layoutId={ativa ? chave : undefined}
      className="ct-superficie"
      style={{ borderRadius: raio }}
      transition={MOLA_RAPIDA}
      aria-hidden="true"
    />
  );
}

// ---------- Arrastar ----------

export type DadosArraste = { postagem: Postagem; origem: "calendario" | "quadro" };

export function Arrastavel({
  postagem,
  origem,
  children,
  className,
  style,
}: {
  postagem: Postagem;
  origem: DadosArraste["origem"];
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: `${origem}:${postagem.id}`,
    data: { postagem, origem } satisfies DadosArraste,
  });
  return (
    <div ref={setNodeRef} {...listeners} className={className} style={style} data-origem-arraste={isDragging || undefined}>
      {children}
    </div>
  );
}

// ---------- Chip do calendário ----------

export function ChipCalendario({ p, arrastavel = true, fantasma }: { p: Postagem; arrastavel?: boolean; fantasma?: boolean }) {
  const { hoje, etapas, abrir, expandir, excluir, visao, aberta } = useTela();
  const atrasada = estaAtrasada(p, hoje);
  const etapa = etapas.find((e) => e.id === p.etapa);
  const chave = chaveLayout(visao, p);
  const conteudo = (
    <>
      {!fantasma && <Superficie chave={chave} raio={8} ativa={aberta !== p.id} />}
      <button
        type="button"
        className="ct-chip__abrir"
        onClick={() => abrir(p.id, chave)}
        aria-label={`${p.titulo || "Postagem sem título"}, ${horaDe(p.publicacao)}, ${p.redes.map((r) => REDES[r].nome).join(", ")}, etapa ${etapa?.nome}${atrasada ? ", atrasada" : ""}`}
      >
        <span className="ct-chip__linha1">
          <PontosRedes redes={p.redes} />
          <span className="ct-chip__hora tabular">{horaDe(p.publicacao)}</span>
          {atrasada && <TriangleAlert size={13} strokeWidth={2} className="ct-chip__alerta" aria-hidden="true" />}
          {p.etapa === "publicado" && <CalendarCheck size={13} strokeWidth={1.75} className="ct-chip__ok" aria-hidden="true" />}
        </span>
        <span className="ct-chip__titulo">{p.titulo || "Sem título"}</span>
      </button>
      {!fantasma && (
        <span className="ct-chip__menu">
          <MenuMover postagem={p} etapas={etapas} aoAbrir={() => abrir(p.id, chave)} aoExpandir={() => expandir(p.id)} aoExcluir={() => excluir(p.id)} />
        </span>
      )}
    </>
  );
  const classe = `ct-chip ${atrasada ? "ct-chip--atrasada" : ""} ${p.etapa === "publicado" ? "ct-chip--publicada" : ""}`;
  const estilo = { "--rede": REDES[p.redes[0]]?.cor } as CSSProperties;
  if (!arrastavel || fantasma)
    return (
      <div className={classe} style={estilo}>
        {conteudo}
      </div>
    );
  return (
    <Arrastavel postagem={p} origem="calendario" className={classe} style={estilo}>
      {conteudo}
    </Arrastavel>
  );
}

// ---------- Cartão do quadro ----------

export function CartaoQuadro({ p, fantasma }: { p: Postagem; fantasma?: boolean }) {
  const { hoje, etapas, abrir, expandir, excluir, visao, aberta } = useTela();
  const atrasada = estaAtrasada(p, hoje);
  const vencido = prazoVencido(p, hoje);
  const prazo = prazoAtual(p);
  const feitos = p.checklist.filter((c) => c.feito).length;
  const chave = chaveLayout(visao, p);
  const corpo = (
    <>
      {!fantasma && <Superficie chave={chave} raio={12} ativa={aberta !== p.id} />}
      <button
        type="button"
        className="ct-cartao__abrir"
        onClick={() => abrir(p.id, chave)}
        aria-label={`Abrir ${p.titulo || "postagem sem título"}`}
      />
      <div className="ct-cartao__topo">
        <PontosRedes redes={p.redes} />
        <span className="ct-cartao__formato">{p.formato.split("·")[0].trim()}</span>
        {!fantasma && (
          <span className="ct-cartao__menu">
            <MenuMover postagem={p} etapas={etapas} aoAbrir={() => abrir(p.id, chave)} aoExpandir={() => expandir(p.id)} aoExcluir={() => excluir(p.id)} />
          </span>
        )}
      </div>
      <p className="ct-cartao__titulo">{p.titulo || "Sem título"}</p>
      <div className="ct-cartao__datas">
        <span className={`ct-data ${atrasada && prazo && prazo < hoje ? "ct-data--vencida" : ""}`}>
          <span className="ct-data__rotulo">prazo</span>
          <span className="ct-data__valor tabular">{prazo ? diaCurto(prazo) : "—"}</span>
        </span>
        <span className="ct-data">
          <span className="ct-data__rotulo">publica</span>
          <span className="ct-data__valor tabular">
            {diaCurto(diaDe(p.publicacao))} <span className="ct-data__hora">{horaDe(p.publicacao)}</span>
          </span>
        </span>
      </div>
      <div className="ct-cartao__rodape">
        {atrasada && vencido && <ChipAtraso desde={vencido} hoje={hoje} />}
        {p.status === "alteracoes" && (
          <span className="chip chip--aviso">
            <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
            Alterações
          </span>
        )}
        {p.checklist.length > 0 && (
          <span className="ct-cartao__meta tabular" title="Checklist de produção">
            <ListChecks size={14} strokeWidth={1.75} aria-hidden="true" />
            {feitos}/{p.checklist.length}
            <span className="sr-only"> itens do checklist feitos</span>
          </span>
        )}
        {p.responsavel && (
          <span className="ct-cartao__meta">
            <User size={14} strokeWidth={1.75} aria-hidden="true" />
            {p.responsavel}
          </span>
        )}
        {!atrasada && prazo && p.etapa !== "publicado" && (
          <span className="ct-cartao__meta">
            <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
            {relativo(prazo, hoje)}
          </span>
        )}
      </div>
    </>
  );
  const classe = `ct-cartao ${atrasada ? "ct-cartao--atrasado" : ""}`;
  if (fantasma) return <div className={classe}>{corpo}</div>;
  return (
    <Arrastavel postagem={p} origem="quadro" className={classe}>
      {corpo}
    </Arrastavel>
  );
}

/** Linha usada na agenda do celular e em listas simples. */
export function LinhaAgenda({ p }: { p: Postagem }) {
  const { hoje, etapas, abrir, expandir, excluir, visao, aberta } = useTela();
  const atrasada = estaAtrasada(p, hoje);
  const vencido = prazoVencido(p, hoje);
  const etapa = etapas.find((e) => e.id === p.etapa)!;
  const chave = chaveLayout(visao, p);
  return (
    <div className={`ct-agenda-linha ${atrasada ? "ct-agenda-linha--atrasada" : ""}`} style={{ "--rede": REDES[p.redes[0]]?.cor } as CSSProperties}>
      <Superficie chave={chave} raio={12} ativa={aberta !== p.id} />
      <button type="button" className="ct-agenda-linha__abrir" onClick={() => abrir(p.id, chave)}>
        <span className="ct-agenda-linha__hora tabular">{horaDe(p.publicacao)}</span>
        <span className="ct-agenda-linha__texto">
          <span className="ct-agenda-linha__titulo">{p.titulo || "Sem título"}</span>
          <span className="ct-agenda-linha__meta">
            <PontosRedes redes={p.redes} />
            <ChipEtapa etapa={p.etapa} nome={etapa.nome} />
            {atrasada && vencido && <ChipAtraso desde={vencido} hoje={hoje} curto />}
          </span>
        </span>
      </button>
      <MenuMover postagem={p} etapas={etapas} aoAbrir={() => abrir(p.id, chave)} aoExpandir={() => expandir(p.id)} aoExcluir={() => excluir(p.id)} />
    </div>
  );
}
