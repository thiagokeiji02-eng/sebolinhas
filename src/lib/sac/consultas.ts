// O que o robô entende do que a pessoa escreveu e a busca no acervo (só leitura).
// Livros: catálogo real do Supabase (./catalogo.ts). Pedidos e frete o chat ainda não consulta: ele só
// reconhece o código do pedido e o CEP, para irem na mensagem à loja.

import { GENEROS, IDADES, linkAcervo, type Idade } from "@/data/categorias";
import type { Livro } from "@/data/livros";
import { autorConhecido } from "@/lib/autor";
import { livroCombina, normalizar as normalizarBusca, quisDizer, semAspas } from "@/lib/busca";
import { escreverFiltros, FILTROS_VAZIOS } from "@/lib/filtrosAcervo";
import { livrosDoCatalogo } from "./catalogo";
import { bate, cortar, normalizar, palavras } from "./texto";
import type { ResultadoLivro } from "./tipos";

/* ---------- Pedidos e frete ---------- */

const COM_SIGLA = /\bsb[\s-]*(\d{3,6})\b/gi;

/** Código do pedido: "SB-1001", "sb 1001", "pedido 1001" ou só o número. Sempre no formato "SB-1001". */
export function acharCodigo(texto: string): string | null {
  const numero =
    [...texto.matchAll(COM_SIGLA)][0]?.[1] ??
    texto.match(/pedido\D{0,12}(\d{4,6})\b/i)?.[1] ??
    texto.match(/^\s*#?(\d{4,6})\s*[.,!?]?\s*$/)?.[1];
  return numero ? `SB-${numero}` : null;
}

/** Códigos de pedido e e-mail citados numa mensagem, para os dados da conversa (só com a equipe no chat). */
export function dadosDoTexto(texto: string): { citados: string[]; email?: string } {
  const codigo = acharCodigo(texto);
  const citados = [...texto.matchAll(COM_SIGLA)].map((m) => `SB-${m[1]}`);
  return {
    citados: [...new Set(codigo ? [codigo, ...citados] : citados)],
    email: texto.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0]?.replace(/\.$/, "").toLowerCase(),
  };
}

export function acharCep(texto: string): string | null {
  const m = texto.match(/(?:^|\D)(\d{5})-?(\d{3})(?!\d)/);
  return m ? `${m[1]}-${m[2]}` : null;
}

/* ---------- Que livro a pessoa procura ---------- */

/** Palavras que nunca são título nem autor ("vocês têm livro pra criança de 8 anos?"). */
const VAZIAS = new Set(
  (
    "procuro procura procurando acham achar encontrar tem tenho teria teriam voces vcs vc voce o a os as um uma uns umas " +
    "de do da dos das no na nos nas em livro livros livrinho livrinhos quero queria gostaria saber se algum alguma " +
    "alguns algumas algo por favor sobre e ou que para pra pro com me eu ai la ano anos aninho aninhos idade mes meses " +
    "tipo indica indicam indicacao recomenda recomendam recomendacao sugere sugestao sugestoes presente presentear " +
    "bom boa legal meu minha meus minhas ele ela dele dela tambem mais menos ainda agora hoje aqui ola oi bem estar " +
    "sim nao sao isso esse essa este esta vende vendem vender venda comprar compro busca buscando avisa avise avisar " +
    "avisem quando chegar chegarem chega tiver tiverem aparecer qual quais como onde quanto quanta tudo muito " +
    // "A confirmar" e "a definir" marcam dado que falta no cadastro: não podem casar com "vou confirmar".
    "preciso ajuda ajudar confirmar definir disponivel saga colecao serie volume titulo autor autora chamado chamada"
  ).split(" "),
);

/** Palavras que interessam numa busca ("procuro um livro do Machado" → ["machado"]). Vale "1984" e "HQ". */
export function termosDaBusca(texto: string): string[] {
  return palavras(normalizar(texto)).filter((p) => p === "hq" || (p.length >= 3 && !VAZIAS.has(p)));
}

