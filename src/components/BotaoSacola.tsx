"use client";

import { useEffect, useRef } from "react";
import { IconeCheck, IconeSacola } from "./Icones";

/**
 * Botão principal da ficha e da prévia. Cada exemplar é único: sem quantidade.
 * Depois de "Adicionar à sacola" o botão vira o selo "Na sua sacola"; o foco vai
 * para o selo (tabIndex -1), senão cairia no <body> com o botão sumindo.
 */
export function BotaoSacola({ naSacola, onAdicionar }: { naSacola: boolean; onAdicionar: () => void }) {
  const acabouDeAdicionar = useRef(false);
  const selo = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!naSacola || !acabouDeAdicionar.current) return;
    acabouDeAdicionar.current = false;
    selo.current?.focus({ preventScroll: true });
  }, [naSacola]);

  if (naSacola) {
    return (
      <p
        ref={selo}
        tabIndex={-1}
        className="inline-flex h-12 items-center gap-2 rounded-m bg-verde-suave px-5 font-semibold text-verde-acao outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco"
      >
        <IconeCheck />
        Na sua sacola
      </p>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        acabouDeAdicionar.current = true;
        onAdicionar();
      }}
      className="pressionavel inline-flex h-12 items-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover active:bg-verde-acao-hover"
    >
      <IconeSacola />
      Adicionar à sacola
    </button>
  );
}
