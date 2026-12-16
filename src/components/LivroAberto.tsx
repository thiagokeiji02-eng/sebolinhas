"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatarPreco, separarEstado, type Livro } from "@/data/livros";
import { Capa } from "./Capa";
import { BotaoSacola } from "./BotaoSacola";
import { SeloEstado, SeloNovidade } from "./SeloEstado";
import { IconeFechar, IconeLivroAberto } from "./Icones";
import { ABRIR, EASE_MARCA } from "./movimento";

// O folheador mexe direto no DOM, então só carrega no navegador.
const Previa = dynamic(() => import("./Previa"), { ssr: false });

type Props = {
  livro: Livro;
  naSacola: boolean;
  onAdicionar: () => void;
  onFechar: () => void;
};

/**
 * A ficha do exemplar, num modal branco sobre a página. A capa chega voando da
 * estante (layoutId compartilhado); o resto só aparece com fade, para não
 * atrapalhar a medição do voo.
 */
export function LivroAberto({ livro, naSacola, onAdicionar, onFechar }: Props) {
  const [modo, setModo] = useState<"detalhes" | "previa">("detalhes");
  const botaoFechar = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    botaoFechar.current?.focus({ preventScroll: true });
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, []);

  useEffect(() => {
    const teclas = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (modo === "previa") setModo("detalhes");
      else onFechar();
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  }, [modo, onFechar]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-livro"
      data-lenis-prevent
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain"
    >
      <motion.div
        aria-hidden
        onClick={onFechar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={ABRIR}
        className="fixed inset-0 bg-tinta/55"
      />

      <div className="pointer-events-none relative flex min-h-full items-center justify-center px-4 py-6 md:px-8 md:py-12">
        <div className="pointer-events-auto relative w-full max-w-[1000px]">
          {/* Fundo do cartão separado do conteúdo: só ele faz fade, e a capa voa por cima. */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: EASE_MARCA } }}
            transition={ABRIR}
            className="absolute inset-0 rounded-g bg-superficie shadow-3"
          />

          <motion.button
            ref={botaoFechar}
            type="button"
            onClick={onFechar}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            className="pressionavel absolute top-3 right-3 z-10 inline-flex h-11 items-center gap-1.5 rounded-m px-3 font-medium text-texto hover:bg-superficie-2"
          >
            <IconeFechar />
            Fechar
          </motion.button>

          <div className="relative px-5 pt-16 pb-6 md:px-12 md:pt-14 md:pb-12">
            <AnimatePresence mode="popLayout" initial={false}>
              {modo === "detalhes" ? (
                <div
                  key="detalhes"
                  className="grid items-center gap-8 md:grid-cols-[auto_minmax(0,26rem)] md:gap-14"
                >
                  <Capa livro={livro} className="mx-auto aspect-[472/684] h-[min(44vh,380px)] md:h-[min(64vh,520px)]" />
                  <Detalhes
                    livro={livro}
                    naSacola={naSacola}
                    onAdicionar={onAdicionar}
                    onFolhear={() => setModo("previa")}
                  />
                </div>
              ) : (
                <div key="previa" className="flex w-full justify-center">
                  <Previa
                    livro={livro}
                    naSacola={naSacola}
                    onAdicionar={onAdicionar}
                    onVoltar={() => setModo("detalhes")}
                  />
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

const entrada = {
  oculto: { opacity: 0, x: 12 },
  visivel: { opacity: 1, x: 0 },
};

function Detalhes({
  livro,
  naSacola,
  onAdicionar,
  onFolhear,
}: {
  livro: Livro;
  naSacola: boolean;
  onAdicionar: () => void;
  onFolhear: () => void;
}) {
  const { descricao } = separarEstado(livro.estado);
  return (
    <motion.div
      initial="oculto"
      animate="visivel"
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ staggerChildren: 0.04, delayChildren: 0.12 }}
      className="text-left"
    >
      {livro.novidade && (
        <motion.div variants={entrada} transition={{ duration: 0.35, ease: EASE_MARCA }} className="mb-3">
          <SeloNovidade />
        </motion.div>
      )}
      <motion.h2
        id="titulo-livro"
        variants={entrada}
        transition={{ duration: 0.35, ease: EASE_MARCA }}
        className="titulo text-[32px] leading-10 md:text-[44px] md:leading-[52px]"
      >
        {livro.titulo}
      </motion.h2>
      <motion.p variants={entrada} transition={{ duration: 0.35, ease: EASE_MARCA }} className="mt-2 text-lg text-texto-2">
        {livro.autor}
      </motion.p>

      <motion.p
        variants={entrada}
        transition={{ duration: 0.35, ease: EASE_MARCA }}
        className="mt-6 text-[28px] leading-9 font-semibold tabular-nums"
      >
        {formatarPreco(livro.preco)}
      </motion.p>

      <motion.div variants={entrada} transition={{ duration: 0.35, ease: EASE_MARCA }} className="mt-4 rounded-m bg-superficie-2 p-4">
        <SeloEstado estado={livro.estado} />
        {descricao && <p className="mt-2 text-texto-2">{descricao}</p>}
      </motion.div>

      <motion.dl
        variants={entrada}
        transition={{ duration: 0.35, ease: EASE_MARCA }}
        className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 border-t border-borda text-sm"
      >
        <dt className="border-b border-borda py-2.5 text-texto-3">Editora</dt>
        <dd className="border-b border-borda py-2.5">{livro.editora}</dd>
        <dt className="py-2.5 text-texto-3">Ano</dt>
        <dd className="py-2.5 tabular-nums">{livro.ano}</dd>
      </motion.dl>

      <motion.div variants={entrada} transition={{ duration: 0.35, ease: EASE_MARCA }} className="mt-8 flex flex-wrap gap-3">
        <BotaoSacola naSacola={naSacola} onAdicionar={onAdicionar} />
        <button
          type="button"
          onClick={onFolhear}
          className="pressionavel inline-flex h-12 items-center gap-2 rounded-m border-[1.5px] border-verde-acao bg-superficie px-5 font-semibold text-verde-acao hover:bg-verde-suave"
        >
          <IconeLivroAberto />
          Folhear o livro
        </button>
      </motion.div>
    </motion.div>
  );
}
