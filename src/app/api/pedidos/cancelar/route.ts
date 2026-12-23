import { after } from "next/server";
import { enviarAvisosPendentes } from "@/lib/avisos/fila";
import { cancelarOrder } from "@/lib/pagamento/mercadoPago";
import { sincronizarOrder } from "@/lib/pagamento/sincronizar";
import { CODIGO_PEDIDO, exigirEquipe, lerCorpo, responder } from "@/lib/pedidos/equipe";
import { pedidosParaConferir } from "@/lib/pedidos/servidor";
import { criarClienteServidor } from "@/lib/supabase/servidor";

/*
 * POST /api/pedidos/cancelar  { codigo: "SB-1042" }   (só a equipe, pelo painel)
 * Confere no Mercado Pago antes: pedido que acabou de ser pago não é cancelado.
 * → 200 { situacao }
 * → 409 { erro: "ja-pago" | "situacao-mudou", situacao? } · 502 { erro: "conferencia-falhou" } · 4xx/503 { erro }
 */

export const maxDuration = 60;

export async function POST(request: Request) {
  const negado = await exigirEquipe(request);
  if (negado) return negado;
  const { codigo } = await lerCorpo(request);
  if (typeof codigo !== "string" || !CODIGO_PEDIDO.test(codigo)) return responder(400, { erro: "dados-invalidos" });

  const lista = await pedidosParaConferir(codigo);
  if (!lista) return responder(503, { erro: "indisponivel" });
  // Pedido sem order nunca chegou ao Mercado Pago: não há o que conferir.
  const orderId = lista.find((p) => p.codigo === codigo)?.mpOrderId;
  if (orderId) {
    const r = await sincronizarOrder(orderId, codigo);
    if (r.estado === "falhou") return responder(502, { erro: "conferencia-falhou" });
    if (r.estado === "registrado") {
      if (["Pago", "Enviado", "Entregue", "Devolvido"].includes(r.situacao)) {
        return responder(409, { erro: "ja-pago", situacao: r.situacao });
      }
      // A cobrança já tinha vencido, e a conferência fechou o pedido.
      if (r.situacao === "Cancelado") return responder(200, { situacao: r.situacao });
    }
  }

  const supabase = await criarClienteServidor();
  if (!supabase) return responder(503, { erro: "indisponivel" });
  const { data, error } = await supabase.rpc("equipe_pedido_cancelar", { p_codigo: codigo });
  if (error) {
    if (error.message?.startsWith("situacao_mudou")) return responder(409, { erro: "situacao-mudou" });
    if (error.message?.startsWith("sem_acesso")) return responder(403, { erro: "sem-acesso" });
    console.error("[pedidos] falha ao cancelar:", codigo, error.code, error.message?.slice(0, 120));
    return responder(503, { erro: "indisponivel" });
  }

  // Depois do banco, para o motivo ficar "cancelado pela loja". Se o Mercado Pago não encerrar a
  // cobrança, ela vence sozinha, e um pagamento que chegue mesmo assim é tratado como atrasado.
  if (orderId) await cancelarOrder(orderId);
  after(() => enviarAvisosPendentes(codigo));
  return responder(200, { situacao: (data as { situacao?: string } | null)?.situacao ?? "Cancelado" });
}
