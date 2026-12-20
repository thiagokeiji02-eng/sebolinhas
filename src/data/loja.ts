/*
 * Dados fixos da loja usados no site e no checkout (decididos pelo Thiago em 20/12/2026).
 * Contrato compartilhado: a sacola, a página do pedido e o frete leem daqui.
 */

export const RETIRADA = {
  /** Endereço mostrado para quem escolhe "Retirar com a gente". */
  endereco: "Rua Joaquim Martins, 1552, Santos Dumont",
  cep: "79621-040",
  horario: "Horário comercial",
} as const;

/** CEP de onde os livros saem (origem do frete). Pode ser trocado na Vercel por FRETE_CEP_ORIGEM. */
export const CEP_ORIGEM_PADRAO = "79621040";

/** Parcelamento máximo no cartão (Mercado Pago). */
export const PARCELAS_MAXIMAS = 3;

/** Quanto tempo os livros ficam reservados enquanto a pessoa paga. */
export const MINUTOS_RESERVA = 30;
