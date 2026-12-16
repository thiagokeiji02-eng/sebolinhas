"use client";

import { IconeCheck, IconeSacola } from "./Icones";

/** Botão principal da ficha e da prévia. Cada exemplar é único: sem quantidade. */
export function BotaoSacola({ naSacola, onAdicionar }: { naSacola: boolean; onAdicionar: () => void }) {
  if (naSacola) {
    return (
      <p
        role="status"
        className="inline-flex h-12 items-center gap-2 rounded-m bg-verde-suave px-5 font-semibold text-verde-acao"
      >
        <IconeCheck />
        Na sua sacola
      </p>
    );
  }
  return (
    <button
      type="button"
      onClick={onAdicionar}
      className="pressionavel inline-flex h-12 items-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover active:bg-verde-acao-hover"
    >
      <IconeSacola />
      Adicionar à sacola
    </button>
  );
}
