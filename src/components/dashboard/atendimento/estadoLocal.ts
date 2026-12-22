"use client";

// Estado da caixa de atendimento que é só desta atendente, neste navegador:
// - rascunhos por conversa (memória + sessionStorage da aba);
// - até onde ela já leu cada conversa (localStorage, vale para todas as abas);
// - quais mudanças de estado ela mesma fez nesta aba (para avisar só das que vieram de fora).
//
// PRODUÇÃO: "lidas" iria para o servidor, por atendente.

import { useSyncExternalStore } from "react";
import { ATENDENTE } from "@/lib/sac/config";
import type { Conversa } from "@/lib/sac/tipos";

/* ---------- Rascunhos ---------- */

export type Rascunho = { texto: string; modo: "resposta" | "nota" };

const CHAVE_RASCUNHOS = "sebolinhas:atd:rascunhos:v1";
let rascunhos: Record<string, Rascunho> | null = null;

function lerRascunhos(): Record<string, Rascunho> {
  if (rascunhos) return rascunhos;
  rascunhos = {};
  try {
    const bruto = sessionStorage.getItem(CHAVE_RASCUNHOS);
    if (bruto) rascunhos = JSON.parse(bruto) as Record<string, Rascunho>;
  } catch {
    /* sessionStorage indisponível: fica só na memória */
  }
  return rascunhos;
}

export function rascunhoDe(id: string): Rascunho | undefined {
  if (typeof window === "undefined") return undefined;
  return lerRascunhos()[id];
}

export function guardarRascunho(id: string, r: Rascunho) {
  const todos = lerRascunhos();
  if (r.texto === "" && r.modo === "resposta") delete todos[id];
  else todos[id] = r;
  try {
    sessionStorage.setItem(CHAVE_RASCUNHOS, JSON.stringify(todos));
  } catch {
    /* sem espaço ou bloqueado: a memória ainda guarda */
  }
}

/** Apaga todos os rascunhos desta aba (usado ao voltar às conversas de exemplo). */
export function apagarRascunhos() {
  rascunhos = {};
  try {
    sessionStorage.removeItem(CHAVE_RASCUNHOS);
  } catch {
    /* sessionStorage indisponível: a memória já foi limpa */
  }
}

/* ---------- Ações feitas nesta aba ---------- */

const acoesLocais = new Set<string>();

/** Marca que a próxima mudança de estado desta conversa foi feita aqui (não é "de outra aba"). */
export function marcarAcaoLocal(id: string) {
  acoesLocais.add(id);
}

/** Devolve true (e limpa a marca) se a mudança veio desta aba. */
export function foiAcaoLocal(id: string): boolean {
  return acoesLocais.delete(id);
}

/* ---------- Lidas ---------- */

const CHAVE_LIDAS = "sebolinhas:atd:lidas:v1";
type Lidas = Record<string, number>;
const NENHUMA: Lidas = {};
let cacheLidas: Lidas | null = null;
const ouvintes = new Set<() => void>();

function lerLidas(): Lidas {
  if (cacheLidas) return cacheLidas;
  try {
    cacheLidas = JSON.parse(localStorage.getItem(CHAVE_LIDAS) ?? "{}") as Lidas;
  } catch {
    cacheLidas = {};
  }
  return cacheLidas;
}

function assinarLidas(avisar: () => void) {
  ouvintes.add(avisar);
  const deOutraAba = (e: StorageEvent) => {
    if (e.key !== CHAVE_LIDAS) return;
    cacheLidas = null;
    avisar();
  };
  window.addEventListener("storage", deOutraAba);
  return () => {
    ouvintes.delete(avisar);
    window.removeEventListener("storage", deOutraAba);
  };
}

export function useLidas(): Lidas {
  return useSyncExternalStore(assinarLidas, lerLidas, () => NENHUMA);
}

export function marcarLida(id: string, ate: number) {
  const atual = lerLidas();
  if ((atual[id] ?? 0) >= ate) return;
  cacheLidas = { ...atual, [id]: ate };
  try {
    localStorage.setItem(CHAVE_LIDAS, JSON.stringify(cacheLidas));
  } catch {
    /* segue só na memória */
  }
  ouvintes.forEach((o) => o());
}

/** Hora da última mensagem do cliente (0 se não houver). */
export function ultimaDoCliente(c: Conversa): number {
  for (let i = c.mensagens.length - 1; i >= 0; i--) if (c.mensagens[i].autor === "cliente") return c.mensagens[i].em;
  return 0;
}

/**
 * Conversa minha ("Com Ana") com mensagem do cliente que eu ainda não vi.
 * "Vi" = abri a conversa depois que a mensagem chegou, ou respondi/entrei depois dela.
 */
export function naoLidaMinha(c: Conversa, lidas: Lidas): boolean {
  if (c.estado !== "atendendo" || c.atendente !== ATENDENTE.nome) return false;
  const doCliente = ultimaDoCliente(c);
  if (!doCliente) return false;
  let daEquipe = 0;
  for (const m of c.mensagens) if ((m.autor === "equipe" || m.tipo === "entrou") && m.em > daEquipe) daEquipe = m.em;
  return doCliente > Math.max(lidas[c.id] ?? 0, daEquipe);
}

/**
 * O que os contadores (aba "Aguardando vocês" e item do menu) contam: conversas que precisam
 * de alguém agora = esperando alguém assumir + minhas com mensagem nova não lida.
 */
export function precisaDeVoces(c: Conversa, lidas: Lidas): boolean {
  return c.estado === "esperando" || naoLidaMinha(c, lidas);
}
