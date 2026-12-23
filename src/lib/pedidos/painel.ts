"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { SituacaoPedido } from "@/data/dashboard";
import { obterClienteNavegador } from "@/lib/supabase/cliente";

/*
 * Pedidos de verdade no painel (navegador, com a sessão da equipe): leitura, atualização ao vivo e as
 * ações. A lista é uma só para o contador do menu, a tela Pedidos e a Visão geral. Quem decide o que
 * pode mudar é o banco (funções equipe_*); aqui só se pede e se traduz a resposta.
 */

export type ProblemaPedido = "livro_vendido" | "valor_diferente" | "reembolso_parcial" | "contestacao";

export type ItemPedido = { livroId: string; titulo: string; autor: string; preco: number };

export type EnderecoPedido = {
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
};

export type PedidoPainel = {
  id: string;
  codigo: string;
  token: string;
  situacao: SituacaoPedido;
  nome: string;
  whatsapp: string;
  email: string | null;
  cpf: string | null;
  entrega: "envio" | "retirada";
  endereco: EnderecoPedido | null;
  freteServico: string | null;
  fretePrazo: string | null;
  frete: number;
  subtotal: number;
  total: number;
  reservaAte: string | null;
  forma: string | null;
  pagamentoId: string | null;
  /** O pagamento está em análise no Mercado Pago: ainda pode ser aprovado. */
  emAnalise: boolean;
  /** Já houve cobrança no Mercado Pago, então há o que conferir. */
  temCobranca: boolean;
  valorPago: number | null;
  valorDevolvido: number;
  motivoCancelamento: string | null;
  /** O que precisa de atenção agora; `null` se não há nada ou se já foi resolvido. */
  problema: ProblemaPedido | null;
  problemaEm: string | null;
  rastreio: string | null;
  observacoes: string;
  criadoEm: string;
  pagoEm: string | null;
  enviadoEm: string | null;
  saiuEntregaEm: string | null;
  entregueEm: string | null;
  canceladoEm: string | null;
  devolvidoEm: string | null;
  livrosNaVitrineEm: string | null;
  itens: ItemPedido[];
};

export type AvisoEmail = {
  id: string;
  evento: string;
  destinatario: "cliente" | "equipe";
  situacao: "pendente" | "enviando" | "enviado" | "falhou" | "dispensado";
  enviadoEm: string | null;
  criadoEm: string;
};

export type EstadoPedidos = {
  pedidos: PedidoPainel[];
  /** Ainda não chegou a primeira resposta. */
  carregando: boolean;
  /** Já houve uma leitura que deu certo. */
  carregado: boolean;
  /** A última leitura falhou: a lista na tela é a última que deu certo. */
  erro: boolean;
  /** Falta rodar o SQL do pacote 2: dá para ver, mas não para mexer. */
  bancoAntigo: boolean;
  /** A sessão terminou: a lista na tela é a última que chegou, e é preciso entrar de novo. */
  semSessao: boolean;
};

/** Quantos pedidos a tela lê, do mais novo para o mais antigo. */
export const LIMITE_PEDIDOS = 1000;

const INICIAL: EstadoPedidos = {
  pedidos: [],
  carregando: true,
  carregado: false,
  erro: false,
  bancoAntigo: false,
  semSessao: false,
};

let estado = INICIAL;
const ouvintes = new Set<() => void>();
/** Os livros de um pedido não mudam depois de criado: cada pedido busca os seus uma vez só. */
const itensPorPedido = new Map<string, ItemPedido[]>();

function mudar(novo: Partial<EstadoPedidos>) {
  estado = { ...estado, ...novo };
  ouvintes.forEach((f) => f());
}

// ---------- Leitura ----------

type Linha = Record<string, unknown>;
const texto = (v: unknown) => (typeof v === "string" && v !== "" ? v : null);
const numero = (v: unknown) => Number(v ?? 0) || 0;

/** Mesma regra do banco (pedidos_registrar_pagamento). O Pix também passa por "processing". */
function estaEmAnalise(l: Linha): boolean {
  const status = String(l.mp_status ?? "");
  const forma = String(l.forma_pagamento ?? "").toLowerCase();
  return (
    l.situacao === "Aguardando pagamento" &&
    (/in_review|pending_review/.test(status) || (status.startsWith("processing") && forma !== "" && forma !== "pix"))
  );
}

