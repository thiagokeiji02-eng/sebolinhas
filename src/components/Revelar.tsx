"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { EASE_MARCA } from "./movimento";

/*
  Entradas ao rolar: fade + 10 px de subida, uma vez só. Com prefers-reduced-motion,
  o MotionConfig da Vitrine (reducedMotion="user") tira o deslocamento e sobra o fade.
*/

const item: Variants = {
  oculto: { opacity: 0, y: 10 },
  visivel: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_MARCA } },
};

const itemImediato: Variants = {
  oculto: { opacity: 0, y: 8 },
  visivel: { opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE_MARCA } },
};

const itemVisivelInicial: Variants = {
  oculto: { opacity: 1, y: 8 },
  visivel: { opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE_MARCA } },
};

const grupo: Variants = {
  oculto: {},
  visivel: { transition: { staggerChildren: 0.05 } },
};

const grupoImediato: Variants = {
  oculto: {},
  visivel: { transition: { staggerChildren: 0.04 } },
};

const NA_TELA = { once: true, amount: 0.08 } as const;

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

/** Um grupo cujos filhos <RevelarItem> entram em sequência. */
export function RevelarGrupo({
  children,
  className,
  como = "div",
  imediato = false,
}: {
  children: ReactNode;
  className?: string;
  como?: Tag;
  /** Na abertura (acima da dobra), anima direto no mount sem esperar IntersectionObserver. */
  imediato?: boolean;
}) {
  const M = motion[como];
  return (
    <M
      className={className}
      variants={imediato ? grupoImediato : grupo}
      initial="oculto"
      animate={imediato ? "visivel" : undefined}
      whileInView={imediato ? undefined : "visivel"}
      viewport={imediato ? undefined : NA_TELA}
    >
      {children}
    </M>
  );
}

export function RevelarItem({
  children,
  className,
  como = "div",
  imediato = false,
  visivelInicial = false,
}: {
  children: ReactNode;
  className?: string;
  como?: Tag;
  imediato?: boolean;
  /** Mantém opacidade 1 já no SSR (ex.: <h1> do herói para não atrasar LCP). */
  visivelInicial?: boolean;
}) {
  const M = motion[como];
  const variants = visivelInicial ? itemVisivelInicial : imediato ? itemImediato : item;
  return (
    <M className={className} variants={variants}>
      {children}
    </M>
  );
}
