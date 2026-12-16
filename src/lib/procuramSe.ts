/*
 * "Procuram-se": pedidos do "Não achou? A gente procura para você" (acervo).
 *
 * Por enquanto ficam no localStorage do navegador de quem pediu, na chave
 *   "sebolinhas:procuram-se"
 * como uma lista JSON de PedidoProcura (o mais novo por último). O dashboard deve
 * ler com listarProcuramSe() e ouvir mudanças com ouvirProcuramSe(); quando existir
 * um servidor, troque só o corpo destas funções (a página do acervo usa
 * adicionarProcuraSe() e não sabe onde os dados ficam).
 */

import { digitosWhatsapp, validarWhatsapp } from "./whatsapp";

export const CHAVE_PROCURAM_SE = "sebolinhas:procuram-se";
const EVENTO = "sebolinhas:procuram-se";
const LIMITE = 200;

export type PedidoProcura = {
  id: string;
  /** Nome do livro (e autor, se a pessoa escreveu), como ela digitou. */
  livro: string;
  /** WhatsApp só com dígitos, com DDD: "11987654321". */
  whatsapp: string;
  /** Quando o pedido foi feito (ISO). */
  criadoEm: string;
  /** O que estava aplicado no acervo na hora (ex.: "?q=quincas&genero=classicos"). */
  filtros: string;
  /** "novo" ao chegar; o dashboard marca "avisado" quando falar com a pessoa. */
  situacao: "novo" | "avisado";
};

// Validação e máscara do WhatsApp: fonte única em lib/whatsapp (a mesma do SAC).
// Celular com DDD existente; fixo e DDD 00 não passam.
export { formatarWhatsapp, validarWhatsapp } from "./whatsapp";

/** Só dígitos, sem o 55 do país. */
export function limparWhatsapp(texto: string) {
  return digitosWhatsapp(texto);
}

export function whatsappValido(texto: string) {
  return validarWhatsapp(texto).ok;
}

export function listarProcuramSe(): PedidoProcura[] {
  if (typeof window === "undefined") return [];
  try {
    const valor: unknown = JSON.parse(window.localStorage.getItem(CHAVE_PROCURAM_SE) ?? "[]");
    return Array.isArray(valor) ? (valor as PedidoProcura[]) : [];
  } catch {
    return [];
  }
}

function gravar(lista: PedidoProcura[]) {
  window.localStorage.setItem(CHAVE_PROCURAM_SE, JSON.stringify(lista.slice(-LIMITE)));
  window.dispatchEvent(new Event(EVENTO));
}

/** Guarda um pedido. Devolve false se o navegador não deixou gravar. */
export function adicionarProcuraSe(dados: { livro: string; whatsapp: string; filtros?: string }): boolean {
  const pedido: PedidoProcura = {
    id: `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    livro: dados.livro.trim().slice(0, 160),
    whatsapp: limparWhatsapp(dados.whatsapp),
    criadoEm: new Date().toISOString(),
    filtros: dados.filtros ?? "",
    situacao: "novo",
  };
  try {
    gravar([...listarProcuramSe(), pedido]);
    return true;
  } catch {
    return false;
  }
}

/** Para o dashboard: marca um pedido como "avisado". */
export function marcarProcuraSe(id: string, situacao: PedidoProcura["situacao"]) {
  gravar(listarProcuramSe().map((p) => (p.id === id ? { ...p, situacao } : p)));
}

/** Avisa quando a lista muda (nesta aba ou em outra). Devolve a função para parar. */
export function ouvirProcuramSe(avisar: () => void) {
  const aoMudar = (e: Event) => {
    if (e instanceof StorageEvent && e.key !== CHAVE_PROCURAM_SE) return;
    avisar();
  };
  window.addEventListener(EVENTO, aoMudar);
  window.addEventListener("storage", aoMudar);
  return () => {
    window.removeEventListener(EVENTO, aoMudar);
    window.removeEventListener("storage", aoMudar);
  };
}
