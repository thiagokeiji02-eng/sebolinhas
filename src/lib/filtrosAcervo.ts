import { GENEROS, IDADES, tipoDe, TIPOS, type Genero, type Idade, type Tipo } from "@/data/categorias";
import { CONSERVACOES, porChegada, sagasDisponiveis, slugSaga, type Conservacao, type InfoSaga, type Livro } from "@/data/livros";
import { buscaExata, livroCombina, semAspas } from "./busca";

/*
 * Filtros do acervo completo, guardados no endereço da página:
 *   /acervo?tipo=hq
 *   /acervo?q=machado&genero=romance,poesia&idade=juvenil&estado=otimo,bom&preco=ate-20&ordem=menor-preco
 * Vários valores no mesmo filtro vão separados por vírgula (também aceita o parâmetro
 * repetido, como linkAcervo() de categorias.ts monta para um valor só).
 * Valores desconhecidos são ignorados, então um link velho nunca quebra a página.
 */

export type FaixaPreco = "ate-20" | "20-40" | "40-60" | "acima-60";
export type Ordem =
  | "com-foto"
  | "titulo"
  | "titulo-za"
  | "menor-preco"
  | "maior-preco"
  | "recentes"
  | "antigos"
  | "melhor-estado";

/** Livro ainda sem preço (0, "A combinar") não entra em nenhuma faixa. */
export const FAIXAS_PRECO: { slug: FaixaPreco; nome: string; cabe: (preco: number) => boolean }[] = [
  { slug: "ate-20", nome: "Até R$ 20", cabe: (p) => p > 0 && p <= 20 },
  { slug: "20-40", nome: "R$ 20 a R$ 40", cabe: (p) => p > 20 && p <= 40 },
  { slug: "40-60", nome: "R$ 40 a R$ 60", cabe: (p) => p > 40 && p <= 60 },
  { slug: "acima-60", nome: "Acima de R$ 60", cabe: (p) => p > 60 },
];

/** Como a lista abre. Não aparece no endereço. */
export const ORDEM_PADRAO: Ordem = "com-foto";

export const ORDENS: { slug: Ordem; nome: string }[] = [
  { slug: "com-foto", nome: "Com foto primeiro" },
  { slug: "titulo", nome: "Título de A a Z" },
  { slug: "titulo-za", nome: "Título de Z a A" },
  { slug: "menor-preco", nome: "Mais barato primeiro" },
  { slug: "maior-preco", nome: "Mais caro primeiro" },
  // Data em que entrou no site. O ano da edição não serve: quase nenhum exemplar tem.
  { slug: "recentes", nome: "Mais recentes no site" },
  { slug: "antigos", nome: "Mais antigos no site" },
  { slug: "melhor-estado", nome: "Melhor estado primeiro" },
];

export type Filtros = {
  q: string;
  /** Só livros, só HQs ou, com null, tudo. */
  tipo: Tipo | null;
  /** Gêneros dos livros. HQ não entra aqui: é um tipo. */
  genero: Genero[];
  idade: Idade[];
  estado: Conservacao[];
  preco: FaixaPreco | null;
  saga: string | null;
  ordem: Ordem;
};

export const FILTROS_VAZIOS: Filtros = {
  q: "",
  tipo: null,
  genero: [],
  idade: [],
  estado: [],
  preco: null,
  saga: null,
  ordem: ORDEM_PADRAO,
};

type Leitor = { get(nome: string): string | null; getAll(nome: string): string[] };

function lista<T extends string>(params: Leitor, nome: string, validos: readonly T[]): T[] {
  const valores = params
    .getAll(nome)
    .flatMap((v) => v.split(","))
    .map((v) => v.trim());
  // Mantém a ordem das opções na tela e tira repetidos.
  return validos.filter((v) => valores.includes(v));
}

