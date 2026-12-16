"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { CURVA } from "../movimento";

/** Elemento .painel onde os flutuantes são montados (mantém os tokens e escapa de overflow/transform). */
export function raizPainel(de?: Element | null) {
  return (de?.closest(".painel") ?? document.querySelector(".painel") ?? document.body) as HTMLElement;
}

/**
 * Menu/popover flutuante preso a um elemento. Fecha com Esc, clique fora ou rolagem.
 * Surge com escala 0,96 → 1 + fade, a partir do lado em que abriu.
 */
export function Flutuante({
  aberto,
  aoFechar,
  ancora,
  children,
  rotulo,
  largura = 240,
  papel = "menu",
  alinhar = "inicio",
}: {
  aberto: boolean;
  aoFechar: () => void;
  ancora: RefObject<HTMLElement | null>;
  children: ReactNode;
  rotulo: string;
  largura?: number;
  papel?: "menu" | "dialog" | "listbox";
  alinhar?: "inicio" | "fim";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number; acima: boolean } | null>(null);

  useLayoutEffect(() => {
    if (!aberto || !ancora.current) return;
    const r = ancora.current.getBoundingClientRect();
    const alturaEstimada = 320;
    const acima = r.bottom + alturaEstimada > window.innerHeight && r.top > alturaEstimada;
    let x = alinhar === "fim" ? r.right - largura : r.left;
    x = Math.max(8, Math.min(x, window.innerWidth - largura - 8));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- posição medida do DOM antes de pintar
    setPos({ x, y: acima ? window.innerHeight - r.top + 6 : r.bottom + 6, acima });
  }, [aberto, ancora, largura, alinhar]);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      const alvo = e.target as Node;
      if (ref.current?.contains(alvo) || ancora.current?.contains(alvo)) return;
      aoFechar();
    };
    const tecla = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        aoFechar();
        ancora.current?.focus();
      }
    };
    const rolar = (e: Event) => {
      if (ref.current?.contains(e.target as Node)) return;
      aoFechar();
    };
    document.addEventListener("pointerdown", fora, true);
    document.addEventListener("keydown", tecla, true);
    window.addEventListener("scroll", rolar, true);
    window.addEventListener("resize", aoFechar);
    // Foco no primeiro item ao abrir.
    const t = requestAnimationFrame(() => {
      ref.current?.querySelector<HTMLElement>("[data-foco-inicial], [role^=menuitem], button, input, select")?.focus();
    });
    return () => {
      cancelAnimationFrame(t);
      document.removeEventListener("pointerdown", fora, true);
      document.removeEventListener("keydown", tecla, true);
      window.removeEventListener("scroll", rolar, true);
      window.removeEventListener("resize", aoFechar);
    };
  }, [aberto, aoFechar, ancora]);

  /** Setas navegam entre os itens de menu. */
  const teclar = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const itens = Array.from(ref.current?.querySelectorAll<HTMLElement>("[role^=menuitem]") ?? []);
    if (!itens.length) return;
    const i = itens.indexOf(document.activeElement as HTMLElement);
    if (i < 0 && document.activeElement?.tagName === "INPUT") return;
    e.preventDefault();
    const prox = e.key === "ArrowDown" ? (i + 1) % itens.length : (i - 1 + itens.length) % itens.length;
    itens[prox]?.focus();
  };

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {aberto && pos && (
        <motion.div
          ref={ref}
          role={papel}
          aria-label={rotulo}
          className="ct-flutuante"
          style={{
            left: pos.x,
            width: largura,
            ...(pos.acima ? { bottom: pos.y } : { top: pos.y }),
            transformOrigin: `${alinhar === "fim" ? "right" : "left"} ${pos.acima ? "bottom" : "top"}`,
          }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1, transition: { duration: 0.2, ease: CURVA } }}
          exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12, ease: CURVA } }}
          onKeyDown={teclar}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    raizPainel(ancora.current),
  );
}
