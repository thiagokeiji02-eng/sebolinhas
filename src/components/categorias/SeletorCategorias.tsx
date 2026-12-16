"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { linkAcervo, type Genero, type Idade } from "@/data/categorias";
import { IconeSeta } from "../Icones";
import { EASE_MARCA } from "../movimento";
import { Broto } from "./Broto";
import { PilhaCapas } from "./PilhaCapas";
import "./categorias.css";

export type ItemGenero = { slug: Genero; nome: string; texto: string; total: number; capas: string[] };
export type ItemIdade = { slug: Idade; nome: string; texto: string; faixa: string; total: number };

/** Quantos gêneros aparecem antes do "Ver todos". */
const VISIVEIS = 8;

const ABAS = [
  { chave: "genero", rotulo: "Tipo de história" },
  { chave: "idade", rotulo: "Idade do leitor" },
] as const;
type Aba = (typeof ABAS)[number]["chave"];

/** Pílula que desliza entre as abas: mola sem quique. */
const MOLA = { type: "spring", bounce: 0, duration: 0.4 } as const;

const painel: Variants = {
  oculto: { opacity: 0 },
  visivel: { opacity: 1, transition: { duration: 0.2, ease: EASE_MARCA, staggerChildren: 0.04 } },
  saida: { opacity: 0, transition: { duration: 0.12, ease: EASE_MARCA } },
};
const item: Variants = {
  oculto: { opacity: 0, y: 12 },
  visivel: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_MARCA } },
};

function livrosTexto(total: number) {
  return total === 1 ? "1 livro" : `${total} livros`;
}

