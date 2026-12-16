// Respostas prontas da caixa de atendimento. Digite "/" no campo para abrir a lista.
// Marcadores trocados na hora: {nome}, {pedido}, {rastreio}, {atendente}.
// Tudo fica editável antes de enviar.

export type RespostaPronta = { atalho: string; texto: string };

export const RESPOSTAS_PRONTAS: RespostaPronta[] = [
  { atalho: "oi", texto: "Oi, {nome}! Aqui é a {atendente}, da sebolinhas. Já li a conversa e vou te ajudar." },
  { atalho: "troca", texto: "Sinto muito pelo problema. Pode mandar uma foto do livro pelo e-mail do pedido {pedido}? Com ela eu aprovo a troca ou a devolução, e o frete de volta fica por nossa conta." },
  { atalho: "pix", texto: "O Pix aparece na tela de pagamento, com o QR Code e o código copia e cola. Depois de pagar, a confirmação chega em poucos minutos e o livro fica separado para você." },
  { atalho: "rastreio", texto: "O código de rastreio do pedido {pedido} é {rastreio}. Dá para acompanhar no site dos Correios." },
  { atalho: "atraso", texto: "Sinto muito pela demora, {nome}. Já conferi aqui: o pedido {pedido} sai hoje e te mando o código de rastreio ainda hoje." },
  { atalho: "estorno", texto: "Já pedi o estorno. No Pix ele cai em até 1 dia útil; no cartão, aparece na próxima fatura ou na seguinte." },
  { atalho: "venda", texto: "Obrigada por lembrar da gente! Pode mandar fotos das lombadas, com os títulos aparecendo? Com elas eu te passo uma proposta em até 2 dias úteis." },
  { atalho: "foto", texto: "Claro! Vou tirar uma foto a mais do livro e te mando aqui em alguns minutos." },
  { atalho: "reserva", texto: "Consigo segurar o livro até amanhã às 18h. Depois disso ele volta para o acervo, combinado?" },
  { atalho: "tchau", texto: "Obrigada pela conversa, {nome}! Qualquer coisa, é só chamar por aqui." },
];

/** O atalho exato digitado ("/rastreio" → a resposta), ou undefined. */
export function respostaDoAtalho(atalho: string): RespostaPronta | undefined {
  return RESPOSTAS_PRONTAS.find((r) => r.atalho === atalho.toLowerCase());
}

/**
 * Campos que a conversa não tem e que a atendente precisa completar antes de enviar.
 * Ficam entre colchetes no texto e bloqueiam o envio enquanto estiverem lá.
 */
export const CAMPOS_A_COMPLETAR = ["[nº do pedido]", "[código de rastreio]"] as const;

/** Primeiro campo ainda por completar no texto (posição e tamanho), ou null. */
export function campoPendente(texto: string): { inicio: number; fim: number; campo: string } | null {
  let melhor: { inicio: number; fim: number; campo: string } | null = null;
  for (const campo of CAMPOS_A_COMPLETAR) {
    const i = texto.indexOf(campo);
    if (i >= 0 && (!melhor || i < melhor.inicio)) melhor = { inicio: i, fim: i + campo.length, campo };
  }
  return melhor;
}

export function preencher(texto: string, dados: { nome?: string; pedido?: number; rastreio?: string; atendente: string }) {
  return texto
    .replaceAll("{nome}", dados.nome?.split(" ")[0] ?? "")
    .replaceAll("{pedido}", dados.pedido ? `#${dados.pedido}` : CAMPOS_A_COMPLETAR[0])
    .replaceAll("{rastreio}", dados.rastreio || CAMPOS_A_COMPLETAR[1])
    .replaceAll("{atendente}", dados.atendente)
    .replace(/,\s*([!.?])/g, "$1")
    .replace(/\s+([,.?!])/g, "$1")
    .replace(/ {2,}/g, " ");
}
