/*
 * Mercado Pago, Checkout Pro pela API de Orders. SÓ NO SERVIDOR.
 * Documentação (lida em 20/12/2026):
 *   - criar: https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-pro/create-order/post
 *   - situação: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/payment-management/status/order-status
 *   - avisos: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/notifications
 *
 * Variáveis (Vercel, nunca NEXT_PUBLIC_):
 *   MERCADO_PAGO_ACCESS_TOKEN    token da aplicação (o de TESTE enquanto testamos)
 *   MERCADO_PAGO_WEBHOOK_SECRET  assinatura secreta dos avisos (opcional; ver validarAssinatura)
 *   MERCADO_PAGO_URL             só para testes automáticos (servidor falso)
 */

import { createHmac, timingSafeEqual } from "node:crypto";
import { PARCELAS_MAXIMAS } from "@/data/loja";
import type { SituacaoPagamento } from "@/lib/pedidos/servidor";

const API = () => process.env.MERCADO_PAGO_URL?.trim() || "https://api.mercadopago.com";
const token = () => process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim() || "";

export function mercadoPagoConfigurado() {
  return Boolean(token());
}

export type ItemOrder = { titulo: string; preco: number; codigo?: string };

export type OrderCriada = { id: string; checkoutUrl: string };

const dinheiro = (v: number) => (Math.round(v * 100) / 100).toFixed(2);

function separarNome(nome: string) {
  const partes = nome.trim().split(/\s+/);
  return { first_name: partes[0]?.slice(0, 60) || "Cliente", last_name: partes.slice(1).join(" ").slice(0, 60) || undefined };
}

/**
 * Cria a order do Checkout Pro. O frete vai como um item a mais ("Frete (PAC)"): a API de Orders
 * não tem campo próprio de custo de envio, e total_amount precisa ser a soma dos itens.
 */
export async function criarOrder(dados: {
  codigo: string;
  itens: ItemOrder[];
  email: string;
  nome: string;
  urlRetorno: string;
  minutosValidade: number;
}): Promise<{ ok: true; order: OrderCriada } | { ok: false; status: number }> {
  const total = dados.itens.reduce((s, i) => s + Math.round(i.preco * 100), 0) / 100;
  const https = dados.urlRetorno.startsWith("https://");
  const corpo = (comValidade: boolean) => ({
    type: "online",
    processing_mode: "manual",
    external_reference: dados.codigo,
    total_amount: dinheiro(total),
    description: `Pedido ${dados.codigo} · sebolinhas`,
    // Duração no formato ISO 8601, contada da criação ("PT60M" = 60 minutos).
    ...(comValidade ? { expiration_time: `PT${dados.minutosValidade}M` } : {}),
    payer: { email: dados.email, ...separarNome(dados.nome) },
    items: dados.itens.map((i) => ({
      title: i.titulo.slice(0, 250),
      unit_price: dinheiro(i.preco),
      quantity: 1,
      ...(i.codigo ? { external_code: i.codigo.slice(0, 30) } : {}),
    })),
    config: {
      online: {
        success_url: dados.urlRetorno,
        failure_url: dados.urlRetorno,
        pending_url: dados.urlRetorno,
        // O Mercado Pago só volta sozinho para endereços https (no ar, sempre).
        ...(https ? { auto_return: "approved" } : {}),
      },
      // "ticket" é o boleto (e o pagamento em lotérica), que demora dias para compensar.
      payment_method: { max_installments: PARCELAS_MAXIMAS, not_allowed_types: ["ticket"] },
    },
  });

  const enviar = (comValidade: boolean) =>
    fetch(`${API()}/v1/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token()}`,
        "Content-Type": "application/json",
        // Mesmo pedido = mesma chave: se a chamada repetir, o Mercado Pago não cria duas orders.
        "X-Idempotency-Key": `sebolinhas-${dados.codigo}${comValidade ? "" : "-sem-validade"}`,
      },
      body: JSON.stringify(corpo(comValidade)),
      signal: AbortSignal.timeout(15_000),
    });

  try {
    let resp = await enviar(true);
    if (resp.status === 400) {
      const texto = await resp.text();
      console.error("[mercado pago] criar order 400:", texto.slice(0, 300));
      // Se a validade for o problema, tenta sem ela (o prazo da reserva no banco continua valendo).
      if (/expiration/i.test(texto)) resp = await enviar(false);
      else return { ok: false, status: 400 };
    }
    if (!resp.ok) {
      console.error("[mercado pago] criar order falhou:", resp.status, (await resp.text()).slice(0, 300));
      return { ok: false, status: resp.status };
    }
    const r = (await resp.json()) as { id?: string; checkout_url?: string };
    if (!r.id || !r.checkout_url) {
      console.error("[mercado pago] resposta sem id ou checkout_url");
      return { ok: false, status: 502 };
    }
    return { ok: true, order: { id: r.id, checkoutUrl: r.checkout_url } };
  } catch (e) {
    console.error("[mercado pago] criar order erro de rede:", String(e).slice(0, 200));
    return { ok: false, status: 504 };
  }
}