export function SeletorCategorias({ generos, idades }: { generos: ItemGenero[]; idades: ItemIdade[] }) {
  const [aba, setAba] = useState<Aba>("genero");
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function teclado(e: KeyboardEvent<HTMLDivElement>) {
    const atual = ABAS.findIndex((a) => a.chave === aba);
    let prox = atual;
    if (e.key === "ArrowRight") prox = (atual + 1) % ABAS.length;
    else if (e.key === "ArrowLeft") prox = (atual - 1 + ABAS.length) % ABAS.length;
    else if (e.key === "Home") prox = 0;
    else if (e.key === "End") prox = ABAS.length - 1;
    else return;
    e.preventDefault();
    setAba(ABAS[prox].chave);
    refs.current[prox]?.focus();
  }

  return (
    <div className="mt-8">
      <div
        role="tablist"
        aria-label="Escolher categorias por"
        onKeyDown={teclado}
        className="flex w-full rounded-pilula border border-borda bg-superficie p-1 sm:inline-flex sm:w-auto"
      >
        {ABAS.map((a, i) => {
          const ativa = a.chave === aba;
          return (
            <button
              key={a.chave}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-aba-${a.chave}`}
              aria-selected={ativa}
              aria-controls={`${base}-painel-${a.chave}`}
              tabIndex={ativa ? 0 : -1}
              onClick={() => setAba(a.chave)}
              className={`relative h-[52px] flex-1 rounded-pilula sm:h-12 px-5 text-base font-semibold whitespace-nowrap transition-colors duration-200 ease-(--ease-marca) sm:flex-none sm:px-7 ${
                ativa ? "text-superficie" : "text-texto-2 hover:text-texto"
              }`}
            >
              {ativa && (
                <motion.span
                  layoutId={`${base}-pilula`}
                  transition={MOLA}
                  className="absolute inset-0 rounded-pilula bg-verde-acao"
                  aria-hidden
                />
              )}
              <span className="relative">{a.rotulo}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={aba}
          role="tabpanel"
          id={`${base}-painel-${aba}`}
          aria-labelledby={`${base}-aba-${aba}`}
          variants={painel}
          initial="oculto"
          whileInView="visivel"
          exit="saida"
          viewport={{ once: true, amount: 0.1 }}
          className="mt-6 md:mt-8"
        >
          {aba === "genero" ? <PainelGeneros generos={generos} /> : <PainelIdades idades={idades} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- Tipo de história ---------- */

const GRADE_GENEROS = "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:gap-6";

function PainelGeneros({ generos }: { generos: ItemGenero[] }) {
  const [todos, setTodos] = useState(false);
  const reduzir = useReducedMotion();
  const idResto = useId();
  const listaResto = useRef<HTMLUListElement>(null);
  // Ao abrir "Ver todos", o foco vai para o primeiro gênero novo (que vem antes do
  // botão no DOM e na tela), e ele é trazido para a área visível.
  const focarNovo = useRef(false);

  useEffect(() => {
    if (!todos || !focarNovo.current) return;
    focarNovo.current = false;
    const lista = listaResto.current;
    const alvo = lista?.querySelector<HTMLElement>("a[href]") ?? lista;
    alvo?.focus({ preventScroll: true });
  }, [todos]);

  /** Depois que a lista terminou de abrir, mostra o primeiro gênero novo na tela. */
  const mostrarNovo = () => {
    const alvo = listaResto.current?.querySelector<HTMLElement>("li");
    if (!alvo) return;
    const caixa = alvo.getBoundingClientRect();
    const topoLivre = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--altura-cabecalho")) || 72;
    if (caixa.top >= topoLivre && caixa.bottom <= window.innerHeight) return;
    window.scrollTo({
      top: window.scrollY + caixa.top - topoLivre - 16,
      behavior: reduzir ? "auto" : "smooth",
    });
  };
  const primeiros = generos.slice(0, VISIVEIS);
  const resto = generos.slice(VISIVEIS);

  return (
    <>
      <ul className={GRADE_GENEROS}>
        {primeiros.map((g) => (
          <motion.li key={g.slug} variants={item}>
            <CartaoGenero genero={g} />
          </motion.li>
        ))}
      </ul>

      <AnimatePresence initial={false}>
        {todos && resto.length > 0 && (
          <motion.div
            key="resto"
            id={idResto}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduzir ? 0 : 0.45, ease: EASE_MARCA }}
            onAnimationComplete={(def) => {
              if (typeof def === "object" && def !== null && "height" in def && def.height === "auto") mostrarNovo();
            }}
            className="overflow-hidden"
          >
            <motion.ul
              ref={listaResto}
              tabIndex={-1}
              aria-label="Mais gêneros"
              className={`${GRADE_GENEROS} pt-3 pb-1 outline-none md:pt-4 lg:pt-6`}
              initial="oculto"
              animate="visivel"
              variants={{ oculto: {}, visivel: { transition: { staggerChildren: 0.04, delayChildren: 0.08 } } }}
            >
              {resto.map((g) => (
                <motion.li key={g.slug} variants={item}>
                  <CartaoGenero genero={g} />
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>

      {resto.length > 0 && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            aria-expanded={todos}
            aria-controls={idResto}
            onClick={() => {
              focarNovo.current = !todos;
              setTodos(!todos);
            }}
            className="pressionavel inline-flex h-12 w-full items-center justify-center gap-2 rounded-m border border-borda-campo bg-superficie px-5 font-semibold text-verde-acao hover:border-verde-acao sm:w-auto"
          >
            {todos ? "Mostrar menos gêneros" : `Ver todos os ${generos.length} gêneros`}
            <svg
              viewBox="0 0 24 24"
              width={20}
              height={20}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className={`transition-transform duration-300 ease-(--ease-marca) motion-reduce:transition-none ${todos ? "rotate-180" : ""}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}

function CartaoGenero({ genero: g }: { genero: ItemGenero }) {
  const conteudo = (
    <>
      <PilhaCapas capas={g.capas} tamanhos="(min-width: 1024px) 110px, (min-width: 768px) 100px, 70px" />
      <span className="titulo mt-3 block text-lg leading-6 text-texto lg:mt-4 lg:text-xl lg:leading-7">{g.nome}</span>
      <span className="mt-1 hidden text-sm text-texto-2 md:block">{g.texto}</span>
      {g.total > 0 ? (
        <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-semibold text-verde-acao md:pt-3">
          <span className="hidden md:inline">Ver&nbsp;</span>
          {livrosTexto(g.total)}
          <IconeSeta width={16} height={16} className="cat-seta" />
        </span>
      ) : (
        <span className="mt-auto pt-2 text-sm font-semibold text-texto-3 md:pt-3">Em breve</span>
      )}
    </>
  );

  const caixa = "flex h-full flex-col rounded-g border border-borda bg-superficie p-3 md:p-4 lg:p-5";

  if (g.total === 0) return <div className={caixa}>{conteudo}</div>;
  return (
    <Link href={linkAcervo({ genero: g.slug })} className={`elevavel cat-cartao ${caixa}`}>
      {conteudo}
    </Link>
  );
}

/* ---------- Idade do leitor ---------- */

function PainelIdades({ idades }: { idades: ItemIdade[] }) {
  return (
    <ul className="overflow-hidden rounded-g border border-borda bg-superficie lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent">
      {idades.map((faixa, i) => (
        <motion.li key={faixa.slug} variants={item} className="border-borda not-last:border-b lg:border-0">
          <CartaoIdade faixa={faixa} fase={i as 0 | 1 | 2 | 3} />
        </motion.li>
      ))}
    </ul>
  );
}

function CartaoIdade({ faixa, fase }: { faixa: ItemIdade; fase: 0 | 1 | 2 | 3 }) {
  const conteudo = (
    <>
      {/* Celular: o broto à esquerda, crescendo degrau a degrau. Computador: no alto do cartão, numa régua. */}
      <span className="flex w-11 flex-none items-end justify-center lg:h-40 lg:w-full lg:rounded-m lg:bg-superficie-2 lg:pb-3">
        <Broto fase={fase} atraso={fase * 0.12} className="h-16 w-auto lg:h-32" />
      </span>

      <span className="flex min-w-0 flex-1 flex-col lg:mt-4">
        <span className="titulo text-xl leading-7">{faixa.nome}</span>
        <span className="text-sm text-texto-3 lg:mt-0.5">{faixa.faixa}</span>
        <span className="mt-1 hidden text-sm text-texto-2 lg:block">{faixa.texto}</span>
      </span>

      {faixa.total > 0 ? (
        <span className="flex flex-none items-center gap-1 text-sm font-semibold text-verde-acao lg:mt-auto lg:pt-3">
          <span className="hidden lg:inline">Ver&nbsp;</span>
          {livrosTexto(faixa.total)}
          <IconeSeta width={16} height={16} className="cat-seta" />
        </span>
      ) : (
        <span className="flex-none text-sm font-semibold text-texto-3 lg:mt-auto lg:pt-3">Em breve</span>
      )}
    </>
  );

  const caixa =
    "flex min-h-[88px] items-center gap-4 px-4 py-3 lg:h-full lg:flex-col lg:items-start lg:gap-0 lg:rounded-g lg:border lg:border-borda lg:bg-superficie lg:p-5";

  if (faixa.total === 0) return <div className={caixa}>{conteudo}</div>;
  return (
    <Link
      href={linkAcervo({ idade: faixa.slug })}
      className={`cat-cartao ${caixa} focus-visible:-outline-offset-2 lg:focus-visible:outline-offset-2 transition-colors duration-150 ease-(--ease-marca) hover:bg-superficie-2 lg:hover:bg-superficie lg:elevavel`}
    >
      {conteudo}
    </Link>
  );
}
