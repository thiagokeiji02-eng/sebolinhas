"use client";

import { ORDENS, type Ordem } from "@/lib/filtrosAcervo";
import { IconeCheck } from "../Icones";
import { Folha } from "./Folha";

type Props = {
  ordem: Ordem;
  onEscolher: (ordem: Ordem) => void;
  /** `porLayout`: a folha fechou sozinha porque a tela virou layout de computador. */
  onFechar: (porLayout?: boolean) => void;
};

/**
 * Celular: a folha "Ordenar". Um toque escolhe, aplica e fecha. São botões, e não opções de
 * rádio, para a seta do teclado passear pela lista sem trocar a ordem a cada passo.
 */
export function FolhaOrdem({ ordem, onEscolher, onFechar }: Props) {
  return (
    <Folha titulo="Ordenar" rotuloFechar="Fechar" onFechar={() => onFechar()} onComputador={() => onFechar(true)}>
      <ul>
        {ORDENS.map((o) => {
          const atual = o.slug === ordem;
          return (
            <li key={o.slug}>
              <button
                type="button"
                aria-pressed={atual}
                onClick={() => onEscolher(o.slug)}
                className={`-mx-2 flex min-h-12 w-[calc(100%+16px)] items-center justify-between gap-3 rounded-p px-2 text-left transition-colors duration-150 ease-marca hover:bg-superficie-2 ${
                  atual ? "font-semibold text-verde-acao" : "text-texto"
                }`}
              >
                {o.nome}
                {atual && <IconeCheck className="shrink-0" />}
              </button>
            </li>
          );
        })}
      </ul>
    </Folha>
  );
}
