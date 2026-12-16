"use client";

import { useRef, type KeyboardEvent } from "react";
import { LayoutGroup, motion } from "motion/react";
import { MOLA } from "./movimento";

export type Aba<T extends string> = { id: T; rotulo: string; contador?: number };

/** Abas em pílula com contador. O fundo da aba ativa desliza de uma para outra. */
export function Abas<T extends string>({
  grupo,
  abas,
  ativa,
  aoTrocar,
  controla,
  rotulo,
}: {
  grupo: string;
  abas: Aba<T>[];
  ativa: T;
  aoTrocar: (id: T) => void;
  controla: string;
  rotulo: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const teclar = (e: KeyboardEvent, i: number) => {
    let alvo = -1;
    if (e.key === "ArrowRight") alvo = (i + 1) % abas.length;
    else if (e.key === "ArrowLeft") alvo = (i - 1 + abas.length) % abas.length;
    else if (e.key === "Home") alvo = 0;
    else if (e.key === "End") alvo = abas.length - 1;
    if (alvo < 0) return;
    e.preventDefault();
    aoTrocar(abas[alvo].id);
    refs.current[alvo]?.focus();
  };

  return (
    <LayoutGroup id={grupo}>
      <div className="abas" role="tablist" aria-label={rotulo}>
        {abas.map((a, i) => {
          const eAtiva = a.id === ativa;
          return (
            <button
              key={a.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={eAtiva}
              aria-controls={controla}
              tabIndex={eAtiva ? 0 : -1}
              className="abas__aba"
              onClick={() => aoTrocar(a.id)}
              onKeyDown={(e) => teclar(e, i)}
            >
              {eAtiva && (
                <motion.span layoutId="aba-ativa" className="abas__fundo" transition={MOLA} aria-hidden="true" />
              )}
              <span className="abas__texto">{a.rotulo}</span>
              {a.contador !== undefined && <span className="abas__contador">{a.contador}</span>}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
