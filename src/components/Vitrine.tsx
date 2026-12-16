"use client";

import { useCallback, useDeferredValue, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import type { Livro } from "@/data/livros";
import { Cabecalho } from "./Cabecalho";
import { Estante } from "./Estante";
import { LivroAberto } from "./LivroAberto";
import { Simbolo } from "./Logo";
import { Revelar } from "./Revelar";
import { RolagemSuave } from "./RolagemSuave";

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

type Props = {
  livros: Livro[];
  /** Abertura, acima da estante. */
  abertura: ReactNode;
  /** Seções fixas abaixo da estante (categorias, quem está por trás, etc.). */
  children: ReactNode;
  rodape: ReactNode;
};

/**
 * A loja: guarda o estado compartilhado (sacola, busca e livro aberto) e monta a página.
 * MotionConfig reducedMotion="user": com prefers-reduced-motion, o Motion tira
 * deslocamentos e escalas e mantém só os fades.
 */
export function Vitrine({ livros, abertura, children, rodape }: Props) {
  const [aberto, setAberto] = useState<Livro | null>(null);
  const [sacola, setSacola] = useState<string[]>([]);
  const [busca, setBusca] = useState("");
  const buscaAdiada = useDeferredValue(busca);
  const origem = useRef<HTMLButtonElement | null>(null);

  const visiveis = useMemo(() => {
    const termo = normalizar(buscaAdiada);
    if (!termo) return livros;
    return livros.filter((l) => normalizar(`${l.titulo} ${l.autor}`).includes(termo));
  }, [livros, buscaAdiada]);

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
    <MotionConfig reducedMotion="user">
      <RolagemSuave />
      <Cabecalho busca={busca} onBusca={setBusca} itensNaSacola={sacola.length} />

      <main className="flex-1">
        {abertura}

        {/* 3. Chegaram ao acervo: a estante com lupa. */}
        <section id="acervo" aria-labelledby="titulo-acervo" className="mx-auto w-full max-w-[1200px] px-4 py-12 md:px-8 md:py-16 lg:px-12">
          <Revelar>
            <p className="sobretitulo text-verde-acao">Acervo</p>
            <h2 id="titulo-acervo" className="titulo mt-3 text-[26px] leading-[34px] md:text-[32px] md:leading-10">
              Chegaram ao acervo.
            </h2>
            <p className="mt-3 max-w-[640px] text-lg leading-7 text-texto-2">
              Passe o olho pela estante. Abra um livro para ver o estado do exemplar e folhear as primeiras páginas
              antes de levar.
            </p>
          </Revelar>

          <Revelar className="mt-8 overflow-hidden rounded-g border border-borda bg-superficie px-6 pt-8 pb-4 shadow-1 md:pt-6">
            {visiveis.length > 0 ? (
              <Estante key={buscaAdiada} livros={visiveis} abertoId={aberto?.id ?? null} onAbrir={abrir} />
            ) : (
              <div className="flex flex-col items-center py-12 text-center" role="status">
                <Simbolo className="h-16 w-auto" />
                <p className="mt-4 text-lg">Não encontrei esse título no acervo.</p>
                <a
                  href="#convite"
                  className="mt-2 inline-flex min-h-11 items-center font-medium text-verde-acao underline underline-offset-4"
                >
                  Me conta qual livro você procura
                </a>
              </div>
            )}
          </Revelar>
        </section>

        {children}
      </main>

      {rodape}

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
    </MotionConfig>
  );
}
