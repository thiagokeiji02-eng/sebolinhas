import { sincronizarOrder } from "@/lib/pagamento/sincronizar";
import { validarAssinatura } from "@/lib/pagamento/mercadoPago";

/*
 * POST /api/pagamento/aviso  (webhook do Mercado Pago, evento "Order")
 * Cadastrar no painel do Mercado Pago: https://<site>/api/pagamento/aviso
 *
 * Nunca confiamos no corpo do aviso: pegamos só o id da order e perguntamos à API do Mercado Pago,
 * com o nosso token, qual é a situação. Um aviso falso, no máximo, faz o site conferir uma order
 * de verdade. A assinatura (x-signature) é conferida e registrada no log.
 * Aviso repetido não muda nada (o banco aceita o mesmo resultado várias vezes).
 * Os e-mails do pedido saem depois da resposta (after, em sincronizarOrder).
 */

export const maxDuration = 60;

const JANELA_MS = 60_000;
const MAX_POR_JANELA = 60;
const avisos = new Map<string, number[]>();

function passouDoLimite(ip: string) {
  const agora = Date.now();
  const recentes = (avisos.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  recentes.push(agora);
  avisos.set(ip, recentes);
  if (avisos.size > 5000) avisos.clear();
  return recentes.length > MAX_POR_JANELA;
}

const responder = (status: number, corpo: Record<string, unknown> = { ok: true }) =>
  Response.json(corpo, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (passouDoLimite(ip)) return responder(429, { ok: false });

  const url = new URL(request.url);
  let corpo: { type?: string; topic?: string; action?: string; data?: { id?: string | number } } = {};
  try {
    corpo = (await request.json()) ?? {};
  } catch {
    // Alguns avisos vêm só com a query string.
  }
  const tipo = String(corpo.type ?? corpo.topic ?? url.searchParams.get("type") ?? url.searchParams.get("topic") ?? "");
  const id = String(corpo.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "");

  // Teste do painel do Mercado Pago ou evento que não nos interessa: responde 200 para não repetir.
  if (tipo && tipo !== "order") return responder(200, { ok: true, ignorado: tipo });
  if (!id || !/^[A-Za-z0-9_-]{1,80}$/.test(id)) return responder(200, { ok: true, ignorado: "sem-id" });

  const assinatura = validarAssinatura(
    request.headers.get("x-signature"),
    request.headers.get("x-request-id"),
    url.searchParams.get("data.id") ?? id,
  );
  if (assinatura === false) console.warn("[pagamento] aviso com assinatura que não confere; conferindo na API mesmo assim. order:", id);

  const r = await sincronizarOrder(id);
  console.log("[pagamento] aviso order", id, "→", r.estado === "registrado" ? r.situacao : r.estado, assinatura === null ? "(sem segredo)" : "");
  // 500 faz o Mercado Pago avisar de novo mais tarde.
  return r.estado === "falhou" ? responder(500, { ok: false }) : responder(200);
}
