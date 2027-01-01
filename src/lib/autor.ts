/** O que fica gravado e aparece quando ainda não se sabe quem escreveu o livro. */
export const AUTOR_A_DEFINIR = "A definir";

/**
 * O autor nas listas da loja. HQ sem autor conhecido fica sem a linha (pedido de 31/12/2026): numa revista
 * com várias histórias, "A definir" não diz nada a quem compra.
 */
export function autorNaVitrine(item: { autor: string; genero: string }): string | null {
  return autorConhecido(item.autor) ?? (item.genero === "hq" ? null : AUTOR_A_DEFINIR);
}

/** O nome do autor, ou null se ainda não foi definido (vazio, "A definir" ou o antigo "A confirmar"). */
export function autorConhecido(autor: string | null | undefined): string | null {
  const nome = (autor ?? "").trim();
  return nome === "" || /^a (definir|confirmar)$/i.test(nome) ? null : nome;
}
