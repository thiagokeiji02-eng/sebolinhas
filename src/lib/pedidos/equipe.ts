/*
 * Quem pode chamar as rotas /api/pedidos/... SÓ NO SERVIDOR.
 */

import { createHash, timingSafeEqual } from "node:crypto";
import { obterSessaoServidor } from "@/lib/supabase/sessao";

export const responder = (status: number, corpo: Record<string, unknown>) =>
  Response.json(corpo, { status, headers: { "Cache-Control": "no-store" } });

/** O pedido saiu de uma página deste site (os navegadores sempre mandam Origin no POST). */
function mesmaOrigem(request: Request): boolean {
  const origem = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origem || !host) return false;
  try {
    return new URL(origem).host === host;
  } catch {
    return false;
  }
}

/** Libera só quem está logado e em `perfis`, vindo do próprio site. null = pode seguir. */
export async function exigirEquipe(request: Request): Promise<Response | null> {
  if (!mesmaOrigem(request)) return responder(403, { erro: "sem-acesso" });
  const { acesso } = await obterSessaoServidor();
  if (acesso === "liberado") return null;
  if (acesso === "sem-sessao") return responder(401, { erro: "sem-sessao" });
  if (acesso === "sem-perfil") return responder(403, { erro: "sem-acesso" });
  return responder(503, { erro: "indisponivel" });
}

/** Chamada diária da Vercel: Authorization: Bearer CRON_SECRET. Sem a variável, ninguém passa. */
export function ehCron(request: Request): boolean {
  const segredo = process.env.CRON_SECRET?.trim();
  if (!segredo) return false;
  const resumo = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(resumo(request.headers.get("authorization") ?? ""), resumo(`Bearer ${segredo}`));
}

export const CODIGO_PEDIDO = /^SB-\d{1,9}$/;

/** Corpo JSON do pedido; vazio ou quebrado vira {}. */
export async function lerCorpo(request: Request): Promise<Record<string, unknown>> {
  try {
    const corpo: unknown = await request.json();
    return corpo && typeof corpo === "object" ? (corpo as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
