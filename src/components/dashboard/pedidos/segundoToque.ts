"use client";

import { useLayoutEffect, useRef, type KeyboardEvent, type SyntheticEvent } from "react";

const ESPERA_MS = 700;

/**
 * Quando os botões de um lugar mudam, o segundo toque de um toque duplo cairia num botão que a pessoa
 * ainda não leu. Os cliques nesse lugar só valem um instante depois da mudança. `chave` descreve o
 * que está na tela: mudou a chave, recomeça a espera.
 */
export function useSegundoToque(chave: string) {
  const mudouEm = useRef(0);
  useLayoutEffect(() => {
    mudouEm.current = performance.now();
  }, [chave]);

  const barrar = (e: SyntheticEvent) => {
    if (performance.now() - mudouEm.current >= ESPERA_MS) return;
    e.preventDefault();
    e.stopPropagation();
  };
  return {
    onClickCapture: barrar,
    onSubmitCapture: barrar,
    // Tecla mantida apertada: só o primeiro Enter vale.
    onKeyDownCapture: (e: KeyboardEvent) => {
      if (e.repeat && e.key === "Enter") e.preventDefault();
    },
  };
}
