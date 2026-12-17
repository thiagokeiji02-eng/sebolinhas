"use client";

import { useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { LayoutGroup, motion } from "motion/react";
import { MOLA } from "./movimento";
import { Roleta } from "./Numeros";

export type Aba<T extends string> = { id: T; rotulo: string; contador?: number };

export const idAba = (base: string, id: string) =>
  `${base}-${id
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-")}`;

/** Abas em pílula com contador. O fundo da aba ativa desliza de uma para outra. */
export function Abas<T extends string>({
  grupo,
  abas,
  ativa,
  aoTrocar,
  controla,
  rotulo,
  idBase,
}: {
  grupo: string;
  abas: Aba<T>[];
  ativa: T;
  aoTrocar: (id: T) => void;
  controla: string;
  rotulo: string;
  idBase?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  // O fundo só desliza quando a pessoa está mexendo nas abas (ponteiro ou foco nelas).
  // Assim, ao voltar para a tela, ele não "corrige" a posição enquanto o cartão sobe na entrada.
  const [armado, setArmado] = useState(false);
  const desarmar = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setArmado(false);
  };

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
      <div
        className="abas"
        role="tablist"
        aria-label={rotulo}
        onPointerDown={() => setArmado(true)}
        onFocus={() => setArmado(true)}
        onBlur={desarmar}
      >
        {abas.map((a, i) => {
          const eAtiva = a.id === ativa;
          return (
            <button
              key={a.id}
              id={idBase ? idAba(idBase, a.id) : undefined}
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
                <motion.span
                  layoutId={armado ? "aba-ativa" : undefined}
                  className="abas__fundo"
                  transition={MOLA}
                  aria-hidden="true"
                />
              )}
              <span className="abas__texto">{a.rotulo}</span>
              {a.contador !== undefined && <span className="abas__contador">
                  <Roleta valor={a.contador} />
                </span>}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
