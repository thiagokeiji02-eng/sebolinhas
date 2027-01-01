"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { motion, useDragControls, useIsPresent } from "motion/react";
import { useModal } from "@/lib/useModal";
import { IconeFechar } from "../Icones";
import { EASE_MARCA } from "../movimento";

type Props = {
  titulo: string;
  /** Texto do X para leitor de tela. */
  rotuloFechar: string;
  onFechar: () => void;
  /** A tela passou para o layout de computador (girar o tablet, alargar a janela), onde a folha não existe. */
  onComputador: () => void;
  /** Botões ao lado do X. */
  acoes?: ReactNode;
  /** Parte fixa embaixo, fora da rolagem. */
  rodape?: ReactNode;
  children: ReactNode;
};

/** Mesmo ponto em que a coluna de filtros aparece (lg do Tailwind). */
const LAYOUT_COMPUTADOR = "(min-width: 1024px)";

/**
 * Celular: a folha que sobe de baixo no acervo ("Filtrar" e "Ordenar"). Fecha no X, no fundo escuro, no Esc ou
 * arrastando a alça para baixo. Quem abre devolve o foco ao botão de origem ao fechar.
 */
export function Folha({ titulo, rotuloFechar, onFechar, onComputador, acoes, rodape, children }: Props) {
  const refTitulo = useRef<HTMLHeadingElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const arrastar = useDragControls();
  const idTitulo = useId();
  const presente = useIsPresent();
  useModal(caixa, presente);

  useEffect(() => {
    refTitulo.current?.focus({ preventScroll: true });
  }, []);

  // A última versão de quem abriu, para o ouvinte do matchMedia.
  const virouComputador = useRef(onComputador);
  useEffect(() => {
    virouComputador.current = onComputador;
  });
  useEffect(() => {
    const computador = window.matchMedia(LAYOUT_COMPUTADOR);
    if (computador.matches) {
      virouComputador.current();
      return;
    }
    const aoMudar = (e: MediaQueryListEvent) => {
      if (e.matches) virouComputador.current();
    };
    computador.addEventListener("change", aoMudar);
    return () => computador.removeEventListener("change", aoMudar);
  }, []);

  useEffect(() => {
    if (!presente) return;
    const teclas = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  }, [onFechar, presente]);

  return (
    <div
      ref={caixa}
      role="dialog"
      aria-modal="true"
      aria-labelledby={presente ? idTitulo : undefined}
      aria-hidden={presente ? undefined : true}
      data-lenis-prevent
      className={`fixed inset-0 z-50 lg:hidden ${presente ? "" : "pointer-events-none"}`}
    >
      <motion.div
        aria-hidden
        onClick={onFechar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.16, ease: EASE_MARCA } }}
        transition={{ duration: 0.24, ease: EASE_MARCA }}
        className="absolute inset-0 bg-tinta/55"
      />
      <motion.div
        initial={{ opacity: 0, y: "100%" }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: "100%", transition: { duration: 0.16, ease: EASE_MARCA } }}
        transition={{ duration: 0.24, ease: EASE_MARCA }}
        drag="y"
        dragListener={false}
        dragControls={arrastar}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        dragTransition={{ bounceStiffness: 500, bounceDamping: 50 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120 || info.velocity.y > 600) onFechar();
        }}
        className="absolute inset-x-0 bottom-0 flex max-h-[88svh] flex-col rounded-t-g bg-superficie shadow-3"
      >
        <div
          onPointerDown={(e) => arrastar.start(e)}
          className="flex shrink-0 cursor-grab touch-none flex-col px-4 pt-2 active:cursor-grabbing"
        >
          <span aria-hidden className="mx-auto h-1 w-10 rounded-pilula bg-borda" />
          <div className="flex items-center justify-between gap-2 pt-2 pb-2">
            <h2 id={idTitulo} ref={refTitulo} tabIndex={-1} className="text-[20px] leading-7 font-medium outline-none">
              {titulo}
            </h2>
            <div className="flex items-center">
              {acoes}
              <button
                type="button"
                onClick={onFechar}
                className="pressionavel inline-flex h-11 w-11 items-center justify-center rounded-m text-texto hover:bg-superficie-2"
              >
                <IconeFechar />
                <span className="sr-only">{rotuloFechar}</span>
              </button>
            </div>
          </div>
        </div>

        <div
          data-lenis-prevent
          className={`min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-borda px-4 ${
            rodape ? "py-5" : "pt-2 pb-[max(12px,env(safe-area-inset-bottom))]"
          }`}
        >
          {children}
        </div>

        {rodape && (
          <div className="shrink-0 border-t border-borda px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">{rodape}</div>
        )}
      </motion.div>
    </div>
  );
}
