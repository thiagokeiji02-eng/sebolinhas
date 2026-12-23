import { cancelarOrder } from "./mercadoPago";
import { sincronizarOrder } from "./sincronizar";
import { apagarCpfsAntigos, liberarReservasVencidas, pedidosParaConferir, type PedidoParaConferir } from "@/lib/pedidos/servidor";

const JUNTOS = 6;
/** Para antes do limite de tempo da rota; o que faltar entra na próxima conferência. */
const TEMPO_MS = 20_000;

/**
 * Confere no Mercado Pago um pedido ou todos os que ainda podem mudar. Vem antes de soltar as
 * reservas, para um pagamento cujo aviso se perdeu valer mesmo com o prazo vencido.
 */
export async function conferirPedidos(codigo?: string): Promise<{ conferidos: number; falhas: number }> {
  const inicio = Date.now();
  const lista = await pedidosParaConferir(codigo);
  let conferidos = 0;
  let falhas = lista ? 0 : 1;
  const abertas: PedidoParaConferir[] = [];

  const fila = [...(lista ?? [])];
  const trabalhar = async () => {
    for (let p = fila.shift(); p; p = fila.shift()) {
      if (Date.now() - inicio > TEMPO_MS) return;
      const r = await sincronizarOrder(p.mpOrderId, p.codigo, { avisar: false });
      if (r.estado === "falhou") {
        falhas++;
        continue;
      }
      conferidos++;
      if (r.aberta) abertas.push({ ...p, situacao: r.estado === "registrado" ? r.situacao : p.situacao });
    }
  };
  await Promise.all(Array.from({ length: JUNTOS }, trabalhar));

  const soltas = await liberarReservasVencidas();
  if (!codigo) await apagarCpfsAntigos();

  // Pedido fechado com cobrança ainda aberta no Mercado Pago: tenta encerrar a cobrança.
  if (abertas.length) {
    const agora = soltas > 0 ? await pedidosParaConferir(codigo) : null;
    const situacaoDe = new Map((agora ?? []).map((p) => [p.codigo, p.situacao]));
    const encerrar = abertas.filter((p) => (situacaoDe.get(p.codigo) ?? p.situacao) === "Cancelado");
    for (const p of encerrar) {
      if (Date.now() - inicio > TEMPO_MS) break;
      await cancelarOrder(p.mpOrderId);
    }
  }
  return { conferidos, falhas };
}
