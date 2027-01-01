"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { formatarPrecoLivro, slugSaga, type Livro } from "@/data/livros";
import { autorNaVitrine } from "@/lib/autor";
import { linkLivro } from "@/lib/linkLivro";
import { Capa } from "../Capa";
import { SeloEstado, SeloReservado } from "../SeloEstado";
import { EASE_MARCA } from "../movimento";

type Props = {
  livros: Livro[];
  sagasValidas?: Set<string>;
};

/*
  Grade do acervo, sem linhas nem bordas: só o espaço organiza.
  2 por linha no celular, 3–4 no tablet, 4 com a coluna de filtros, 5 no notebook, 6 em telas largas.
  Ao filtrar: quem fica desliza para o novo lugar (layout="position"), quem sai some em 0,12 s
  e quem entra aparece com fade. Com "reduzir movimento", o MotionConfig deixa só o fade.
*/
export function GradeLivros({ livros, sagasValidas }: Props) {
  return (
    <ul className="relative grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6 md:gap-y-10 xl:grid-cols-5 min-[87.5rem]:grid-cols-6">
      <AnimatePresence mode="popLayout" initial={false}>
        {livros.map((livro, i) => (
          <motion.li
            key={livro.id}
            layout="position"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_MARCA } }}
            transition={{ layout: { duration: 0.24, ease: EASE_MARCA }, opacity: { duration: 0.18, ease: EASE_MARCA } }}
            className="flex min-w-0"
          >
            <LivroNaGrade livro={livro} indice={i} sagasValidas={sagasValidas} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

function LivroNaGrade({ livro, indice, sagasValidas }: { livro: Livro; indice: number; sagasValidas?: Set<string> }) {
  const autor = autorNaVitrine(livro);
  const mostrarSaga = Boolean(livro.saga && sagasValidas?.has(slugSaga(livro.saga)));
  return (
    <Link
      href={linkLivro(livro)}
      data-livro={livro.id}
      data-indice={indice}
      className="livro-grade group flex h-full w-full flex-col rounded-m text-left"
    >
      <span className="relative block w-full pt-4">
        {livro.novidade && (
          <span aria-hidden className="absolute top-1 left-1/2 size-1.5 -translate-x-1/2 rounded-pilula bg-cobre" />
        )}
        <span className="capa-grade block aspect-[472/684] w-full rounded-p">
          <Capa
            livro={livro}
            imediata={indice < 4}
            className="h-full w-full"
            tamanhos="(min-width: 1024px) 200px, (min-width: 640px) 30vw, 46vw"
          />
        </span>
      </span>
      <span className="mt-3 flex w-full flex-1 flex-col">
        <span className="line-clamp-2 text-[15px] leading-5 font-medium text-texto">{livro.titulo}</span>
        {autor && <span className="mt-1 truncate text-sm text-texto-2">{autor}</span>}
        {mostrarSaga && (
          <span className="mt-1 truncate text-xs font-medium text-verde-acao">{livro.saga}</span>
        )}
        {/* 6 px entre os selos: "Reservado" e "Bom" cabem lado a lado na coluna mais estreita (150 px). */}
        <span className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {livro.reservado && <SeloReservado />}
          <SeloEstado estado={livro.estado} icone />
          {livro.novidade && <span className="sr-only">Chegou agora.</span>}
        </span>
        <span className="mt-auto pt-2 text-[17px] leading-6 font-semibold tabular-nums">
          {formatarPrecoLivro(livro.preco)}
        </span>
      </span>
    </Link>
  );
}
