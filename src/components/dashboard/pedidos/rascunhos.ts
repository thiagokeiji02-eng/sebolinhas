"use client";

import { useSyncExternalStore } from "react";

/*
 * O que a equipe escreveu num pedido e ainda não salvou (anotação e código de rastreio). Fica na
 * memória da aba: fechar o detalhe, trocar de tela ou outra pessoa mudar o pedido não apaga nada.
 */

export type Rascunho = {
  texto: string;
  /** O que estava salvo quando a pessoa começou a escrever ("" = vazio). */
  base: string;
  /** A pessoa já deixou de lado: continua guardado, mas não segura a saída da página. */
  deLado?: boolean;
};

const guardados = new Map<string, Rascunho>();
const ouvintes = new Set<() => void>();

/** Recarregar ou fechar a aba perderia o texto: o navegador pergunta antes. */
const aoSair = (e: BeforeUnloadEvent) => e.preventDefault();

export function guardarRascunho(chave: string, novo: Rascunho | null) {
  if (novo) guardados.set(chave, novo);
  else guardados.delete(chave);
  if ([...guardados.values()].some((r) => !r.deLado && r.texto.trim() !== r.base.trim())) {
    window.addEventListener("beforeunload", aoSair);
  } else {
    window.removeEventListener("beforeunload", aoSair);
  }
  ouvintes.forEach((f) => f());
}

export const useRascunho = (chave: string): Rascunho | null =>
  useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => guardados.get(chave) ?? null,
    () => null,
  );

export const chaveAnotacao = (pedidoId: string) => `anotacao:${pedidoId}`;
export const chaveRastreio = (pedidoId: string) => `rastreio:${pedidoId}`;
