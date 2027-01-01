"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { contarItens, TIPOS, type Tipo } from "@/data/categorias";
import type Lenis from "lenis";
import { IconeSeta } from "../Icones";
import { EASE_MARCA } from "../movimento";
import { ouvirLenis } from "../RolagemSuave";
import { PilhaCapas } from "./PilhaCapas";
import "./categorias.css";

/** Um cartão: a parte inteira, um gênero ou uma série. `tipo` é null só quando ele mistura livros e HQs. */
export type ItemCartao = { href: string; nome: string; texto?: string; total: number; tipo: Tipo | null; capas: string[] };

/** Quantos cartões aparecem antes do "Ver todos". */
const VISIVEIS = 8;

export type Aba = "todos" | Tipo;
const ABAS: { chave: Aba; rotulo: string }[] = [
  { chave: "todos", rotulo: "Todos" },
  ...TIPOS.map((t) => ({ chave: t.slug, rotulo: t.nome })),
];

const TEXTOS: Record<Aba, { verTodos: string; verMenos: string; resto: string }> = {
  todos: { verTodos: "Ver todos os gêneros e séries", verMenos: "Mostrar menos", resto: "Mais gêneros e séries" },
  livros: { verTodos: "Ver todos os gêneros", verMenos: "Mostrar menos gêneros", resto: "Mais gêneros" },
  hq: { verTodos: "Ver todas as séries", verMenos: "Mostrar menos séries", resto: "Mais séries" },
};

/** Pílula que desliza entre as abas: mola sem quique. */
const MOLA = { type: "spring", bounce: 0, duration: 0.4 } as const;

const painel: Variants = {
  oculto: { opacity: 0 },
  visivel: { opacity: 1, transition: { duration: 0.28, ease: EASE_MARCA, staggerChildren: 0.03 } },
  saida: { opacity: 0, transition: { duration: 0.12, ease: EASE_MARCA } },
};
const item: Variants = {
  oculto: { opacity: 0, y: 8 },
  visivel: { opacity: 1, y: 0, transition: { duration: 0.28, ease: EASE_MARCA } },
};

