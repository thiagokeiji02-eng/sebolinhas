import { buscarOrder } from "./mercadoPago";
import { registrarPagamento } from "@/lib/pedidos/servidor";

export type ResultadoSincronia =
  | { estado: "registrado"; situacao: string }
  | { estado: "nada" } // order de outro lugar, ou ninguém pagou ainda
  | { estado: "falhou" }; // Mercado Pago ou banco fora: vale tentar de novo

/**
 * Lê a order no Mercado Pago e grava o resultado no pedido. Usado pelo aviso (webhook) e pela
 * página do pedido, então funciona mesmo se o aviso atrasar ou não estiver configurado.
 */
export async function sincronizarOrder(orderId: string, codigoEsperado?: string): Promise<ResultadoSincronia> {
  const order = await buscarOrder(orderId);
  if (order === "inexistente") return { estado: "nada" };
  if (!order) return { estado: "falhou" };
  // Diagnóstico: só código, situação e forma (sem dados pessoais).
  console.log("[pagamento] order", order.id, order.codigo, `${order.status}/${order.statusDetail}`, order.forma ?? "-", "→", order.situacao ?? "nada");
  if (!/^SB-\d+$/.test(order.codigo)) return { estado: "nada" }; // order que não é do site
  if (codigoEsperado && order.codigo !== codigoEsperado) {
    console.error("[pagamento] order de outro pedido:", order.codigo, "≠", codigoEsperado);
    return { estado: "nada" };
  }
  if (!order.situacao) return { estado: "nada" };
  const situacao = await registrarPagamento({
    codigo: order.codigo,
    situacao: order.situacao,
    mpStatus: order.statusDetail ? `${order.status}/${order.statusDetail}` : order.status,
    pagamentoId: order.pagamentoId,
    forma: order.forma,
    valor: order.situacao === "aprovado" ? order.valorPago : null,
  });
  return situacao ? { estado: "registrado", situacao } : { estado: "falhou" };
}
