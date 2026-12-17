"use client";

import { useState, type MouseEvent } from "react";
import { useDroppable } from "@dnd-kit/core";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { diaDe, prazoAtual, type Postagem } from "@/data/conteudo";
import { CURVA, MOLA_RAPIDA } from "../movimento";
import { ChipCalendario, LinhaAgenda, useTela } from "./Cartoes";
import {
  DIAS_SEMANA,
  dataDe,
  diaCurto,
  diaLongo,
  diaSemana,
  gradeMes,
  inicioSemana,
  nomeMes,
  somarDias,
} from "./datas";
import type { EventoGoogle } from "./google";
import { JanelaDia } from "./JanelaDia";
import { ICONE_ETAPA } from "./Marcas";

type Modo = "mes" | "semana";

const deslizar = {
  entra: (dir: number) => ({ opacity: 0, x: dir * 40 }),
  centro: { opacity: 1, x: 0, transition: { duration: 0.32, ease: CURVA } },
  sai: (dir: number) => ({ opacity: 0, x: dir * -40, transition: { duration: 0.2, ease: CURVA } }),
};

export function VisaoCalendario({
  postagens,
  eventos,
  celular,
  aoCriar,
}: {
  postagens: Postagem[];
  eventos: EventoGoogle[];
  celular: boolean;
  aoCriar: (dia: string) => void;
}) {
  const { hoje, etapas, abrir, excluir } = useTela();
  const [modo, setModo] = useState<Modo>("mes");
  const [ref, setRef] = useState(() => hoje.slice(0, 8) + "01"); // 1º dia do mês, ou início da semana
  const [dir, setDir] = useState(1);
  const [diaAberto, setDiaAberto] = useState<string | null>(null);

  const semana = modo === "semana" && !celular;
  const base = semana ? inicioSemana(ref) : ref.slice(0, 8) + "01";
  const dRef = dataDe(base);

  const navegar = (delta: number) => {
    setDir(delta);
    if (semana) setRef(somarDias(base, delta * 7));
    else {
      const d = new Date(dRef.getFullYear(), dRef.getMonth() + delta, 1);
      setRef(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`);
    }
  };
  const irHoje = () => {
    const alvo = semana ? inicioSemana(hoje) : hoje.slice(0, 8) + "01";
    setDir(alvo >= base ? 1 : -1);
    setRef(semana ? hoje : alvo);
  };

  const porDia = new Map<string, Postagem[]>();
  for (const p of [...postagens].sort((a, b) => a.publicacao.localeCompare(b.publicacao))) {
    const d = diaDe(p.publicacao);
    porDia.set(d, [...(porDia.get(d) ?? []), p]);
  }
  const eventosPorDia = new Map<string, EventoGoogle[]>();
  for (const e of eventos) eventosPorDia.set(e.dia, [...(eventosPorDia.get(e.dia) ?? []), e]);

  const titulo = semana
    ? `${diaCurto(base)} a ${diaCurto(somarDias(base, 6))}`
    : nomeMes(dRef.getFullYear(), dRef.getMonth());
  const chave = semana ? `s-${base}` : `m-${base}`;

  return (
    <div className="ct-cal">
      <div className="ct-cal__barra">
        <div className="ct-cal__nav">
          <button type="button" className="botao-icone" aria-label={semana ? "Semana anterior" : "Mês anterior"} onClick={() => navegar(-1)}>
            <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <h2 className="ct-cal__titulo" aria-live="polite">
            {titulo}
          </h2>
          <button type="button" className="botao-icone" aria-label={semana ? "Próxima semana" : "Próximo mês"} onClick={() => navegar(1)}>
            <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button type="button" className="botao botao--discreto botao--p" onClick={irHoje}>
            Hoje
          </button>
        </div>
        {!celular && (
          <div className="ct-segmento" role="group" aria-label="Período do calendário">
            {(["mes", "semana"] as Modo[]).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={modo === m}
                onClick={() => {
                  // Ao abrir a semana no mês de hoje, mostra a semana de hoje.
                  if (m === "semana" && modo === "mes" && hoje.startsWith(base.slice(0, 7))) setRef(hoje);
                  setModo(m);
                }}
              >
                {modo === m && <motion.span layoutId="ct-segmento-cal" className="ct-segmento__fundo" transition={MOLA_RAPIDA} />}
                <span>{m === "mes" ? "Mês" : "Semana"}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="ct-cal__janela">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={chave} custom={dir} variants={deslizar} initial="entra" animate="centro" exit="sai" className="ct-cal__pagina">
            {celular ? (
              <Agenda base={base} porDia={porDia} eventosPorDia={eventosPorDia} aoCriar={aoCriar} aoAbrirDia={setDiaAberto} />
            ) : semana ? (
              <Semana base={base} porDia={porDia} postagens={postagens} eventosPorDia={eventosPorDia} aoCriar={aoCriar} aoAbrirDia={setDiaAberto} />
            ) : (
              <Mes base={base} porDia={porDia} eventosPorDia={eventosPorDia} aoAbrirDia={setDiaAberto} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <JanelaDia
        dia={diaAberto}
        hoje={hoje}
        postagens={diaAberto ? (porDia.get(diaAberto) ?? []) : []}
        prazos={diaAberto ? postagens.filter((p) => prazoAtual(p) === diaAberto) : []}
        eventos={diaAberto ? (eventosPorDia.get(diaAberto) ?? []) : []}
        etapas={etapas}
        aoFechar={() => setDiaAberto(null)}
        aoAbrirPostagem={(id) => abrir(id)}
        aoCriar={aoCriar}
        aoExcluir={excluir}
      />
    </div>
  );
}

// ---------- Mês ----------

function Mes({
  base,
  porDia,
  eventosPorDia,
  aoAbrirDia,
}: {
  base: string;
  porDia: Map<string, Postagem[]>;
  eventosPorDia: Map<string, EventoGoogle[]>;
  aoAbrirDia: (dia: string) => void;
}) {
  const d = dataDe(base);
  const dias = gradeMes(d.getFullYear(), d.getMonth());
  // Só as semanas que tocam o mês (5 ou 6).
  const semanas = dias.length / 7 - (dias[35].slice(0, 7) !== base.slice(0, 7) ? 1 : 0);
  return (
    <div className="ct-mes" role="grid" aria-label={nomeMes(d.getFullYear(), d.getMonth())}>
      <div className="ct-mes__cabeca" role="row">
        {DIAS_SEMANA.map((n) => (
          <span key={n} role="columnheader" className="ct-mes__dia-semana">
            {n}
          </span>
        ))}
      </div>
      {Array.from({ length: semanas }, (_, s) => (
        <div key={s} className="ct-mes__semana" role="row">
          {dias.slice(s * 7, s * 7 + 7).map((dia) => (
            <CelulaDia
              key={dia}
              dia={dia}
              fora={dia.slice(0, 7) !== base.slice(0, 7)}
              postagens={porDia.get(dia) ?? []}
              eventos={eventosPorDia.get(dia) ?? []}
              aoAbrirDia={aoAbrirDia}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function CelulaDia({
  dia,
  fora,
  postagens,
  eventos,
  aoAbrirDia,
}: {
  dia: string;
  fora: boolean;
  postagens: Postagem[];
  eventos: EventoGoogle[];
  aoAbrirDia: (dia: string) => void;
}) {
  const { hoje } = useTela();
  const { setNodeRef, isOver } = useDroppable({ id: `dia:${dia}`, disabled: fora });
  const eHoje = dia === hoje;
  const clicarFundo = (e: MouseEvent) => {
    if (fora) return;
    if ((e.target as HTMLElement).closest(".ct-chip, .ct-evento, button, a")) return;
    aoAbrirDia(dia);
  };
  return (
    <div
      ref={setNodeRef}
      role="gridcell"
      className="ct-dia"
      data-fora={fora || undefined}
      data-clicavel={!fora || undefined}
      data-hoje={eHoje || undefined}
      data-passado={dia < hoje || undefined}
      aria-current={eHoje ? "date" : undefined}
      aria-label={diaLongo(dia)}
      onClick={clicarFundo}
    >
      <motion.span
        className="ct-dia__alvo"
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isOver ? 1 : 0, scale: isOver ? 1 : 0.97 }}
        transition={MOLA_RAPIDA}
      />
      <div className="ct-dia__topo">
        {fora ? (
          <span className="ct-dia__numero tabular">{Number(dia.slice(8, 10))}</span>
        ) : (
          <button
            type="button"
            className="ct-dia__numero ct-dia__numero--btn tabular"
            aria-label={`Ver eventos de ${diaLongo(dia)}`}
            onClick={() => aoAbrirDia(dia)}
          >
            {Number(dia.slice(8, 10))}
          </button>
        )}
      </div>
      {!fora && (
        <div className="ct-dia__itens">
          {postagens.map((p) => (
            <ChipCalendario key={p.id} p={p} />
          ))}
          {eventos.map((e) => (
            <EventoChip key={e.id} e={e} />
          ))}
        </div>
      )}
    </div>
  );
}

function EventoChip({ e }: { e: EventoGoogle }) {
  return (
    <a className="ct-evento" href={e.link} target="_blank" rel="noopener noreferrer" title={`${e.titulo} (Google Agenda)`}>
      <CalendarDays size={12} strokeWidth={1.75} aria-hidden="true" />
      {e.hora && <span className="tabular">{e.hora}</span>}
      <span className="ct-evento__titulo">{e.titulo}</span>
      <span className="sr-only"> (evento do Google Agenda, abre em nova aba)</span>
    </a>
  );
}

// ---------- Semana ----------

function Semana({
  base,
  porDia,
  postagens,
  eventosPorDia,
  aoCriar,
  aoAbrirDia,
}: {
  base: string;
  porDia: Map<string, Postagem[]>;
  postagens: Postagem[];
  eventosPorDia: Map<string, EventoGoogle[]>;
  aoCriar: (dia: string) => void;
  aoAbrirDia: (dia: string) => void;
}) {
  const dias = Array.from({ length: 7 }, (_, i) => somarDias(base, i));
  return (
    <div className="ct-semana">
      {dias.map((dia) => (
        <ColunaSemana
          key={dia}
          dia={dia}
          postagens={porDia.get(dia) ?? []}
          prazos={postagens.filter((p) => prazoAtual(p) === dia)}
          eventos={eventosPorDia.get(dia) ?? []}
          aoCriar={aoCriar}
          aoAbrirDia={aoAbrirDia}
        />
      ))}
    </div>
  );
}

function ColunaSemana({
  dia,
  postagens,
  prazos,
  eventos,
  aoCriar,
  aoAbrirDia,
}: {
  dia: string;
  postagens: Postagem[];
  prazos: Postagem[];
  eventos: EventoGoogle[];
  aoCriar: (dia: string) => void;
  aoAbrirDia: (dia: string) => void;
}) {
  const { hoje, etapas, abrir } = useTela();
  const { setNodeRef, isOver } = useDroppable({ id: `dia:${dia}` });
  const eHoje = dia === hoje;
  return (
    <section ref={setNodeRef} className="ct-semana__dia" data-hoje={eHoje || undefined} aria-label={diaLongo(dia)}>
      <motion.span className="ct-dia__alvo" aria-hidden="true" initial={false} animate={{ opacity: isOver ? 1 : 0, scale: isOver ? 1 : 0.97 }} transition={MOLA_RAPIDA} />
      <button
        type="button"
        className="ct-semana__cabeca ct-semana__cabeca--clicavel"
        aria-current={eHoje ? "date" : undefined}
        aria-label={`Ver eventos de ${diaLongo(dia)}`}
        onClick={() => aoAbrirDia(dia)}
      >
        <span className="ct-semana__nome">{diaSemana(dia)}</span>
        <span className="ct-dia__numero tabular">{Number(dia.slice(8, 10))}</span>
      </button>
      <div className="ct-semana__itens">
        {postagens.map((p) => (
          <ChipCalendario key={p.id} p={p} />
        ))}
        {eventos.map((e) => (
          <EventoChip key={e.id} e={e} />
        ))}
        {prazos.length > 0 && (
          <ul className="ct-semana__prazos" aria-label="Prazos de etapa neste dia">
            {prazos.map((p) => {
              const Icone = ICONE_ETAPA[p.etapa];
              return (
                <li key={p.id}>
                  <button type="button" className="ct-prazo-linha" onClick={() => abrir(p.id)}>
                    <Icone size={13} strokeWidth={1.75} aria-hidden="true" />
                    <span>
                      Prazo de {etapas.find((e) => e.id === p.etapa)?.nome.toLocaleLowerCase("pt-BR")}: {p.titulo || "sem título"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <button type="button" className="ct-semana__novo" onClick={() => aoCriar(dia)} aria-label={`Nova postagem em ${diaLongo(dia)}`}>
        <Plus size={14} strokeWidth={2} aria-hidden="true" />
        Nova
      </button>
    </section>
  );
}

// ---------- Agenda (celular) ----------

function Agenda({
  base,
  porDia,
  eventosPorDia,
  aoCriar,
  aoAbrirDia,
}: {
  base: string;
  porDia: Map<string, Postagem[]>;
  eventosPorDia: Map<string, EventoGoogle[]>;
  aoCriar: (dia: string) => void;
  aoAbrirDia: (dia: string) => void;
}) {
  const { hoje } = useTela();
  const mes = base.slice(0, 7);
  const dias = new Set([...porDia.keys(), ...eventosPorDia.keys()].filter((d) => d.startsWith(mes)));
  if (hoje.startsWith(mes)) dias.add(hoje);
  const ordenados = [...dias].sort();
  if (!ordenados.length)
    return (
      <div className="ct-agenda-vazia">
        <p>Nenhuma postagem neste mês.</p>
        <button type="button" className="botao botao--secundario" onClick={() => aoCriar(base)}>
          <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
          Nova postagem
        </button>
      </div>
    );
  return (
    <ol className="ct-agenda-lista">
      {ordenados.map((dia) => (
        <li key={dia} className="ct-agenda-dia" data-hoje={dia === hoje || undefined}>
          <div className="ct-agenda-dia__cabeca">
            <button type="button" className="ct-agenda-dia__data ct-agenda-dia__data--btn" onClick={() => aoAbrirDia(dia)}>
              <span className="ct-agenda-dia__num tabular">{Number(dia.slice(8, 10))}</span>
              <span className="ct-agenda-dia__nome">
                {dia === hoje ? "Hoje" : diaSemana(dia)}
                <span className="sr-only">, {diaLongo(dia)}</span>
              </span>
            </button>
            <button type="button" className="botao-icone botao-icone--p" aria-label={`Nova postagem em ${diaLongo(dia)}`} onClick={() => aoCriar(dia)}>
              <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <div className="ct-agenda-dia__itens">
            {(porDia.get(dia) ?? []).map((p) => (
              <LinhaAgenda key={p.id} p={p} />
            ))}
            {(eventosPorDia.get(dia) ?? []).map((e) => (
              <EventoChip key={e.id} e={e} />
            ))}
            {!porDia.get(dia)?.length && !eventosPorDia.get(dia)?.length && <p className="ct-agenda-dia__vazio">Nada marcado.</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
