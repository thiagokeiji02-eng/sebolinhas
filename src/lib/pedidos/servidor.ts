/*
 * Pedidos no Supabase, SÓ NO SERVIDOR (rotas /api/...). Chama as funções das migrations
 * 20261220120000_pedidos_pagamento.sql, 20261221120000_pedidos_prazo_e_limites.sql e
 * 20261222120000_venda_ponta_a_ponta.sql com a senha do servidor PEDIDOS_SEGREDO, que fica só na Vercel
 * (sem NEXT_PUBLIC_, nunca vai para o navegador).
 */

import { createHmac } from "node:crypto";
import { isIPv6 } from "node:net";
import { after } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { enviarAvisosPendentes } from "@/lib/avisos/fila";
import type { Aviso } from "@/lib/avisos/modelos";
import { obterConfigSupabase, supabaseConfigurado } from "@/lib/supabase/config";

export type DadosCliente = {
  nome: string;
  whatsapp: string;
  email?: string;
  /** Só os 11 dígitos, e só quando há envio. */
  cpf?: string;
  /** Chave da tentativa de compra, criada no aparelho: repetir devolve o mesmo pedido. */
  tentativa?: string;
  /** Endereço de internet de quem faz o pedido. Vai para o banco só como resumo (ver resumoDaOrigem). */
  ip?: string;
};

export type Endereco = {
  cep: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  uf: string;
};

export type DadosEntrega =
  | { tipo: "retirada" }
  | { tipo: "envio"; endereco: Endereco; frete: number; servicoId: number; servico: string; prazo: string };

export type PedidoCriado = {
  id: string;
  codigo: string;
  token: string;
  subtotal: number;
  frete: number;
  total: number;
  reservaAte: string;
  /** A mesma tentativa já tinha criado este pedido: nada novo foi reservado. */
  repetido: boolean;
  situacao: string;
  checkoutUrl: string | null;
};

export type ErroPedido =
  | { motivo: "livro-indisponivel"; livros: string[] }
  | { motivo: "livro-sem-preco"; livros: string[] }
  | { motivo: "dados-invalidos" | "sacola-invalida" | "muitos-pedidos" | "nao-configurado" | "falhou" };

export type ResultadoPedido = { ok: true; pedido: PedidoCriado } | ({ ok: false } & ErroPedido);

export type SituacaoPagamento = "aprovado" | "pendente" | "recusado" | "devolvido" | "devolvido_parcial" | "contestado";

/** Cliente sem sessão de usuário: as funções conferem a senha, não quem está logado. */
function clienteBanco() {
  if (!supabaseConfigurado()) return null;
  const { url, chave } = obterConfigSupabase();
  return createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}

function segredo() {
  return process.env.PEDIDOS_SEGREDO?.trim() || "";
}

export function pedidosConfigurados() {
  return supabaseConfigurado() && Boolean(segredo());
}

/**
 * A rede de quem pede: IPv4 inteiro; IPv6 só o prefixo /64, que costuma ser a casa ou o celular (o fim
 * do endereço muda sozinho). IPv4 escrito como IPv6 (::ffff:...) volta a ser IPv4.
 */
function redeDoEndereco(ip: string): string {
  const e = ip.trim().toLowerCase().replace(/^\[(.*)\]$/, "$1").replace(/%.*$/, "");
  if (!isIPv6(e)) return e;
  const grupos = (s: string) =>
    (s ? s.split(":") : []).flatMap((g) => {
      if (!g.includes(".")) return [parseInt(g, 16)];
      const [a, b, c, d] = g.split(".").map(Number);
      return [a * 256 + b, c * 256 + d];
    });
  const [esq, dir] = e.split("::");
  const ini = grupos(esq);
  const fim = dir === undefined ? [] : grupos(dir);
  const todos = [...ini, ...Array<number>(Math.max(0, 8 - ini.length - fim.length)).fill(0), ...fim];
  if (todos.slice(0, 5).every((g) => g === 0) && todos[5] === 0xffff) {
    return [todos[6] >> 8, todos[6] & 255, todos[7] >> 8, todos[7] & 255].join(".");
  }
  return `${todos.slice(0, 4).map((g) => g.toString(16)).join(":")}::/64`;
}

/** Resumo da rede de quem pede, com a senha do servidor como chave: serve só para contar pedidos. */
const resumoDaOrigem = (ip: string) => createHmac("sha256", segredo()).update(redeDoEndereco(ip)).digest("hex");

