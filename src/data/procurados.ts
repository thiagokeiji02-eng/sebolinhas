import type { Genero, Idade } from "./categorias";
import type { Conservacao } from "./livros";
import type { FaixaPreco } from "@/lib/filtrosAcervo";

/**
 * "Procurados agora": a faixa de atalhos logo abaixo da busca do acervo.
 *
 * Por enquanto é uma lista escolhida à mão. Quando o dashboard tiver a tela para
 * isso, ele passa a escrever esta lista (e, com movimento no site, ela vem das
 * buscas mais feitas na semana). O acervo só lê `procuradosAgora()`: troque a
 * origem dos dados aqui dentro, sem mexer na página.
 *
 * Cada atalho aplica uma busca de texto, filtros, ou os dois. Ao clicar, ele
 * substitui o que estiver aplicado (é um ponto de partida, não um filtro a mais).
 * A página só mostra os que trazem algum livro do acervo de agora: ponha aqui o que
 * existe na estante, porque um atalho sem livros some sozinho.
 */
export type Procurado = {
  rotulo: string;
  busca?: string;
  genero?: Genero[];
  idade?: Idade[];
  estado?: Conservacao[];
  preco?: FaixaPreco;
};

const PROCURADOS: Procurado[] = [
  { rotulo: "Harry Potter", busca: "Harry Potter" },
  { rotulo: "Percy Jackson", busca: "Percy Jackson" },
  { rotulo: "Livros para 7 anos", idade: ["infantil"] },
  { rotulo: "Jorge Amado", busca: "Jorge Amado" },
  { rotulo: "Clássicos até R$ 20", genero: ["classicos"], preco: "ate-20" },
];

export function procuradosAgora(): Procurado[] {
  return PROCURADOS;
}
