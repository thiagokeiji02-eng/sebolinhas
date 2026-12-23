/*
 * Link para acompanhar a entrega. O código é digitado pela equipe, então pode vir com espaços,
 * em minúsculas ou fora do formato. Sem React nem navegador: a página do pedido e os e-mails usam.
 */

/** Código dos Correios: duas letras, nove números e duas letras ("AA123456785BR"). */
const CORREIOS = /^[A-Z]{2}\d{9}[A-Z]{2}$/;

/** O código como aparece para o cliente: sem espaços e em maiúsculas. Texto livre fica como foi escrito. */
export function formatarRastreio(codigo: string | null | undefined): string | null {
  const original = (codigo ?? "").trim();
  if (!original) return null;
  const semSeparador = original.toUpperCase().replace(/[\s.-]/g, "");
  if (CORREIOS.test(semSeparador)) return semSeparador;
  return linkRastreio(original) ? original.toUpperCase().replace(/\s/g, "") : original;
}

/** Endereço para acompanhar o código, ou `null` se ele não parece um código de rastreio. */
export function linkRastreio(codigo: string | null | undefined): string | null {
  const limpo = (codigo ?? "").trim().toUpperCase();
  const semSeparador = limpo.replace(/[\s.-]/g, "");
  if (CORREIOS.test(semSeparador)) return `https://rastreamento.correios.com.br/app/index.php?objetos=${semSeparador}`;
  // Outra transportadora: o Melhor Rastreio, do Melhor Envio, reconhece várias pelo código.
  const outro = limpo.replace(/\s/g, "");
  if (!/^[A-Z0-9][A-Z0-9-]{6,38}[A-Z0-9]$/.test(outro) || !/\d{4}/.test(outro)) return null;
  return `https://www.melhorrastreio.com.br/app/${outro}`;
}
