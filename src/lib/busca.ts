import { GENEROS, IDADES, type Genero, type Idade } from "@/data/categorias";
import type { Livro } from "@/data/livros";
import { autorConhecido } from "@/lib/autor";

/*
 * Busca do acervo (campo do topo do /acervo e do cabeçalho). Tolera:
 *  - acentos, maiúsculas e pontuação: "\"Dom Casmurro,\"" acha "Dom Casmurro";
 *  - iniciais com ponto: "j.k." e "J. K." viram "jk" (como "J.K. Rowling");
 *  - erros de digitação: "harry poter", "dom casmuro" (distância de edição curta);
 *  - nome de categoria: "culinaria" traz os livros de Culinária;
 *  - nome de saga ou coleção: "percy jackson" traz os volumes, mesmo sem o nome no título.
 * Quando nada bate, quisDizer() acha a aproximação mais parecida por trigramas.
 */

/** Pontuação que vira espaço (aspas, vírgulas, parênteses, travessões, &...). */
const PONTUACAO = /[^\p{L}\p{N}\s]/gu;

/**
 * Minúsculas, sem acento, sem pontuação e com espaços simples:
 * "Memórias" → "memorias", "J.K. Rowling" → "jk rowling", "“Dom Casmurro,”" → "dom casmurro".
 */
