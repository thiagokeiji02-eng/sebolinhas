/*
 * Pacote para cotar o frete. Os livros ainda não têm peso nem tamanho cadastrados, então usamos
 * uma estimativa por livro, sempre arredondada para cima (decisão do Thiago em 20/12/2026):
 * pacote = quantidade de livros × estimativa de um livro + a embalagem.
 *
 * Um livro usado típico (romance de bolso a capa comum) pesa de 250 a 450 g e mede até
 * 23 × 16 × 3 cm. Para não cobrar frete a menos, a estimativa fica acima disso.
 */

export const LIVRO_ESTIMADO = {
  pesoKg: 0.5,
  comprimentoCm: 24,
  larguraCm: 17,
  alturaCm: 4,
} as const;

/** Caixa ou envelope reforçado: peso e folga de altura. */
export const EMBALAGEM = {
  pesoKg: 0.2,
  alturaCm: 2,
} as const;

/** Limites dos Correios (PAC/SEDEX): nenhum lado acima de 100 cm e até 30 kg. */
const ALTURA_MAXIMA_CM = 100;
const PESO_MAXIMO_KG = 30;

export type Pacote = { comprimentoCm: number; larguraCm: number; alturaCm: number; pesoKg: number };

/** Livros empilhados: a altura e o peso crescem com a quantidade; comprimento e largura ficam fixos. */
export function pacoteParaLivros(quantidade: number): Pacote | null {
  const n = Math.floor(quantidade);
  if (!Number.isFinite(n) || n < 1) return null;
  const alturaCm = n * LIVRO_ESTIMADO.alturaCm + EMBALAGEM.alturaCm;
  const pesoKg = Math.round((n * LIVRO_ESTIMADO.pesoKg + EMBALAGEM.pesoKg) * 1000) / 1000;
  if (alturaCm > ALTURA_MAXIMA_CM || pesoKg > PESO_MAXIMO_KG) return null;
  return {
    comprimentoCm: LIVRO_ESTIMADO.comprimentoCm,
    larguraCm: LIVRO_ESTIMADO.larguraCm,
    alturaCm,
    pesoKg,
  };
}

/** Quantos livros cabem num pacote só (acima disso, o pedido é combinado com a loja). */
export const LIVROS_POR_PACOTE = Math.floor((ALTURA_MAXIMA_CM - EMBALAGEM.alturaCm) / LIVRO_ESTIMADO.alturaCm);

export function cepValido(cep: string): boolean {
  return /^\d{8}$/.test(cep.replace(/\D/g, ""));
}
