import { after } from "next/server";
import { emailConfigurado } from "@/lib/avisos/enviar";
import { enviarAvisosPendentes } from "@/lib/avisos/fila";
import { CODIGO_PEDIDO, exigirEquipe, lerCorpo, responder } from "@/lib/pedidos/equipe";

/*
 * POST /api/pedidos/avisos  { codigo?: "SB-1042", avisoId?: uuid, esperar?: true }   (só a equipe, pelo painel)
 * Envia os e-mails prontos da fila. Com avisoId, tenta de novo aquele aviso.
 * Com esperar, responde na hora e envia depois dos 10 s de "Desfazer", mesmo se a aba for fechada.
 * → 202 { agendado: true, configurado }
 * → 200 { enviados, falhas, configurado }   · configurado: false = falta o Gmail da loja na Vercel
 */

export const maxDuration = 60;

/** Um pouco mais que os 10 s que o banco segura o e-mail. */
const ESPERA_MS = 11_000;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const negado = await exigirEquipe(request);
  if (negado) return negado;
  const { codigo, avisoId, esperar } = await lerCorpo(request);
  if (codigo != null && (typeof codigo !== "string" || !CODIGO_PEDIDO.test(codigo))) {
    return responder(400, { erro: "dados-invalidos" });
  }
  if (avisoId != null && (typeof avisoId !== "string" || !UUID.test(avisoId))) {
    return responder(400, { erro: "dados-invalidos" });
  }
  if (esperar === true) {
    after(async () => {
      await new Promise((r) => setTimeout(r, ESPERA_MS));
      await enviarAvisosPendentes(codigo ?? undefined, avisoId ?? undefined);
    });
    return responder(202, { agendado: true, configurado: emailConfigurado() });
  }
  return responder(200, await enviarAvisosPendentes(codigo ?? undefined, avisoId ?? undefined));
}
