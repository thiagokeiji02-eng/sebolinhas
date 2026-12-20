"use client";

/*
 * "Procuram-se": pedidos do "Não achou? A gente procura para você" (acervo).
 *
 * Os pedidos vão para a tabela public.procuram_se do Supabase
 * (supabase/migrations/20261219120000_criar_procuram_se.sql e
 *  supabase/migrations/20261219150000_procuram_se_idempotencia_limite.sql):
 *   - quem visita o site só INSERE (RLS: situacao = "novo"), sem ler nada de volta;
 *   - cada pedido leva um cliente_id único: reenviar nunca duplica (o banco recusa com 23505);
 *   - o banco limita envios de visitantes (5 por WhatsApp em 24 h, 30 no total em 10 min);
 *   - a equipe logada lista, marca "avisado" e ouve mudanças em tempo real.
 *
 * Se o envio falhar por rede ou indisponibilidade, o pedido fica numa fila no localStorage
 * ("sebolinhas:procuram-se:pendentes") e é reenviado na próxima vez que o formulário aparecer.
 * A fila nunca é regravada a partir de uma cópia antiga: cada mudança relê a fila e aplica só a
 * sua alteração (acrescentar ou tirar um id), dentro de uma trava do navegador (Web Locks) que
 * vale para todas as abas. Só uma aba por vez faz o reenvio.
 * A página do acervo usa só adicionarProcuraSe() e não sabe onde os dados ficam.
 */

import { obterClienteNavegador } from "./supabase/cliente";
import { digitosWhatsapp, validarWhatsapp } from "./whatsapp";

/** Fila de pedidos que ainda não chegaram ao Supabase. */
export const CHAVE_PROCURAM_SE_PENDENTES = "sebolinhas:procuram-se:pendentes";
/** Chave antiga (protótipo só no navegador): os pedidos dela entram na fila uma vez. */
const CHAVE_ANTIGA = "sebolinhas:procuram-se";
const TRAVA_FILA = "sebolinhas:procuram-se:fila";
const TRAVA_REENVIO = "sebolinhas:procuram-se:reenvio";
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

/**
 * Resultado de adicionarProcuraSe():
 * - "enviado": chegou ao Supabase (ou já estava lá);
 * - "na-fila": sem conexão agora; fica no navegador e sobe depois;
 * - "limite": o banco recusou por excesso de pedidos (não adianta reenviar);
 * - "erro": nem o navegador conseguiu guardar, ou o banco recusou os dados.
 */
export type ResultadoProcura = "enviado" | "na-fila" | "limite" | "erro";

type RegistroProcura = {
  id: string;
  livro: string;
  whatsapp: string;
  filtros: string;
  situacao: PedidoProcura["situacao"];
  criado_em: string;
};

/** Um pedido a enviar. id = cliente_id no banco (chave de idempotência). */
type Envio = { id: string; livro: string; whatsapp: string; filtros: string };

/** O que aconteceu com um envio: só "falhou" volta (ou fica) na fila. */
type Resposta = "enviado" | "limite" | "invalido" | "falhou";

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

/** UUID v4. randomUUID só existe em contexto seguro (https ou localhost); fora dele, monta na mão. */
function novoId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/* ---------- Fila local (só para o que ainda não subiu) ---------- */

/** Lê a fila. Itens de versões antigas sem id ganham um (gravado na próxima alteração). */
function lerFila(): Envio[] {
  try {
    const valor: unknown = JSON.parse(window.localStorage.getItem(CHAVE_PROCURAM_SE_PENDENTES) ?? "[]");
    if (!Array.isArray(valor)) return [];
    return (valor as Partial<Envio>[])
      .filter((e) => typeof e?.livro === "string" && typeof e?.whatsapp === "string")
      .map((e) => ({ id: e.id || novoId(), livro: e.livro!, whatsapp: e.whatsapp!, filtros: e.filtros ?? "" }));
  } catch {
    return [];
  }
}

function gravarFila(fila: Envio[]) {
  if (fila.length === 0) window.localStorage.removeItem(CHAVE_PROCURAM_SE_PENDENTES);
  else window.localStorage.setItem(CHAVE_PROCURAM_SE_PENDENTES, JSON.stringify(fila.slice(-LIMITE_FILA)));
}

/** Pedidos do protótipo (chave antiga) que nunca chegaram à loja; apaga a chave antiga. */
function tirarListaAntiga(): Envio[] {
  try {
    const antiga: unknown = JSON.parse(window.localStorage.getItem(CHAVE_ANTIGA) ?? "null");
    if (!Array.isArray(antiga)) return [];
    window.localStorage.removeItem(CHAVE_ANTIGA);
    return (antiga as Partial<PedidoProcura>[])
      .filter((p) => p.livro && p.whatsapp && p.situacao !== "avisado")
      .map((p) => ({ id: novoId(), livro: p.livro!, whatsapp: p.whatsapp!, filtros: p.filtros ?? "" }));
  } catch {
    return [];
  }
}

/**
 * Única forma de mudar a fila: relê o que está gravado agora, aplica a mudança e grava, tudo
 * dentro da trava (que vale entre abas). O trecho travado é síncrono e curto: nunca espera rede.
 * Sem Web Locks (navegador antigo), a leitura e a gravação ainda acontecem sem pausa no meio,
 * então nesta aba nada se perde.
 */
