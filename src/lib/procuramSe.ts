"use client";

/*
 * "Procuram-se": pedidos do "Não achou? A gente procura para você" (acervo).
 *
 * Os pedidos vão para a tabela public.procuram_se do Supabase
 * (supabase/migrations/20261219120000_criar_procuram_se.sql):
 *   - quem visita o site só INSERE (RLS: situacao = "novo"), sem ler nada de volta;
 *   - a equipe logada lista, marca "avisado" e ouve mudanças em tempo real.
 *
 * Se o Supabase não estiver configurado ou o envio falhar (sem rede, tabela ainda não criada),
 * o pedido fica numa fila no localStorage ("sebolinhas:procuram-se:pendentes") e é reenviado
 * na próxima vez que o formulário aparecer. A pessoa nunca perde o pedido.
 * A página do acervo usa só adicionarProcuraSe() e não sabe onde os dados ficam.
 */

import { obterClienteNavegador } from "./supabase/cliente";
import { digitosWhatsapp, validarWhatsapp } from "./whatsapp";

/** Fila de pedidos que ainda não chegaram ao Supabase. */
export const CHAVE_PROCURAM_SE_PENDENTES = "sebolinhas:procuram-se:pendentes";
/** Chave antiga (protótipo só no navegador): os pedidos dela entram na fila uma vez. */
const CHAVE_ANTIGA = "sebolinhas:procuram-se";
const LIMITE_FILA = 50;
const TABELA = "procuram_se";

export type PedidoProcura = {
  id: string;
  /** Nome do livro (e autor, se a pessoa escreveu), como ela digitou. */
  livro: string;
  /** WhatsApp só com dígitos, com DDD: "11987654321". */
  whatsapp: string;
  /** Quando o pedido foi feito (ISO). */
  criadoEm: string;
  /** O que estava aplicado no acervo na hora (ex.: "?q=quincas&genero=classicos"). */
  filtros: string;
  /** "novo" ao chegar; o dashboard marca "avisado" quando falar com a pessoa. */
  situacao: "novo" | "avisado";
};

type RegistroProcura = {
  id: string;
  livro: string;
  whatsapp: string;
  filtros: string;
  situacao: PedidoProcura["situacao"];
  criado_em: string;
};

type Envio = { livro: string; whatsapp: string; filtros: string };

// Validação e máscara do WhatsApp: fonte única em lib/whatsapp (a mesma do SAC).
// Celular com DDD existente; fixo e DDD 00 não passam.
export { formatarWhatsapp, validarWhatsapp } from "./whatsapp";

/** Só dígitos, sem o 55 do país. */
export function limparWhatsapp(texto: string) {
  return digitosWhatsapp(texto);
}

export function whatsappValido(texto: string) {
  return validarWhatsapp(texto).ok;
}

/* ---------- Fila local (só para o que ainda não subiu) ---------- */

function lerFila(): Envio[] {
  try {
    const valor: unknown = JSON.parse(window.localStorage.getItem(CHAVE_PROCURAM_SE_PENDENTES) ?? "[]");
    const fila = Array.isArray(valor) ? (valor as Envio[]) : [];
    // Migra a lista do protótipo (pedidos que nunca chegaram à loja).
    const antiga: unknown = JSON.parse(window.localStorage.getItem(CHAVE_ANTIGA) ?? "null");
    if (Array.isArray(antiga)) {
      for (const p of antiga as Partial<PedidoProcura>[]) {
        if (p.livro && p.whatsapp && p.situacao !== "avisado") {
          fila.push({ livro: p.livro, whatsapp: p.whatsapp, filtros: p.filtros ?? "" });
        }
      }
      window.localStorage.removeItem(CHAVE_ANTIGA);
      gravarFila(fila);
    }
    return fila;
  } catch {
    return [];
  }
}

function gravarFila(fila: Envio[]) {
  if (fila.length === 0) window.localStorage.removeItem(CHAVE_PROCURAM_SE_PENDENTES);
  else window.localStorage.setItem(CHAVE_PROCURAM_SE_PENDENTES, JSON.stringify(fila.slice(-LIMITE_FILA)));
}

async function enviarAoBanco(envio: Envio): Promise<boolean> {
  const supabase = obterClienteNavegador();
  if (!supabase) return false;
  try {
    // Sem .select(): o visitante não tem permissão de leitura, só de inserção.
    const { error } = await supabase.from(TABELA).insert(envio);
    return !error;
  } catch {
    return false;
  }
}

let reenviando: Promise<void> | null = null;

/** Tenta subir o que ficou na fila. Seguro para chamar várias vezes. */
export function reenviarProcuramSePendentes(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (reenviando) return reenviando;
  reenviando = (async () => {
    const fila = lerFila();
    const restantes: Envio[] = [];
    for (const envio of fila) {
      if (!(await enviarAoBanco(envio))) restantes.push(envio);
    }
    gravarFila(restantes);
  })().finally(() => {
    reenviando = null;
  });
  return reenviando;
}

/**
 * Guarda um pedido. Devolve true se ele chegou ao Supabase ou ficou na fila do navegador
 * para reenvio; false só quando nem o navegador deixou gravar.
 */
export async function adicionarProcuraSe(dados: { livro: string; whatsapp: string; filtros?: string }): Promise<boolean> {
  const envio: Envio = {
    livro: dados.livro.trim().slice(0, 160),
    whatsapp: limparWhatsapp(dados.whatsapp),
    filtros: (dados.filtros ?? "").slice(0, 500),
  };
  if (await enviarAoBanco(envio)) {
    void reenviarProcuramSePendentes();
    return true;
  }
  try {
    gravarFila([...lerFila(), envio]);
    return true;
  } catch {
    return false;
  }
}

/* ---------- Para o dashboard (equipe logada) ---------- */

const doBanco = (r: RegistroProcura): PedidoProcura => ({
  id: r.id,
  livro: r.livro,
  whatsapp: r.whatsapp,
  filtros: r.filtros,
  situacao: r.situacao,
  criadoEm: r.criado_em,
});

/** Pedidos, do mais novo para o mais antigo. Lista vazia sem Supabase ou sem permissão. */
export async function listarProcuramSe(): Promise<PedidoProcura[]> {
  const supabase = obterClienteNavegador();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from(TABELA)
    .select("id, livro, whatsapp, filtros, situacao, criado_em")
    .order("criado_em", { ascending: false })
    .limit(500);
  if (error || !data) return [];
  return (data as RegistroProcura[]).map(doBanco);
}

/** Marca um pedido como "avisado" (ou volta para "novo"). Devolve false se não gravou. */
export async function marcarProcuraSe(id: string, situacao: PedidoProcura["situacao"]): Promise<boolean> {
  const supabase = obterClienteNavegador();
  if (!supabase) return false;
  const { error } = await supabase.from(TABELA).update({ situacao }).eq("id", id);
  return !error;
}

/** Avisa quando a tabela muda (pedido novo ou marcado em outro aparelho). Devolve a função para parar. */
export function ouvirProcuramSe(avisar: () => void): () => void {
  const supabase = obterClienteNavegador();
  if (!supabase) return () => {};
  const canal = supabase
    .channel("sebolinhas:procuram-se")
    .on("postgres_changes", { event: "*", schema: "public", table: TABELA }, () => avisar())
    .subscribe();
  return () => {
    void supabase.removeChannel(canal);
  };
}
