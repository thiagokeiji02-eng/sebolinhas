"use client";

import { useCallback, useSyncExternalStore } from "react";

/*
 * Sacola da loja, compartilhada entre a página inicial e o acervo.
 * Fica no localStorage (chave "sebolinhas:sacola", lista de ids de livros) para não
 * se perder ao trocar de página ou recarregar. Cada exemplar é único: sem quantidade.
 */

const CHAVE = "sebolinhas:sacola";
const EVENTO = "sebolinhas:sacola";
const VAZIA: string[] = [];

let cacheTexto: string | null = null;
let cacheLista: string[] = VAZIA;

function ler(): string[] {
  let texto: string | null = null;
  try {
    texto = window.localStorage.getItem(CHAVE);
  } catch {
    return cacheLista;
  }
  if (texto === cacheTexto) return cacheLista;
  cacheTexto = texto;
  try {
    const valor: unknown = texto ? JSON.parse(texto) : [];
    cacheLista = Array.isArray(valor) ? valor.filter((v): v is string => typeof v === "string") : VAZIA;
  } catch {
    cacheLista = VAZIA;
  }
  return cacheLista;
}

function gravar(lista: string[]) {
  cacheLista = lista;
  try {
    cacheTexto = JSON.stringify(lista);
    window.localStorage.setItem(CHAVE, cacheTexto);
  } catch {
    // Sem localStorage (modo privado antigo): a sacola vale só nesta página.
  }
  window.dispatchEvent(new Event(EVENTO));
}

function assinar(avisar: () => void) {
  const aoMudar = (e: Event) => {
    if (e instanceof StorageEvent && e.key !== CHAVE) return;
    avisar();
  };
  window.addEventListener(EVENTO, aoMudar);
  window.addEventListener("storage", aoMudar);
  return () => {
    window.removeEventListener(EVENTO, aoMudar);
    window.removeEventListener("storage", aoMudar);
  };
}

export function useSacola() {
  const ids = useSyncExternalStore(assinar, ler, () => VAZIA);
  const adicionar = useCallback((id: string) => {
    const atual = ler();
    if (!atual.includes(id)) gravar([...atual, id]);
  }, []);
  return { ids, adicionar };
}