export function lerFiltros(params: Leitor): Filtros {
  const preco = params.get("preco");
  const ordem = params.get("ordem");
  const sagaRaw = params.get("saga")?.trim() ?? "";
  const generos = lista(params, "genero", GENEROS.map((g) => g.slug));
  const genero = generos.filter((g) => g !== "hq");
  // Link antigo "?genero=hq": hoje é o tipo HQs.
  const tipo = generos.length > 0 && genero.length === 0 ? "hq" : TIPOS.find((t) => t.slug === params.get("tipo"))?.slug ?? null;
  return {
    q: (params.get("q") ?? "").slice(0, 120),
    tipo,
    genero: tipo === "hq" ? [] : genero,
    idade: lista(params, "idade", IDADES.map((i) => i.slug)),
    estado: lista(params, "estado", CONSERVACOES.map((c) => c.slug)),
    preco: FAIXAS_PRECO.find((f) => f.slug === preco)?.slug ?? null,
    saga: sagaRaw ? slugSaga(sagaRaw) || null : null,
    ordem: ORDENS.find((o) => o.slug === ordem)?.slug ?? ORDEM_PADRAO,
  };
}

/**
 * Mesmos filtros numa forma única: listas na ordem das opções da tela e sem repetidos
 * (o texto da busca fica como está). Dois cliques em ordens diferentes dão o mesmo estado.
 */
export function canonizar(f: Filtros): Filtros {
  return {
    ...f,
    genero: f.tipo === "hq" ? [] : GENEROS.map((g) => g.slug).filter((v) => f.genero.includes(v)),
    idade: IDADES.map((i) => i.slug).filter((v) => f.idade.includes(v)),
    estado: CONSERVACOES.map((c) => c.slug).filter((v) => f.estado.includes(v)),
  };
}

/** Monta a busca da URL ("?genero=romance"), sem os valores padrão. Vazio vira "". */
export function escreverFiltros(filtros: Filtros) {
  const f = canonizar(filtros);
  const p = new URLSearchParams();
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.tipo) p.set("tipo", f.tipo);
  if (f.genero.length) p.set("genero", f.genero.join(","));
  if (f.idade.length) p.set("idade", f.idade.join(","));
  if (f.estado.length) p.set("estado", f.estado.join(","));
  if (f.preco) p.set("preco", f.preco);
  if (f.saga) p.set("saga", f.saga);
  if (f.ordem !== ORDEM_PADRAO) p.set("ordem", f.ordem);
  // Vírgulas legíveis no endereço.
  const texto = p.toString().replace(/%2C/g, ",");
  return texto ? `?${texto}` : "";
}

/** Parâmetros da URL que são filtros; os outros (como utm_source) ficam intactos. */
const CHAVES_FILTRO = ["q", "tipo", "genero", "idade", "estado", "preco", "saga", "ordem"];

/**
 * Troca só os filtros numa busca de URL, preservando o resto:
 * trocarFiltros("?utm_source=x&genero=romance", { ...f, genero: ["poesia"] }) → "?genero=poesia&utm_source=x".
 */
export function trocarFiltros(busca: string, f: Filtros) {
  const outros = new URLSearchParams(busca);
  CHAVES_FILTRO.forEach((c) => outros.delete(c));
  const resto = outros.toString();
  const filtros = escreverFiltros(f).slice(1);
  const texto = [filtros, resto].filter(Boolean).join("&");
  return texto ? `?${texto}` : "";
}

export function temFiltro(f: Filtros) {
  return Boolean(f.q.trim() || f.tipo || f.genero.length || f.idade.length || f.estado.length || f.preco || f.saga);
}

type Faceta = "tipo" | "genero" | "idade" | "estado" | "preco" | "saga";

