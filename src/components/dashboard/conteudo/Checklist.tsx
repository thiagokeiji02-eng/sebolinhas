"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, X } from "lucide-react";
import type { ItemChecklist } from "@/data/conteudo";
import { CURVA, MOLA, SAIDA } from "../movimento";
import { Caixa } from "./Caixa";
import { novoId } from "./loja";

/** Checklist de produção (bruto, roteiro, render...). Marcar desenha o visto e risca o texto. */
export function Checklist({ itens, aoMudar }: { itens: ItemChecklist[]; aoMudar: (i: ItemChecklist[]) => void }) {
  const [novo, setNovo] = useState("");
  // O texto vai sendo gravado enquanto se digita; `original` volta com Esc ou se o campo ficar vazio.
  const [editando, setEditando] = useState<{ id: string; original: string; texto: string; gravado: string } | null>(null);
  const idNovo = useId();
  const campoNovo = useRef<HTMLInputElement>(null);
  const feitos = itens.filter((i) => i.feito).length;

  const trocar = (id: string, patch: Partial<ItemChecklist>) => aoMudar(itens.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const voltarOriginal = (item: ItemChecklist) => {
    if (editando && item.texto === editando.gravado && item.texto !== editando.original) {
      trocar(item.id, { texto: editando.original });
    }
  };

  const adicionar = () => {
    const t = novo.trim();
    if (!t) return;
    aoMudar([...itens, { id: novoId("c"), texto: t, feito: false }]);
    setNovo("");
  };
  // Fechou o painel sem o Enter: o item escrito entra na lista.
  const aoDesmontar = useEffectEvent(adicionar);
  useEffect(() => () => aoDesmontar(), []);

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
              exit={{ opacity: 0, transition: SAIDA }}
              transition={MOLA}
            >
              <Caixa marcada={item.feito} aoMudar={(v) => trocar(item.id, { feito: v })} rotulo={item.texto} />
              {editando?.id === item.id ? (
                <input
                  className="ct-checklist__campo"
                  value={item.texto === editando.gravado ? editando.texto : item.texto}
                  aria-label="Texto do item"
                  autoFocus
                  onChange={(e) => {
                    const texto = e.target.value;
                    const limpo = texto.trim();
                    setEditando({ ...editando, texto, gravado: limpo || item.texto });
                    if (limpo && limpo !== item.texto) trocar(item.id, { texto: limpo });
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim()) voltarOriginal(item);
                    setEditando(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                    if (e.key === "Escape") {
                      e.stopPropagation();
                      voltarOriginal(item);
                      setEditando(null);
                    }
                  }}
                />
              ) : (
                <button type="button" className="ct-checklist__texto" onClick={() => setEditando({ id: item.id, original: item.texto, texto: item.texto, gravado: item.texto })} title="Clique para editar">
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
          adicionar();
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
          onBlur={adicionar}
        />
      </form>
    </div>
  );
}