function montar(l: Linha): PedidoPainel {
  // Antes da migration do pacote 2 só existia a marca "conflito".
  const problema = "problema" in l ? texto(l.problema) : l.conflito ? "livro_vendido" : null;
  const id = String(l.id);
  return {
    id,
    codigo: String(l.codigo),
    token: String(l.token ?? ""),
    situacao: l.situacao as SituacaoPedido,
    nome: String(l.cliente_nome ?? ""),
    whatsapp: String(l.cliente_whatsapp ?? ""),
    email: texto(l.cliente_email),
    cpf: texto(l.cliente_cpf),
    entrega: l.entrega === "retirada" ? "retirada" : "envio",
    endereco: (l.endereco as EnderecoPedido | null) ?? null,
    freteServico: texto(l.frete_servico),
    fretePrazo: texto(l.frete_prazo),
    frete: numero(l.frete),
    subtotal: numero(l.subtotal),
    total: numero(l.total),
    reservaAte: texto(l.reserva_ate),
    forma: texto(l.forma_pagamento),
    pagamentoId: texto(l.mp_pagamento_id),
    emAnalise: estaEmAnalise(l),
    temCobranca: texto(l.mp_order_id) !== null,
    valorPago: l.valor_pago == null ? null : numero(l.valor_pago),
    valorDevolvido: numero(l.valor_devolvido),
    motivoCancelamento: texto(l.motivo_cancelamento),
    problema: l.problema_resolvido_em ? null : (problema as ProblemaPedido | null),
    problemaEm: texto(l.problema_em),
    rastreio: texto(l.rastreio),
    observacoes: String(l.observacoes ?? ""),
    criadoEm: String(l.criado_em),
    pagoEm: texto(l.pago_em),
    enviadoEm: texto(l.enviado_em),
    saiuEntregaEm: texto(l.saiu_entrega_em),
    entregueEm: texto(l.entregue_em),
    canceladoEm: texto(l.cancelado_em),
    devolvidoEm: texto(l.devolvido_em),
    livrosNaVitrineEm: texto(l.livros_na_vitrine_em),
    itens: itensPorPedido.get(id) ?? [],
  };
}

/** Tabela ou função que ainda não existe no banco. */
const faltaNoBanco = (codigo: string | undefined) => ["PGRST202", "PGRST205", "42P01", "42883"].includes(codigo ?? "");

/** O banco não reconheceu mais quem está pedindo: a sessão venceu ou foi encerrada. */
const sessaoTerminou = (e: { code?: string; message?: string }) =>
  ["401", "42501", "PGRST301", "PGRST302", "PGRST303"].includes(e.code ?? "") || /jwt/i.test(e.message ?? "");

async function buscarItens(ids: string[]): Promise<boolean> {
  const supabase = obterClienteNavegador();
  if (!supabase) return false;
  // Em lotes: o endereço da consulta e a resposta têm limite de tamanho.
  const lotes: string[][] = [];
  for (let i = 0; i < ids.length; i += 80) lotes.push(ids.slice(i, i + 80));
  const respostas = await Promise.all(
    lotes.map((lote) => supabase.from("pedido_itens").select("pedido_id,livro_id,titulo,autor,preco").in("pedido_id", lote).retry(false)),
  );
  if (respostas.some((r) => r.error)) return false;
  const novos = new Map<string, ItemPedido[]>(ids.map((id) => [id, []]));
  for (const r of respostas) {
    for (const l of (r.data ?? []) as Linha[]) {
      novos.get(String(l.pedido_id))?.push({
        livroId: String(l.livro_id),
        titulo: String(l.titulo ?? ""),
        autor: String(l.autor ?? ""),
        preco: numero(l.preco),
      });
    }
  }
  novos.forEach((itens, id) => {
    itens.sort((a, b) => a.livroId.localeCompare(b.livroId, "pt-BR"));
    if (itens.length > 0) itensPorPedido.set(id, itens);
  });
  return true;
}