export type OrderConsultada = {
  id: string;
  codigo: string;
  status: string;
  statusDetail: string;
  situacao: SituacaoPagamento | null;
  pagamentoId: string | null;
  forma: string | null;
  /** null se o Mercado Pago não informar ou se o detalhe da order for desconhecido. */
  valorPago: number | null;
  /** Soma das devoluções. null se o Mercado Pago não informar. */
  valorDevolvido: number | null;
};

const FORMAS: Record<string, string> = {
  credit_card: "Cartão de crédito",
  debit_card: "Cartão de débito",
  prepaid_card: "Cartão pré-pago",
  bank_transfer: "Pix",
  pix: "Pix",
  ticket: "Boleto",
  account_money: "Saldo Mercado Pago",
  digital_currency: "Linha de crédito",
};

/** Nome da forma de pagamento para mostrar ao cliente ("pix" → "Pix", "credit_card" → "Cartão de crédito"). */
export function nomeDaForma(forma: string): string {
  const f = forma.trim();
  const chave = f.toLowerCase();
  const nome = FORMAS[chave] ?? Object.values(FORMAS).find((n) => n.toLowerCase() === chave);
  return nome ?? f.charAt(0).toUpperCase() + f.slice(1);
}

/**
 * Contestação do cartão. A documentação das orders não lista o nome exato (lida em 22/12/2026), então
 * valem os nomes que o Mercado Pago usa nos pagamentos e as variações deles.
 */
const CONTESTADO = /charge[_-]?back|charged[_-]?back|in_mediation|dispute/i;

/** Detalhes de "processed" que dizem que o valor inteiro entrou. */
const PAGO_INTEIRO = ["", "accredited", "processed"];

/** Traduz a situação da order para o que o banco entende. null = ainda não há o que registrar. */
export function situacaoDaOrder(status: string, detalhe: string): SituacaoPagamento | null {
  // Contestação e devolução vêm antes: nenhuma variação delas pode passar por aprovado.
  if (CONTESTADO.test(status) || CONTESTADO.test(detalhe)) return "contestado";
  if (detalhe === "partially_refunded") return "devolvido_parcial";
  if (status === "refunded" || detalhe === "refunded") return "devolvido";
  // Detalhe desconhecido também é dinheiro que entrou; buscarOrder deixa o valor em branco, e a equipe confere.
  if (status === "processed") return "aprovado";
  // in_review: análise antifraude do Mercado Pago (pode levar até 2 dias).
  if (status === "action_required" || status === "processing" || status === "in_review") return "pendente";
  if (status === "failed" || status === "canceled" || status === "expired") return "recusado";
  // created: ninguém pagou ainda.
  return null;
}

/**
 * Busca a order direto na API (nunca confiamos no corpo do aviso).
 * "inexistente": o Mercado Pago não conhece a order (aviso simulado do painel, ou inventado).
 * null: falhou (rede, token), vale tentar de novo.
 */
