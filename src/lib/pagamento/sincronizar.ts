import { after } from "next/server";
import { enviarAvisosPendentes } from "@/lib/avisos/fila";
import { buscarOrder } from "./mercadoPago";
import { registrarPagamento } from "@/lib/pedidos/servidor";

export type ResultadoSincronia =
  /** `aberta`: a cobrança ainda pode ser paga (ou encerrada) no Mercado Pago. */
  | { estado: "registrado"; situacao: string; aberta: boolean }
  | { estado: "nada"; aberta: boolean } // order de outro lugar, ou ninguém pagou ainda
  | { estado: "falhou" }; // Mercado Pago ou banco fora: vale tentar de novo

/**
 * Lê a order no Mercado Pago e grava o resultado no pedido. Usado pelo aviso (webhook), pela página do
 * pedido e pela conferência, então funciona mesmo se o aviso atrasar ou não estiver configurado.
 * Os e-mails do pedido saem depois da resposta; quem já envia a fila no fim passa `avisar: false`.
 */
export async function sincronizarOrder(
  orderId: string,
  codigoEsperado?: string,
  { avisar = true }: { avisar?: boolean } = {},
): Promise<ResultadoSincronia> {
  const order = await buscarOrder(orderId);
  if (order === "inexistente") return { estado: "nada", aberta: false };
  if (!order) return { estado: "falhou" };
  // Diagnóstico: só código, situação e forma (sem dados pessoais).
  console.log("[pagamento] order", order.id, order.codigo, `${order.status}/${order.statusDetail}`, order.forma ?? "-", "→", order.situacao ?? "nada");
  if (!/^SB-\d+$/.test(order.codigo)) return { estado: "nada", aberta: false }; // order que não é do site
  if (codigoEsperado && order.codigo !== codigoEsperado) {
    console.error("[pagamento] order de outro pedido:", order.codigo, "≠", codigoEsperado);
    return { estado: "nada", aberta: false };
  }
  const aberta = order.status === "created" || order.status === "action_required";
  if (!order.situacao) return { estado: "nada", aberta };
  const devolucao = order.situacao === "devolvido" || order.situacao === "devolvido_parcial";
  const r = await registrarPagamento({
    codigo: order.codigo,
    situacao: order.situacao,
    mpStatus: order.statusDetail ? `${order.status}/${order.statusDetail}` : order.status,
    pagamentoId: order.pagamentoId,
    forma: order.forma,
    valor: order.situacao === "aprovado" ? order.valorPago : devolucao ? order.valorDevolvido : null,
  });
  if (!r) return { estado: "falhou" };
  if (r === "nao-suportado") return { estado: "nada", aberta };
  if (avisar) after(() => enviarAvisosPendentes(order.codigo));
  return { estado: "registrado", situacao: r.situacao, aberta };
}