/** Aplica todos os filtros, menos `ignorar` (usado para contar as opções de uma faceta). */
export function filtrar(livros: Livro[], f: Filtros, ignorar?: Faceta) {
  const faixa = FAIXAS_PRECO.find((x) => x.slug === f.preco);
  const validas = sagasDisponiveis(livros);
  const sagasValidas = new Set(validas.map((s) => s.slug));
  const exato = buscaExata(livros, f.q);
  return livros.filter((l) => {
    const slugLivro = l.saga ? slugSaga(l.saga) : "";
    const bateSaga =
      ignorar === "saga" ||
      !f.saga ||
      (f.saga === "todas"
        ? Boolean(slugLivro && sagasValidas.has(slugLivro))
        : slugLivro === f.saga && sagasValidas.has(f.saga));
    return (
      (ignorar === "tipo" || !f.tipo || tipoDe(l) === f.tipo) &&
      // Trocar de tipo solta os gêneros: a conta de cada tipo também não os considera.
      (ignorar === "tipo" || ignorar === "genero" || f.genero.length === 0 || f.genero.includes(l.genero)) &&
      (ignorar === "idade" || f.idade.length === 0 || f.idade.includes(l.idade)) &&
      (ignorar === "estado" || f.estado.length === 0 || f.estado.includes(l.conservacao)) &&
      (ignorar === "preco" || !faixa || faixa.cabe(l.preco)) &&
      bateSaga &&
      livroCombina(l, f.q, exato)
    );
  });
}

/** Com os números na ordem certa: "nº 2" antes de "nº 10". */
const alfabeto = new Intl.Collator("pt-BR", { numeric: true });
const porTitulo = (a: Livro, b: Livro) => alfabeto.compare(a.titulo, b.titulo);

/** Do melhor para o pior. "Novo" conta como ótimo no filtro, mas aqui vem antes dele. */
const notaDoEstado = (l: Livro) =>
  /^novo/i.test(l.estado) ? -1 : CONSERVACOES.findIndex((c) => c.slug === l.conservacao);

/** Nos empates (mesmo preço, mesmo dia, mesmo estado), vale o título de A a Z. */
export function ordenar(livros: Livro[], ordem: Ordem) {
  const copia = [...livros];
  switch (ordem) {
    case "menor-preco":
      // Sem preço ("A combinar") vai para o fim: não é o mais barato.
      return copia.sort((a, b) => (a.preco || Infinity) - (b.preco || Infinity) || porTitulo(a, b));
    case "maior-preco":
      return copia.sort((a, b) => b.preco - a.preco || porTitulo(a, b));
    case "titulo":
      return copia.sort(porTitulo);
    case "titulo-za":
      return copia.sort((a, b) => porTitulo(b, a));
    case "recentes":
      return copia.sort((a, b) => porChegada(a, b) || porTitulo(a, b));
    case "antigos":
      return copia.sort((a, b) => porChegada(b, a) || porTitulo(a, b));
    case "melhor-estado":
      return copia.sort((a, b) => notaDoEstado(a) - notaDoEstado(b) || porTitulo(a, b));
    default:
      // Primeiro os que têm foto do exemplar; em cada grupo, os que chegaram por último.
      return copia.sort((a, b) => Number(b.capaReal) - Number(a.capaReal) || porChegada(a, b));
  }
}

/** Quantos livros cada opção teria, mantendo os outros filtros: "Romance (24)". */
export function contagens(livros: Livro[], f: Filtros) {
  const porTipo = new Map<string, number>();
  const porGenero = new Map<string, number>();
  const porIdade = new Map<string, number>();
  const porEstado = new Map<string, number>();
  const porPreco = new Map<string, number>();
  const porSaga = new Map<string, number>();
  const sagasValidas = new Set(sagasDisponiveis(livros).map((s) => s.slug));
  for (const l of filtrar(livros, f, "tipo")) porTipo.set(tipoDe(l), (porTipo.get(tipoDe(l)) ?? 0) + 1);
  for (const l of filtrar(livros, f, "genero")) porGenero.set(l.genero, (porGenero.get(l.genero) ?? 0) + 1);
  for (const l of filtrar(livros, f, "idade")) porIdade.set(l.idade, (porIdade.get(l.idade) ?? 0) + 1);
  for (const l of filtrar(livros, f, "estado")) porEstado.set(l.conservacao, (porEstado.get(l.conservacao) ?? 0) + 1);
  for (const l of filtrar(livros, f, "preco")) {
    const faixa = FAIXAS_PRECO.find((x) => x.cabe(l.preco));
    if (faixa) porPreco.set(faixa.slug, (porPreco.get(faixa.slug) ?? 0) + 1);
  }
  for (const l of filtrar(livros, f, "saga")) {
    if (!l.saga) continue;
    const slug = slugSaga(l.saga);
    if (!sagasValidas.has(slug)) continue;
    porSaga.set("todas", (porSaga.get("todas") ?? 0) + 1);
    porSaga.set(slug, (porSaga.get(slug) ?? 0) + 1);
  }
  return { tipo: porTipo, genero: porGenero, idade: porIdade, estado: porEstado, preco: porPreco, saga: porSaga };
}

