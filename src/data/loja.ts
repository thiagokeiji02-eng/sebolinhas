/*
 * Dados fixos da loja usados no site e no checkout (decididos pelo Thiago em 20/12/2026).
 * Contrato compartilhado: a sacola, a página do pedido e o frete leem daqui.
 */

export const RETIRADA = {
  /** Endereço mostrado para quem escolhe "Retirar com a gente". */
  endereco: "Rua Joaquim Martins, 1552, Santos Dumont",
  /** Sempre junto do endereço: a loja vende para o país todo, e retirar só serve para quem está perto. */
  cidade: "Três Lagoas/MS",
  cep: "79621-040",
  horario: "Horário comercial",
} as const;

/** CEP de onde os livros saem (origem do frete). Pode ser trocado na Vercel por FRETE_CEP_ORIGEM. */
export const CEP_ORIGEM_PADRAO = "79621040";

/**
 * Pagamento pelo site (Mercado Pago). Desligado até a loja sair do modo de teste: enquanto isso, a
 * sacola leva o pedido para o WhatsApp e o servidor não abre pagamento novo. Para ligar, defina
 * NEXT_PUBLIC_PAGAMENTO_ONLINE=ligado (.env.local para testar; Vercel para valer) e publique de novo.
 */
export const PAGAMENTO_ONLINE = process.env.NEXT_PUBLIC_PAGAMENTO_ONLINE?.trim() === "ligado";

/** Parcelamento máximo no cartão (Mercado Pago). */
export const PARCELAS_MAXIMAS = 3;

/** Quanto tempo os livros ficam reservados enquanto a pessoa paga. */
export const MINUTOS_RESERVA = 30;

/** Máximo de livros num pedido pago pelo site. Acima disso, o pedido é combinado pelo WhatsApp. */
export const LIVROS_POR_PEDIDO = 12;
