"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { EASE_MARCA } from "./movimento";

/*
  Entradas ao rolar: fade + 12 px de subida, uma vez só. Com prefers-reduced-motion,
  o MotionConfig da Vitrine (reducedMotion="user") tira o deslocamento e sobra o fade.
*/

const item: Variants = {
  oculto: { opacity: 0, y: 12 },
  visivel: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_MARCA } },
};

const grupo: Variants = {
  oculto: {},
  visivel: { transition: { staggerChildren: 0.05 } },
};

const NA_TELA = { once: true, amount: 0.2, margin: "0px 0px -8% 0px" } as const;

type Tag = "div" | "ul" | "ol" | "li" | "section" | "header";

/** Um bloco que aparece sozinho ao entrar na tela. */
export function Revelar({ children, className, como = "div" }: { children: ReactNode; className?: string; como?: Tag }) {
  const M = motion[como];
  return (
    <M className={className} variants={item} initial="oculto" whileInView="visivel" viewport={NA_TELA}>
      {children}
    </M>
  );
}

/** Um grupo cujos filhos <RevelarItem> entram em sequência, 50 ms um do outro. */
export function RevelarGrupo({ children, className, como = "div" }: { children: ReactNode; className?: string; como?: Tag }) {
  const M = motion[como];
  return (
    <M className={className} variants={grupo} initial="oculto" whileInView="visivel" viewport={NA_TELA}>
      {children}
    </M>
  );
}

export function RevelarItem({ children, className, como = "div" }: { children: ReactNode; className?: string; como?: Tag }) {
  const M = motion[como];
  return (
    <M className={className} variants={item}>
      {children}
    </M>
  );
}