const listaDe = (mensagem: string) =>
  (mensagem.split(":")[1] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export async function criarPedido(livros: string[], cliente: DadosCliente, entrega: DadosEntrega): Promise<ResultadoPedido> {
  const banco = clienteBanco();
  if (!banco || !segredo()) return { ok: false, motivo: "nao-configurado" };

  const pEntrega =
    entrega.tipo === "retirada"
      ? { tipo: "retirada" }
      : {
          tipo: "envio",
          endereco: entrega.endereco,
          frete: entrega.frete,
          servico_id: entrega.servicoId,
          servico: entrega.servico,
          prazo: entrega.prazo,
        };

  const { data, error } = await banco.rpc("pedidos_criar", {
    p_segredo: segredo(),
    p_livros: livros,
    p_cliente: {
      nome: cliente.nome,
      whatsapp: cliente.whatsapp,
      email: cliente.email ?? null,
      ...(cliente.cpf ? { cpf: cliente.cpf } : {}),
      ...(cliente.tentativa ? { tentativa: cliente.tentativa } : {}),
      ...(cliente.ip ? { origem: resumoDaOrigem(cliente.ip) } : {}),
    },
    p_entrega: pEntrega,
  });

  if (error) {
    const m = error.message ?? "";
    if (m.startsWith("livro_indisponivel")) return { ok: false, motivo: "livro-indisponivel", livros: listaDe(m) };
    if (m.startsWith("livro_sem_preco")) return { ok: false, motivo: "livro-sem-preco", livros: listaDe(m) };
    if (m.startsWith("dados_invalidos")) return { ok: false, motivo: "dados-invalidos" };
    if (m.startsWith("sacola_invalida")) return { ok: false, motivo: "sacola-invalida" };
    if (m.startsWith("muitos_pedidos_abertos")) return { ok: false, motivo: "muitos-pedidos" };
    console.error("[pedidos] falha ao criar:", error.code, m.slice(0, 120));
    return { ok: false, motivo: "falhou" };
  }

  // Criar um pedido também solta as reservas vencidas dos outros: os e-mails de cancelamento deles saem agora.
  after(() => enviarAvisosPendentes());
  return { ok: true, pedido: lerPedidoCriado(data) };
}

function lerPedidoCriado(data: unknown): PedidoCriado {
  const r = data as Record<string, unknown>;
  return {
    id: String(r.id),
    codigo: String(r.codigo),
    token: String(r.token),
    subtotal: Number(r.subtotal),
    frete: Number(r.frete),
    total: Number(r.total),
    reservaAte: String(r.reserva_ate),
    repetido: r.repetido === true,
    situacao: String(r.situacao ?? "Aguardando pagamento"),
    checkoutUrl: (r.mp_checkout_url as string | null) ?? null,
  };
}

/**
 * O pedido que esta tentativa já criou, se houver (a resposta da primeira vez pode ter se perdido).
 * Chama pedidos_criar sem livros: sem pedido anterior, o banco recusa a sacola vazia e nada é criado.
 */
export async function pedidoDaTentativa(tentativa: string): Promise<PedidoCriado | null> {
  const banco = clienteBanco();
  if (!banco || !segredo()) return null;
  const { data } = await banco.rpc("pedidos_criar", {
    p_segredo: segredo(),
    p_livros: [],
    p_cliente: { tentativa },
    p_entrega: { tipo: "retirada" },
  });
  return (data as { repetido?: unknown } | null)?.repetido === true ? lerPedidoCriado(data) : null;
}

/** Guarda o id da order e o link de pagamento do Mercado Pago no pedido. Tenta até três vezes. */
export async function vincularPagamento(codigo: string, mpOrderId: string, checkoutUrl: string | null): Promise<boolean> {
  const banco = clienteBanco();
  if (!banco || !segredo()) return false;
  for (const espera of [300, 1000, 0]) {
    const { error } = await banco.rpc("pedidos_vincular_mp", {
      p_segredo: segredo(),
      p_codigo: codigo,
      p_mp_order_id: mpOrderId,
      p_checkout_url: checkoutUrl,
    });
    if (!error) return true;
    console.error("[pedidos] falha ao vincular pagamento:", error.code, error.message?.slice(0, 120));
    if (espera) await new Promise((r) => setTimeout(r, espera));
  }
  return false;
}

/**
 * Registra o resultado do pagamento. Devolve a situação final do pedido, null se falhou ou
 * "nao-suportado" se o banco ainda não conhece essa situação (repetir não adianta).
 * `valor`: o que foi pago (aprovado) ou o total devolvido (devolvido e devolvido_parcial).
 */
export async function registrarPagamento(dados: {
  codigo: string;
  situacao: SituacaoPagamento;
  mpStatus: string;
  pagamentoId: string | null;
  forma: string | null;
  valor: number | null;
}): Promise<{ situacao: string } | "nao-suportado" | null> {
  const banco = clienteBanco();
  if (!banco || !segredo()) return null;
  const { data, error } = await banco.rpc("pedidos_registrar_pagamento", {
    p_segredo: segredo(),
    p_codigo: dados.codigo,
    p_status: dados.situacao,
    p_mp_status: dados.mpStatus,
    p_pagamento_id: dados.pagamentoId,
    p_forma: dados.forma,
    p_valor: dados.valor,
  });
  if (error) {
    console.error("[pedidos] falha ao registrar pagamento:", error.code, error.message?.slice(0, 120));
    return error.message?.startsWith("status_invalido") ? "nao-suportado" : null;
  }
  return typeof data === "string" ? { situacao: data } : null;
}

export type PedidoPublico = {
  codigo: string;
  situacao: "Aguardando pagamento" | "Pago" | "Enviado" | "Entregue" | "Cancelado" | "Devolvido";
  entrega: "retirada" | "envio";
  freteServico: string | null;
  fretePrazo: string | null;
  frete: number;
  subtotal: number;
  total: number;
  reservaAte: string;
  /** A reserva ainda não venceu (conta do banco, sem depender do relógio do servidor). */
  reservaValendo: boolean;
  /** Pago, mas algum livro já tinha sido vendido (ou o valor não bateu). Banco antigo: sempre false. */
  conflito: boolean;
  mpStatus: string | null;
  formaPagamento: string | null;
  rastreio: string | null;
  criadoEm: string;
  mpOrderId: string | null;
  /** Link para pagar de novo; só vem enquanto a reserva vale. */
  checkoutUrl: string | null;
  /** Por que foi cancelado. null também no banco antigo e em pedidos anteriores. */
  motivoCancelamento: "prazo" | "loja" | "cobranca" | null;
  valorDevolvido: number;
  problema: "livro_vendido" | "valor_diferente" | "reembolso_parcial" | "contestacao" | null;
  enviadoEm: string | null;
  saiuEntregaEm: string | null;
  entregueEm: string | null;
  devolvidoEm: string | null;
  /** `indisponivel`: o pedido foi pago, mas este livro já tinha outro destino e não vai nele. */
  itens: { livroId: string; titulo: string; autor: string | null; preco: number; indisponivel: boolean }[];
};

/** Pedido para a página /pedido/[codigo]?t=token. null se o token não existe. */
export async function consultarPedido(token: string): Promise<PedidoPublico | null> {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return null;
  const banco = clienteBanco();
  if (!banco) return null;
  const { data, error } = await banco.rpc("pedidos_consultar", { p_token: token });
  if (error || !data) return null;
  const r = data as Record<string, unknown>;
  const itens = Array.isArray(r.itens)
    ? (r.itens as { livro_id: string; titulo: string; autor: string | null; preco: number | string; indisponivel?: boolean }[])
    : [];
  return {
    codigo: String(r.codigo),
    situacao: r.situacao as PedidoPublico["situacao"],
    entrega: r.entrega as PedidoPublico["entrega"],
    freteServico: (r.frete_servico as string | null) ?? null,
    fretePrazo: (r.frete_prazo as string | null) ?? null,
    frete: Number(r.frete),
    subtotal: Number(r.subtotal),
    total: Number(r.total),
    reservaAte: String(r.reserva_ate),
    reservaValendo: r.reserva_valendo === true,
    conflito: r.conflito === true,
    mpStatus: (r.mp_status as string | null) ?? null,
    formaPagamento: (r.forma_pagamento as string | null) ?? null,
    rastreio: (r.rastreio as string | null) ?? null,
    criadoEm: String(r.criado_em),
    mpOrderId: (r.mp_order_id as string | null) ?? null,
    checkoutUrl: (r.mp_checkout_url as string | null) ?? null,
    motivoCancelamento: (r.motivo_cancelamento as PedidoPublico["motivoCancelamento"]) ?? null,
    valorDevolvido: Number(r.valor_devolvido) || 0,
    problema: (r.problema as PedidoPublico["problema"]) ?? null,
    enviadoEm: (r.enviado_em as string | null) ?? null,
    saiuEntregaEm: (r.saiu_entrega_em as string | null) ?? null,
    entregueEm: (r.entregue_em as string | null) ?? null,
    devolvidoEm: (r.devolvido_em as string | null) ?? null,
    itens: itens.map((i) => ({
      livroId: String(i.livro_id),
      titulo: i.titulo,
      autor: i.autor,
      preco: Number(i.preco),
      indisponivel: i.indisponivel === true,
    })),
  };
}

/**
 * Devolve à vitrine os livros de pedidos online que venceram sem pagamento. O banco só mexe no que já
 * venceu e nunca nas reservas feitas à mão pela equipe. Sem o pg_cron ligado, é esta chamada (feita
 * pela vitrine e pelo checkout) que solta os livros. Se soltou algum, os e-mails de cancelamento saem
 * depois da resposta.
 */
export async function liberarReservasVencidas(): Promise<number> {
  const banco = clienteBanco();
  if (!banco) return 0;
  const { data, error } = await banco.rpc("pedidos_liberar_vencidos");
  if (error) {
    console.error("[pedidos] falha ao liberar reservas vencidas:", error.code, error.message?.slice(0, 120));
    return 0;
  }
  const soltas = Number(data) || 0;
  if (soltas > 0) after(() => enviarAvisosPendentes());
  return soltas;
}

/** Devolve os livros na hora quando o Mercado Pago nem chegou a abrir o pagamento. */
export async function cancelarSemPagamento(codigo: string): Promise<void> {
  const banco = clienteBanco();
  if (!banco || !segredo()) return;
  const { error } = await banco.rpc("pedidos_cancelar_sem_pagamento", { p_segredo: segredo(), p_codigo: codigo });
  if (error) console.error("[pedidos] falha ao cancelar sem pagamento:", error.code, error.message?.slice(0, 120));
}

/** Chama uma função do servidor. Banco sem a migration nova: `faltando`, sem erro no registro. */
async function chamar(funcao: string, args: Record<string, unknown>): Promise<{ data: unknown; faltando: boolean } | null> {
  const banco = clienteBanco();
  if (!banco || !segredo()) return null;
  const { data, error } = await banco.rpc(funcao, { p_segredo: segredo(), ...args });
  if (!error) return { data, faltando: false };
  if (error.code === "PGRST202") return { data: null, faltando: true };
  console.error(`[pedidos] falha em ${funcao}:`, error.code, error.message?.slice(0, 120));
  return null;
}

/** Pega da fila os e-mails prontos para sair (o banco os trava enquanto são enviados). */
export async function pegarAvisos(codigo?: string, avisoId?: string): Promise<Aviso[]> {
  const r = await chamar("pedidos_avisos_pegar", { p_codigo: codigo ?? null, p_aviso: avisoId ?? null });
  return Array.isArray(r?.data) ? (r.data as Aviso[]) : [];
}

/**
 * Anota se o e-mail saiu. Tenta duas vezes: sem a anotação, ele sairia de novo mais tarde.
 * `adiar`: volta para a fila daqui a alguns minutos, sem contar como tentativa.
 */
export async function concluirAviso(avisoId: string, ok: boolean, erro: string | null, adiar = false): Promise<void> {
  const args = { p_aviso: avisoId, p_ok: ok, p_erro: erro, ...(adiar ? { p_adiar: true } : {}) };
  if (!(await chamar("pedidos_avisos_concluir", args))) await chamar("pedidos_avisos_concluir", args);
}

export type PedidoParaConferir = { codigo: string; mpOrderId: string; situacao: string };

/** Pedidos com cobrança no Mercado Pago que ainda podem mudar, ou só o do código. null se falhou. */
export async function pedidosParaConferir(codigo?: string): Promise<PedidoParaConferir[] | null> {
  const r = await chamar("pedidos_para_conferir", { p_codigo: codigo ?? null });
  if (!r) return null;
  const lista = Array.isArray(r.data) ? (r.data as { codigo: string; mp_order_id: string | null; situacao: string }[]) : [];
  return lista.flatMap((p) => (p.mp_order_id ? [{ codigo: p.codigo, mpOrderId: p.mp_order_id, situacao: p.situacao }] : []));
}

/** Apaga os CPFs de pedidos encerrados há mais de 6 meses. */
export async function apagarCpfsAntigos(): Promise<void> {
  await chamar("pedidos_apagar_cpfs", {});
}