export function normalizar(texto: string) {
  return (
    texto
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      // Iniciais com ponto ("j.k.", "j. k.", "e.h.") ficam juntas: "jk", "eh".
      .replace(/(?:\b\p{L}\.\s*){2,}/gu, (iniciais) => `${iniciais.replace(/[.\s]/g, "")} `)
      .replace(/\./g, "")
      .replace(PONTUACAO, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

/**
 * Tira aspas e pontuação solta das pontas, para mostrar o termo buscado sem aspas
 * duplicadas: "\"dom casmurro\"" e "dom casmurro," viram "dom casmurro".
 */
export function semAspas(texto: string) {
  return texto
    .trim()
    .replace(/^["'“”‘’«»\s]+|["'“”‘’«»,;:.!?\s]+$/g, "")
    .trim();
}

/** Distância de edição (Damerau–Levenshtein simplificada: troca de vizinhas conta 1). */
export function distancia(a: string, b: string, limite = Infinity) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > limite) return limite + 1;
  const linhas: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    linhas[i] = [i];
    let menor = i;
    for (let j = 1; j <= b.length; j++) {
      if (i === 0) {
        linhas[i][j] = j;
        continue;
      }
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(linhas[i - 1][j] + 1, linhas[i][j - 1] + 1, linhas[i - 1][j - 1] + custo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, linhas[i - 2][j - 2] + 1);
      linhas[i][j] = v;
      menor = Math.min(menor, v);
    }
    if (i > 0 && menor > limite) return limite + 1;
  }
  return linhas[a.length][b.length];
}

/** Quantos erros aceitar numa palavra: nenhum até 4 letras, 1 até 7, 2 a partir de 8. */
function tolerancia(palavra: string) {
  if (palavra.length <= 4) return 0;
  if (palavra.length <= 7) return 1;
  return 2;
}

/**
 * A palavra buscada bate com alguma palavra do texto, com tolerância a erro de digitação.
 * `exato`: sem tolerância (só o que está escrito igual).
 */
function palavraCombina(palavra: string, texto: string, palavrasTexto: string[], exato = false) {
  if (texto.includes(palavra)) return true;
  if (exato) return false;
  const tol = tolerancia(palavra);
  if (tol === 0) return false;
  return palavrasTexto.some((w) => {
    if (Math.abs(w.length - palavra.length) <= tol && distancia(palavra, w, tol) <= tol) return true;
    // Ainda digitando: compara com o começo da palavra ("casmuo" ~ "casmur…").
    if (w.length > palavra.length) return distancia(palavra, w.slice(0, palavra.length), tol) <= tol;
    return false;
  });
}

const NOME_GENERO = new Map(GENEROS.map((g) => [g.slug, g.nome]));
const NOME_IDADE = new Map(IDADES.map((i) => [i.slug, i.nome]));

/** Texto pesquisável de cada livro (normalizado uma vez só). */
const cache = new WeakMap<Livro, { texto: string; palavras: string[] }>();
function textoDoLivro(livro: Livro) {
  let c = cache.get(livro);
  if (!c) {
    const texto = normalizar(
      `${livro.titulo} ${autorConhecido(livro.autor) ?? ""} ${livro.editora} ${livro.saga ?? ""} ${NOME_GENERO.get(livro.genero) ?? ""} ${NOME_IDADE.get(livro.idade) ?? ""}`,
    );
    c = { texto, palavras: texto.split(" ") };
    cache.set(livro, c);
  }
  return c;
}

/** true se todas as palavras do termo aparecem (ou quase) no título, autor, editora, saga ou categoria. */
export function livroCombina(livro: Livro, termo: string, exato = false) {
  const palavras = normalizar(termo).split(" ").filter(Boolean);
  if (palavras.length === 0) return true;
  const { texto, palavras: doLivro } = textoDoLivro(livro);
  return palavras.every((p) => palavraCombina(p, texto, doLivro, exato));
}

/**
 * Se algum livro da lista bate com o termo escrito igual, a busca fica só no exato: assim "os imortais"
 * não traz "Os Instrumentos Mortais". A tolerância a erro vale quando nada bate igual ("persy jakson").
 */
export function buscaExata(lista: Livro[], termo: string) {
  return normalizar(termo).length > 0 && lista.some((l) => livroCombina(l, termo, true));
}

/** Quanto menor, mais relevante: título que começa com o termo vem primeiro; aproximações por último. */
function relevancia(livro: Livro, termo: string) {
  const t = normalizar(termo);
  const titulo = normalizar(livro.titulo);
  if (titulo.startsWith(t)) return 0;
  if (titulo.includes(t)) return 1;
  if (normalizar(autorConhecido(livro.autor) ?? "").includes(t)) return 2;
  if (textoDoLivro(livro).texto.includes(t)) return 3;
  return 4;
}

export type CategoriaSugerida =
  | { tipo: "genero"; slug: Genero; nome: string }
  | { tipo: "idade"; slug: Idade; nome: string };

export type Sugestoes = {
  livros: Livro[];
  autores: string[];
  categorias: CategoriaSugerida[];
};

export const SUGESTOES_VAZIAS: Sugestoes = { livros: [], autores: [], categorias: [] };

/** O termo bate com um nome curto (autor, categoria), palavra por palavra, com tolerância. */
function nomeCombina(nome: string, termo: string) {
  const texto = normalizar(nome);
  const doNome = texto.split(" ");
  return normalizar(termo)
    .split(" ")
    .filter(Boolean)
    .every((p) => palavraCombina(p, texto, doNome));
}

/**
 * Sugestões enquanto a pessoa digita (a partir da 2ª letra): até 3 livros,
 * até 2 autores e até 2 categorias. Ignora acentos, maiúsculas e pontuação.
 */
export function sugerir(lista: Livro[], termo: string): Sugestoes {
  const t = normalizar(termo);
  if (t.length < 2) return SUGESTOES_VAZIAS;

  const exato = buscaExata(lista, t);
  const achados = lista
    .filter((l) => livroCombina(l, t, exato))
    .sort((a, b) => relevancia(a, t) - relevancia(b, t) || a.titulo.localeCompare(b.titulo, "pt-BR"));

  const autores: string[] = [];
  for (const l of lista) {
    if (autores.length >= 2) break;
    const autor = autorConhecido(l.autor);
    if (autor && !autores.includes(autor) && nomeCombina(autor, t)) autores.push(autor);
  }

  const categorias: CategoriaSugerida[] = [
    // Só gêneros que têm livro agora: nenhuma sugestão leva a uma lista vazia.
    ...GENEROS.filter((g) => nomeCombina(g.nome, t) && lista.some((l) => l.genero === g.slug)).map((g) => ({ tipo: "genero", slug: g.slug, nome: g.nome }) as const),
    ...IDADES.filter((i) => nomeCombina(`${i.nome} ${i.faixa}`, t)).map(
      (i) => ({ tipo: "idade", slug: i.slug, nome: `${i.nome} (${i.faixa})` }) as const,
    ),
  ].slice(0, 2);

  return { livros: achados.slice(0, 3), autores, categorias };
}

/* ---------- "Você quis dizer…?" ---------- */

function trigramas(texto: string) {
  const s = `  ${texto} `;
  const conjunto = new Set<string>();
  for (let i = 0; i < s.length - 2; i++) conjunto.add(s.slice(i, i + 3));
  return conjunto;
}

/** Semelhança de 0 a 1 (coeficiente de Dice sobre trigramas). */
function semelhanca(a: string, b: string) {
  const ta = trigramas(a);
  const tb = trigramas(b);
  let comuns = 0;
  ta.forEach((t) => {
    if (tb.has(t)) comuns += 1;
  });
  return (2 * comuns) / (ta.size + tb.size || 1);
}

/** Compara o termo com o nome inteiro e com cada trecho do nome do mesmo tamanho. */
function melhorTrecho(termo: string, nome: string) {
  const n = normalizar(nome);
  let melhor = semelhanca(termo, n);
  const palavrasNome = n.split(" ");
  const tamanho = termo.split(" ").length;
  for (let i = 0; i + tamanho <= palavrasNome.length; i++) {
    melhor = Math.max(melhor, semelhanca(termo, palavrasNome.slice(i, i + tamanho).join(" ")));
  }
  return melhor;
}

/**
 * A aproximação mais parecida com o termo entre títulos, autores, sagas e categorias,
 * para oferecer "Você quis dizer …?" quando a busca não acha nada. null se nada
 * chega perto o bastante.
 */
export function quisDizer(lista: Livro[], termo: string): string | null {
  const t = normalizar(termo);
  if (t.length < 3) return null;
  const nomes = new Set<string>();
  for (const l of lista) {
    nomes.add(l.titulo);
    const autor = autorConhecido(l.autor);
    if (autor) nomes.add(autor);
    if (l.saga) nomes.add(l.saga);
  }
  GENEROS.forEach((g) => lista.some((l) => l.genero === g.slug) && nomes.add(g.nome));
  IDADES.forEach((i) => nomes.add(i.nome));

  let melhor: string | null = null;
  let notaMelhor = 0.45;
  for (const nome of Array.from(nomes)) {
    if (normalizar(nome) === t) continue;
    const nota = melhorTrecho(t, nome);
    if (nota > notaMelhor) {
      melhor = nome;
      notaMelhor = nota;
    }
  }
  return melhor;
}
