"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, X } from "lucide-react";
import type { ItemChecklist } from "@/data/conteudo";
import { CURVA, MOLA } from "../movimento";
import { Caixa } from "./Caixa";
import { novoId } from "./loja";

/** Checklist de produção (bruto, roteiro, render...). Marcar desenha o visto e risca o texto. */
export function Checklist({ itens, aoMudar }: { itens: ItemChecklist[]; aoMudar: (i: ItemChecklist[]) => void }) {
  const [novo, setNovo] = useState("");
  const [editando, setEditando] = useState<string | null>(null);
  const idNovo = useId();
  const campoNovo = useRef<HTMLInputElement>(null);
  const feitos = itens.filter((i) => i.feito).length;

  const trocar = (id: string, patch: Partial<ItemChecklist>) => aoMudar(itens.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <div className="ct-checklist">
      <div className="ct-checklist__progresso">
        <span className="tabular">
          {feitos} de {itens.length}
        </span>
        <span className="ct-checklist__trilho" aria-hidden="true">
          <motion.span
            className="ct-checklist__barra"
            initial={false}
            animate={{ scaleX: itens.length ? feitos / itens.length : 0 }}
            transition={MOLA}
          />
        </span>
      </div>
      <ul className="ct-checklist__lista">
        <AnimatePresence initial={false}>
          {itens.map((item) => (
            <motion.li
              key={item.id}
              layout="position"
              className="ct-checklist__item"
              data-feito={item.feito || undefined}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: CURVA } }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={MOLA}
            >
              <Caixa marcada={item.feito} aoMudar={(v) => trocar(item.id, { feito: v })} rotulo={item.texto} />
              {editando === item.id ? (
                <input
                  className="ct-checklist__campo"
                  defaultValue={item.texto}
                  aria-label="Texto do item"
                  autoFocus
                  onBlur={(e) => {
                    const t = e.target.value.trim();
                    if (t) trocar(item.id, { texto: t });
                    setEditando(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                    if (e.key === "Escape") {
                      e.stopPropagation();
                      setEditando(null);
                    }
                  }}
                />
              ) : (
                <button type="button" className="ct-checklist__texto" onClick={() => setEditando(item.id)} title="Clique para editar">
                  <span className="ct-checklist__rotulo">
                    {item.texto}
                    <motion.span
                      className="ct-checklist__risco"
                      aria-hidden="true"
                      initial={false}
                      animate={{ scaleX: item.feito ? 1 : 0 }}
                      transition={{ duration: 0.28, ease: CURVA }}
                    />
                  </span>
                  <span className="sr-only">, editar</span>
                </button>
              )}
              <button
                type="button"
                className="botao-icone botao-icone--p ct-checklist__remover"
                aria-label={`Remover "${item.texto}"`}
                onClick={() => aoMudar(itens.filter((i) => i.id !== item.id))}
              >
                <X size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <form
        className="ct-checklist__novo"
        onSubmit={(e) => {
          e.preventDefault();
          const t = novo.trim();
          if (!t) return;
          aoMudar([...itens, { id: novoId("c"), texto: t, feito: false }]);
          setNovo("");
          campoNovo.current?.focus();
        }}
      >
        <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
        <label htmlFor={idNovo} className="sr-only">
          Novo item do checklist
        </label>
        <input
          id={idNovo}
          ref={campoNovo}
          value={novo}
          placeholder="Novo item (Enter para adicionar)"
          onChange={(e) => setNovo(e.target.value)}
        />
      </form>
    </div>
  );
}
