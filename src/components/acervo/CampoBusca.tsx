"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useId, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { tipoDaLista } from "@/data/categorias";
import { formatarPrecoLivro, type Livro } from "@/data/livros";
import { autorNaVitrine } from "@/lib/autor";
import { sugerir, type CategoriaSugerida } from "@/lib/busca";
import { capaRecortada, imagemPronta } from "@/lib/fotos";
import { linkLivro } from "@/lib/linkLivro";
import { IconeLupa } from "../Icones";
import { SeloReservado } from "../SeloEstado";
import { EASE_MARCA } from "../movimento";

/** Nome do primeiro grupo das sugestões, conforme o que foi achado. */
const ROTULO_ACHADOS = { livros: "Livros", hq: "HQs", ambos: "Livros e HQs" };

type Opcao =
  | { tipo: "livro"; livro: Livro }
  | { tipo: "autor"; autor: string }
  | { tipo: "categoria"; categoria: CategoriaSugerida };

type Props = {
  livros: Livro[];
  valor: string;
  onValor: (texto: string) => void;
  /** Enter sem sugestão escolhida. */
  onEnviar: (texto: string) => void;
  /** Logo antes de ir para a página do livro escolhido. */
  onEscolherLivro?: () => void;
  onEscolherAutor: (autor: string) => void;
  onEscolherCategoria: (categoria: CategoriaSugerida) => void;
  rotulo?: string;
  placeholder?: string;
  className?: string;
};

/**
 * Campo de busca com sugestões enquanto digita (a partir da 2ª letra): até 3 livros,
 * 2 autores e 2 categorias, ignorando acentos. Combobox acessível: setas, Enter e Esc. Cada livro é um link
 * para a página dele.
 * Usado no cabeçalho da página inicial e no topo do acervo.
 */
