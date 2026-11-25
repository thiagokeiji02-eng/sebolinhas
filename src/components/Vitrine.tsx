"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import type { Livro } from "@/data/livros";
import { Estante } from "./Estante";
import { LivroAberto } from "./LivroAberto";

export function Vitrine({ livros }: { livros: Livro[] }) {
  const [aberto, setAberto] = useState<Livro | null>(null);
  const [sacola, setSacola] = useState<string[]>([]);
  const origem = useRef<HTMLButtonElement | null>(null);

  const abrir = useCallback((livro: Livro, botao: HTMLButtonElement) => {
    origem.current = botao;
    setAberto(livro);
  }, []);

  const fechar = useCallback(() => {
    setAberto(null);
    // Devolve o foco ao livro na estante, para quem navega pelo teclado.
    requestAnimationFrame(() => origem.current?.focus({ preventScroll: true }));
  }, []);

  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-baseline justify-between px-6 pt-6">
        <p className="font-serif text-3xl italic">Sebo</p>
        <p className="text-papel/75" aria-live="polite">
          Sacola ({sacola.length})
        </p>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 pt-10 pb-16 md:pt-4">
        <div className="mb-10 max-w-xl md:mb-6">
          <h1 className="font-serif text-4xl leading-[1.1] md:text-5xl">Passe o olho pela estante.</h1>
          <p className="mt-4 text-lg leading-relaxed text-papel/70">
            Cada livro aqui foi fotografado por nós, do jeito que está. Abra um e folheie as primeiras páginas
            antes de levar.
          </p>
        </div>

        <Estante livros={livros} abertoId={aberto?.id ?? null} onAbrir={abrir} />
      </main>

      <AnimatePresence>
        {aberto && (
          <LivroAberto
            key={aberto.id}
            livro={aberto}
            naSacola={sacola.includes(aberto.id)}
            onAdicionar={() => setSacola((s) => (s.includes(aberto.id) ? s : [...s, aberto.id]))}
            onFechar={fechar}
          />
        )}
      </AnimatePresence>
    </>
  );
}
