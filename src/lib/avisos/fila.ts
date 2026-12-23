/*
 * Fila de e-mails dos pedidos (tabela pedidos_avisos). SÓ NO SERVIDOR.
 * O banco decide o que sai e para quem; aqui só se monta, envia e anota o resultado.
 */

import { concluirAviso, pegarAvisos } from "@/lib/pedidos/servidor";
import { emailValido } from "@/lib/email";
import { linkWhatsappLoja } from "@/lib/whatsapp";
import { abrirCorreio, emailConfigurado, type ResultadoEnvio } from "./enviar";
import { montarEmail, type Aviso } from "./modelos";

// O mesmo de src/components/Secoes.tsx, que é tela e não entra aqui.
const INSTAGRAM = "https://www.instagram.com/sebolinhas_/";

/** Depois disso não começa outro envio: o resto fica para a próxima chamada. */
const TEMPO_MS = 20_000;

/** Endereço público do site: SITE_URL, ou o de produção que a Vercel informa. */
export function enderecoDoSite(): string {
  const escolhido = process.env.SITE_URL?.trim().replace(/\/+$/, "");
  if (escolhido) return escolhido;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

/** Quem recebe os avisos da equipe. Sem AVISO_EMAILS, vai para o próprio e-mail da loja. */
function emailsDaEquipe(): string[] {
  const lista = (process.env.AVISO_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(emailValido);
  return lista.length ? lista : [process.env.EMAIL_LOJA_USUARIO?.trim() ?? ""];
}

export type ResultadoFila = { enviados: number; falhas: number; configurado: boolean };

/**
 * Envia os avisos prontos: de um pedido, um aviso só (mesmo já enviado) ou todos. Uma passada por
 * chamada (até 20): o que falhou volta para a fila, e insistir na hora só gastaria as tentativas.
 * Nunca lança erro: e-mail que falha não atrapalha o pedido e fica na fila para tentar de novo.
 */
export async function enviarAvisosPendentes(codigo?: string, avisoId?: string): Promise<ResultadoFila> {
  const inicio = Date.now();
  const r: ResultadoFila = { enviados: 0, falhas: 0, configurado: emailConfigurado() };
  if (!r.configurado) return r;

  let correio: ReturnType<typeof abrirCorreio> | null = null;
  try {
    const avisos = await pegarAvisos(codigo, avisoId);
    if (!avisos.length) return r;
    correio = abrirCorreio();
    // Senha recusada, serviço fora do ar ou limite do dia: os outros também falhariam, então nem tenta.
    let parado: ResultadoEnvio | null = null;
    for (const aviso of avisos) {
      if (!parado && Date.now() - inicio > TEMPO_MS) parado = { ok: false, erro: "Ficou para a próxima rodada", adiar: true };
      const resultado: ResultadoEnvio = parado ?? (await enviarUm(correio, aviso));
      if (!resultado.ok && resultado.geral) parado = resultado;
      if (resultado.ok) r.enviados++;
      else {
        r.falhas++;
        console.error("[avisos] não enviado:", aviso.pedido.codigo, aviso.evento, aviso.destinatario, resultado.erro);
      }
      if (resultado.ok) await concluirAviso(aviso.aviso_id, true, null);
      else await concluirAviso(aviso.aviso_id, false, resultado.erro, resultado.adiar);
    }
  } catch (e) {
    console.error("[avisos] a fila parou:", String((e as Error)?.name ?? "erro"));
  } finally {
    correio?.fechar();
  }
  return r;
}

async function enviarUm(correio: ReturnType<typeof abrirCorreio>, aviso: Aviso): Promise<ResultadoEnvio> {
  try {
    const whatsapp = linkWhatsappLoja(`Olá! Quero falar sobre o pedido ${aviso.pedido.codigo} do site do sebolinhas.`);
    const email = montarEmail(aviso, {
      site: enderecoDoSite(),
      contato: whatsapp ? { nome: "WhatsApp", url: whatsapp } : { nome: "Instagram", url: INSTAGRAM },
      agora: new Date(),
    });
    if (!email) return { ok: false, erro: "Aviso sem modelo de e-mail" };
    const para = aviso.destinatario === "equipe" ? emailsDaEquipe() : [aviso.pedido.cliente_email?.trim() ?? ""];
    return await correio.enviar(para, email);
  } catch {
    return { ok: false, erro: "Não deu para montar o e-mail" };
  }
}