export function SeletorCategorias({ cartoes }: { cartoes: Record<Aba, ItemCartao[]> }) {
  // Sem nenhum item de um tipo (só livros no acervo, por exemplo), a aba dele não aparece.
  const abas = ABAS.filter((a) => a.chave === "todos" || cartoes[a.chave].length > 0);
  const [escolhida, setEscolhida] = useState<Aba>("todos");
  const aba = (abas.find((a) => a.chave === escolhida) ?? abas[0]).chave;
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function teclado(e: KeyboardEvent<HTMLDivElement>) {
    const atual = abas.findIndex((a) => a.chave === aba);
    let prox = atual;
    if (e.key === "ArrowRight") prox = (atual + 1) % abas.length;
    else if (e.key === "ArrowLeft") prox = (atual - 1 + abas.length) % abas.length;
    else if (e.key === "Home") prox = 0;
    else if (e.key === "End") prox = abas.length - 1;
    else return;
    e.preventDefault();
    setEscolhida(abas[prox].chave);
    refs.current[prox]?.focus();
  }

  return (
    <div className="mt-8">
      <div
        role="tablist"
        aria-label="Escolher categorias"
        onKeyDown={teclado}
        className="flex w-full rounded-pilula border border-borda bg-superficie p-1 sm:inline-flex sm:w-auto"
      >
        {abas.map((a, i) => {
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
              onClick={() => setEscolhida(a.chave)}
              className={`relative h-[52px] flex-1 rounded-pilula px-2 text-[15px] font-semibold whitespace-nowrap transition-colors duration-200 ease-marca sm:h-12 sm:flex-none sm:px-7 sm:text-base ${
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
          animate="visivel"
          exit="saida"
          className="mt-6 md:mt-8"
        >
          <PainelCartoes aba={aba} cartoes={cartoes[aba]} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- Cartões: gêneros dos livros e séries das HQs ---------- */

const GRADE_CARTOES = "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:gap-6";

function PainelCartoes({ aba, cartoes }: { aba: Aba; cartoes: ItemCartao[] }) {
  const [todos, setTodos] = useState(false);
  const reduzir = useReducedMotion();
  const idResto = useId();
  const listaResto = useRef<HTMLUListElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  // Ao abrir "Ver todos", o foco vai para o primeiro cartão novo (que vem antes do
  // botão no DOM e na tela), e ele é trazido para a área visível.
  const focarNovo = useRef(false);
  // Ao recolher, o botão sobe junto com o fim da lista: a tela vai atrás dele.
  const botao = useRef<HTMLButtonElement>(null);
  const recolheu = useRef(false);

  useEffect(
    () =>
      ouvirLenis((l) => {
        lenisRef.current = l;
      }),
    [],
  );

  /** Traz para a tela, se estiver fora dela: no alto, logo abaixo do cabeçalho, ou no meio. */
  const mostrar = (alvo: HTMLElement | null | undefined, onde: "alto" | "meio") => {
    if (!alvo) return;
    const caixa = alvo.getBoundingClientRect();
    const topoLivre = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--altura-cabecalho")) || 72;
    if (caixa.top >= topoLivre && caixa.bottom <= window.innerHeight) return;
    const folga = onde === "alto" ? topoLivre + 16 : (window.innerHeight - caixa.height) / 2;
    const destino = window.scrollY + caixa.top - folga;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(destino, { immediate: !!reduzir });
    } else {
      window.scrollTo({
        top: destino,
        behavior: reduzir ? "auto" : "smooth",
      });
    }
  };

  /** Depois que a lista terminou de abrir ou de recolher: o primeiro cartão novo, ou o botão. */
  const mostrarNovo = () => mostrar(listaResto.current?.querySelector<HTMLElement>("li"), "alto");
  const mostrarBotao = () => {
    if (!recolheu.current) return;
    recolheu.current = false;
    mostrar(botao.current, "meio");
  };

  useEffect(() => {
    if (!todos) {
      if (reduzir) mostrarBotao();
      return;
    }
    if (focarNovo.current) {
      focarNovo.current = false;
      const lista = listaResto.current;
      const alvo = lista?.querySelector<HTMLElement>("a[href]") ?? lista;
      alvo?.focus({ preventScroll: true });
    }
    if (reduzir) mostrarNovo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todos, reduzir]);
  const primeiros = cartoes.slice(0, VISIVEIS);
  const resto = cartoes.slice(VISIVEIS);
  const textos = TEXTOS[aba];

  return (
    <>
      <ul className={GRADE_CARTOES}>
        {primeiros.map((c) => (
          <motion.li key={c.href} variants={item}>
            <Cartao cartao={c} />
          </motion.li>
        ))}
      </ul>

      {resto.length > 0 && (
        <div
          id={idResto}
          data-aberto={todos ? "true" : "false"}
          inert={!todos || undefined}
          aria-hidden={!todos || undefined}
          onTransitionEnd={(e) => {
            if (e.target !== e.currentTarget || e.propertyName !== "grid-template-rows") return;
            if (todos) mostrarNovo();
            else mostrarBotao();
          }}
          className="cat-expansivel"
        >
          <div>
            <motion.ul
              ref={listaResto}
              tabIndex={-1}
              aria-label={textos.resto}
              className={`${GRADE_CARTOES} pt-3 pb-1 outline-none md:pt-4 lg:pt-6`}
              initial={false}
              animate={todos ? "visivel" : "oculto"}
              variants={{ oculto: {}, visivel: { transition: { staggerChildren: 0.03 } } }}
            >
              {resto.map((c) => (
                <motion.li key={c.href} variants={item}>
                  <Cartao cartao={c} />
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </div>
      )}

      {resto.length > 0 && (
        <div className="mt-6 flex justify-center">
          <button
            ref={botao}
            type="button"
            aria-expanded={todos}
            aria-controls={idResto}
            onClick={() => {
              focarNovo.current = !todos;
              recolheu.current = todos;
              setTodos(!todos);
            }}
            className="pressionavel inline-flex h-12 w-full items-center justify-center gap-2 rounded-m border border-borda-campo bg-superficie px-5 font-semibold text-verde-acao hover:border-verde-acao sm:w-auto"
          >
            {todos ? textos.verMenos : textos.verTodos}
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
              className={`transition-transform duration-300 ease-marca motion-reduce:transition-none ${todos ? "rotate-180" : ""}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}

function Cartao({ cartao: c }: { cartao: ItemCartao }) {
  return (
    <Link
      href={c.href}
      className="elevavel cat-cartao flex h-full flex-col rounded-g border border-borda bg-superficie p-3 md:p-4 lg:p-5"
    >
      <PilhaCapas capas={c.capas} tamanhos="(min-width: 1024px) 110px, (min-width: 768px) 100px, 70px" />
      <span className="mt-3 block text-lg leading-6 font-medium wrap-break-word text-texto lg:mt-4 lg:text-xl lg:leading-7">
        {c.nome}
      </span>
      {c.texto && <span className="mt-1 hidden text-sm text-texto-2 md:block">{c.texto}</span>}
      <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-semibold text-verde-acao tabular-nums md:pt-3">
        <span className="hidden md:inline">Ver&nbsp;</span>
        {contarItens(c.total, c.tipo)}
        <IconeSeta width={16} height={16} className="cat-seta" />
      </span>
    </Link>
  );
}