async function ler() {
  const supabase = obterClienteNavegador();
  if (!supabase) return mudar({ carregando: false, erro: true });
  try {
    const { data, error } = await supabase
      .from("pedidos")
      .select("*")
      .order("criado_em", { ascending: false })
      .limit(LIMITE_PEDIDOS)
      // Sem repetir sozinho: sem internet, a tela avisa na hora em vez de esperar as tentativas.
      .retry(false);
    if (error) {
      if (sessaoTerminou(error)) return mudar({ carregando: false, erro: false, semSessao: true });
      const antigo = faltaNoBanco(error.code);
      return mudar({ carregando: false, erro: !antigo, bancoAntigo: antigo || estado.bancoAntigo });
    }
    const linhas = (data ?? []) as Linha[];
    // Sem sessão, o banco não dá erro: responde uma lista vazia. A tela não pode dizer "nenhum pedido".
    if (linhas.length === 0 && !(await supabase.auth.getSession()).data.session) {
      return mudar({ carregando: false, erro: false, semSessao: true });
    }
    const semItens = linhas.map((l) => String(l.id)).filter((id) => !itensPorPedido.has(id));
    if (semItens.length > 0 && !(await buscarItens(semItens))) return mudar({ carregando: false, erro: true });
    mudar({
      pedidos: linhas.map(montar),
      carregando: false,
      carregado: true,
      erro: false,
      semSessao: false,
      bancoAntigo: linhas.length > 0 && !("problema" in linhas[0]),
    });
  } catch {
    mudar({ carregando: false, erro: true });
  }
}

let emVoo: Promise<void> | null = null;
let deNovo = false;
let espera: ReturnType<typeof setTimeout> | null = null;

/** Lê de novo. Chamadas durante uma leitura viram uma leitura a mais no fim. */
export function recarregarPedidos(): Promise<void> {
  if (emVoo) {
    deNovo = true;
    return emVoo;
  }
  emVoo = (async () => {
    do {
      deNovo = false;
      await ler();
    } while (deNovo);
  })().finally(() => {
    emVoo = null;
  });
  return emVoo;
}

/** Junta rajadas de avisos do Realtime numa leitura só. */
function recarregarEmBreve() {
  if (espera) clearTimeout(espera);
  espera = setTimeout(() => {
    espera = null;
    void recarregarPedidos();
  }, 250);
}

// ---------- Ao vivo ----------

let versaoAvisos = 0;
const ouvintesAvisos = new Set<() => void>();
function avisosMudaram() {
  versaoAvisos += 1;
  ouvintesAvisos.forEach((f) => f());
}

let parar: (() => void) | null = null;

function iniciar() {
  void recarregarPedidos();
  const supabase = obterClienteNavegador();
  const canais: { sair: () => void }[] = [];
  if (supabase) {
    // Um canal por tabela: se a dos e-mails ainda não existir, a dos pedidos continua ao vivo.
    const ouvir = (tabela: string, aoMudar: () => void) => {
      let jaLigou = false;
      const canal = supabase
        .channel(`sebolinhas:${tabela}`)
        .on("postgres_changes", { event: "*", schema: "public", table: tabela }, aoMudar)
        .subscribe((situacao: string) => {
          if (situacao !== "SUBSCRIBED") return;
          // Voltou depois de cair: o que mudou no intervalo não foi avisado.
          if (jaLigou) aoMudar();
          jaLigou = true;
        });
      canais.push({ sair: () => void supabase.removeChannel(canal) });
    };
    ouvir("pedidos", recarregarEmBreve);
    ouvir("pedidos_avisos", avisosMudaram);
  }
  const aoVoltar = () => {
    if (document.visibilityState !== "visible") return;
    recarregarEmBreve();
    avisosMudaram();
    void conferirAoAbrir();
  };
  window.addEventListener("online", aoVoltar);
  document.addEventListener("visibilitychange", aoVoltar);
  void conferirAoAbrir();
  // E-mails que ficaram na fila (ex.: a internet caiu na hora de enviar).
  void chamarApi("/api/pedidos/avisos", {});
  parar = () => {
    canais.forEach((c) => c.sair());
    window.removeEventListener("online", aoVoltar);
    document.removeEventListener("visibilitychange", aoVoltar);
  };
}

function assinar(f: () => void) {
  ouvintes.add(f);
  if (ouvintes.size === 1) iniciar();
  return () => {
    ouvintes.delete(f);
    if (ouvintes.size === 0) {
      parar?.();
      parar = null;
    }
  };
}

export function usePedidos(): EstadoPedidos & { recarregar: () => Promise<void> } {
  const e = useSyncExternalStore(
    assinar,
    () => estado,
    () => INICIAL,
  );
  return { ...e, recarregar: recarregarPedidos };
}