export type Contagens = ReturnType<typeof contagens>;

/** Rótulos dos filtros ativos, para os chips removíveis acima da grade. */
export function chipsAtivos(
  f: Filtros,
  sagas?: InfoSaga[],
): { chave: string; rotulo: string; remover: (f: Filtros) => Filtros }[] {
  const chips: { chave: string; rotulo: string; remover: (f: Filtros) => Filtros }[] = [];
  if (f.q.trim()) {
    // Sem aspas duplicadas quando a própria busca veio entre aspas ("dom casmurro").
    const termo = semAspas(f.q) || f.q.trim();
    chips.push({ chave: "q", rotulo: `“${termo}”`, remover: (x) => ({ ...x, q: "" }) });
  }
  if (f.tipo) {
    const nome = TIPOS.find((t) => t.slug === f.tipo)?.nome ?? f.tipo;
    chips.push({ chave: "tipo", rotulo: nome, remover: (x) => ({ ...x, tipo: null }) });
  }
  for (const g of f.genero) {
    const nome = GENEROS.find((x) => x.slug === g)?.nome ?? g;
    chips.push({ chave: `g-${g}`, rotulo: nome, remover: (x) => ({ ...x, genero: x.genero.filter((v) => v !== g) }) });
  }
  for (const i of f.idade) {
    const nome = IDADES.find((x) => x.slug === i)?.nome ?? i;
    chips.push({ chave: `i-${i}`, rotulo: nome, remover: (x) => ({ ...x, idade: x.idade.filter((v) => v !== i) }) });
  }
  for (const e of f.estado) {
    const nome = CONSERVACOES.find((x) => x.slug === e)?.nome ?? e;
    chips.push({
      chave: `e-${e}`,
      rotulo: `Estado ${nome.toLowerCase()}`,
      remover: (x) => ({ ...x, estado: x.estado.filter((v) => v !== e) }),
    });
  }
  if (f.preco) {
    const nome = FAIXAS_PRECO.find((x) => x.slug === f.preco)?.nome ?? f.preco;
    chips.push({ chave: "preco", rotulo: nome, remover: (x) => ({ ...x, preco: null }) });
  }
  if (f.saga) {
    const nome =
      f.saga === "todas"
        ? "Sagas e coleções"
        : sagas?.find((s) => s.slug === f.saga)?.nome ?? f.saga;
    chips.push({ chave: "saga", rotulo: nome, remover: (x) => ({ ...x, saga: null }) });
  }
  return chips;
}

/** Os gêneros que têm livro no acervo de agora, na ordem da tela. Sem HQ, que é um tipo. */
export function generosComLivro(livros: Livro[]) {
  return GENEROS.filter((g) => g.slug !== "hq" && livros.some((l) => l.genero === g.slug));
}

/** Troca entre livros e HQs: solta os gêneros e a saga que não é do tipo escolhido. */
export function trocarTipo(f: Filtros, tipo: Tipo | null, sagas: InfoSaga[]): Filtros {
  const outraSaga = tipo && f.saga && f.saga !== "todas" && sagas.find((s) => s.slug === f.saga)?.tipo !== tipo;
  return { ...f, tipo, genero: [], saga: outraSaga ? null : f.saga };
}

/** Liga/desliga um valor numa lista de opções. */
export function alternar<T>(lista: T[], valor: T) {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
}
