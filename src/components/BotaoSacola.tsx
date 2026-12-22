"use client";

import { useEffect, useId, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconeCheck, IconeSacola } from "./Icones";
import { EASE_MARCA } from "./movimento";

const TROCA = { duration: 0.18, ease: EASE_MARCA };

/**
 * Botão principal da ficha e da prévia. Cada exemplar é único: sem quantidade.
 * Depois de "Adicionar à sacola" o botão vira o selo "Na sua sacola" acompanhado
 * de atalhos rápidos para abrir a sacola ou tirar o livro dela.
 * Livro reservado: no lugar do botão fica "Reservado", desligado (aria-disabled, então
 * continua no Tab), com o porquê ao lado. Quem já tinha o livro na sacola ainda pode tirar.
 */
export function BotaoSacola({
  naSacola,
  reservado = false,
  compacto = false,
  onAdicionar,
  onRemover,
  onVerSacola,
}: {
  naSacola: boolean;
  reservado?: boolean;
  /** Na prévia não há espaço: o porquê da reserva fica só para o leitor de tela. */
  compacto?: boolean;
  onAdicionar: () => void;
  onRemover?: () => void;
  onVerSacola?: () => void;
}) {
  const acabouDeAdicionar = useRef(false);
  const acabouDeTirar = useRef(false);
  const selo = useRef<HTMLParagraphElement>(null);
  const seloReservado = useRef<HTMLButtonElement>(null);
  const botaoAdicionar = useRef<HTMLButtonElement>(null);
  const idMotivo = useId();

  useEffect(() => {
    if (naSacola && acabouDeAdicionar.current) {
      acabouDeAdicionar.current = false;
      selo.current?.focus({ preventScroll: true });
    }
    // "Tirar" some junto com o livro: o foco vai para o botão que volta no lugar dele
    // ("Adicionar à sacola" ou, num livro reservado, o estado desligado).
    if (!naSacola && acabouDeTirar.current) {
      acabouDeTirar.current = false;
      (seloReservado.current ?? botaoAdicionar.current)?.focus({ preventScroll: true });
    }
  }, [naSacola]);

  return (
    <div
      className={
        reservado && !compacto
          ? "flex w-full flex-wrap items-center gap-x-4 gap-y-3"
          : "inline-flex flex-wrap items-center gap-2"
      }
    >
      {reservado ? (
        <>
          <button
            ref={seloReservado}
            type="button"
            aria-disabled
            aria-describedby={idMotivo}
            className="inline-flex h-12 cursor-not-allowed items-center rounded-m border border-borda bg-superficie-2 px-5 font-semibold whitespace-nowrap text-texto-3"
          >
            Reservado
          </button>
          <p id={idMotivo} className={compacto ? "sr-only" : "min-w-[14rem] flex-1 text-sm leading-5 text-texto-2"}>
            {naSacola ? "Está na sua sacola, mas foi separado para outra pessoa." : "Separado para outra pessoa."} Se a
            reserva não se confirmar, ele volta para a vitrine.
          </p>
        </>
      ) : (
        <div
          className={`relative inline-flex rounded-m transition-colors duration-[180ms] ease-marca ${
            naSacola ? "bg-verde-suave text-verde-acao" : "bg-verde-acao text-superficie"
          }`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {naSacola ? (
              <motion.p
                key="selo"
                ref={selo}
                tabIndex={-1}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={TROCA}
                className="inline-flex h-12 items-center gap-2 rounded-m px-5 font-semibold whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco"
              >
                <IconeCheck />
                Na sua sacola
              </motion.p>
            ) : (
              <motion.button
                key="botao"
                ref={botaoAdicionar}
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={TROCA}
                onClick={() => {
                  acabouDeAdicionar.current = true;
                  onAdicionar();
                }}
                className="pressionavel inline-flex h-12 items-center gap-2 rounded-m px-5 font-semibold whitespace-nowrap hover:bg-verde-acao-hover active:bg-verde-acao-hover"
              >
                <IconeSacola />
                Adicionar à sacola
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      )}

      {naSacola && onVerSacola && (
        <button
          type="button"
          onClick={onVerSacola}
          className="pressionavel inline-flex h-12 items-center rounded-m border border-borda bg-superficie px-4 font-semibold text-texto hover:bg-superficie-2"
        >
          Ver sacola
        </button>
      )}

      {naSacola && onRemover && (
        <button
          type="button"
          onClick={() => {
            acabouDeTirar.current = true;
            onRemover();
          }}
          aria-label="Tirar livro da sacola"
          className="inline-flex h-12 items-center rounded-m px-3 text-sm font-medium text-texto-3 hover:bg-superficie-2 hover:text-erro"
        >
          Tirar
        </button>
      )}
    </div>
  );
}
