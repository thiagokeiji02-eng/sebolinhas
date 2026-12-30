"use client";

import Link from "next/link";
import { useSyncExternalStore, type MouseEvent } from "react";
import { IconeSeta } from "../Icones";

/** O pedaço da Navigation API usado aqui (o TypeScript ainda não a conhece; navegador antigo não a tem). */
type Navegacao = EventTarget & {
  currentEntry: { index: number } | null;
  entries: () => { url: string | null }[];
};
const navegacao = () => (window as { navigation?: Navegacao }).navigation;

/** A lista do site (acervo ou início) mais próxima no histórico desta aba, antes da página atual. */
function listaAnterior(): { href: string; passos: number } | null {
  const nav = navegacao();
  if (!nav?.currentEntry) return null;
  const agora = nav.currentEntry.index;
  const entradas = nav.entries();
  for (let i = agora; i >= 0; i--) {
    const url = entradas[i]?.url;
    if (!url) continue;
    const { pathname, search } = new URL(url);
    if (pathname === "/acervo" || pathname === "/") return { href: `${pathname}${search}`, passos: i - agora };
  }
  return null;
}

function assinar(avisar: () => void) {
  const nav = navegacao();
  nav?.addEventListener("currententrychange", avisar);
  return () => nav?.removeEventListener("currententrychange", avisar);
}
const hrefDaLista = () => listaAnterior()?.href ?? "/acervo";
const hrefNoServidor = () => "/acervo";

/**
 * "Voltar para o acervo": volta no histórico até a lista de onde a pessoa veio, mesmo depois de vários livros
 * seguidos, e ela aparece como estava (filtros, livros carregados e rolagem: useLugarNaLista). Quem chegou
 * por um link vai para o acervo completo.
 */
export function VoltarParaLista() {
  const href = useSyncExternalStore(assinar, hrefDaLista, hrefNoServidor);

  const voltar = (e: MouseEvent) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const lista = listaAnterior();
    if (!lista?.passos) return;
    e.preventDefault();
    window.history.go(lista.passos);
  };

  return (
    <Link
      href={href}
      onClick={voltar}
      className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-m px-2 font-medium text-texto-2 transition-colors duration-150 ease-marca hover:text-texto"
    >
      <IconeSeta className="rotate-180" />
      {href.startsWith("/acervo") ? "Voltar para o acervo" : "Voltar para o início"}
    </Link>
  );
}
