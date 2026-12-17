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
 * Mede a altura real antes de pintar para garantir que nenhum botão (ex.: Excluir) fique cortado fora da tela.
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
  const [pos, setPos] = useState<{
    x: number;
    top: number;
    w: number;
    maxH: number;
    acima: boolean;
  } | null>(null);

  useLayoutEffect(() => {
    if (!aberto || !ancora.current || !ref.current) return;
    const r = ancora.current.getBoundingClientRect();
    const margem = 12;
    const larguraReal = Math.min(largura, window.innerWidth - 16);
    const alturaMaxTela = Math.max(220, window.innerHeight - margem * 2);
    const alturaMenu = Math.min(ref.current.scrollHeight || 420, alturaMaxTela);

    let x = alinhar === "fim" ? r.right - larguraReal : r.left;
    x = Math.max(8, Math.min(x, window.innerWidth - larguraReal - 8));

    const espacoAbaixo = window.innerHeight - margem - (r.bottom + 6);
    const espacoAcima = r.top - 6 - margem;
    let top: number;
    let acima = false;

    if (espacoAbaixo >= alturaMenu) {
      top = r.bottom + 6;
    } else if (espacoAcima >= alturaMenu) {
      top = r.top - 6 - alturaMenu;
      acima = true;
    } else {
      top = Math.max(margem, Math.min(r.bottom + 6, window.innerHeight - alturaMenu - margem));
      acima = top < r.top;
    }

    setPos({ x, top, w: larguraReal, maxH: alturaMaxTela, acima });
  }, [aberto, ancora, largura, alinhar, children]);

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
    const t = requestAnimationFrame(() => {
      ref.current?.querySelector<HTMLElement>("[data-foco-inicial], [role^=menuitem], button, select")?.focus();
    });
    return () => {
      cancelAnimationFrame(t);
      document.removeEventListener("pointerdown", fora, true);
      document.removeEventListener("keydown", tecla, true);
      window.removeEventListener("scroll", rolar, true);
      window.removeEventListener("resize", aoFechar);
    };
  }, [aberto, aoFechar, ancora]);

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
      {aberto && (
        <motion.div
          ref={ref}
          role={papel}
          aria-label={rotulo}
          className="ct-flutuante"
          style={
            pos
              ? {
                  left: pos.x,
                  top: pos.top,
                  width: pos.w,
                  maxHeight: pos.maxH,
                  transformOrigin: `${alinhar === "fim" ? "right" : "left"} ${pos.acima ? "bottom" : "top"}`,
                }
              : {
                  left: 12,
                  top: 12,
                  width: Math.min(largura, window.innerWidth - 16),
                  opacity: 0,
                  pointerEvents: "none",
                }
          }
          initial={pos ? { opacity: 0, scale: 0.96 } : { opacity: 0 }}
          animate={pos ? { opacity: 1, scale: 1, transition: { duration: 0.2, ease: CURVA } } : { opacity: 0 }}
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
