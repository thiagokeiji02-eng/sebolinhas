"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useReducedMotion, type Variants } from "motion/react";
import { CURVA, SAIDA, memoriaNumeros } from "./movimento";

export type Formato = "reais" | "reais-inteiro" | "numero";

export const formatar = (v: number, formato: Formato) =>
  new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: formato === "reais" ? 2 : 0,
    maximumFractionDigits: formato === "reais" ? 2 : 0,
  }).format(v);

/** Quártica de saída: o número já se lê em ~400 ms e assenta sem quique. */
const quartica = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * Número que conta suavemente ao entrar na tela/aba (de 0 até o valor em 550 ms, quártica de saída)
 * e reconta do valor atual até o novo quando o filtro muda (ex.: 6m ↔ 12m em 320 ms).
 * Com "reduzir movimento", só troca.
 * Durante a contagem a largura fica reservada para o maior dos dois textos: nada empurra o vizinho.
 */
export function Numero({
  valor,
  formato,
  id,
  className,
}: {
  valor: number;
  formato: Formato;
  id?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const mostrado = useRef<number | null>(null);
  const prevValor = useRef(valor);
  const mudouValor = useRef(false);
  const reduzir = useReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prevValor.current !== valor) {
      prevValor.current = valor;
      mudouValor.current = true;
    }
    const de = mudouValor.current ? (mostrado.current ?? valor) : 0;
    if (id !== undefined) memoriaNumeros.set(id, valor);

    const pinta = (v: number) => {
      mostrado.current = v;
      el.textContent = formatar(v, formato);
    };

    if (reduzir || de === valor) {
      el.style.minWidth = "";
      pinta(valor);
      return;
    }

    const duracao = mudouValor.current ? 0.32 : 0.55;

    // Reserva a largura do texto mais largo (de ou para) antes de começar.
    el.style.minWidth = "";
    el.textContent = formatar(valor, formato);
    const larguraFim = el.getBoundingClientRect().width;
    pinta(de);
    const larguraIni = el.getBoundingClientRect().width;
    el.style.minWidth = `${Math.max(larguraFim, larguraIni)}px`;

    const controle = animate(de, valor, {
      duration: duracao,
      ease: quartica,
      onUpdate: pinta,
      onComplete: () => {
        el.style.minWidth = "";
      },
    });
    // Interrompível: a próxima troca parte do número que está na tela agora.
    return () => controle.stop();
  }, [valor, formato, id, reduzir]);

  return (
    <span ref={ref} className={`numero${className ? ` ${className}` : ""}`}>
      {formatar(valor, formato)}
    </span>
  );
}

const roleta: Variants = {
  entra: (d: number) => ({ y: d > 0 ? "70%" : "-70%", opacity: 0 }),
  parado: { y: "0%", opacity: 1, transition: { duration: 0.26, ease: CURVA } },
  sai: (d: number) => ({ y: d > 0 ? "-70%" : "70%", opacity: 0, transition: SAIDA }),
};

/**
 * Rótulo que troca de valor como uma roleta: o novo sobe (ou desce, se diminuiu)
 * enquanto o antigo sai pelo lado oposto. O antigo sai do fluxo na hora (popLayout).
 */
export function Roleta({ valor }: { valor: number | string }) {
  const [anterior, setAnterior] = useState(valor);
  const [direcao, setDirecao] = useState(1);
  if (valor !== anterior) {
    setAnterior(valor);
    setDirecao(typeof valor === "number" && typeof anterior === "number" && valor < anterior ? -1 : 1);
  }

  return (
    <span className="roleta">
      <AnimatePresence mode="popLayout" initial={false} custom={direcao}>
        <motion.span
          key={String(valor)}
          className="roleta__valor"
          custom={direcao}
          variants={roleta}
          initial="entra"
          animate="parado"
          exit="sai"
        >
          {valor}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
