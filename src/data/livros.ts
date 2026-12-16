export type Livro = {
  id: string;
  titulo: string;
  autor: string;
  editora: string;
  ano: number;
  /** Estado de conservação, do jeito que se descreve no balcão do sebo. */
  estado: string;
  /** Preço em reais. */
  preco: number;
  /** Foto de frente da capa. */
  capa: string;
  /** As quatro primeiras páginas, na ordem. */
  paginas: [string, string, string, string];
  /** Largura ÷ altura da capa. */
  proporcao: number;
  /** Altura em relação ao livro mais alto da estante (0 a 1). */
  altura: number;
  /** Chegou ao acervo há pouco: ganha o selo "Chegou agora" (acento cobre). */
  novidade?: boolean;
};

// Enquanto só existe um livro fotografado, a estante é preenchida com
// variações de cor da mesma capa. Troque estes dados pelas fotos reais.
const PAGINAS_EXEMPLO: Livro["paginas"] = [
  "/livros/paginas-exemplo/esquerda.webp",
  "/livros/paginas-exemplo/direita.webp",
  "/livros/paginas-exemplo/esquerda.webp",
  "/livros/paginas-exemplo/direita.webp",
];

const base = [
  { estado: "Ótimo, sem marcas de uso", preco: 42, altura: 1 },
  { estado: "Bom, com marcas leves na capa", preco: 28, altura: 0.9 },
  { estado: "Bom, páginas amareladas pelo tempo", preco: 24, altura: 0.96 },
  { estado: "Ótimo, com dedicatória na folha de rosto", preco: 55, altura: 0.86 },
  { estado: "Regular, lombada vincada", preco: 18, altura: 0.93 },
  { estado: "Bom, nome do antigo dono a lápis", preco: 32, altura: 1, novidade: true },
  { estado: "Ótimo, edição de capa dura", preco: 64, altura: 0.88, novidade: true },
  { estado: "Bom, cantos levemente gastos", preco: 26, altura: 0.95 },
  { estado: "Regular, grifos a lápis em alguns capítulos", preco: 15, altura: 0.9 },
  { estado: "Ótimo, guardado longe do sol", preco: 38, altura: 0.97 },
];

export const livros: Livro[] = base.map((b, i) => {
  const n = String(i + 1).padStart(2, "0");
  return {
    id: `exemplo-${n}`,
    titulo: `Livro de exemplo ${i + 1}`,
    autor: "Autor a definir",
    editora: "Editora a definir",
    ano: 1978 + i * 4,
    estado: b.estado,
    preco: b.preco,
    capa: `/livros/exemplo-${n}/capa.webp`,
    paginas: PAGINAS_EXEMPLO,
    proporcao: 472 / 684,
    altura: b.altura,
    novidade: b.novidade,
  };
});

export function formatarPreco(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/**
 * "Bom, páginas amareladas pelo tempo" → categoria "Bom" (Novo, Ótimo, Bom, Regular)
 * e a frase que descreve o exemplar: "Páginas amareladas pelo tempo."
 */
export function separarEstado(estado: string) {
  const [categoria, ...resto] = estado.split(",");
  const frase = resto.join(",").trim();
  return {
    categoria: categoria.trim(),
    descricao: frase ? `${frase[0].toUpperCase()}${frase.slice(1)}.` : "",
  };
}
