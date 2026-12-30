import { slugSaga, type Livro } from "@/data/livros";

/**
 * Endereço da página do livro: "/livro/vidas-secas-L069". O título é só para quem lê; quem acha o livro
 * é o código no fim, então o link continua valendo se o título for corrigido.
 */
export function linkLivro(livro: Pick<Livro, "id" | "titulo">): string {
  const titulo = slugSaga(livro.titulo);
  return `/livro/${titulo ? `${titulo}-` : ""}${encodeURIComponent(livro.id)}`;
}

/** Endereço com "%" quebrado não derruba a página: vira "não encontrado". */
function decodificar(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/**
 * O livro de um pedaço de endereço ("vidas-secas-L069" ou só "L069"), sem ligar para maiúsculas nem para
 * a pontuação que gruda no fim de um link colado numa conversa.
 */
export function acharLivro<L extends Pick<Livro, "id">>(livros: L[], pedaco: string): L | null {
  const alvo = decodificar(pedaco)
    .trim()
    .replace(/[\s.,;:!?)\]"'”’*_]+$/, "")
    .toLowerCase();
  if (!alvo) return null;
  let achado: L | null = null;
  for (const l of livros) {
    const id = l.id.toLowerCase();
    if (id === alvo) return l;
    if (alvo.endsWith(`-${id}`) && id.length > (achado?.id.length ?? 0)) achado = l;
  }
  return achado;
}