async function alterarFila(mudar: (fila: Envio[]) => Envio[]): Promise<void> {
  const aplicar = () => gravarFila(mudar(lerFila()));
  const travas = typeof navigator !== "undefined" ? navigator.locks : undefined;
  if (travas) await travas.request(TRAVA_FILA, aplicar);
  else aplicar();
}

function lerResposta(erro: { code?: string; message?: string } | null): Resposta {
  if (!erro) return "enviado";
  // 23505: o cliente_id já existe, ou seja, uma tentativa anterior chegou. Está salvo.
  if (erro.code === "23505") return "enviado";
  if (erro.code === "P0001" && erro.message?.startsWith("limite_procuram_se")) return "limite";
  // Dados recusados pelas regras da tabela: reenviar não muda nada.
  if (erro.code === "23514" || erro.code === "22P02" || erro.code === "22001") return "invalido";
  // Rede, banco fora do ar, coluna ainda não criada (PGRST204) e afins: tenta de novo depois.
  return "falhou";
}

async function enviarAoBanco(envio: Envio): Promise<Resposta> {
  const supabase = obterClienteNavegador();
  if (!supabase) return "falhou";
  try {
    // Sem .select(): o visitante não tem permissão de leitura, só de inserção.
    const { error } = await supabase.from(TABELA).insert({
      cliente_id: envio.id,
      livro: envio.livro,
      whatsapp: envio.whatsapp,
      filtros: envio.filtros,
    });
    return lerResposta(error);
  } catch {
    return "falhou";
  }
}

let reenviando: Promise<void> | null = null;

/**
 * Tenta subir o que ficou na fila. Seguro para chamar várias vezes e em várias abas:
 * só uma aba reenvia por vez (as outras pulam), e cada pedido sai da fila pelo próprio id,
 * sem apagar pedidos que entraram enquanto o reenvio esperava a rede.
 */
export function reenviarProcuramSePendentes(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (reenviando) return reenviando;

  const executar = async () => {
    // Traz a lista antiga e grava ids para itens que ainda não tinham.
    let fotografia: Envio[] = [];
    await alterarFila((fila) => {
      const junta = [...fila, ...tirarListaAntiga()];
      fotografia = junta;
      return junta;
    });
    for (const envio of fotografia) {
      const resposta = await enviarAoBanco(envio);
      if (resposta === "falhou") continue;
      await alterarFila((fila) => fila.filter((e) => e.id !== envio.id));
    }
  };

  const travas = typeof navigator !== "undefined" ? navigator.locks : undefined;
  const tarefa = travas
    ? travas.request(TRAVA_REENVIO, { ifAvailable: true }, async (trava) => {
        if (trava) await executar();
      })
    : executar();

  reenviando = Promise.resolve(tarefa)
    .catch(() => {
      // Sem localStorage ou trava recusada: fica para a próxima visita.
    })
    .finally(() => {
      reenviando = null;
    });
  return reenviando;
}

/** Guarda um pedido no Supabase; sem conexão, deixa na fila do navegador para reenviar. */
export async function adicionarProcuraSe(dados: {
  livro: string;
  whatsapp: string;
  filtros?: string;
}): Promise<ResultadoProcura> {
  const envio: Envio = {
    id: novoId(),
    livro: dados.livro.trim().slice(0, 160),
    whatsapp: limparWhatsapp(dados.whatsapp),
    filtros: (dados.filtros ?? "").slice(0, 500),
  };
  const resposta = await enviarAoBanco(envio);
  if (resposta === "enviado") {
    void reenviarProcuramSePendentes();
    return "enviado";
  }
  if (resposta === "limite") return "limite";
  if (resposta === "invalido") return "erro";
  try {
    await alterarFila((fila) => [...fila, envio]);
    return "na-fila";
  } catch {
    return "erro";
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

/**
 * Pedidos, do mais novo para o mais antigo. Lista vazia sem Supabase.
 * Devolve null quando a leitura falha (rede, permissão), para a tela manter a última lista
 * e avisar, em vez de mostrar "nenhum pedido".
 */
export async function listarProcuramSe(): Promise<PedidoProcura[] | null> {
  const supabase = obterClienteNavegador();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from(TABELA)
      .select("id, livro, whatsapp, filtros, situacao, criado_em")
      .order("criado_em", { ascending: false })
      .limit(500);
    if (error || !Array.isArray(data)) return null;
    return (data as RegistroProcura[]).map(doBanco);
  } catch {
    return null;
  }
}

/** Apaga um pedido (só a equipe, pela RLS). Devolve false se não apagou. */
export async function apagarProcuraSe(id: string): Promise<boolean> {
  const supabase = obterClienteNavegador();
  if (!supabase) return false;
  try {
    const { error, count } = await supabase.from(TABELA).delete({ count: "exact" }).eq("id", id);
    return !error && count !== 0;
  } catch {
    return false;
  }
}

/** Marca um pedido como "avisado" (ou volta para "novo"). Devolve false se não gravou. */
export async function marcarProcuraSe(id: string, situacao: PedidoProcura["situacao"]): Promise<boolean> {
  const supabase = obterClienteNavegador();
  if (!supabase) return false;
  try {
    const { error, count } = await supabase.from(TABELA).update({ situacao }, { count: "exact" }).eq("id", id);
    // count 0 = a RLS não deixou (ou o pedido já foi apagado em outro aparelho).
    return !error && count !== 0;
  } catch {
    return false;
  }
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
