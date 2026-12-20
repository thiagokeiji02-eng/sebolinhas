"use client";

import { useSyncExternalStore } from "react";
import {
  apagarProcuraSe,
  listarProcuramSe,
  marcarProcuraSe,
  ouvirProcuramSe,
  type PedidoProcura,
} from "@/lib/procuramSe";

/*
 * Pedidos do "A gente procura para você", compartilhados entre a tela Procuram-se e o
 * contador do menu (os dois leem o mesmo estado; uma leitura só no Supabase).
 * Atualiza sozinho pelo Realtime, ao voltar para a aba e quando a internet volta.
 */

export type EstadoProcuramSe = {
  pedidos: PedidoProcura[];
  /** Ainda não chegou a primeira resposta. */
  carregando: boolean;
  /** A última leitura falhou: a lista na tela é a última que deu certo. */
  semConexao: boolean;
};

const INICIAL: EstadoProcuramSe = { pedidos: [], carregando: true, semConexao: false };

let estado: EstadoProcuramSe = INICIAL;
const ouvintes = new Set<() => void>();
let pararRealtime: (() => void) | null = null;
let pedidoEmVoo: Promise<void> | null = null;
let deNovo = false;
let espera: ReturnType<typeof setTimeout> | null = null;

function avisar() {
  ouvintes.forEach((f) => f());
}

function mudar(novo: Partial<EstadoProcuramSe>) {
  estado = { ...estado, ...novo };
  avisar();
}

/** Lê de novo do Supabase. Chamadas durante uma leitura viram uma leitura a mais no fim. */
export function recarregarProcuramSe(): Promise<void> {
  if (pedidoEmVoo) {
    deNovo = true;
    return pedidoEmVoo;
  }
  pedidoEmVoo = (async () => {
    do {
      deNovo = false;
      const lista = await listarProcuramSe();
      if (lista === null) mudar({ carregando: false, semConexao: true });
      else mudar({ pedidos: lista, carregando: false, semConexao: false });
    } while (deNovo);
  })().finally(() => {
    pedidoEmVoo = null;
  });
  return pedidoEmVoo;
}

/** Junta rajadas de avisos do Realtime numa leitura só. */
function recarregarEmBreve() {
  if (espera) clearTimeout(espera);
  espera = setTimeout(() => {
    espera = null;
    void recarregarProcuramSe();
  }, 250);
}

function aoVoltar() {
  if (document.visibilityState === "visible") recarregarEmBreve();
}

function iniciar() {
  void recarregarProcuramSe();
  pararRealtime = ouvirProcuramSe(recarregarEmBreve);
  window.addEventListener("online", recarregarEmBreve);
  document.addEventListener("visibilitychange", aoVoltar);
}

function parar() {
  pararRealtime?.();
  pararRealtime = null;
  window.removeEventListener("online", recarregarEmBreve);
  document.removeEventListener("visibilitychange", aoVoltar);
}

function assinar(f: () => void) {
  ouvintes.add(f);
  if (ouvintes.size === 1) iniciar();
  return () => {
    ouvintes.delete(f);
    if (ouvintes.size === 0) parar();
  };
}

export function useProcuramSe(): EstadoProcuramSe {
  return useSyncExternalStore(
    assinar,
    () => estado,
    () => INICIAL,
  );
}

/** Marca na tela na hora e grava; se o banco recusar, volta como estava. */
export async function trocarSituacao(id: string, situacao: PedidoProcura["situacao"]): Promise<boolean> {
  const antes = estado.pedidos;
  mudar({ pedidos: antes.map((p) => (p.id === id ? { ...p, situacao } : p)) });
  const ok = await marcarProcuraSe(id, situacao);
  if (!ok) {
    mudar({ pedidos: estado.pedidos.map((p) => (p.id === id ? (antes.find((a) => a.id === id) ?? p) : p)) });
    void recarregarProcuramSe();
  }
  return ok;
}

/** Tira da tela na hora e apaga; se o banco recusar, o pedido volta. */
export async function apagar(id: string): Promise<boolean> {
  const antes = estado.pedidos;
  mudar({ pedidos: antes.filter((p) => p.id !== id) });
  const ok = await apagarProcuraSe(id);
  if (!ok) {
    mudar({ pedidos: antes });
    void recarregarProcuramSe();
  }
  return ok;
}
