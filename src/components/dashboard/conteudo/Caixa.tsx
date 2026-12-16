"use client";

import { motion } from "motion/react";
import { MOLA_RAPIDA } from "../movimento";

/** Caixa de seleção com o visto desenhado (pathLength). Sem quique; reduzido = só aparece. */
export function Caixa({
  marcada,
  aoMudar,
  rotulo,
}: {
  marcada: boolean;
  aoMudar: (v: boolean) => void;
  rotulo: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={marcada}
      aria-label={rotulo}
      className="ct-caixa"
      onClick={() => aoMudar(!marcada)}
    >
      <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
        <motion.rect
          x="1"
          y="1"
          width="16"
          height="16"
          rx="5"
          className="ct-caixa__fundo"
          initial={false}
          animate={{ opacity: marcada ? 1 : 0 }}
          transition={{ duration: 0.15 }}
        />
        <rect x="1" y="1" width="16" height="16" rx="5" className="ct-caixa__borda" />
        <motion.path
          d="M5 9.4 7.7 12 13 6.4"
          className="ct-caixa__visto"
          initial={false}
          animate={{ pathLength: marcada ? 1 : 0, opacity: marcada ? 1 : 0 }}
          transition={{ pathLength: { ...MOLA_RAPIDA, duration: 0.32 }, opacity: { duration: 0.08 } }}
        />
      </svg>
    </button>
  );
}
