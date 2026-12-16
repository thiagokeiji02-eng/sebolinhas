"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronRight, Maximize2, X } from "lucide-react";
import type { Etapa, Postagem } from "@/data/conteudo";
import { CURVA, MOLA } from "../movimento";
import { raizPainel } from "./Flutuante";
import { MenuMover } from "./MenuMover";
import { PostagemDetalhe } from "./PostagemDetalhe";

/**
 * Painel lateral ("peek" do Notion). O fundo nasce do cartão clicado (layoutId)
 * e o conteúdo entra logo depois. Esc ou o véu fecham; o foco volta ao cartão.
 */
export function PainelLateral({
  aberta,
  postagem,
  etapas,
  hoje,
  aoFechar,
  aoExpandir,
  aoExcluir,
}: {
  aberta: { id: string; chave?: string } | null;
  postagem: Postagem | null;
  etapas: Etapa[];
  hoje: string;
  aoFechar: () => void;
  aoExpandir: (id: string) => void;
  aoExcluir: (id: string) => void;
}) {
  const reduzido = useReducedMotion();
  const idTitulo = useId();
  const [raiz, setRaiz] = useState<HTMLElement | null>(null);
  const ancora = useRef<HTMLSpanElement>(null);
  const voltarFoco = useRef<HTMLElement | null>(null);
  const visivel = !!(aberta && postagem);

  useEffect(() => {
    setRaiz(raizPainel(ancora.current));
  }, []);

  useEffect(() => {
    if (!visivel) return;
    voltarFoco.current = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => {
      const titulo = document.getElementById(idTitulo) as HTMLTextAreaElement | null;
      titulo?.focus({ preventScroll: true });
      if (titulo && !titulo.value) titulo.setSelectionRange(0, 0);
    }, 220);
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) aoFechar();
    };
    window.addEventListener("keydown", tecla);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", tecla);
      const alvo = voltarFoco.current;
      if (alvo && document.contains(alvo)) alvo.focus({ preventScroll: true });
    };
  }, [visivel, aoFechar, idTitulo]);

  const chave = reduzido ? undefined : aberta?.chave;
  const nomeEtapa = postagem ? etapas.find((e) => e.id === postagem.etapa)?.nome : "";

  return (
    <>
      <span ref={ancora} hidden />
      {raiz &&
        createPortal(
          <AnimatePresence>
            {visivel && postagem && (
              <div key="peek" className="ct-peek-camada">
                <motion.div
                  className="ct-peek__veu"
                  onClick={aoFechar}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.24, ease: CURVA } }}
                  exit={{ opacity: 0, pointerEvents: "none", transition: { duration: 0.2, ease: CURVA } }}
                  aria-hidden="true"
                />
                <div className="ct-peek" role="dialog" aria-modal="true" aria-labelledby={idTitulo}>
                  <motion.div
                    layoutId={chave}
                    className="ct-peek__fundo"
                    style={{ borderRadius: 16 }}
                    initial={chave ? undefined : { opacity: 0, x: 48 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={chave ? { opacity: 0, transition: { duration: 0.18, delay: 0.12 } } : { opacity: 0, x: 48, transition: { duration: 0.2, ease: CURVA } }}
                    transition={MOLA}
                  />
                  <motion.div
                    className="ct-peek__conteudo"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0, transition: { duration: 0.26, ease: CURVA, delay: chave ? 0.16 : 0.06 } }}
                    exit={{ opacity: 0, pointerEvents: "none", transition: { duration: 0.1 } }}
                  >
                    <div className="ct-peek__barra">
                      <p className="ct-peek__trilha">
                        Conteúdo
                        <ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" />
                        <span>{nomeEtapa}</span>
                      </p>
                      <div className="ct-peek__acoes">
                        <button
                          type="button"
                          className="botao-icone botao-icone--p"
                          aria-label="Abrir como página"
                          title="Abrir como página"
                          onClick={() => aoExpandir(postagem.id)}
                        >
                          <Maximize2 size={16} strokeWidth={1.75} aria-hidden="true" />
                        </button>
                        <MenuMover postagem={postagem} etapas={etapas} aoExcluir={() => aoExcluir(postagem.id)} />
                        <button type="button" className="botao-icone botao-icone--p" aria-label="Fechar painel" title="Fechar (Esc)" onClick={aoFechar}>
                          <X size={18} strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="ct-peek__rolagem">
                      <PostagemDetalhe postagem={postagem} etapas={etapas} hoje={hoje} modo="peek" idTitulo={idTitulo} />
                    </div>
                  </motion.div>
                </div>
              </div>
            )}
          </AnimatePresence>,
          raiz,
        )}
    </>
  );
}
