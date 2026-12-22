/*
 * WhatsApp, nos dois sentidos. Fonte única: não duplique.
 *   - número do cliente: validação de celular brasileiro ("me avise quando chegar" e checkout);
 *   - número da loja: link para falar com a gente, com a mensagem já escrita.
 */

/** Número da loja (NEXT_PUBLIC_WHATSAPP_LOJA) só em dígitos e com o 55 do Brasil. "" se não houver. */
export function numeroWhatsappLoja(): string {
  // Zeros do começo (como em "067…", o jeito de discar DDD) não entram no link.
  const d = (process.env.NEXT_PUBLIC_WHATSAPP_LOJA ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (d.length === 10 || d.length === 11) return `55${d}`;
  return d.length >= 12 ? d : "";
}

/** Link do WhatsApp da loja com a mensagem já escrita. `null` se o número não estiver configurado. */
export function linkWhatsappLoja(mensagem: string): string | null {
  const numero = numeroWhatsappLoja();
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}` : null;
}

/** DDDs em uso no Brasil (Anatel). */
const DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44, 45,
  46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83,
  84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

/** Só os dígitos, sem o 55 do país se a pessoa colocou. */
export function digitosWhatsapp(texto: string): string {
  let d = texto.replace(/\D/g, "");
  if (d.length === 13 && d.startsWith("55")) d = d.slice(2);
  return d;
}

export type ResultadoWhatsapp = { ok: true; digitos: string } | { ok: false; erro: string };

/** Celular válido: DDD existente + 9 dígitos começando por 9. */
export function validarWhatsapp(texto: string): ResultadoWhatsapp {
  const d = digitosWhatsapp(texto);
  if (!d) return { ok: false, erro: "Escreva seu WhatsApp com DDD." };
  if (d.length !== 11) return { ok: false, erro: "Confira o número: são 11 dígitos, com o DDD. Ex.: (11) 98765-4321." };
  if (!DDDS.has(Number(d.slice(0, 2)))) return { ok: false, erro: "Esse DDD não existe. Confira os dois primeiros números." };
  if (d[2] !== "9") return { ok: false, erro: "Use um número de celular (começa com 9 depois do DDD)." };
  return { ok: true, digitos: d };
}

/** (11) 98765-4321 */
export function formatarWhatsapp(digitos: string): string {
  const d = digitosWhatsapp(digitos).slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