/** Idade escrita com número: "criança de 8 anos", "tem 3 aninhos", "idade 12". */
export function idadePorNumero(texto: string): Idade | undefined {
  const n = normalizar(texto);
  const m = n.match(/(?:^|\D)(\d{1,2})\s*(?:anos?|aninhos?)\b/) ?? n.match(/\bidade\s*(?:de\s*)?(\d{1,2})(?!\d)/);
  if (!m) return undefined;
  const anos = Number(m[1]);
  if (anos <= 6) return "primeiros-livros";
  if (anos <= 11) return "infantil";
  if (anos <= 17) return "juvenil";
  return "adulto";
}

/** A mensagem traz algo que dá para procurar no acervo (título, autor, gênero ou idade)? */
export function temOQueBuscar(texto: string): boolean {
  return termosDaBusca(texto).length > 0 || idadePorNumero(texto) !== undefined;
}

const SAUDACAO = /^(?:oi+e?|ola|opa|ei|hey|e ?ai|bom dia|boa tarde|boa noite|tudo (?:bem|bom|certo)|td bem|blz)\b[\s.-]*/;

/** O texto normalizado sem o "oi, boa tarde, tudo bem?" do começo. */
export function semSaudacao(texto: string): string {
  let t = normalizar(texto);
  while (SAUDACAO.test(t)) t = t.replace(SAUDACAO, "");
  return t;
}

/** "Vocês têm …?", "vende …?", "gostaria de saber se tem …?", já sem acento e sem saudação. */
const PEDE_LIVRO =
  /^(?:(?:gostaria|queria|quero) (?:de )?saber )?(?:se )?(?:(?:voces?|vcs?|ces|ai) )?(?:ainda |ja |por acaso )*(?:tem|teria|teriam|vende|vendem) (?!(?:que|q|como|jeito|alguem|gente|certeza|problema)\b)\S/;

/** A pessoa pergunta se temos algo ("tem Percy Jackson?"), em qualquer frase da mensagem? */
export function pedeLivro(texto: string): boolean {
  return texto.split(/[.!?\n]+/).some((frase) => PEDE_LIVRO.test(semSaudacao(frase)));
}

/** O que costuma vir antes do nome do livro ("boa tarde, vocês têm o livro…"). */
const ANTES_DO_NOME = new Set(
  (
    "oi ola opa ei bom boa dia tarde noite tudo bem por favor gostaria queria quero saber se voces voce vcs vc ces ai " +
    "ainda ja tem teria teriam vende vendem algum alguma alguns algumas algo livro livros procuro procurando estou to " +
    "eu busca buscando comprar encontrar achar me avisa avise avisar avisem quando chegar chegarem chega tiver tiverem " +
    "aparecer sobre preciso chamado chamada nome titulo autor autora indica indicam recomenda recomendam"
  ).split(" "),
);
const ARTIGOS = new Set("o a os as um uma uns umas".split(" "));
const PREPOSICOES = new Set("de do da dos das no na em".split(" "));
/** Depois destas, "de/do/da" não faz parte do nome ("livro do Machado"). */
const ANTES_DE_PREPOSICAO = new Set("livro livros algo autor autora titulo nome algum alguma".split(" "));

/**
 * O nome do livro como a pessoa escreveu, sem o pedido em volta: "oi! vcs têm o livro O Pequeno
 * Príncipe, por favor?" → "O Pequeno Príncipe". É o que aparece na resposta e no pedido de aviso.
 */
export function nomeProcurado(texto: string): string {
  return separarNome(texto).nome;
}

/**
 * Como o pedido aparece nas respostas e no aviso: "tem do Monteiro Lobato?" → "livros de Monteiro Lobato";
 * "tem O Pequeno Príncipe?" → "O Pequeno Príncipe".
 */
export function rotuloProcurado(texto: string): string {
  const { nome, de } = separarNome(texto);
  return de && nome ? `livros de ${nome}` : nome;
}

const DE = new Set("de do da dos das".split(" "));

