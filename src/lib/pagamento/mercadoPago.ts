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
      payment_method: { max_installments: PARCELAS_MAXIMAS },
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
      // Se a validade for o problema, tenta sem ela (a reserva de 30 min no banco continua valendo).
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
  valorPago: number | null;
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

/** Nome da forma de pagamento para mostrar ao cliente ("pix" → "Pix", "ticket" → "Boleto"). */
export function nomeDaForma(forma: string): string {
  const f = forma.trim();
  const chave = f.toLowerCase();
  const nome = FORMAS[chave] ?? Object.values(FORMAS).find((n) => n.toLowerCase() === chave);
  return nome ?? f.charAt(0).toUpperCase() + f.slice(1);
}

/** Traduz a situação da order para o que o banco entende. null = ainda não há o que registrar. */
export function situacaoDaOrder(status: string, detalhe: string): SituacaoPagamento | null {
  if (status === "processed" && (detalhe === "accredited" || detalhe === "processed" || !detalhe)) return "aprovado";
  // in_review: análise antifraude do Mercado Pago (pode levar até 2 dias).
  if (status === "action_required" || status === "processing" || status === "in_review") return "pendente";
  if (status === "failed" || status === "canceled" || status === "expired") return "recusado";
  // created: ninguém pagou ainda. refunded / charged_back: a equipe resolve no painel do Mercado Pago.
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
      transactions?: { payments?: { id?: string; status?: string; payment_method?: { id?: string; type?: string } }[] };
    };
    if (!o.id || !o.external_reference) return null;
    const pagamentos = o.transactions?.payments ?? [];
    const ultimo = pagamentos[pagamentos.length - 1];
    const metodo = ultimo?.payment_method;
    const status = String(o.status ?? "");
    const detalhe = String(o.status_detail ?? "");
    const pago = Number(o.total_paid_amount);
    return {
      id: o.id,
      codigo: o.external_reference,
      status,
      statusDetail: detalhe,
      situacao: situacaoDaOrder(status, detalhe),
      pagamentoId: ultimo?.id ? String(ultimo.id) : null,
      forma: metodo ? FORMAS[metodo.id ?? ""] ?? FORMAS[metodo.type ?? ""] ?? metodo.type ?? null : null,
      valorPago: Number.isFinite(pago) && pago > 0 ? pago : null,
    };
  } catch (e) {
    console.error("[mercado pago] buscar order erro de rede:", String(e).slice(0, 200));
    return null;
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
