"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { AnimatePresence, motion } from "motion/react";
import { Pencil, Plus, TriangleAlert } from "lucide-react";
import { estaAtrasada, type Etapa, type Postagem } from "@/data/conteudo";
import { CURVA, MOLA, MOLA_RAPIDA } from "../movimento";
import { CartaoQuadro, useTela } from "./Cartoes";
import { acoes } from "./loja";
import { ICONE_ETAPA } from "./Marcas";

export function VisaoQuadro({ postagens, aoCriar }: { postagens: Postagem[]; aoCriar: (etapa: Etapa["id"]) => void }) {
  const { etapas } = useTela();
  return (
    <div className="ct-quadro" role="list" aria-label="Quadro por etapa">
      {etapas.map((e, i) => (
        <motion.div
          key={e.id}
          role="listitem"
          className="ct-quadro__coluna-envoltorio"
          variants={{ fora: { opacity: 0, y: 8 }, dentro: { opacity: 1, y: 0, transition: { duration: 0.32, ease: CURVA, delay: i * 0.035 } } }}
        >
          <Coluna etapa={e} postagens={postagens.filter((p) => p.etapa === e.id)} aoCriar={() => aoCriar(e.id)} />
        </motion.div>
      ))}
    </div>
  );
}

function Coluna({ etapa, postagens, aoCriar }: { etapa: Etapa; postagens: Postagem[]; aoCriar: () => void }) {
  const { hoje } = useTela();
  const { setNodeRef, isOver } = useDroppable({ id: `etapa:${etapa.id}` });
  const [renomeando, setRenomeando] = useState(false);
  const Icone = ICONE_ETAPA[etapa.id];
  const atrasadas = postagens.filter((p) => estaAtrasada(p, hoje)).length;
  const ordenadas = [...postagens].sort((a, b) => a.publicacao.localeCompare(b.publicacao));

  return (
    <section ref={setNodeRef} className="ct-coluna" data-etapa={etapa.id} aria-label={`${etapa.nome}, ${postagens.length} postagens`}>
      <motion.span className="ct-coluna__alvo" aria-hidden="true" initial={false} animate={{ opacity: isOver ? 1 : 0, scale: isOver ? 1 : 0.98 }} transition={MOLA_RAPIDA} />
      <header className="ct-coluna__cabeca">
        <Icone size={16} strokeWidth={1.75} aria-hidden="true" />
        {renomeando ? (
          <input
            className="ct-coluna__campo"
            defaultValue={etapa.nome}
            aria-label={`Novo nome da etapa ${etapa.nome}`}
            autoFocus
            onBlur={(e) => {
              acoes.renomearEtapa(etapa.id, e.target.value);
              setRenomeando(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") {
                e.stopPropagation();
                setRenomeando(false);
              }
            }}
          />
        ) : (
          <h3 className="ct-coluna__nome" onDoubleClick={() => setRenomeando(true)}>
            {etapa.nome}
          </h3>
        )}
        <span className="ct-coluna__contador tabular" aria-hidden="true">
          {postagens.length}
        </span>
        {atrasadas > 0 && (
          <span className="ct-coluna__atrasos" title={`${atrasadas} atrasada(s)`}>
            <TriangleAlert size={13} strokeWidth={2} aria-hidden="true" />
            <span className="tabular">{atrasadas}</span>
            <span className="sr-only"> atrasada{atrasadas > 1 ? "s" : ""}</span>
          </span>
        )}
        {!renomeando && (
          <button type="button" className="botao-icone botao-icone--p ct-coluna__renomear" aria-label={`Renomear etapa ${etapa.nome}`} title="Renomear (ou dois cliques no nome)" onClick={() => setRenomeando(true)}>
            <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </header>
      <div className="ct-coluna__cartoes">
        <AnimatePresence initial={false} mode="popLayout">
          {ordenadas.map((p) => (
            <motion.div
              key={p.id}
              layout
              className="ct-coluna__item"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}
              transition={MOLA}
            >
              <CartaoQuadro p={p} />
            </motion.div>
          ))}
        </AnimatePresence>
        {postagens.length === 0 && <p className="ct-coluna__vazia">Solte uma postagem aqui</p>}
      </div>
      <button type="button" className="ct-coluna__nova" onClick={aoCriar}>
        <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
        Nova postagem
      </button>
    </section>
  );
}