/** O pedido como está na última leitura, para conferir depois de uma ação. */
export const pedidoAgora = (codigo: string) => estado.pedidos.find((p) => p.codigo === codigo) ?? null;

/** Ainda pede alguma coisa da equipe: pago e não enviado, ou com problema. */
export const precisaDaEquipe = (p: PedidoPainel) => p.problema !== null || p.situacao === "Pago";

/** E-mails de um pedido. `null` enquanto carrega ou se não deu para ler. */
export function useEmailsDoPedido(pedidoId: string): AvisoEmail[] | null {
  const versao = useSyncExternalStore(
    (f) => {
      ouvintesAvisos.add(f);
      return () => ouvintesAvisos.delete(f);
    },
    () => versaoAvisos,
    () => 0,
  );
  const [emails, setEmails] = useState<AvisoEmail[] | null>(null);
  useEffect(() => {
    const supabase = obterClienteNavegador();
    if (!supabase) return;
    let ativo = true;
    supabase
      .from("pedidos_avisos")
      .select("id,evento,destinatario,situacao,enviado_em,criado_em")
      .eq("pedido_id", pedidoId)
      .order("criado_em", { ascending: true })
      .then(({ data, error }: { data: Linha[] | null; error: unknown }) => {
        if (!ativo || error) return;
        setEmails(
          (data ?? []).map((l) => ({
            id: String(l.id),
            evento: String(l.evento),
            destinatario: l.destinatario as AvisoEmail["destinatario"],
            situacao: l.situacao as AvisoEmail["situacao"],
            enviadoEm: texto(l.enviado_em),
            criadoEm: String(l.criado_em),
          })),
        );
      });
    return () => {
      ativo = false;
    };
  }, [pedidoId, versao]);
  return emails;
}

/**
 * Livros do pedido que têm outro destino (vendidos ou reservados para outra pessoa). Só faz sentido
 * depois do pagamento e antes de os livros voltarem para a vitrine. `null` enquanto não se sabe.
 */
export function useLivrosDeOutro(p: PedidoPainel): string[] | null {
  const [resposta, setResposta] = useState<{ id: string; livros: string[] } | null>(null);
  const olhar =
    ["Pago", "Enviado", "Entregue"].includes(p.situacao) || (p.situacao === "Devolvido" && !p.livrosNaVitrineEm);
  useEffect(() => {
    const supabase = obterClienteNavegador();
    if (!supabase || !olhar || p.itens.length === 0) return;
    let ativo = true;
    const nosso = `Pedido ${p.codigo} (online)`;
    supabase
      .from("livros")
      .select("id,reservado_para")
      .in("id", p.itens.map((i) => i.livroId))
      .then(({ data, error }: { data: Linha[] | null; error: unknown }) => {
        if (!ativo || error) return;
        const nossos = new Set(
          (data ?? []).filter((l) => String(l.reservado_para ?? "").startsWith(nosso)).map((l) => String(l.id)),
        );
        setResposta({ id: p.id, livros: p.itens.map((i) => i.livroId).filter((id) => !nossos.has(id)) });
      });
    return () => {
      ativo = false;
    };
  }, [p, olhar]);
  return olhar && resposta?.id === p.id ? resposta.livros : null;
}

// ---------- Ações ----------

/** Por que não deu certo, para a tela saber o que oferecer. */
export type MotivoErro = "conexao" | "sessao" | "valor_mudou" | "situacao_mudou" | "outro";
type Falha = { ok: false; erro: string; motivo: MotivoErro };
export type ResultadoAcao = { ok: true } | Falha;

const SEM_CONEXAO = "Não conseguimos falar com o servidor. Confira a internet e tente de novo.";
const FALTA_SQL = "O banco ainda não foi atualizado para esta ação. Falta rodar o SQL do pacote 2 no Supabase.";

const falha = (erro: string, motivo: MotivoErro = "outro"): Falha => ({ ok: false, erro, motivo });
const FALHA_CONEXAO = falha(SEM_CONEXAO, "conexao");
const FALHA_SESSAO = falha("Sua sessão terminou. Entre de novo para continuar.", "sessao");
const FALHA_ACESSO = falha("Sua conta não tem acesso a esta ação. Saia e entre de novo.");
const FALHA_MUDOU = falha(
  "Este pedido mudou enquanto você olhava. A tela já mostra como ele está agora.",
  "situacao_mudou",
);

