"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/** Marca, no history.state da lista, o lugar em que a pessoa estava. */
const MARCA = "sebolinhasLugar";
/** Espera depois da última rolagem antes de guardar (o Safari limita quantas vezes o histórico pode mudar). */
const ESPERA_MS = 200;

type Lugar = {
  /** Rolagem da página, em pixels. */
  y: number;
  /** Livros já carregados na grade. */
  limite?: number;
  /** Livro aberto a partir daqui: recebe o foco de volta. */
  livro?: string;
};

function lugarGuardado(): Lugar | null {
  const estado: unknown = window.history.state;
  if (typeof estado !== "object" || estado === null || !(MARCA in estado)) return null;
  const lugar = estado[MARCA] as Partial<Lugar> | null;
  return lugar && typeof lugar.y === "number" ? (lugar as Lugar) : null;
}

/** Guarda na própria entrada do histórico, sem mexer no que o Next escreveu nela. */
function guardar(lugar: Lugar) {
  try {
    window.history.replaceState({ ...window.history.state, [MARCA]: lugar }, "");
  } catch {
    /* o navegador recusou (muitas mudanças seguidas): fica o lugar anterior */
  }
}

/**
 * Quem abre um livro e volta encontra a lista como deixou: mesma rolagem e mesma quantidade de livros. O
 * Next guarda só as últimas 3 páginas visitadas; depois de alguns livros seguidos (ou ao recarregar), a
 * lista é montada de novo, e o lugar vem da entrada do histórico. Uma visita nova não tem lugar guardado e
 * começa do topo.
 *
 * Os livros são achados por `data-livro`, dentro de `raiz`.
 */
export function useLugarNaLista({
  raiz,
  caminho,
  limite,
  onLimite,
}: {
  raiz: RefObject<HTMLElement | null>;
  /** Endereço da lista: fora dele, nada é guardado. */
  caminho: "/" | "/acervo";
  limite?: number;
  onLimite?: (limite: number) => void;
}) {
  const atual = useRef({ limite, onLimite });
  useLayoutEffect(() => {
    atual.current = { limite, onLimite };
  });

  // Espera os livros que faltavam entrarem na página para só então rolar.
  const pendente = useRef<Lugar | null>(null);
  useLayoutEffect(() => {
    const lugar = pendente.current;
    if (!lugar || (lugar.limite ?? 0) > (limite ?? 0)) return;
    pendente.current = null;
    voltarPara(raiz.current, lugar);
  }, [limite, raiz]);

  // Roda ao montar e também quando o Next mostra de novo a página que tinha escondido.
  useLayoutEffect(() => {
    const lugar = lugarGuardado();
    if (!lugar) return;
    const { limite: carregados, onLimite: carregar } = atual.current;
    if (carregar && (lugar.limite ?? 0) > (carregados ?? 0)) {
      pendente.current = lugar;
      carregar(lugar.limite!);
    } else {
      voltarPara(raiz.current, lugar);
    }
  }, [raiz]);

  useEffect(() => {
    let espera = 0;
    const anotar = (livro?: string) => {
      window.clearTimeout(espera);
      if (window.location.pathname !== caminho) return;
      guardar({ y: Math.round(window.scrollY), limite: atual.current.limite, livro });
    };
    const aoRolar = () => {
      window.clearTimeout(espera);
      espera = window.setTimeout(anotar, ESPERA_MS);
    };
    // Na captura: antes de o link trocar de página.
    const aoClicar = (e: MouseEvent) => {
      const alvo = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-livro]") : null;
      anotar(alvo && raiz.current?.contains(alvo) ? alvo.dataset.livro : undefined);
    };
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("click", aoClicar, true);
    return () => {
      window.clearTimeout(espera);
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("click", aoClicar, true);
    };
  }, [caminho, raiz]);
}

function voltarPara(raiz: HTMLElement | null, lugar: Lugar) {
  window.scrollTo({ top: lugar.y, behavior: "instant" });
  if (!lugar.livro) return;
  raiz?.querySelector<HTMLElement>(`[data-livro="${CSS.escape(lugar.livro)}"]`)?.focus({ preventScroll: true });
  // Vale uma vez: recarregar a lista não leva o foco de novo para o livro.
  guardar({ y: lugar.y, limite: lugar.limite });
}
