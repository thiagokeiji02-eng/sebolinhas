"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatarPreco, type Livro } from "@/data/livros";
import { Capa } from "./Capa";
import { BotaoSacola } from "./BotaoSacola";

// O folheador mexe direto no DOM, então só carrega no navegador.
const Previa = dynamic(() => import("./Previa"), { ssr: false });

type Props = {
  livro: Livro;
  naSacola: boolean;
  onAdicionar: () => void;
  onFechar: () => void;
};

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
    <div role="dialog" aria-modal="true" aria-labelledby="titulo-livro" className="fixed inset-0 z-50 overflow-y-auto">
      <motion.div
        aria-hidden
        onClick={onFechar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 bg-sombra/85 backdrop-blur-md"
      />

      <motion.button
        ref={botaoFechar}
        type="button"
        onClick={onFechar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed top-4 right-4 z-10 rounded-full px-4 py-2 text-papel/80 transition hover:bg-papel/10 hover:text-papel"
      >
        Fechar
      </motion.button>

      <div className="pointer-events-none relative flex min-h-full items-center justify-center px-4 py-20">
        <AnimatePresence mode="popLayout" initial={false}>
          {modo === "detalhes" ? (
            <div
              key="detalhes"
              className="pointer-events-auto grid items-center gap-10 md:grid-cols-[auto_minmax(0,24rem)] md:gap-16"
            >
              <Capa
                livro={livro}
                className="mx-auto aspect-[472/684] h-[min(46vh,400px)] shadow-[0_40px_60px_-20px_rgb(0_0_0/0.8)] md:h-[min(68vh,540px)]"
              />
              <Detalhes livro={livro} naSacola={naSacola} onAdicionar={onAdicionar} onFolhear={() => setModo("previa")} />
            </div>
          ) : (
            <div key="previa" className="pointer-events-auto flex w-full justify-center">
              <Previa livro={livro} naSacola={naSacola} onAdicionar={onAdicionar} onVoltar={() => setModo("detalhes")} />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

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
  return (
    <motion.div
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0, transition: { delay: 0.18, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] } }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      className="text-center md:text-left"
    >
      <h2 id="titulo-livro" className="font-serif text-4xl leading-tight md:text-5xl">
        {livro.titulo}
      </h2>
      <p className="mt-2 text-lg text-papel/70">{livro.autor}</p>

      <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-left text-papel/85">
        <dt className="text-papel/50">Editora</dt>
        <dd>{livro.editora}</dd>
        <dt className="text-papel/50">Ano</dt>
        <dd>{livro.ano}</dd>
        <dt className="text-papel/50">Estado</dt>
        <dd>{livro.estado}</dd>
      </dl>

      <p className="mt-6 -rotate-2 font-lapis text-4xl font-light">{formatarPreco(livro.preco)}</p>

      <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
        <button
          type="button"
          onClick={onFolhear}
          className="rounded-full border border-latao/70 px-5 py-2.5 text-papel transition hover:border-latao hover:bg-latao/10"
        >
          Folhear as primeiras páginas
        </button>
        <BotaoSacola naSacola={naSacola} onAdicionar={onAdicionar} />
      </div>
    </motion.div>
  );
}
