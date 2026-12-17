"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { formatarPreco, separarEstado, type Livro } from "@/data/livros";
import { useModal } from "@/lib/useModal";
import { Capa } from "./Capa";
import { BotaoSacola } from "./BotaoSacola";
import { SeloEstado, SeloNovidade } from "./SeloEstado";
import { IconeFechar, IconeLivroAberto } from "./Icones";
import { ABRIR, EASE_MARCA } from "./movimento";

// O folheador mexe direto no DOM, então só carrega no navegador.
const Previa = dynamic(() => import("./Previa"), { ssr: false });

type Props = {
  livro: Livro;
  naSacola: boolean;
  onAdicionar: () => void;
  onRemover?: () => void;
  onVerSacola?: () => void;
  onFechar: () => void;
  /** A capa veio voando da estante/grade (false quando o livro foi aberto por uma sugestão). */
  voar?: boolean;
  /** "Você também pode gostar": até 4 livros parecidos. */
  sugestoes?: Livro[];
  onEscolherSugestao?: (livro: Livro) => void;
};

/**
 * A ficha do exemplar, num modal branco sobre a página. A capa chega voando da
 * estante (layoutId compartilhado); o resto só aparece com fade, para não
 * atrapalhar a medição do voo.
 */
export function LivroAberto({
  livro,
  naSacola,
  onAdicionar,
  onRemover,
  onVerSacola,
  onFechar,
  voar = true,
  sugestoes = [],
  onEscolherSugestao,
}: Props) {
  const [modo, setModo] = useState<"detalhes" | "previa">("detalhes");
  const [livroAnterior, setLivroAnterior] = useState(livro.id);
  const botaoFechar = useRef<HTMLButtonElement>(null);
  const caixa = useRef<HTMLDivElement>(null);

  // Trocou de livro pelas sugestões: volta para os detalhes, no topo da ficha.
  if (livroAnterior !== livro.id) {
    setLivroAnterior(livro.id);
    setModo("detalhes");
  }
  const primeiroLivro = useRef(livro.id);
  useEffect(() => {
    if (!caixa.current || livro.id === primeiroLivro.current) return;
    primeiroLivro.current = "";
    caixa.current.scrollTop = 0;
    caixa.current.querySelector<HTMLElement>(`[data-titulo="${livro.id}"]`)?.focus({ preventScroll: true });
  }, [livro.id]);

  // Enquanto a ficha está na tela (e não saindo): rolagem travada pelo contador, resto
  // da página inert e foco preso aqui dentro. Ao começar a sair, tudo solta na hora,
  // então saídas acumuladas (abrir e fechar rápido) nunca seguram a página.
  const presente = useIsPresent();
  useModal(caixa, presente);

  useEffect(() => {
    botaoFechar.current?.focus({ preventScroll: true });
  }, []);

  // Trocou de vista (Folhear / Ver detalhes): o foco vai para o título da vista nova.
  // A prévia foca o próprio título ao montar (ela carrega sob demanda).
  const modoAnterior = useRef(modo);
  useEffect(() => {
    if (modoAnterior.current === modo) return;
    modoAnterior.current = modo;
    if (modo !== "detalhes") return;
    caixa.current
      ?.querySelector<HTMLElement>(`[data-vista="detalhes"][data-titulo="${livro.id}"]`)
      ?.focus({ preventScroll: true });
  }, [modo, livro.id]);

  useEffect(() => {
    if (!presente) return;
    const teclas = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (modo === "previa") setModo("detalhes");
      else onFechar();
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  }, [modo, onFechar, presente]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={presente ? (modo === "detalhes" ? "titulo-livro-detalhes" : "titulo-livro-previa") : undefined}
      aria-hidden={presente ? undefined : true}
      data-lenis-prevent
      data-livro-titulo={livro.titulo}
      data-saindo={presente ? undefined : ""}
      ref={caixa}
      className={`fixed inset-0 z-50 overflow-y-auto overscroll-contain ${presente ? "" : "pointer-events-none"}`}
    >
      <motion.div
        aria-hidden
        onClick={onFechar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={ABRIR}
        className="fixed inset-0 bg-tinta/55"
      />

      <div className="pointer-events-none relative flex min-h-full items-center justify-center px-4 py-6 md:px-8 md:py-12">
        <div className="pointer-events-auto relative w-full max-w-[1000px]">
          {/* Fundo do cartão separado do conteúdo: só ele faz fade, e a capa voa por cima. */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: EASE_MARCA } }}
            transition={ABRIR}
            className="absolute inset-0 rounded-g bg-superficie shadow-3"
          />

          <motion.button
            ref={botaoFechar}
            type="button"
            onClick={onFechar}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_MARCA } }}
            className="pressionavel absolute top-3 right-3 z-10 inline-flex h-11 items-center gap-1.5 rounded-m px-3 font-medium text-texto hover:bg-superficie-2"
          >
            <IconeFechar />
            Fechar
          </motion.button>

          <div className="relative px-5 pt-16 pb-6 md:px-12 md:pt-14 md:pb-12">
            <AnimatePresence mode="wait" initial={false}>
              {modo === "detalhes" ? (
                <motion.div
                  key={`detalhes-${livro.id}`}
                  exit={{ opacity: 0, transition: { duration: 0.14, ease: EASE_MARCA } }}
                >
                  {/* Duas colunas só a partir de 1024 px: entre 768 e 1023 a capa grande cobria o texto. */}
                  <div className="grid items-center gap-8 lg:grid-cols-[auto_minmax(0,26rem)] lg:gap-14">
                    {voar ? (
                      <Capa livro={livro} className="mx-auto aspect-[472/684] h-[min(44vh,380px)] lg:h-[min(64vh,520px)]" />
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.25, ease: EASE_MARCA }}
                        className="mx-auto"
                      >
                        <Capa
                          livro={livro}
                          voar={false}
                          className="aspect-[472/684] h-[min(44vh,380px)] lg:h-[min(64vh,520px)]"
                        />
                      </motion.div>
                    )}
                    <Detalhes
                      livro={livro}
                      naSacola={naSacola}
                      onAdicionar={onAdicionar}
                      onRemover={onRemover}
                      onVerSacola={onVerSacola}
                      onFolhear={() => setModo("previa")}
                    />
                  </div>
                  {sugestoes.length > 0 && onEscolherSugestao && (
                    <TambemPodeGostar livros={sugestoes} onEscolher={onEscolherSugestao} />
                  )}
                </motion.div>
              ) : (
                <div key="previa" className="flex w-full justify-center">
                  <Previa
                    livro={livro}
                    naSacola={naSacola}
                    onAdicionar={onAdicionar}
                    onRemover={onRemover}
                    onVerSacola={onVerSacola}
                    onVoltar={() => setModo("detalhes")}
                  />
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

const entrada = {
  oculto: { opacity: 0, x: 8 },
  visivel: { opacity: 1, x: 0 },
};

function Detalhes({
  livro,
  naSacola,
  onAdicionar,
  onRemover,
  onVerSacola,
  onFolhear,
}: {
  livro: Livro;
  naSacola: boolean;
  onAdicionar: () => void;
  onRemover?: () => void;
  onVerSacola?: () => void;
  onFolhear: () => void;
}) {
  const { descricao } = separarEstado(livro.estado);
  return (
    <motion.div
      initial="oculto"
      animate="visivel"
      exit={{ opacity: 0, transition: { duration: 0.14, ease: EASE_MARCA } }}
      transition={{ staggerChildren: 0.03, delayChildren: 0.06 }}
      className="mx-auto w-full max-w-[34rem] text-left lg:max-w-none"
    >
      {livro.novidade && (
        <motion.div variants={entrada} transition={{ duration: 0.28, ease: EASE_MARCA }} className="mb-3">
          <SeloNovidade />
        </motion.div>
      )}
      <motion.h2
        id="titulo-livro-detalhes"
        data-titulo={livro.id}
        data-vista="detalhes"
        tabIndex={-1}
        variants={entrada}
        transition={{ duration: 0.28, ease: EASE_MARCA }}
        className="titulo text-[32px] leading-10 outline-none md:text-[44px] md:leading-[52px]"
      >
        {livro.titulo}
      </motion.h2>
      <motion.p variants={entrada} transition={{ duration: 0.28, ease: EASE_MARCA }} className="mt-2 text-lg text-texto-2">
        {livro.autor}
      </motion.p>

      <motion.p
        variants={entrada}
        transition={{ duration: 0.28, ease: EASE_MARCA }}
        className="mt-6 text-[28px] leading-9 font-semibold tabular-nums"
      >
        {formatarPreco(livro.preco)}
      </motion.p>

      <motion.div variants={entrada} transition={{ duration: 0.28, ease: EASE_MARCA }} className="mt-4 rounded-m bg-superficie-2 p-4">
        <SeloEstado estado={livro.estado} />
        {descricao && <p className="mt-2 text-texto-2">{descricao}</p>}
      </motion.div>

      <motion.dl
        variants={entrada}
        transition={{ duration: 0.28, ease: EASE_MARCA }}
        className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 border-t border-borda text-sm"
      >
        <dt className="border-b border-borda py-2.5 text-texto-3">Editora</dt>
        <dd className="border-b border-borda py-2.5">{livro.editora}</dd>
        <dt className="py-2.5 text-texto-3">Ano</dt>
        <dd className="py-2.5 tabular-nums">{livro.ano}</dd>
      </motion.dl>

      <motion.div variants={entrada} transition={{ duration: 0.28, ease: EASE_MARCA }} className="mt-8 flex flex-wrap gap-3">
        <BotaoSacola naSacola={naSacola} onAdicionar={onAdicionar} onRemover={onRemover} onVerSacola={onVerSacola} />
        <button
          type="button"
          onClick={onFolhear}
          className="pressionavel inline-flex h-12 items-center gap-2 rounded-m border-[1.5px] border-verde-acao bg-superficie px-5 font-semibold text-verde-acao hover:bg-verde-suave"
        >
          <IconeLivroAberto />
          Folhear o livro
        </button>
      </motion.div>
    </motion.div>
  );
}

/**
 * "Você também pode gostar": 4 livros do mesmo gênero e idade, sem repetir autor.
 * Capas simples (sem voo): clicar troca o livro dentro da própria ficha.
 */
function TambemPodeGostar({ livros, onEscolher }: { livros: Livro[]; onEscolher: (livro: Livro) => void }) {
  return (
    <motion.section
      aria-labelledby="titulo-parecidos"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_MARCA } }}
      transition={{ duration: 0.28, delay: 0.18, ease: EASE_MARCA }}
      className="mt-10 border-t border-borda pt-8 md:mt-12"
    >
      <h3 id="titulo-parecidos" className="titulo text-[22px] leading-[30px]">
        Você também pode gostar
      </h3>
      <ul className="mt-5 grid max-w-[680px] grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 md:gap-x-6">
        {livros.map((l) => (
          <li key={l.id}>
            <button
              type="button"
              onClick={() => onEscolher(l)}
              className="group flex w-full flex-col rounded-m text-left"
            >
              <span className="relative block aspect-[472/684] w-full overflow-hidden rounded-p bg-superficie-2 shadow-1 transition-transform duration-200 ease-marca group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                <Image
                  src={l.capa}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 200px, 45vw"
                  unoptimized={l.capa.startsWith("/api/capa")}
                  className="object-cover"
                />
              </span>
              <span className="mt-2.5 line-clamp-2 text-[15px] leading-5 font-medium text-texto">{l.titulo}</span>
              <span className="mt-0.5 truncate text-sm text-texto-2">{l.autor}</span>
              <span className="mt-1 font-semibold tabular-nums">{formatarPreco(l.preco)}</span>
            </button>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
