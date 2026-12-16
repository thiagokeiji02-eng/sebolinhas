"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "./Logo";
import { IconeFechar, IconeLupa, IconeMenu, IconeSacola } from "./Icones";
import { ABRIR, EASE_MARCA } from "./movimento";
import { ouvirLenis } from "./RolagemSuave";

type Props = {
  busca: string;
  onBusca: (texto: string) => void;
  itensNaSacola: number;
};

const LINKS = [
  { href: "#acervo", rotulo: "Acervo" },
  { href: "#sobre", rotulo: "Sobre" },
];

/** Subir menos que isso não traz o cabeçalho de volta (tremidas do trackpad). */
const LIMIAR_SUBIDA = 10;
/** Descer menos que isso não esconde (evita piscar em rolagens mínimas). */
const LIMIAR_DESCIDA = 4;
/** Quanto tempo o cabeçalho fica à vista depois de um livro entrar na sacola. */
const MOSTRAR_SACOLA_MS = 1500;

/** Cabeçalho do site: logo, busca no centro, Acervo e Sobre, sacola com contador. */
export function Cabecalho({ busca, onBusca, itensNaSacola }: Props) {
  const [menuAberto, setMenuAberto] = useState(false);
  const idMenu = useId();
  const cabecalho = useAutoEsconder({ busca, menuAberto, itensNaSacola });

  useEffect(() => {
    if (!menuAberto) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setMenuAberto(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [menuAberto]);

  return (
    <header ref={cabecalho} className="cabecalho-loja bg-fundo">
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

/**
 * Some ao descer, volta ao subir um pouco. Tudo por refs e data-atributos no
 * <header>: nenhuma leitura de layout por quadro e nenhum re-render por pixel.
 * A altura vem de um ResizeObserver e vira --altura-cabecalho (âncoras).
 * Usa a rolagem do Lenis quando ele está ligado; senão, o scroll da janela.
 */
function useAutoEsconder({
  busca,
  menuAberto,
  itensNaSacola,
}: {
  busca: string;
  menuAberto: boolean;
  itensNaSacola: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const travas = useRef({ busca, menuAberto });
  const mostrar = useRef<(fixarPorMs?: number) => void>(() => {});

  useEffect(() => {
    travas.current = { busca, menuAberto };
  }, [busca, menuAberto]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let altura = el.offsetHeight;
    let ultimoY = window.scrollY;
    let acumulado = 0; // positivo descendo, negativo subindo
    let escondido = false;
    let noTopo: boolean | null = null;
    let fixadoAte = 0;

    const definirEscondido = (valor: boolean) => {
      if (valor === escondido) return;
      escondido = valor;
      if (valor) el.dataset.escondido = "true";
      else delete el.dataset.escondido;
    };

    const definirTopo = (valor: boolean) => {
      if (valor === noTopo) return;
      noTopo = valor;
      el.dataset.topo = String(valor);
    };

    // Não esconder com o teclado dentro do cabeçalho, busca com foco ou texto,
    // gaveta aberta ou logo depois de um livro entrar na sacola.
    const podeEsconder = () => {
      const { busca, menuAberto } = travas.current;
      if (menuAberto || busca.trim() !== "") return false;
      if (performance.now() < fixadoAte) return false;
      const ativo = document.activeElement;
      if (ativo instanceof HTMLElement && el.contains(ativo)) {
        if (ativo.tagName === "INPUT" || ativo.matches(":focus-visible")) return false;
      }
      return true;
    };

    // Modal da ficha aberto (trava o body): mantém o estado como está.
    const modalAberto = () => document.body.style.overflow === "hidden";

    const aoRolar = (y: number) => {
      const delta = y - ultimoY;
      ultimoY = y;
      if (modalAberto()) return;

      definirTopo(y <= 1);
      if (y <= altura) {
        acumulado = 0;
        definirEscondido(false);
        return;
      }
      if (delta === 0) return;

      if (delta > 0) {
        acumulado = Math.max(0, acumulado) + delta;
        if (acumulado >= LIMIAR_DESCIDA && podeEsconder()) definirEscondido(true);
      } else {
        acumulado = Math.min(0, acumulado) + delta;
        if (acumulado <= -LIMIAR_SUBIDA) definirEscondido(false);
      }
    };

    mostrar.current = (fixarPorMs = 0) => {
      fixadoAte = Math.max(fixadoAte, performance.now() + fixarPorMs);
      acumulado = 0;
      definirEscondido(false);
    };

    // Rolagem: Lenis quando ativo (já traz a posição suavizada), senão a janela.
    const aoRolarJanela = () => aoRolar(window.scrollY);
    let pararLenis: (() => void) | null = null;
    const pararDeOuvir = ouvirLenis((lenis) => {
      pararLenis?.();
      window.removeEventListener("scroll", aoRolarJanela);
      if (lenis) {
        pararLenis = lenis.on("scroll", (l) => aoRolar(l.scroll));
      } else {
        pararLenis = null;
        window.addEventListener("scroll", aoRolarJanela, { passive: true });
      }
    });

    // Tab entrou no cabeçalho escondido: aparece.
    const aoFocar = () => mostrar.current();
    el.addEventListener("focusin", aoFocar);

    const medir = new ResizeObserver(() => {
      altura = el.offsetHeight;
      document.documentElement.style.setProperty("--altura-cabecalho", `${altura}px`);
    });
    medir.observe(el);

    definirTopo(window.scrollY <= 1);

    return () => {
      pararDeOuvir();
      pararLenis?.();
      window.removeEventListener("scroll", aoRolarJanela);
      el.removeEventListener("focusin", aoFocar);
      medir.disconnect();
    };
  }, []);

  // Gaveta aberta: o cabeçalho fica à vista.
  useEffect(() => {
    if (menuAberto) mostrar.current();
  }, [menuAberto]);

  // Livro novo na sacola: mostra o cabeçalho por um momento, para ver o contador.
  const itensAntes = useRef(itensNaSacola);
  useEffect(() => {
    if (itensNaSacola > itensAntes.current) mostrar.current(MOSTRAR_SACOLA_MS);
    itensAntes.current = itensNaSacola;
  }, [itensNaSacola]);

  return ref;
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

/**
 * Sacola com contador: o número novo sobe e o antigo sai por cima.
 * A bolinha cheia é cobre (acento): tinta sobre cobre dá só 4,27:1, então o fundo é
 * cobre-texto com número branco (6,37:1). O contador é informação, não ação.
 */
function Sacola({ itens }: { itens: number }) {
  return (
    <p className="inline-flex h-11 items-center gap-2 rounded-m px-3 font-medium text-texto">
      <IconeSacola />
      <span className="hidden sm:inline">Sacola</span>
      <span
        className={`relative inline-flex h-6 min-w-6 items-center justify-center overflow-hidden rounded-pilula px-1.5 text-[13px] font-semibold tabular-nums transition-colors duration-200 ease-marca ${
          itens > 0 ? "bg-cobre-texto text-superficie" : "bg-superficie text-texto-2 ring-1 ring-borda"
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