export function CampoBusca({
  livros,
  valor,
  onValor,
  onEnviar,
  onEscolherLivro,
  onEscolherAutor,
  onEscolherCategoria,
  rotulo = "Buscar no acervo",
  placeholder = "Título, autor ou editora",
  className = "",
}: Props) {
  const router = useRouter();
  const id = useId();
  const idLista = `${id}-lista`;
  const [focado, setFocado] = useState(false);
  const [fechado, setFechado] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const termo = useDeferredValue(valor);

  const sugestoes = useMemo(() => sugerir(livros, termo), [livros, termo]);
  const opcoes = useMemo<Opcao[]>(
    () => [
      ...sugestoes.livros.map((livro) => ({ tipo: "livro", livro }) as const),
      ...sugestoes.autores.map((autor) => ({ tipo: "autor", autor }) as const),
      ...sugestoes.categorias.map((categoria) => ({ tipo: "categoria", categoria }) as const),
    ],
    [sugestoes],
  );

  const aberto = focado && !fechado && opcoes.length > 0;
  const indiceAtivo = aberto && ativo < opcoes.length ? ativo : -1;

  const fechar = () => {
    setFechado(true);
    setAtivo(-1);
  };
  const escolher = (o: Opcao) => {
    fechar();
    if (o.tipo === "livro") {
      onEscolherLivro?.();
      router.push(linkLivro(o.livro));
    } else if (o.tipo === "autor") onEscolherAutor(o.autor);
    else onEscolherCategoria(o.categoria);
  };

  const idOpcao = (i: number) => `${id}-op-${i}`;
  let contador = -1;
  const grupo = (titulo: string, filhos: ReactNode) => (
    <div role="group" aria-label={titulo} className="py-1">
      <p aria-hidden className="px-3 pt-2 pb-1 text-[13px] font-medium text-texto-3">
        {titulo}
      </p>
      {filhos}
    </div>
  );
  const item = (o: Opcao, conteudo: ReactNode) => {
    contador += 1;
    const i = contador;
    const comum = {
      id: idOpcao(i),
      role: "option",
      "aria-selected": i === indiceAtivo,
      onMouseMove: () => setAtivo(i),
      className: `flex min-h-11 cursor-pointer items-center gap-3 rounded-p px-3 py-1.5 ${
        i === indiceAtivo ? "bg-superficie-2" : ""
      }`,
    };
    if (o.tipo === "livro") {
      return (
        <Link
          key={comum.id}
          {...comum}
          href={linkLivro(o.livro)}
          tabIndex={-1}
          // Sem isso o campo perderia o foco e a lista sumiria antes do clique.
          onMouseDown={(e) => e.preventDefault()}
          onNavigate={() => {
            fechar();
            onEscolherLivro?.();
          }}
        >
          {conteudo}
        </Link>
      );
    }
    return (
      <div
        key={comum.id}
        {...comum}
        // mousedown: escolhe antes de o campo perder o foco.
        onMouseDown={(e) => {
          e.preventDefault();
          escolher(o);
        }}
      >
        {conteudo}
      </div>
    );
  };

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (indiceAtivo >= 0) escolher(opcoes[indiceAtivo]);
        else {
          setFechado(true);
          onEnviar(valor);
        }
      }}
      className={`relative w-full ${className}`}
    >
      <label htmlFor={`${id}-campo`} className="sr-only">
        {rotulo}
      </label>
      <IconeLupa className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-texto-2" />
      <input
        id={`${id}-campo`}
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={aberto}
        aria-controls={idLista}
        aria-activedescendant={indiceAtivo >= 0 ? idOpcao(indiceAtivo) : undefined}
        value={valor}
        maxLength={120}
        onChange={(e) => {
          onValor(e.target.value);
          setFechado(false);
          setAtivo(-1);
        }}
        onFocus={() => setFocado(true)}
        onBlur={() => {
          setFocado(false);
          setAtivo(-1);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            if (opcoes.length === 0) return;
            e.preventDefault();
            if (!aberto) {
              setFechado(false);
              setAtivo(e.key === "ArrowDown" ? 0 : opcoes.length - 1);
              return;
            }
            const passo = e.key === "ArrowDown" ? 1 : -1;
            // Cicla entre as opções e o próprio campo (-1).
            setAtivo((a) => {
              const n = opcoes.length;
              return ((a + 1 + passo + n + 1) % (n + 1)) - 1;
            });
          } else if (e.key === "Escape") {
            if (aberto) {
              e.preventDefault();
              e.stopPropagation();
              setFechado(true);
              setAtivo(-1);
            }
          }
        }}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className="h-12 w-full rounded-m border border-borda-campo bg-superficie pr-4 pl-11 text-texto transition-[border-color] duration-150 ease-marca placeholder:text-texto-3 hover:border-texto-2"
      />

      <AnimatePresence>
        {aberto && (
          <motion.div
            id={idLista}
            role="listbox"
            aria-label="Sugestões"
            data-lenis-prevent
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1, ease: EASE_MARCA } }}
            transition={{ duration: 0.15, ease: EASE_MARCA }}
            className="absolute inset-x-0 top-[calc(100%+6px)] z-40 max-h-[min(70vh,480px)] overflow-y-auto overscroll-contain rounded-m border border-borda bg-superficie p-1.5 text-left shadow-2"
          >
            {sugestoes.livros.length > 0 &&
              grupo(
                ROTULO_ACHADOS[tipoDaLista(sugestoes.livros) ?? "ambos"],
                sugestoes.livros.map((livro) =>
                  item(
                    { tipo: "livro", livro },
                    <>
                      <span className="relative h-[46px] w-8 shrink-0 overflow-hidden rounded-p bg-superficie-2">
                        <Image
                          src={capaRecortada(livro)}
                          alt=""
                          fill
                          sizes="32px"
                          unoptimized={imagemPronta(capaRecortada(livro))}
                          className="object-cover"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 leading-5 font-medium text-texto">{livro.titulo}</span>
                        <span className="block truncate text-sm text-texto-2">{autorNaVitrine(livro) ?? livro.editora}</span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end">
                        <span className="font-semibold tabular-nums">{formatarPrecoLivro(livro.preco)}</span>
                        {livro.reservado && <SeloReservado />}
                      </span>
                    </>,
                  ),
                ),
              )}
            {sugestoes.autores.length > 0 &&
              grupo(
                "Autores",
                sugestoes.autores.map((autor) =>
                  item(
                    { tipo: "autor", autor },
                    <>
                      <IconePessoa className="shrink-0 text-texto-3" />
                      <span className="min-w-0 flex-1 truncate text-texto">{autor}</span>
                    </>,
                  ),
                ),
              )}
            {sugestoes.categorias.length > 0 &&
              grupo(
                "Categorias",
                sugestoes.categorias.map((categoria) =>
                  item(
                    { tipo: "categoria", categoria },
                    <>
                      <IconeEtiqueta className="shrink-0 text-texto-3" />
                      <span className="min-w-0 flex-1 truncate text-texto">{categoria.nome}</span>
                      <span className="shrink-0 text-sm text-texto-3">
                        {categoria.tipo === "genero" ? "Gênero" : "Idade"}
                      </span>
                    </>,
                  ),
                ),
              )}
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

function IconePessoa({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

function IconeEtiqueta({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z" />
      <circle cx="8" cy="8" r="1.5" />
    </svg>
  );
}
