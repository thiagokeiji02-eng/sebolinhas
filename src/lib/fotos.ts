import type { Livro } from "@/data/livros";

/*
  Fotos dos exemplares: cada livro fotografado tem uma pasta em public/livros/<código>/ com
  - capa.webp          1400 × 2029, a foto principal (é o endereço gravado em `capa_url`);
  - capa-p.webp        480 × 696, para a grade do acervo e as sugestões;
  - recorte.webp       só o livro, com fundo transparente, para a estante e as miniaturas;
  - compartilhar.jpg   1200 × 630, a imagem que aparece ao mandar o link;
  - detalhe-1.webp…    1000 × 1449, as partes gastas (endereço e legenda na coluna `paginas`).
*/
export const LARGURA_FOTO = 1400;
export const ALTURA_FOTO = 2029;
export const LARGURA_DETALHE = 1000;
export const ALTURA_DETALHE = 1449;

export const fotoGrande = (id: string) => `/livros/${id}/capa.webp`;
export const fotoPequena = (id: string) => `/livros/${id}/capa-p.webp`;

/** O livro tem o conjunto completo de arquivos (e não só um endereço de foto digitado no cadastro)? */
function temConjunto(livro: Livro): boolean {
  return livro.fotos[0]?.src === fotoGrande(livro.id);
}

/** Só o livro, com fundo transparente, ou null (aí a capa comum preenche o espaço). */
export function recorteDaCapa(livro: Livro): string | null {
  return temConjunto(livro) ? `/livros/${livro.id}/recorte.webp` : null;
}

/** Capa para miniaturas (busca, sacola, categorias): o recorte, quando há, ou a capa comum. */
export function capaRecortada(livro: Livro): string {
  return recorteDaCapa(livro) ?? livro.capa;
}

/** Aumente ao refazer as imagens (scripts/gerar-imagens-link.mjs): o WhatsApp guarda a antiga pelo endereço. */
const VERSAO_DO_LINK = 2;

/** Imagem dos links sem livro com foto: página inicial, acervo e livros ainda sem foto. */
export const IMAGEM_DA_MARCA = {
  url: "/marca/link.jpg",
  width: 1200,
  height: 630,
  alt: "Logo do Seboreando",
};

/** Imagem do link compartilhado, ou null quando o livro ainda não tem foto. */
export function imagemParaCompartilhar(livro: Livro): string | null {
  return temConjunto(livro) ? `/livros/${livro.id}/compartilhar.jpg?v=${VERSAO_DO_LINK}` : null;
}

/**
 * A imagem já sai pronta, sem passar pelo redimensionamento do Next: capa provisória desenhada na hora
 * ou foto de exemplar, que já vai no tamanho certo. Use em `unoptimized` do next/image.
 */
export function imagemPronta(src: string): boolean {
  return src.startsWith("/api/capa") || (src.startsWith("/livros/") && !src.startsWith("/livros/exemplo-"));
}
