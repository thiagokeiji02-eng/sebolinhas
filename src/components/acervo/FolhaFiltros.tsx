"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion, useDragControls, useIsPresent } from "motion/react";
import type { InfoSaga, Livro } from "@/data/livros";
import { contagens, filtrar, FILTROS_VAZIOS, temFiltro, type Filtros } from "@/lib/filtrosAcervo";
import { useModal } from "@/lib/useModal";
import { IconeFechar } from "../Icones";
import { EASE_MARCA } from "../movimento";
import { PainelFiltros } from "./PainelFiltros";

type Props = {
  livros: Livro[];
  filtros: Filtros;
  sagas?: InfoSaga[];
  /** `porLayout`: a folha fechou sozinha porque a tela virou layout de computador. */
  onAplicar: (filtros: Filtros, porLayout?: boolean) => void;
  onFechar: () => void;
};

/** Mesmo ponto em que a coluna de filtros aparece (lg do Tailwind). */
const LAYOUT_COMPUTADOR = "(min-width: 1024px)";

/**
 * Celular: "Filtrar e ordenar" numa folha que sobe de baixo. As escolhas ficam num
 * rascunho até "Ver N livros" (o número acompanha cada toque); fechar sem esse
 * botão descarta. Arrastar a alça para baixo também fecha.
 * Se a tela passar para o layout de computador com a folha aberta (girar o tablet,
 * alargar a janela), ela fecha sozinha APLICANDO o rascunho: a coluna de filtros
 * que aparece mostra as mesmas escolhas, e a pessoa não perde o que marcou.
 */
export function FolhaFiltros({ livros, filtros, sagas = [], onAplicar, onFechar }: Props) {
  const [rascunho, setRascunho] = useState(filtros);
  const titulo = useRef<HTMLHeadingElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const arrastar = useDragControls();
  const idTitulo = useId();
  const presente = useIsPresent();
  useModal(caixa, presente);

  const total = useMemo(() => filtrar(livros, rascunho).length, [livros, rascunho]);
  const numeros = useMemo(() => contagens(livros, rascunho), [livros, rascunho]);

  // A última versão do rascunho e do onAplicar, para o ouvinte do matchMedia.
  const ultimo = useRef({ rascunho, onAplicar });
  useEffect(() => {
    ultimo.current = { rascunho, onAplicar };
  });

  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const computador = window.matchMedia(LAYOUT_COMPUTADOR);
    const aoMudar = (e: MediaQueryListEvent) => {
      if (e.matches) ultimo.current.onAplicar(ultimo.current.rascunho, true);
    };
    if (computador.matches) {
      ultimo.current.onAplicar(ultimo.current.rascunho, true);
      return;
    }
    computador.addEventListener("change", aoMudar);
    return () => computador.removeEventListener("change", aoMudar);
  }, []);

  useEffect(() => {
    if (!presente) return;
    const teclas = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  }, [onFechar, presente]);

  return (
    <div
      ref={caixa}
      role="dialog"
      aria-modal="true"
      aria-labelledby={presente ? idTitulo : undefined}
      aria-hidden={presente ? undefined : true}
      data-lenis-prevent
      className={`fixed inset-0 z-50 lg:hidden ${presente ? "" : "pointer-events-none"}`}
    >
      <motion.div
        aria-hidden
        onClick={onFechar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.16, ease: EASE_MARCA } }}
        transition={{ duration: 0.24, ease: EASE_MARCA }}
        className="absolute inset-0 bg-tinta/55"
      />
      <motion.div
        initial={{ opacity: 0, y: "100%" }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: "100%", transition: { duration: 0.16, ease: EASE_MARCA } }}
        transition={{ duration: 0.24, ease: EASE_MARCA }}
        drag="y"
        dragListener={false}
        dragControls={arrastar}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        dragTransition={{ bounceStiffness: 500, bounceDamping: 50 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120 || info.velocity.y > 600) onFechar();
        }}
        className="absolute inset-x-0 bottom-0 flex max-h-[88svh] flex-col rounded-t-g bg-superficie shadow-3"
      >
        <div
          onPointerDown={(e) => arrastar.start(e)}
          className="flex shrink-0 cursor-grab touch-none flex-col px-4 pt-2 active:cursor-grabbing"
        >
          <span aria-hidden className="mx-auto h-1 w-10 rounded-pilula bg-borda" />
          <div className="flex items-center justify-between gap-2 pt-2 pb-2">
            <h2 id={idTitulo} ref={titulo} tabIndex={-1} className="titulo text-[22px] leading-[30px] outline-none">
              Filtrar e ordenar
            </h2>
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setRascunho({ ...FILTROS_VAZIOS, q: rascunho.q })}
                className="pressionavel inline-flex h-11 items-center rounded-m px-3 font-medium text-verde-acao hover:bg-superficie-2"
              >
                Limpar
              </button>
              <button
                type="button"
                onClick={onFechar}
                className="pressionavel inline-flex h-11 w-11 items-center justify-center rounded-m text-texto hover:bg-superficie-2"
              >
                <IconeFechar />
                <span className="sr-only">Fechar sem aplicar</span>
              </button>
            </div>
          </div>
        </div>

        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-borda px-4 py-5">
          <PainelFiltros filtros={rascunho} contagens={numeros} sagas={sagas} onMudar={setRascunho} comOrdem />
        </div>

        <div className="shrink-0 border-t border-borda px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <button
            type="button"
            aria-disabled={total === 0 || undefined}
            aria-describedby={total === 0 ? `${idTitulo}-nenhum` : undefined}
            onClick={() => {
              if (total > 0) onAplicar(rascunho);
            }}
            className={`inline-flex h-12 w-full items-center justify-center rounded-m px-5 font-semibold tabular-nums ${
              total === 0
                ? "cursor-not-allowed bg-superficie-2 text-texto-3"
                : "pressionavel bg-verde-acao text-superficie hover:bg-verde-acao-hover"
            }`}
          >
            {total === 1 ? "Ver 1 livro" : `Ver ${total} livros`}
          </button>
          {total === 0 && (
            <p id={`${idTitulo}-nenhum`} className="mt-2 text-center text-sm text-texto-2">
              {temFiltro({ ...rascunho, q: "" }) ? "Nenhum livro com essas escolhas." : "Nenhum livro com essa busca."}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
