"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { linkAcervo } from "@/data/categorias";
import type { Livro } from "@/data/livros";
import { CampoBusca } from "./acervo/CampoBusca";
import { Logo } from "./Logo";
import { IconeFechar, IconeMenu, IconeSacola } from "./Icones";
import { ABRIR, EASE_MARCA } from "./movimento";
import { ouvirLenis } from "./RolagemSuave";
import { ouvirTrava, rolagemTravada } from "@/lib/travaRolagem";

type Props = {
  itensNaSacola: number;
  sacolaAberta?: boolean;
  onAbrirSacola?: (botao: HTMLElement | null) => void;
  /** Em qual página o cabeçalho está: muda os links e mostra (ou não) a busca. */
  pagina: "inicio" | "acervo";
  /** Livros para as sugestões da busca (só na página inicial). */
  livros?: Livro[];
  /**
   * Escolher um livro nas sugestões abre a ficha dele. `campo` é o campo de busca,
   * que recebe o foco de volta quando a ficha fecha.
   */
  onAbrirLivro?: (livro: Livro, campo: HTMLElement | null) => void;
};

function linksDa(pagina: Props["pagina"]) {
  return [
    { href: "/acervo", rotulo: "Acervo", atual: pagina === "acervo" },
    { href: pagina === "inicio" ? "#sobre" : "/#sobre", rotulo: "Sobre", atual: false },
  ];
}

/** Subir menos que isso não traz o cabeçalho de volta (tremidas do trackpad). */
const LIMIAR_SUBIDA = 10;
/** Descer menos que isso não esconde (evita piscar em rolagens mínimas). */
const LIMIAR_DESCIDA = 4;
/** Quanto tempo o cabeçalho fica à vista depois de um livro entrar na sacola. */
const MOSTRAR_SACOLA_MS = 1500;

/**
 * Cabeçalho do site: logo, busca no centro, Acervo e Sobre, sacola com contador.
 * No acervo a busca fica no topo da própria página, então o cabeçalho não repete o campo.
 */
