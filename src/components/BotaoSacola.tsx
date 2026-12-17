"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconeCheck, IconeSacola } from "./Icones";
import { EASE_MARCA } from "./movimento";

const TROCA = { duration: 0.18, ease: EASE_MARCA };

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

  return (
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
  );
}
