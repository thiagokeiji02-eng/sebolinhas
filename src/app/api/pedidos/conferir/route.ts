import { after } from "next/server";
import { enviarAvisosPendentes } from "@/lib/avisos/fila";
import { conferirPedidos } from "@/lib/pagamento/conferir";
import { CODIGO_PEDIDO, ehCron, exigirEquipe, lerCorpo, responder } from "@/lib/pedidos/equipe";

/*
 * Confere no Mercado Pago os pedidos em aberto e os fechados há pouco, para o caso de algum aviso ter
 * se perdido. Também solta reservas vencidas, apaga CPFs antigos e envia os e-mails da fila.
 *   POST { codigo?: "SB-1042" }   a equipe, pelo painel (com código: "Conferir pagamento")
 *   GET                           uma vez por dia, pela Vercel (vercel.json), com CRON_SECRET
 * → 200 { conferidos, falhas }
 */

export const maxDuration = 60;

async function conferir(codigo?: string) {
  const r = await conferirPedidos(codigo);
  after(() => enviarAvisosPendentes());
  return responder(200, r);
}

export async function GET(request: Request) {
  return ehCron(request) ? conferir() : responder(401, { erro: "sem-sessao" });
}

export async function POST(request: Request) {
  if (!ehCron(request)) {
    const negado = await exigirEquipe(request);
    if (negado) return negado;
  }
  const { codigo } = await lerCorpo(request);
  if (codigo != null && (typeof codigo !== "string" || !CODIGO_PEDIDO.test(codigo))) {
    return responder(400, { erro: "dados-invalidos" });
  }
  return conferir(codigo ?? undefined);
}