function traduzirErro(e: { code?: string; message?: string }): Falha {
  const m = e.message ?? "";
  if (faltaNoBanco(e.code)) return falha(FALTA_SQL);
  if (m.includes("pedido_com_problema")) {
    return falha("Este pedido precisa de atenção. Resolva o problema antes de continuar.");
  }
  if (m.includes("sem_livros")) {
    return falha("Nenhum livro deste pedido está com ele: todos têm outro destino. Combine com o cliente a devolução do valor.");
  }
  if (m.includes("valor_mudou")) return falha("Outra pessoa mudou isto enquanto você escrevia.", "valor_mudou");
  if (m.includes("situacao_mudou")) return FALHA_MUDOU;
  if (m.includes("sem_acesso")) return FALHA_ACESSO;
  if (m.includes("pedido_inexistente")) return falha("Não encontramos este pedido no banco.");
  if (m.includes("dados_invalidos")) return falha("Confira o que foi escrito: o banco não aceitou.");
  if (sessaoTerminou(e)) return FALHA_SESSAO;
  if (!e.code || /fetch|network/i.test(m)) return FALHA_CONEXAO;
  return falha("Não deu certo agora. Tente de novo em instantes.");
}

async function chamarBanco(funcao: string, dados: Record<string, unknown>): Promise<ResultadoAcao> {
  const supabase = obterClienteNavegador();
  if (!supabase) return FALHA_CONEXAO;
  try {
    const { error } = await supabase.rpc(funcao, dados);
    const erro = error ? traduzirErro(error) : null;
    // Deu certo ou não, a tela passa a mostrar o que está no banco. Sem conexão, não adianta esperar.
    if (erro?.motivo === "conexao") void recarregarPedidos();
    else await recarregarPedidos();
    return erro ?? { ok: true };
  } catch {
    return FALHA_CONEXAO;
  }
}

type RespostaApi = { status: number; corpo: Record<string, unknown> };

async function chamarApi(rota: string, dados: Record<string, unknown>): Promise<RespostaApi | null> {
  try {
    const r = await fetch(rota, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });
    const corpo = (await r.json().catch(() => ({}))) as Record<string, unknown> | null;
    return { status: r.status, corpo: corpo ?? {} };
  } catch {
    return null;
  }
}

/**
 * O e-mail só fica pronto para sair 10 s depois da mudança, o tempo de desfazer. Quem espera é o
 * servidor: ele sai mesmo que a pessoa feche o painel.
 */
async function comEmail(codigo: string, acao: Promise<ResultadoAcao>): Promise<ResultadoAcao> {
  const r = await acao;
  if (r.ok) void chamarApi("/api/pedidos/avisos", { codigo, esperar: true });
  return r;
}

/** Erros de acesso das rotas /api/pedidos. */
const falhaDeAcesso = (status: number) => (status === 401 ? FALHA_SESSAO : status === 403 ? FALHA_ACESSO : null);

/** Um código de rastreio é sempre em maiúsculas, sem espaços em volta. */
export const limparRastreio = (codigo: string) => codigo.trim().toUpperCase();

/** A mudança que o "Desfazer" quer voltar. */
export type Desfazivel = { de: "enviado"; rastreio: string } | { de: "saiu" | "entregue" };

