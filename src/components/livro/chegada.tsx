"use client";

import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from "react";

/*
 * Quem usa leitor de tela ou teclado e abre um livro sem recarregar o site: o título certo é anunciado e o
 * foco vai para o conteúdo novo.
 */

const PROVISORIO = "Abrindo o livro… · Seboreando";

const nuncaMuda = () => () => {};
const noNavegador = () => true;
const noServidor = () => false;

const temTituloDaPagina = () =>
  Array.from(document.querySelectorAll("title")).some(
    // O <title> de um desenho SVG não é o da página.
    (t) => t instanceof HTMLTitleElement && t.textContent !== PROVISORIO,
  );

/**
 * O título do livro chega um instante depois da página. Sem nenhum título nesse meio-tempo, o Next anuncia o
 * primeiro h1 que encontra, que é o da página anterior (ela continua no documento, escondida).
 */
export function TituloAoAbrir() {
  const montado = useSyncExternalStore(nuncaMuda, noNavegador, noServidor);
  const [chegou, setChegou] = useState(false);

  useLayoutEffect(() => {
    if (chegou) return;
    const conferir = () => temTituloDaPagina() && setChegou(true);
    conferir();
    const vigia = new MutationObserver(conferir);
    vigia.observe(document.head, { childList: true });
    return () => vigia.disconnect();
  }, [chegou]);

  return montado && !chegou ? <title>{PROVISORIO}</title> : null;
}

/** O primeiro livro desta aba foi aberto direto pelo endereço? Aí o próprio navegador cuida do foco. */
let jaAbriuLivro = false;
function abriuPeloEndereco() {
  if (jaAbriuLivro) return false;
  jaAbriuLivro = true;
  const carga = performance.getEntriesByType("navigation")[0];
  return Boolean(carga) && new URL(carga.name).pathname === window.location.pathname;
}

export function useFocoAoChegar(ref: RefObject<HTMLElement | null>) {
  // Roda ao montar e quando o Next mostra de novo uma página que tinha guardado.
  useEffect(() => {
    if (!abriuPeloEndereco()) ref.current?.focus({ preventScroll: true });
  }, [ref]);
}