export function Cabecalho({
  itensNaSacola,
  sacolaAberta = false,
  onAbrirSacola,
  pagina,
  livros = [],
  onAbrirLivro,
}: Props) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const idMenu = useId();
  const router = useRouter();
  const cabecalho = useAutoEsconder({ busca, menuAberto, sacolaAberta, itensNaSacola });
  const LINKS = linksDa(pagina);
  const comBusca = pagina === "inicio";
  const botaoMenu = useRef<HTMLButtonElement>(null);
  const gaveta = useRef<HTMLDivElement>(null);
  const caixaBusca = useRef<HTMLDivElement>(null);

  // Esc ou clique fora fecha a gaveta; Esc devolve o foco ao botão do menu (senão ele cairia no <body>).
  useEffect(() => {
    if (!menuAberto) return;
    const fechar = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuAberto(false);
      botaoMenu.current?.focus();
    };
    const fecharFora = (e: PointerEvent) => {
      const alvo = e.target;
      if (!(alvo instanceof Node)) return;
      if (gaveta.current?.contains(alvo) || botaoMenu.current?.contains(alvo)) return;
      setMenuAberto(false);
    };
    window.addEventListener("keydown", fechar);
    document.addEventListener("pointerdown", fecharFora);
    return () => {
      window.removeEventListener("keydown", fechar);
      document.removeEventListener("pointerdown", fecharFora);
    };
  }, [menuAberto]);

  return (
    <header
      ref={cabecalho}
      className={`cabecalho-loja ${comBusca ? "fundo-escuro bg-vinho text-papel" : "bg-fundo text-texto"}`}
    >
      <div
        className={`mx-auto grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-3 md:gap-x-8 md:px-8 md:py-4 lg:px-12 ${
          comBusca ? "max-w-[1200px] md:grid-cols-[auto_minmax(0,1fr)_auto]" : "max-w-[1400px]"
        }`}
      >
        <Link
          href={pagina === "inicio" ? "#inicio" : "/"}
          className="-mx-1 inline-flex min-h-11 items-center rounded-p px-1"
          aria-label="Seboreando, início"
        >
          <Logo versao={comBusca ? "negativo" : "cor"} pequeno className="h-9 md:h-11" />
        </Link>

        {comBusca && (
          <div ref={caixaBusca} className="order-last col-span-2 text-texto md:order-none md:col-span-1">
            <CampoBusca
              className="mx-auto max-w-[520px]"
              livros={livros}
              valor={busca}
              onValor={setBusca}
              placeholder="Título, autor ou editora"
              onEnviar={(texto) => {
                const t = texto.trim();
                router.push(t ? `/acervo?q=${encodeURIComponent(t)}` : "/acervo");
              }}
              onEscolherLivro={(livro) => {
                setBusca("");
                onAbrirLivro?.(livro, caixaBusca.current?.querySelector("input") ?? null);
              }}
              onEscolherAutor={(autor) => router.push(`/acervo?q=${encodeURIComponent(autor)}`)}
              onEscolherCategoria={(c) =>
                router.push(c.tipo === "genero" ? linkAcervo({ genero: c.slug }) : linkAcervo({ idade: c.slug }))
              }
            />
          </div>
        )}

        <nav aria-label="Principal" className="flex items-center gap-1">
          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={l.atual ? "page" : undefined}
                  className={`pressionavel inline-flex h-11 items-center rounded-m px-3 font-medium ${
                    comBusca
                      ? "text-papel hover:bg-papel/10"
                      : `text-texto hover:bg-superficie ${l.atual ? "bg-superficie" : ""}`
                  }`}
                >
                  {l.rotulo}
                </Link>
              </li>
            ))}
          </ul>
          <Sacola itens={itensNaSacola} aberta={sacolaAberta} escuro={comBusca} onAbrir={onAbrirSacola} />
          <button
            ref={botaoMenu}
            type="button"
            aria-expanded={menuAberto}
            aria-controls={idMenu}
            onClick={() => setMenuAberto((a) => !a)}
            className={`pressionavel inline-flex h-11 w-11 items-center justify-center rounded-m md:hidden ${
              comBusca ? "text-papel hover:bg-papel/10" : "text-texto hover:bg-superficie"
            }`}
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
            ref={gaveta}
            id={idMenu}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: EASE_MARCA } }}
            transition={ABRIR}
            className={`absolute inset-x-0 top-full z-40 border-b shadow-2 md:hidden ${
              comBusca ? "border-papel/15 bg-vinho text-papel" : "border-borda bg-superficie text-texto"
            }`}
          >
            <nav aria-label="Menu principal">
              <ul className="px-4 py-2">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={l.atual ? "page" : undefined}
                      onClick={() => setMenuAberto(false)}
                      className={`flex h-12 items-center rounded-m px-3 text-lg font-medium ${
                        comBusca
                          ? "text-papel hover:bg-papel/10"
                          : `text-texto hover:bg-superficie-2 ${l.atual ? "bg-superficie-2" : ""}`
                      }`}
                    >
                      {l.rotulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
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
  sacolaAberta,
  itensNaSacola,
}: {
  busca: string;
  menuAberto: boolean;
  sacolaAberta: boolean;
  itensNaSacola: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const travas = useRef({ busca, menuAberto, sacolaAberta });
  const mostrar = useRef<(fixarPorMs?: number) => void>(() => {});

  useEffect(() => {
    travas.current = { busca, menuAberto, sacolaAberta };
  }, [busca, menuAberto, sacolaAberta]);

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
      const { busca, menuAberto, sacolaAberta } = travas.current;
      if (menuAberto || sacolaAberta || busca.trim() !== "") return false;
      if (performance.now() < fixadoAte) return false;
      const ativo = document.activeElement;
      if (ativo instanceof HTMLElement && el.contains(ativo)) {
        if (ativo.tagName === "INPUT" || ativo.matches(":focus-visible")) return false;
      }
      return true;
    };

    // Modal aberto (ficha, folha de filtros…): mantém o estado como está.
    const modalAberto = rolagemTravada;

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

    // Abriu ou fechou um modal: zera o acumulado, para o cabeçalho não sumir sozinho
    // com o primeiro pixel rolado depois de fechar a ficha.
    const pararTrava = ouvirTrava(() => {
      acumulado = 0;
    });

    return () => {
      pararTrava();
      pararDeOuvir();
      pararLenis?.();
      window.removeEventListener("scroll", aoRolarJanela);
      el.removeEventListener("focusin", aoFocar);
      medir.disconnect();
    };
  }, []);

  // Gaveta aberta: o cabeçalho fica à vista.
  useEffect(() => {
    if (menuAberto || sacolaAberta) mostrar.current();
  }, [menuAberto, sacolaAberta]);

  // Livro novo na sacola: mostra o cabeçalho por um momento, para ver o contador.
  const itensAntes = useRef(itensNaSacola);
  useEffect(() => {
    if (itensNaSacola > itensAntes.current) mostrar.current(MOSTRAR_SACOLA_MS);
    itensAntes.current = itensNaSacola;
  }, [itensNaSacola]);

  return ref;
}

/**
 * Sacola com contador: o número novo sobe e o antigo sai por cima.
 * No cabeçalho vinho, o contador cheio é mostarda com texto vinho (7,3:1).
 * No cabeçalho claro, é vinho com texto papel (13,6:1).
 */
function Sacola({
  itens,
  aberta,
  escuro = false,
  onAbrir,
}: {
  itens: number;
  aberta: boolean;
  escuro?: boolean;
  onAbrir?: (botao: HTMLElement | null) => void;
}) {
  const botaoRef = useRef<HTMLButtonElement>(null);
  const resumo = itens === 0 ? "Sacola vazia" : itens === 1 ? "Sacola: 1 livro" : `Sacola: ${itens} livros`;

  return (
    <>
      <button
        ref={botaoRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={aberta}
        aria-label={itens === 0 ? "Abrir sacola (vazia)" : `Abrir sacola (${itens === 1 ? "1 livro" : `${itens} livros`})`}
        onClick={() => onAbrir?.(botaoRef.current)}
        className={`pressionavel inline-flex h-11 items-center gap-2 rounded-m px-3 font-medium ${
          escuro ? "text-papel hover:bg-papel/10" : "text-texto hover:bg-superficie"
        }`}
      >
        <IconeSacola aria-hidden />
        <span aria-hidden className="hidden sm:inline">
          Sacola
        </span>
        <span
          aria-hidden
          className={`relative inline-flex h-6 min-w-6 items-center justify-center overflow-hidden rounded-pilula px-1.5 text-[13px] font-medium tabular-nums transition-colors duration-200 ease-marca ${
            itens > 0
              ? escuro
                ? "bg-mostarda text-vinho"
                : "bg-vinho text-papel"
              : escuro
                ? "bg-papel/15 text-papel ring-1 ring-papel/30"
                : "bg-superficie text-texto-2 ring-1 ring-borda"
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
      </button>
      <span className="sr-only" aria-live="polite">
        {resumo}
      </span>
    </>
  );
}
