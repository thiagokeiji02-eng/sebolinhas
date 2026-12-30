"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Livro } from "@/data/livros";
import { IconeSeta } from "../Icones";
import { useSacolaUi } from "../SacolaGaveta";
import { useFocoAoChegar } from "./chegada";

/** Livro vendido ou endereço incompleto. */
export function LivroForaDaEstante({ livros }: { livros: Livro[] }) {
  const { registrarCatalogo } = useSacolaUi();
  useEffect(() => registrarCatalogo(livros), [livros, registrarCatalogo]);
  const caixa = useRef<HTMLDivElement>(null);
  useFocoAoChegar(caixa);

  return (
    <div
      ref={caixa}
      tabIndex={-1}
      role="group"
      aria-labelledby="titulo-fora"
      className="mx-auto w-full max-w-[640px] py-12 outline-none md:py-20"
    >
      <h1 id="titulo-fora" className="titulo text-[48px] leading-[0.98] md:text-[64px]">
        este livro não está mais na estante
      </h1>
      <p className="mt-4 text-lg leading-7 text-texto-2">
        Ele pode ter sido vendido, ou o endereço veio incompleto. Cada exemplar aqui é único, mas tem muito livro
        esperando leitor.
      </p>
      <Link
        href="/acervo"
        className="pressionavel mt-8 inline-flex min-h-12 items-center gap-2 rounded-m bg-verde-acao px-5 py-3 font-semibold text-superficie hover:bg-verde-acao-hover"
      >
        Ver o acervo completo
        <IconeSeta />
      </Link>
    </div>
  );
}
