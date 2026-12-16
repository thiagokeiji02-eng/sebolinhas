"use client";

import { motion } from "motion/react";
import { EASE_MARCA } from "../movimento";
import "./categorias.css";

/*
  O broto que cresce até virar a cebolinha do símbolo da marca. Todas as fases usam
  a mesma caixa e o mesmo livro aberto na base, então lado a lado (ou um embaixo do
  outro) a planta cresce de verdade. A fase 3 é o símbolo exato (Logo.tsx).
  Traço 8 em 100 unidades, pontas redondas, como no símbolo.
*/
const FASES: { folhas: string[]; cor: string }[] = [
  {
    cor: "var(--color-broto)",
    folhas: ["M25 92 V74", "M25 80 C21 77 17 76 12.5 72.5", "M25 79 C29 76 33 75 37.5 71.5"],
  },
  {
    cor: "var(--color-broto)",
    folhas: ["M25 92 V54", "M22.5 90 C20.5 80 16.5 70 11 62", "M27.5 90 C29.5 80 33.5 70 39 62"],
  },
  {
    cor: "var(--color-verde-cebolinha)",
    folhas: ["M25 92 V28", "M22.5 90 C20 72 15 54 8.5 37", "M27.5 90 C30 72 35 54 41.5 37"],
  },
  {
    cor: "var(--color-verde-cebolinha)",
    folhas: ["M25 4 V92", "M22.5 90 C20 66 14 42 7 18", "M27.5 90 C30 66 36 42 43 18"],
  },
];

const LIVRO =
  "M1 88.5 Q13 87 25 95 Q37 87 49 88.5 Q50.5 88.7 50.5 90.2 V98 Q50.5 99.4 49 99.4 Q37 99 25 106 Q13 99 1 99.4 Q-0.5 99.4 -0.5 98 V90.2 Q-0.5 88.7 1 88.5 Z";

export function Broto({ fase, className = "", atraso = 0 }: { fase: 0 | 1 | 2 | 3; className?: string; atraso?: number }) {
  const f = FASES[fase];
  return (
    <svg viewBox="-4 -4 58 114" className={className} aria-hidden>
      <g className="cat-folhas">
        <motion.g
          fill="none"
          stroke={f.cor}
          strokeWidth={8}
          strokeLinecap="round"
          style={{ originX: 0.5, originY: 1 }}
          initial={{ scaleY: 0.2, opacity: 0 }}
          whileInView={{ scaleY: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, ease: EASE_MARCA, delay: 0.15 + atraso }}
        >
          {f.folhas.map((d) => (
            <path key={d} d={d} />
          ))}
        </motion.g>
      </g>
      <path d={LIVRO} fill="var(--color-tinta)" />
    </svg>
  );
}
