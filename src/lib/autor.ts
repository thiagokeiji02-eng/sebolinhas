/** O que fica gravado e aparece quando ainda não se sabe quem escreveu o livro. */
export const AUTOR_A_DEFINIR = "A definir";

/** O nome do autor, ou null se ainda não foi definido (vazio, "A definir" ou o antigo "A confirmar"). */
export function autorConhecido(autor: string | null | undefined): string | null {
  const nome = (autor ?? "").trim();
  return nome === "" || /^a (definir|confirmar)$/i.test(nome) ? null : nome;
}