/** O nome sem o pedido em volta e se ele vinha depois de "do/da/de" (um autor ou um tema). */
function separarNome(texto: string): { nome: string; de: boolean } {
  const entreAspas = texto.match(/["“«]([^"“”«»]{2,})["”»]/)?.[1];
  if (entreAspas) return { nome: cortar(semAspas(entreAspas), 120), de: false };

  const partes = texto.trim().split(/\s+/);
  const limpas = partes.map((p) => palavras(normalizar(p)).join(" "));
  let i = 0;
  while (i < partes.length) {
    const p = limpas[i];
    const proxima = limpas[i + 1] ?? "";
    const sai =
      !p ||
      ANTES_DO_NOME.has(p) ||
      ((ARTIGOS.has(p) || PREPOSICOES.has(p)) && ANTES_DO_NOME.has(proxima)) ||
      (PREPOSICOES.has(p) && ANTES_DE_PREPOSICAO.has(limpas[i - 1] ?? ""));
    if (!sai) break;
    i++;
  }
  // Artigo ou preposição em minúscula no começo não é do nome ("tem do Monteiro Lobato?", "tem o harry
  // potter?"). Em maiúscula, é parte do título ("O Pequeno Príncipe").
  while (
    i < partes.length - 1 &&
    partes[i] === partes[i].toLowerCase() &&
    (ARTIGOS.has(limpas[i]) || PREPOSICOES.has(limpas[i]))
  ) {
    i++;
  }
  const de = i > 0 && DE.has(limpas[i - 1]);
  let nome = partes.slice(i).join(" ");
  // "Duna? É para o meu filho": o nome acaba na pergunta.
  const pergunta = nome.indexOf("?");
  if (pergunta > 0) nome = nome.slice(0, pergunta);
  nome = nome.replace(/[\s,]+(?:por favor|pfv?|obrigad[oa]|(?:pra|para|[aà]) vend(?:er|a)|dispon[ií]vel|no acervo|a[ií])\s*[.!]*$/i, "");
  return { nome: cortar(semAspas(nome), 120), de };
}

/* ---------- Busca no acervo ---------- */

const SINONIMOS_IDADE: Record<Idade, string[]> = {
  "primeiros-livros": ["bebe", "bebes", "primeiros", "nenem"],
  infantil: ["infantil", "infantis", "crianca", "criancas", "filho", "filha", "filhos", "filhas", "sobrinho", "sobrinha", "neto", "neta", "netos", "menino", "menina"],
  juvenil: ["juvenil", "juvenis", "adolescente", "adolescentes", "jovem", "jovens", "teen"],
  adulto: ["adulto", "adultos"],
};

/** Gênero e idade citados ("fantasia pra adolescente") e as palavras que os citaram. */
function acharPrateleira(texto: string, termos: string[]) {
  const usadas = new Set<string>();
  const achar = <T>(lista: T[], nomes: (x: T) => string[]) =>
    lista.find((x) => {
      const achadas = termos.filter((t) => nomes(x).some((n) => bate(t, n)));
      achadas.forEach((t) => usadas.add(t));
      return achadas.length > 0;
    });
  const genero = achar(GENEROS, (g) => termosDaBusca(g.nome));
  const porPalavra = achar(IDADES, (i) => SINONIMOS_IDADE[i.slug]);
  // O número ("8 anos") é mais preciso que "criança".
  const numero = idadePorNumero(texto);
  const idade = numero ? IDADES.find((i) => i.slug === numero) : porPalavra;
  return { genero, idade, usadas };
}

/** Link que abre a ficha do próprio livro no acervo. */
const linkDoLivro = (id: string) => `/acervo?livro=${encodeURIComponent(id)}`;

export type AchadosLivro = {
  livros: ResultadoLivro[];
  /** Não é bem o que a pessoa escreveu: nome com erro, só parte das palavras ou a prateleira do assunto. */
  parecidos: boolean;
  link: { rotulo: string; href: string };
};

/**
 * Procura no acervo o livro citado no texto: primeiro com todas as palavras (em título, autor, editora,
 * saga ou gênero, a mesma busca do /acervo), depois na prateleira do gênero ou da idade e, por fim, o
 * nome mais parecido ("percy jaquison").
 * `insistir`: a pessoa disse que quer um livro, então vale também o que só combina em parte.
 * null = o acervo não abriu.
 */
export function buscarLivros(texto: string, insistir: boolean): AchadosLivro | null {
  const acervo = livrosDoCatalogo();
  if (!acervo) return null;

  const nome = nomeProcurado(texto);
  const termos = termosDaBusca(nome);
  const { genero, idade, usadas } = acharPrateleira(texto, termos);
  const semPrateleira = termos.filter((t) => !usadas.has(t));
  const prateleira = genero || idade ? acervo.filter((l) => (!genero || l.genero === genero.slug) && (!idade || l.idade === idade.slug)) : [];

  const comTodas = (lista: Livro[], palavrasTodas: string[]) =>
    palavrasTodas.length > 0 ? lista.filter((l) => livroCombina(l, palavrasTodas.join(" "))) : [];

  const responder = (achados: Livro[], parecidos: boolean, link?: AchadosLivro["link"]): AchadosLivro => ({
    livros: emOrdem(achados, nome).slice(0, 3).map((l) => ({
      id: l.id,
      titulo: l.titulo,
      autor: l.autor,
      preco: l.preco,
      reservado: l.reservado,
      href: linkDoLivro(l.id),
    })),
    parecidos,
    link: link ?? { rotulo: "Ver o acervo completo", href: linkAcervo() },
  });
  /** "Ver os 5 no acervo": a mesma busca, na página do acervo. */
  const verTodos = (achados: Livro[], q: string) =>
    achados.length > 3
      ? { rotulo: `Ver os ${achados.length} no acervo`, href: `/acervo${escreverFiltros({ ...FILTROS_VAZIOS, q })}` }
      : undefined;
  const verPrateleira = {
    rotulo: `Ver “${[genero?.nome, idade?.nome].filter(Boolean).join(" · ")}” no acervo`,
    href: linkAcervo({ genero: genero?.slug, idade: idade?.slug }),
  };

  if (semPrateleira.length > 0) {
    const achados = comTodas(acervo, termos);
    if (achados.length > 0) {
      // Com o nome inteiro na busca do acervo, se ele achar os mesmos livros; senão, só com as palavras.
      const igual = acervo.filter((l) => livroCombina(l, nome)).length === achados.length;
      return responder(achados, false, verTodos(achados, igual ? nome : termos.join(" ")));
    }
    const naPrateleira = comTodas(prateleira, semPrateleira);
    if (naPrateleira.length > 0) return responder(naPrateleira, false, verPrateleira);
  } else if (prateleira.length > 0) {
    return responder(prateleira, false, verPrateleira);
  }

  const palpite = quisDizer(acervo, termos.join(" "));
  // Frase solta ("percy jaquison"): o palpite só vale se for curta e tiver uma palavra em comum com ele.
  const emComum = (nomeAchado: string) =>
    palavras(normalizar(texto)).length <= 4 &&
    termos.some((t) => t.length >= 4 && palavras(normalizar(nomeAchado)).some((p) => bate(p, t)));
  if (palpite && (insistir || emComum(palpite))) {
    const achados = acervo.filter((l) => livroCombina(l, palpite));
    if (achados.length > 0) return responder(achados, true, verTodos(achados, palpite));
  }
  // Metade das palavras ou mais, escritas igual ("Harry Potter e a Criança Amaldiçoada" → os outros
  // volumes). Palavra só parecida não conta aqui: "Fernando" não traz "São Bernardo". Numa frase solta,
  // só com duas palavras ou mais em comum.
  const quantas = (l: Livro) => {
    const doLivro = new Set(palavras(normalizarBusca(`${l.titulo} ${autorConhecido(l.autor) ?? ""} ${l.saga ?? ""}`)));
    return termos.filter((t) => doLivro.has(t)).length;
  };
  const mais = Math.max(0, ...acervo.map(quantas));
  if (mais >= (insistir ? 1 : 2) && mais >= termos.length / 2) {
    return responder(acervo.filter((l) => quantas(l) === mais), true);
  }
  if (!insistir) return responder([], false);

  return responder(prateleira, true, prateleira.length > 0 ? verPrateleira : undefined);
}

/** Os disponíveis primeiro (o reservado só aparece se sobrar espaço), depois o título mais perto do nome
 * procurado e o resto pelo código. */
function emOrdem(lista: Livro[], nome: string): Livro[] {
  const n = normalizarBusca(nome);
  const nota = (l: Livro) => {
    const titulo = normalizarBusca(l.titulo);
    return titulo === n ? 0 : titulo.startsWith(n) ? 1 : titulo.includes(n) ? 2 : 3;
  };
  return [...lista].sort(
    (a, b) =>
      Number(a.reservado) - Number(b.reservado) ||
      nota(a) - nota(b) ||
      a.id.localeCompare(b.id, "pt-BR", { numeric: true }),
  );
}
