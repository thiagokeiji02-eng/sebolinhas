/*
 * Envio de e-mail pelo Gmail da loja. SÓ NO SERVIDOR.
 *
 * Variáveis (Vercel, nunca NEXT_PUBLIC_):
 *   EMAIL_LOJA_USUARIO     o Gmail da loja
 *   EMAIL_LOJA_SENHA_APP   "senha de app" desse Gmail (não é a senha da conta)
 *   EMAIL_SMTP_HOST / EMAIL_SMTP_PORTA   só para testes automáticos (servidor falso)
 */

import nodemailer from "nodemailer";
import { emailValido } from "@/lib/email";
import type { Email } from "./modelos";

const usuario = () => process.env.EMAIL_LOJA_USUARIO?.trim() || "";
// O Google mostra a senha de app em blocos separados por espaço.
const senha = () => process.env.EMAIL_LOJA_SENHA_APP?.replace(/\s/g, "") || "";

export function emailConfigurado() {
  return Boolean(usuario() && senha());
}

export type ResultadoEnvio =
  | { ok: true }
  /**
   * `adiar`: passa sozinho ou depende da loja, então não conta como tentativa.
   * `geral`: é do serviço (senha, conexão, limite do Gmail), então os próximos também falhariam.
   */
  | { ok: false; erro: string; adiar?: boolean; geral?: boolean };

/** O motivo em poucas palavras, sem endereço nem resposta do servidor. */
function motivo(e: unknown): { erro: string; adiar?: boolean; geral?: boolean } {
  const { code, responseCode, response } = (e ?? {}) as { code?: unknown; responseCode?: unknown; response?: unknown };
  const codigo = String(code ?? "");
  const resposta = Number(responseCode) || 0;
  const texto = String(response ?? "");
  // 5.4.5 é o limite diário do Gmail; ele chega como 550, igual a um endereço que não existe.
  if (/\b5\.4\.5\b|sending limit|sending quota/i.test(texto)) {
    return { erro: "O Gmail chegou ao limite de envios do dia", adiar: true, geral: true };
  }
  if (resposta >= 400 && resposta < 500) {
    // 4.1 e 4.2 são da caixa de quem recebe (cheia, por exemplo): os outros e-mails seguem.
    return { erro: `O serviço de e-mail pediu para tentar mais tarde (${resposta})`, adiar: true, geral: !/\b4\.[12]\.\d/.test(texto) };
  }
  if (codigo === "EAUTH") return { erro: "O Gmail recusou o usuário ou a senha de app", adiar: true, geral: true };
  if (!resposta && /^(ECONN|ETIMEDOUT|ESOCKET|EDNS|ETLS|EPROTOCOL)/.test(codigo)) {
    return { erro: "Sem conexão com o serviço de e-mail", adiar: true, geral: true };
  }
  if (codigo === "EENVELOPE" && resposta >= 500) return { erro: "O endereço de e-mail foi recusado" };
  return { erro: `O serviço de e-mail não aceitou o envio${resposta ? ` (${resposta})` : ""}` };
}

/** Abre a conexão com o e-mail da loja. Quem chama fecha no fim. */
export function abrirCorreio() {
  const host = process.env.EMAIL_SMTP_HOST?.trim();
  const transporte = nodemailer.createTransport({
    ...(host
      ? { host, port: Number(process.env.EMAIL_SMTP_PORTA) || 587, secure: false }
      : { host: "smtp.gmail.com", port: 465, secure: true }),
    auth: { user: usuario(), pass: senha() },
    pool: true,
    maxConnections: 1,
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 10_000,
  });
  return {
    async enviar(para: string[], email: Email): Promise<ResultadoEnvio> {
      if (!para.length || !para.every(emailValido)) return { ok: false, erro: "Endereço de e-mail inválido" };
      try {
        await transporte.sendMail({
          from: { name: "sebolinhas", address: usuario() },
          to: para,
          subject: email.assunto,
          text: email.texto,
          html: email.html,
          headers: { "Auto-Submitted": "auto-generated" },
          // Os modelos são só texto: nada de buscar arquivo ou endereço para montar a mensagem.
          disableFileAccess: true,
          disableUrlAccess: true,
        });
        return { ok: true };
      } catch (e) {
        return { ok: false, ...motivo(e) };
      }
    },
    fechar: () => transporte.close(),
  };
}
