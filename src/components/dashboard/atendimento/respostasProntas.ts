// Respostas prontas da caixa de atendimento. Digite "/" no campo para abrir a lista.
// Marcadores trocados na hora: {nome}, {pedido}, {rastreio}, {atendente}. "[prazo]" a atendente completa.
// Tudo fica editável antes de enviar.

export type RespostaPronta = { atalho: string; texto: string };

export const RESPOSTAS_PRONTAS: RespostaPronta[] = [
  { atalho: "oi", texto: "Oi, {nome}! Aqui é {atendente}, do sebolinhas. Já li a conversa e vou te ajudar." },
  { atalho: "troca", texto: "Sinto muito pelo problema. Vou te chamar no WhatsApp para combinar a troca ou a devolução do pedido {pedido}." },
  { atalho: "pix", texto: "O Pix aparece na tela de pagamento, com o QR Code e o código copia e cola. Assim que o pagamento for confirmado, o livro fica separado para você." },
  { atalho: "rastreio", texto: "O código de rastreio do pedido {pedido} é {rastreio}. Dá para acompanhar no site dos Correios." },
  { atalho: "atraso", texto: "Sinto muito pela demora, {nome}. Vou conferir o pedido {pedido} e te mando o código de rastreio assim que ele for postado." },
  { atalho: "estorno", texto: "Já pedi o estorno. O prazo para o dinheiro voltar depende da forma de pagamento. Qualquer dúvida, é só me chamar." },
  { atalho: "venda", texto: "Que bom que você lembrou da gente! Hoje não compramos livros pelo site: os do sebolinhas saem do nosso acervo pessoal. Se quiser, me conta quais são e a gente conversa." },
  { atalho: "foto", texto: "Claro! Vou tirar uma foto a mais do livro e te mando aqui." },
  { atalho: "reserva", texto: "Consigo segurar o livro para você até [prazo]. Depois disso ele volta para o acervo, combinado?" },
  { atalho: "tchau", texto: "Valeu pela conversa, {nome}! Qualquer coisa, é só chamar por aqui." },
];

/** O atalho exato digitado ("/rastreio" → a resposta), ou undefined. */
export function respostaDoAtalho(atalho: string): RespostaPronta | undefined {
  return RESPOSTAS_PRONTAS.find((r) => r.atalho === atalho.toLowerCase());
}

/**
 * Campos que a conversa não tem e que a atendente precisa completar antes de enviar.
 * Ficam entre colchetes no texto e bloqueiam o envio enquanto estiverem lá.
 */
export const CAMPOS_A_COMPLETAR = ["[nº do pedido]", "[código de rastreio]", "[prazo]"] as const;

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
