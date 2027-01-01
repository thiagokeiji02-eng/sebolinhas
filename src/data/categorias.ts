/*
 * Categorias do acervo: contrato compartilhado entre a página inicial
 * (seção de categorias), o acervo completo (/acervo, filtros) e o SAC.
 *
 * Links para o acervo filtrado usam a busca da URL:
 *   /acervo?tipo=hq
 *   /acervo?genero=romance
 *   /acervo?idade=infantil
 *   /acervo?genero=classicos&idade=juvenil
 * Use sempre linkAcervo() para montar esses links.
 */

export type Genero =
  | "romance"
  | "classicos"
  | "fantasia"
  | "suspense"
  | "poesia"
  | "biografias"
  | "historia"
  | "nao-ficcao"
  | "autoajuda"
  | "religiao"
  | "hq"
  | "didaticos"
  | "culinaria"
  | "arte";

export type Idade = "primeiros-livros" | "infantil" | "juvenil" | "adulto";

/** O acervo tem duas partes: livros e HQs. Quem é de gênero "hq" é HQ; o resto é livro. */
export type Tipo = "livros" | "hq";

export const TIPOS: { slug: Tipo; nome: string }[] = [
  { slug: "livros", nome: "Livros" },
  { slug: "hq", nome: "HQs" },
];

export const tipoDe = (item: { genero: Genero }): Tipo => (item.genero === "hq" ? "hq" : "livros");

/** O tipo de tudo que está na lista, ou null se ela mistura livros e HQs (ou está vazia). */
export function tipoDaLista(itens: { genero: Genero }[]): Tipo | null {
  const primeiro = itens.length > 0 ? tipoDe(itens[0]) : null;
  return itens.every((i) => tipoDe(i) === primeiro) ? primeiro : null;
}

/** "1 HQ", "158 livros" ou, misturado, "321 livros e HQs". */
export function contarItens(total: number, tipo: Tipo | null): string {
  if (tipo === "hq") return total === 1 ? "1 HQ" : `${total} HQs`;
  if (tipo === "livros") return total === 1 ? "1 livro" : `${total} livros`;
  return total === 1 ? "1 item" : `${total} livros e HQs`;
}

export const GENEROS: { slug: Genero; nome: string; texto: string }[] = [
  { slug: "romance", nome: "Romance", texto: "Histórias para atravessar a madrugada." },
  { slug: "classicos", nome: "Clássicos", texto: "Os que todo mundo cita e vale ler de verdade." },
  { slug: "fantasia", nome: "Fantasia e ficção científica", texto: "Outros mundos, outros tempos." },
  { slug: "suspense", nome: "Suspense e policial", texto: "Para não largar até o último capítulo." },
  { slug: "poesia", nome: "Poesia", texto: "Para ler devagar, um poema por vez." },
  { slug: "biografias", nome: "Biografias", texto: "Vidas que dão um livro." },
  { slug: "historia", nome: "História", texto: "Para entender de onde a gente veio." },
  { slug: "nao-ficcao", nome: "Não ficção e ensaios", texto: "Livros que explicam o mundo." },
  { slug: "autoajuda", nome: "Autoajuda e bem-estar", texto: "Para cuidar da cabeça e do dia a dia." },
  { slug: "religiao", nome: "Religião e espiritualidade", texto: "Fé, filosofia e busca de sentido." },
  { slug: "hq", nome: "HQ e mangá", texto: "Histórias em quadrinhos de todo canto." },
  { slug: "didaticos", nome: "Didáticos e vestibular", texto: "Para estudar gastando pouco." },
  { slug: "culinaria", nome: "Culinária", texto: "Receitas com cheiro de casa." },
  { slug: "arte", nome: "Arte e fotografia", texto: "Livros para olhar com calma." },
];

export const IDADES: { slug: Idade; nome: string; texto: string; faixa: string }[] = [
  { slug: "primeiros-livros", nome: "Primeiros livros", texto: "Para ler junto.", faixa: "0 a 6 anos" },
  { slug: "infantil", nome: "Infantil", texto: "Os primeiros sozinhos.", faixa: "7 a 11 anos" },
  { slug: "juvenil", nome: "Juvenil", texto: "Para quem já escolhe o que lê.", faixa: "a partir de 12 anos" },
  { slug: "adulto", nome: "Adulto", texto: "Para quem já é de casa.", faixa: "18 anos ou mais" },
];

export function linkAcervo(filtros: { tipo?: Tipo; genero?: Genero; idade?: Idade } = {}): string {
  const busca = new URLSearchParams();
  // HQ é um tipo, não mais um gênero entre os dos livros.
  const tipo = filtros.genero === "hq" ? "hq" : filtros.tipo;
  if (tipo) busca.set("tipo", tipo);
  if (filtros.genero && filtros.genero !== "hq") busca.set("genero", filtros.genero);
  if (filtros.idade) busca.set("idade", filtros.idade);
  const texto = busca.toString();
  return texto ? `/acervo?${texto}` : "/acervo";
}