export async function buscarOrder(id: string): Promise<OrderConsultada | "inexistente" | null> {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) return "inexistente";
  if (!token()) return null;
  try {
    const resp = await fetch(`${API()}/v1/orders/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token()}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (resp.status === 404) return "inexistente";
    if (!resp.ok) {
      console.error("[mercado pago] buscar order:", resp.status);
      return null;
    }
    const o = (await resp.json()) as {
      id?: string;
      external_reference?: string;
      status?: string;
      status_detail?: string;
      total_paid_amount?: string | number;
      total_amount?: string | number;
      transactions?: {
        payments?: { id?: string; status?: string; status_detail?: string; payment_method?: { id?: string; type?: string } }[];
        refunds?: { amount?: string | number; status?: string }[];
      };
    };
    if (!o.id || !o.external_reference) return null;
    const pagamentos = o.transactions?.payments ?? [];
    const ultimo = pagamentos[pagamentos.length - 1];
    const metodo = ultimo?.payment_method;
    const status = String(o.status ?? "");
    const detalhe = String(o.status_detail ?? "");
    const pago = Number(o.total_paid_amount);
    let situacao = situacaoDaOrder(status, detalhe);
    // A contestação também pode aparecer só no pagamento, com a order ainda "processed".
    if (situacao === "aprovado" && pagamentos.some((p) => CONTESTADO.test(`${p.status} ${p.status_detail}`))) {
      situacao = "contestado";
    }
    const devolvido = (o.transactions?.refunds ?? [])
      .filter((r) => !/fail|reject|cancel/i.test(r.status ?? ""))
      .reduce((s, r) => s + (Number(r.amount) || 0), 0);
    // Devolução total sem a lista de devoluções: vale o que foi pago.
    const inteiro = situacao === "devolvido" ? (pago > 0 ? pago : Number(o.total_amount)) : 0;
    return {
      id: o.id,
      codigo: o.external_reference,
      status,
      statusDetail: detalhe,
      situacao,
      // Sem forma escolhida, ninguém tentou pagar: o banco usa isso para não mandar e-mail a quem desistiu.
      pagamentoId: ultimo?.id && metodo ? String(ultimo.id) : null,
      forma: metodo ? FORMAS[metodo.id ?? ""] ?? FORMAS[metodo.type ?? ""] ?? metodo.type ?? null : null,
      valorPago: pago > 0 && (situacao !== "aprovado" || PAGO_INTEIRO.includes(detalhe)) ? pago : null,
      valorDevolvido: Math.round((devolvido || inteiro || 0) * 100) / 100 || null,
    };
  } catch (e) {
    console.error("[mercado pago] buscar order erro de rede:", String(e).slice(0, 200));
    return null;
  }
}

/**
 * Tenta encerrar uma cobrança ainda não paga. Melhor esforço: se o Mercado Pago não aceitar, ela vence
 * sozinha, e um pagamento que chegue depois é tratado como atrasado.
 */
export async function cancelarOrder(id: string): Promise<boolean> {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id) || !token()) return false;
  try {
    const resp = await fetch(`${API()}/v1/orders/${encodeURIComponent(id)}/cancel`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token()}`, "X-Idempotency-Key": `sebolinhas-cancelar-${id}` },
      signal: AbortSignal.timeout(8_000),
    });
    if (!resp.ok) console.warn("[mercado pago] order não encerrada:", id, resp.status);
    return resp.ok;
  } catch (e) {
    console.warn("[mercado pago] encerrar order, erro de rede:", String(e).slice(0, 200));
    return false;
  }
}

/**
 * Confere o cabeçalho x-signature ("ts=...,v1=...") com a assinatura secreta, no formato que o
 * Mercado Pago documenta para avisos: HMAC-SHA256 de "id:<data.id>;request-id:<x-request-id>;ts:<ts>;".
 * Devolve null quando não há segredo configurado (não dá para conferir).
 */
export function validarAssinatura(cabecalho: string | null, requestId: string | null, dataId: string | null): boolean | null {
  const segredo = process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim();
  if (!segredo) return null;
  if (!cabecalho) return false;
  const partes = Object.fromEntries(
    cabecalho.split(",").map((p) => {
      const [k, ...v] = p.split("=");
      return [k.trim(), v.join("=").trim()];
    }),
  );
  const ts = partes.ts;
  const v1 = partes.v1;
  if (!ts || !v1) return false;
  let manifesto = "";
  if (dataId) manifesto += `id:${/^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId};`;
  if (requestId) manifesto += `request-id:${requestId};`;
  manifesto += `ts:${ts};`;
  const esperado = createHmac("sha256", segredo).update(manifesto).digest("hex");
  const a = Buffer.from(esperado);
  const b = Buffer.from(v1);
  return a.length === b.length && timingSafeEqual(a, b);
}
