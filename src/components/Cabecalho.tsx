"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "./Logo";
import { IconeFechar, IconeLupa, IconeMenu, IconeSacola } from "./Icones";
import { ABRIR, EASE_MARCA } from "./movimento";

type Props = {
  busca: string;
  onBusca: (texto: string) => void;
  itensNaSacola: number;
};

const LINKS = [
  { href: "#acervo", rotulo: "Acervo" },
  { href: "#sobre", rotulo: "Sobre" },
];

/** Cabeçalho do site: logo, busca no centro, Acervo e Sobre, sacola com contador. */
export function Cabecalho({ busca, onBusca, itensNaSacola }: Props) {
  const [menuAberto, setMenuAberto] = useState(false);
  const idMenu = useId();

  useEffect(() => {
    if (!menuAberto) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setMenuAberto(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [menuAberto]);

  return (
    <header className="relative z-30 border-b border-borda bg-fundo">
      <div className="mx-auto grid max-w-[1200px] grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-8 md:px-8 md:py-4 lg:px-12">
        <a href="#inicio" className="-mx-1 inline-flex min-h-11 items-center rounded-p px-1" aria-label="sebolinhas, início">
          <Logo className="text-[25px] md:text-[30px]" />
        </a>

        <div className="order-last col-span-2 md:order-none md:col-span-1">
          <Busca busca={busca} onBusca={onBusca} />
        </div>

        <nav aria-label="Principal" className="flex items-center gap-1">
          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="pressionavel inline-flex h-11 items-center rounded-m px-3 font-medium text-texto hover:bg-superficie"
                >
                  {l.rotulo}
                </a>
              </li>
            ))}
          </ul>
          <Sacola itens={itensNaSacola} />
          <button
            type="button"
            aria-expanded={menuAberto}
            aria-controls={idMenu}
            onClick={() => setMenuAberto((a) => !a)}
            className="pressionavel inline-flex h-11 w-11 items-center justify-center rounded-m text-texto hover:bg-superficie md:hidden"
          >
            {menuAberto ? <IconeFechar /> : <IconeMenu />}
            <span className="sr-only">{menuAberto ? "Fechar menu" : "Abrir menu"}</span>
          </button>
        </nav>
      </div>

      {/* Gaveta do celular: desce 8 px com fade, por cima da página (não empurra o layout). */}
      <AnimatePresence>
        {menuAberto && (
          <motion.div
            id={idMenu}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: EASE_MARCA } }}
            transition={ABRIR}
            className="absolute inset-x-0 top-full border-b border-borda bg-superficie shadow-2 md:hidden"
          >
            <ul className="px-4 py-2">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setMenuAberto(false)}
                    className="flex h-12 items-center rounded-m px-3 text-lg font-medium text-texto hover:bg-superficie-2"
                  >
                    {l.rotulo}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Busca({ busca, onBusca }: { busca: string; onBusca: (texto: string) => void }) {
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        document.getElementById("acervo")?.scrollIntoView({ block: "start" });
      }}
      className="relative mx-auto w-full max-w-[520px]"
    >
      <label htmlFor="busca" className="sr-only">
        Buscar no acervo
      </label>
      <IconeLupa className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-texto-2" />
      <input
        id="busca"
        type="search"
        value={busca}
        onChange={(e) => onBusca(e.target.value)}
        placeholder="Título, autor ou ISBN"
        autoComplete="off"
        className="h-12 w-full rounded-m border border-borda-campo bg-superficie pr-4 pl-11 text-texto transition-[border-color] duration-150 ease-marca placeholder:text-texto-3 hover:border-texto-2"
      />
    </form>
  );
}

/** Sacola com contador: o número novo sobe e o antigo sai por cima. */
function Sacola({ itens }: { itens: number }) {
  return (
    <p className="inline-flex h-11 items-center gap-2 rounded-m px-3 font-medium text-texto">
      <IconeSacola />
      <span className="hidden sm:inline">Sacola</span>
      <span
        className={`relative inline-flex h-6 min-w-6 items-center justify-center overflow-hidden rounded-pilula px-1.5 text-[13px] font-semibold tabular-nums transition-colors duration-200 ease-marca ${
          itens > 0 ? "bg-verde-acao text-superficie" : "bg-superficie text-texto-2 ring-1 ring-borda"
        }`}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={itens}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_MARCA }}
            className="block"
          >
            {itens}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="sr-only" aria-live="polite">
        {itens === 1 ? "1 livro na sacola" : `${itens} livros na sacola`}
      </span>
    </p>
  );
}