export const acoesPedido = {
  enviar: (codigo: string, rastreio: string) =>
    comEmail(codigo, chamarBanco("equipe_pedido_enviar", { p_codigo: codigo, p_rastreio: limparRastreio(rastreio) || null })),
  /** `antes` é o código que a pessoa via: se outra já o trocou, o banco recusa (valor_mudou). */
  corrigirRastreio: (codigo: string, rastreio: string, reenviar: boolean, antes: string) => {
    const acao = chamarBanco("equipe_pedido_rastreio", {
      p_codigo: codigo,
      p_rastreio: limparRastreio(rastreio) || null,
      p_reenviar: reenviar,
      p_antes: antes || null,
    });
    return reenviar ? comEmail(codigo, acao) : acao;
  },
  saiu: (codigo: string) => comEmail(codigo, chamarBanco("equipe_pedido_saiu", { p_codigo: codigo })),
  entregar: (codigo: string) => chamarBanco("equipe_pedido_entregar", { p_codigo: codigo }),
  desfazer: async (codigo: string, mudanca: Desfazivel): Promise<ResultadoAcao> => {
    const r = await chamarBanco("equipe_pedido_desfazer", {
      p_codigo: codigo,
      p_de: mudanca.de,
      p_rastreio: mudanca.de === "enviado" ? limparRastreio(mudanca.rastreio) || null : null,
    });
    avisosMudaram();
    if (!r.ok && r.motivo === "situacao_mudou") {
      return { ...r, erro: "Não deu para desfazer: o pedido já mudou de novo ou passou o tempo. Veja como ele está agora." };
    }
    return r;
  },
  /** `problema` é o que a pessoa via. Se ainda houver outro, ele toma o lugar deste no pedido. */
  resolver: (codigo: string, problema: ProblemaPedido) =>
    chamarBanco("equipe_pedido_resolver", { p_codigo: codigo, p_problema: problema }),
  /** `antes` é a anotação que a pessoa via quando começou a escrever. */
  anotar: (codigo: string, observacoes: string, antes: string) =>
    chamarBanco("equipe_pedido_anotar", {
      p_codigo: codigo,
      p_observacoes: observacoes.trim() || null,
      p_antes: antes || null,
    }),
  devolverLivros: (codigo: string) => chamarBanco("equipe_pedido_devolver_livros", { p_codigo: codigo }),

  /** Cancela pelo servidor, que antes confere no Mercado Pago se o pedido não acabou de ser pago. */
  cancelar: async (codigo: string): Promise<ResultadoAcao> => {
    const r = await chamarApi("/api/pedidos/cancelar", { codigo });
    if (!r) return FALHA_CONEXAO;
    await recarregarPedidos();
    if (r.status < 300) return { ok: true };
    if (r.corpo.erro === "ja-pago") return falha("Este pedido já foi pago, então não foi cancelado.");
    if (r.status === 409) return FALHA_MUDOU;
    if (r.corpo.erro === "conferencia-falhou") {
      return falha("O Mercado Pago não respondeu, então nada foi cancelado. Tente de novo em instantes.");
    }
    return falhaDeAcesso(r.status) ?? falha("Não conseguimos cancelar agora. Tente de novo em instantes.");
  },

  /** Pergunta ao Mercado Pago como está o pagamento deste pedido. */
  conferir: async (codigo: string): Promise<ResultadoAcao> => {
    const r = await chamarApi("/api/pedidos/conferir", { codigo });
    if (!r) return FALHA_CONEXAO;
    await recarregarPedidos();
    if (r.status >= 300 || Number(r.corpo.falhas ?? 0) > 0) {
      return (
        falhaDeAcesso(r.status) ?? falha("Não conseguimos conferir no Mercado Pago agora. Tente de novo em instantes.")
      );
    }
    return { ok: true };
  },

  reenviarEmail: async (codigo: string, avisoId: string): Promise<ResultadoAcao> => {
    const r = await chamarApi("/api/pedidos/avisos", { codigo, avisoId });
    avisosMudaram();
    if (!r) return FALHA_CONEXAO;
    if (r.corpo.configurado === false) return falha("O e-mail da loja ainda não foi configurado.");
    if (r.status >= 300 || Number(r.corpo.enviados ?? 0) === 0) {
      return falhaDeAcesso(r.status) ?? falha("O e-mail não saiu. Tente de novo em alguns minutos.");
    }
    return { ok: true };
  },
};

// ---------- Conferência ao abrir o painel ----------

const CHAVE_CONFERIDO = "sebolinhas:pedidos-conferidos:v1";
const INTERVALO_CONFERIR = 10 * 60_000;
let conferidoEm = 0;

/** Confere os pagamentos em aberto, no máximo a cada 10 minutos por navegador. */
async function conferirAoAbrir() {
  let ultima = conferidoEm;
  try {
    ultima = Math.max(ultima, Number(localStorage.getItem(CHAVE_CONFERIDO)) || 0);
  } catch {
    /* sem armazenamento: vale o que está na memória */
  }
  const agora = Date.now();
  if (agora - ultima < INTERVALO_CONFERIR && ultima <= agora) return;
  conferidoEm = agora;
  try {
    localStorage.setItem(CHAVE_CONFERIDO, String(agora));
  } catch {
    /* idem */
  }
  await chamarApi("/api/pedidos/conferir", {});
}
