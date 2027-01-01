import { autorConhecido } from "@/lib/autor";
import { tipoDe, type Genero, type Idade, type Tipo } from "./categorias";

/** Estado de conservação resumido, usado nos filtros e no selo da grade. */
export type Conservacao = "otimo" | "bom" | "regular";

export const CONSERVACOES: { slug: Conservacao; nome: string }[] = [
  { slug: "otimo", nome: "Ótimo" },
  { slug: "bom", nome: "Bom" },
  { slug: "regular", nome: "Regular" },
];

/** Uma foto do exemplar na página do livro. */
export type FotoLivro = {
  src: string;
  /** Tamanho do arquivo, em pixels. */
  largura: number;
  altura: number;
  /** O que a foto mostra ("Vinco no canto de baixo"). Vazia na foto principal. */
  legenda: string;
};

export type Livro = {
  id: string;
  titulo: string;
  autor: string;
  editora: string;
  /** Ano da edição. `null` = ainda não conferido no exemplar: a loja esconde, nunca inventa. */
  ano: number | null;
  /** Estado de conservação, do jeito que se descreve no balcão do sebo. */
  estado: string;
  /** O mesmo estado, resumido para filtros e selos. */
  conservacao: Conservacao;
  genero: Genero;
  idade: Idade;
  /** Data em que o livro entrou no acervo (ISO, AAAA-MM-DD). */
  chegouEm: string;
  /** Preço em reais. 0 = ainda sem preço: mostre com formatarPrecoLivro(), nunca "R$ 0,00". */
  preco: number;
  /** Reservado para outra pessoa: aparece com o selo "Reservado" e não dá para pôr na sacola. */
  reservado: boolean;
  /**
   * Capa para listas: a foto do exemplar em tamanho pequeno ou, sem foto, uma capa provisória.
   * Em miniatura ou na estante, use capaRecortada() (src/lib/fotos.ts), sem o fundo de tecido.
   */
  capa: string;
  /** A capa é foto deste exemplar? `false` = provisória (a loja avisa que é ilustrativa). */
  capaReal: boolean;
  /** Fotos da página do livro: a principal e, depois, os detalhes das partes gastas. Vazia = sem foto. */
  fotos: FotoLivro[];
  /** Largura ÷ altura da capa. */
  proporcao: number;
  /** Altura em relação ao livro mais alto da estante (0 a 1). */
  altura: number;
  /**
   * Chegou há no máximo DIAS_NOVIDADE dias: ganha o selo "Chegou agora" (acento cobre).
   * Calculado a partir de `chegouEm`; não preencha à mão.
   */
  novidade: boolean;
  /** Nome da saga ou coleção (extraído de `observacoes` no Supabase), quando houver. */
  saga?: string;
};

/**
 * "Hoje" da loja de exemplo. É a mesma data usada no dashboard (HOJE em dashboard.ts).
 * Quando os dados vierem do cadastro de verdade, troque por new Date().
 */
export const HOJE_LOJA = "2026-12-15";

/** Por quantos dias um livro recém-cadastrado continua como novidade (decidido em 15/12/2026). */
export const DIAS_NOVIDADE = 15;

/** Quantos livros o acervo mostra de cada vez; os próximos só vêm no botão (decidido em 31/12/2026). */
export const LIVROS_POR_PAGINA = 50;

const DIA_MS = 24 * 60 * 60 * 1000;

/** Dias inteiros entre a data ISO e HOJE_LOJA. */
export function diasDesde(dataIso: string, hoje: string = HOJE_LOJA) {
  return Math.round((Date.parse(hoje) - Date.parse(dataIso)) / DIA_MS);
}

export function ehNovidade(chegouEm: string) {
  const dias = diasDesde(chegouEm);
  return dias >= 0 && dias <= DIAS_NOVIDADE;
}

// Os livros de exemplo (só no desenvolvimento, sem banco) usam variações de cor da
// mesma capa: 10 arquivos em /public/livros.
type Cadastro = Omit<
  Livro,
  "capa" | "capaReal" | "fotos" | "proporcao" | "novidade" | "conservacao" | "altura" | "reservado"
> & {
  altura?: number;
};

const ALTURAS = [1, 0.9, 0.96, 0.86, 0.93, 0.98, 0.88, 0.95, 0.9, 0.97];

/* prettier-ignore */
const CADASTRO: Cadastro[] = [
  // Chegaram nos últimos 15 dias (novidades)
  { id: "o-grufalo", titulo: "O Grúfalo", autor: "Julia Donaldson", editora: "Brinque-Book", ano: 2005, estado: "Ótimo, sem marcas de uso", genero: "fantasia", idade: "primeiros-livros", chegouEm: "2026-12-15", preco: 32 },
  { id: "capitaes-da-areia", titulo: "Capitães da Areia", autor: "Jorge Amado", editora: "Companhia das Letras", ano: 2008, estado: "Ótimo, guardado longe do sol", genero: "romance", idade: "adulto", chegouEm: "2026-12-14", preco: 34 },
  { id: "antologia-poetica-vinicius", titulo: "Antologia Poética", autor: "Vinicius de Moraes", editora: "Companhia das Letras", ano: 2009, estado: "Bom, nome do antigo dono a lápis", genero: "poesia", idade: "adulto", chegouEm: "2026-12-13", preco: 31 },
  { id: "dom-casmurro", titulo: "Dom Casmurro", autor: "Machado de Assis", editora: "Ática", ano: 1997, estado: "Bom, páginas amareladas pelo tempo", genero: "classicos", idade: "adulto", chegouEm: "2026-12-12", preco: 19 },
  { id: "turma-da-monica-historica-1", titulo: "Turma da Mônica: Coleção Histórica 1", autor: "Mauricio de Sousa", editora: "Panini", ano: 2007, estado: "Ótimo, edição de capa dura", genero: "hq", idade: "infantil", chegouEm: "2026-12-11", preco: 45 },
  { id: "harry-potter-pedra-filosofal", titulo: "Harry Potter e a Pedra Filosofal", autor: "J.K. Rowling", editora: "Rocco", ano: 2000, estado: "Bom, cantos levemente gastos", genero: "fantasia", idade: "juvenil", chegouEm: "2026-12-10", preco: 29 },
  { id: "assassinato-expresso-oriente", titulo: "Assassinato no Expresso do Oriente", autor: "Agatha Christie", editora: "Nova Fronteira", ano: 1988, estado: "Regular, lombada vincada", genero: "suspense", idade: "adulto", chegouEm: "2026-12-08", preco: 18 },
  { id: "1808", titulo: "1808", autor: "Laurentino Gomes", editora: "Planeta", ano: 2007, estado: "Ótimo, com dedicatória na folha de rosto", genero: "historia", idade: "adulto", chegouEm: "2026-12-05", preco: 38 },
  { id: "o-profeta", titulo: "O Profeta", autor: "Khalil Gibran", editora: "Martin Claret", ano: 2004, estado: "Bom, marcas leves na capa", genero: "religiao", idade: "adulto", chegouEm: "2026-12-03", preco: 22 },

  // Acervo
  { id: "a-hora-da-estrela", titulo: "A Hora da Estrela", autor: "Clarice Lispector", editora: "Rocco", ano: 1998, estado: "Ótimo, sem marcas de uso", genero: "romance", idade: "adulto", chegouEm: "2026-11-28", preco: 39 },
  { id: "memorias-postumas", titulo: "Memórias Póstumas de Brás Cubas", autor: "Machado de Assis", editora: "Penguin-Companhia", ano: 2014, estado: "Ótimo, guardado longe do sol", genero: "classicos", idade: "adulto", chegouEm: "2026-11-24", preco: 29 },
  { id: "o-pequeno-principe", titulo: "O Pequeno Príncipe", autor: "Antoine de Saint-Exupéry", editora: "Agir", ano: 1990, estado: "Bom, páginas amareladas pelo tempo", genero: "fantasia", idade: "infantil", chegouEm: "2026-11-20", preco: 24 },
  { id: "vidas-secas", titulo: "Vidas Secas", autor: "Graciliano Ramos", editora: "Record", ano: 2003, estado: "Bom, grifos a lápis em alguns capítulos", genero: "classicos", idade: "adulto", chegouEm: "2026-11-17", preco: 21 },
  { id: "o-hobbit", titulo: "O Hobbit", autor: "J.R.R. Tolkien", editora: "Martins Fontes", ano: 1995, estado: "Bom, cantos levemente gastos", genero: "fantasia", idade: "juvenil", chegouEm: "2026-11-12", preco: 38 },
  { id: "reinacoes-de-narizinho", titulo: "Reinações de Narizinho", autor: "Monteiro Lobato", editora: "Brasiliense", ano: 1980, estado: "Regular, capa com rasgo pequeno colado", genero: "classicos", idade: "infantil", chegouEm: "2026-11-09", preco: 26 },
  { id: "o-menino-maluquinho", titulo: "O Menino Maluquinho", autor: "Ziraldo", editora: "Melhoramentos", ano: 1995, estado: "Ótimo, sem marcas de uso", genero: "classicos", idade: "infantil", chegouEm: "2026-11-05", preco: 28 },
  { id: "cem-anos-de-solidao", titulo: "Cem Anos de Solidão", autor: "Gabriel García Márquez", editora: "Record", ano: 1990, estado: "Bom, nome do antigo dono a lápis", genero: "romance", idade: "adulto", chegouEm: "2026-11-01", preco: 44 },
  { id: "ou-isto-ou-aquilo", titulo: "Ou Isto ou Aquilo", autor: "Cecília Meireles", editora: "Nova Fronteira", ano: 1990, estado: "Bom, marcas leves na capa", genero: "poesia", idade: "infantil", chegouEm: "2026-10-28", preco: 23 },
  { id: "o-cortico", titulo: "O Cortiço", autor: "Aluísio Azevedo", editora: "Ática", ano: 1995, estado: "Regular, páginas soltas no fim, todas presentes", genero: "classicos", idade: "adulto", chegouEm: "2026-10-24", preco: 12 },
  { id: "o-cao-dos-baskervilles", titulo: "O Cão dos Baskervilles", autor: "Arthur Conan Doyle", editora: "Melhoramentos", ano: 1993, estado: "Bom, páginas amareladas pelo tempo", genero: "suspense", idade: "juvenil", chegouEm: "2026-10-20", preco: 20 },
  { id: "a-moreninha", titulo: "A Moreninha", autor: "Joaquim Manuel de Macedo", editora: "Ática", ano: 1999, estado: "Regular, grifos a caneta nos primeiros capítulos", genero: "classicos", idade: "juvenil", chegouEm: "2026-10-15", preco: 14 },
  { id: "o-alienista", titulo: "O Alienista", autor: "Machado de Assis", editora: "Ática", ano: 2000, estado: "Bom, marcas leves na capa", genero: "classicos", idade: "juvenil", chegouEm: "2026-10-11", preco: 16 },
  { id: "o-tempo-e-o-vento", titulo: "O Tempo e o Vento: O Continente", autor: "Erico Verissimo", editora: "Globo", ano: 1985, estado: "Bom, cantos levemente gastos", genero: "romance", idade: "adulto", chegouEm: "2026-10-06", preco: 46 },
  { id: "sentimento-do-mundo", titulo: "Sentimento do Mundo", autor: "Carlos Drummond de Andrade", editora: "Record", ano: 2001, estado: "Ótimo, guardado longe do sol", genero: "poesia", idade: "adulto", chegouEm: "2026-10-02", preco: 27 },
  { id: "o-misterio-do-cinco-estrelas", titulo: "O Mistério do Cinco Estrelas", autor: "Marcos Rey", editora: "Ática", ano: 1990, estado: "Regular, lombada vincada", genero: "suspense", idade: "juvenil", chegouEm: "2026-09-27", preco: 12 },
  { id: "diario-de-anne-frank", titulo: "O Diário de Anne Frank", autor: "Anne Frank", editora: "Record", ano: 1995, estado: "Bom, páginas amareladas pelo tempo", genero: "biografias", idade: "juvenil", chegouEm: "2026-09-21", preco: 25 },
  { id: "chato-o-rei-do-brasil", titulo: "Chatô, o Rei do Brasil", autor: "Fernando Morais", editora: "Companhia das Letras", ano: 1994, estado: "Ótimo, sem marcas de uso", genero: "biografias", idade: "adulto", chegouEm: "2026-09-14", preco: 58 },
  { id: "os-sertoes", titulo: "Os Sertões", autor: "Euclides da Cunha", editora: "Francisco Alves", ano: 1984, estado: "Regular, capa desbotada", genero: "historia", idade: "adulto", chegouEm: "2026-09-08", preco: 24 },
  { id: "casa-grande-e-senzala", titulo: "Casa-Grande & Senzala", autor: "Gilberto Freyre", editora: "Global", ano: 2003, estado: "Ótimo, edição de capa dura", genero: "nao-ficcao", idade: "adulto", chegouEm: "2026-09-01", preco: 72 },
  { id: "raizes-do-brasil", titulo: "Raízes do Brasil", autor: "Sérgio Buarque de Holanda", editora: "Companhia das Letras", ano: 1995, estado: "Bom, grifos a lápis em alguns capítulos", genero: "nao-ficcao", idade: "adulto", chegouEm: "2026-08-25", preco: 33 },
  { id: "o-poder-do-habito", titulo: "O Poder do Hábito", autor: "Charles Duhigg", editora: "Objetiva", ano: 2012, estado: "Ótimo, sem marcas de uso", genero: "autoajuda", idade: "adulto", chegouEm: "2026-08-18", preco: 30 },
  { id: "como-fazer-amigos", titulo: "Como Fazer Amigos e Influenciar Pessoas", autor: "Dale Carnegie", editora: "Companhia Editora Nacional", ano: 1982, estado: "Regular, páginas amareladas e lombada gasta", genero: "autoajuda", idade: "adulto", chegouEm: "2026-08-10", preco: 15 },
  { id: "sidarta", titulo: "Sidarta", autor: "Hermann Hesse", editora: "Record", ano: 1990, estado: "Bom, marcas leves na capa", genero: "religiao", idade: "adulto", chegouEm: "2026-08-02", preco: 26 },
  { id: "asterix-o-gaules", titulo: "Asterix, o Gaulês", autor: "René Goscinny e Albert Uderzo", editora: "Record", ano: 1985, estado: "Bom, cantos levemente gastos", genero: "hq", idade: "infantil", chegouEm: "2026-07-26", preco: 35 },
  { id: "toda-mafalda", titulo: "Toda Mafalda", autor: "Quino", editora: "Martins Fontes", ano: 1993, estado: "Ótimo, guardado longe do sol", genero: "hq", idade: "juvenil", chegouEm: "2026-07-19", preco: 68 },
  { id: "portugues-linguagens-1", titulo: "Português: Linguagens 1", autor: "William Cereja e Thereza Cochar", editora: "Atual", ano: 2010, estado: "Regular, exercícios feitos a lápis", genero: "didaticos", idade: "juvenil", chegouEm: "2026-07-10", preco: 10 },
  { id: "fisica-classica-1", titulo: "Física Clássica, volume 1", autor: "Calçada e Sampaio", editora: "Atual", ano: 1998, estado: "Bom, nome do antigo dono a caneta", genero: "didaticos", idade: "juvenil", chegouEm: "2026-07-02", preco: 17 },
  { id: "dona-benta", titulo: "Dona Benta: Comer Bem", autor: "Editora Nacional", editora: "Companhia Editora Nacional", ano: 1988, estado: "Regular, manchas de uso na cozinha", genero: "culinaria", idade: "adulto", chegouEm: "2026-06-24", preco: 36 },
  { id: "a-historia-da-arte", titulo: "A História da Arte", autor: "E.H. Gombrich", editora: "LTC", ano: 1999, estado: "Ótimo, edição de capa dura", genero: "arte", idade: "adulto", chegouEm: "2026-06-15", preco: 89 },
  { id: "a-lagarta-comilona", titulo: "A Lagarta Comilona", autor: "Eric Carle", editora: "Callis", ano: 2005, estado: "Bom, cantos levemente gastos", genero: "arte", idade: "primeiros-livros", chegouEm: "2026-06-03", preco: 27 },
  { id: "bruxa-bruxa", titulo: "Bruxa, Bruxa, Venha à Minha Festa", autor: "Arden Druce", editora: "Brinque-Book", ano: 1995, estado: "Ótimo, sem marcas de uso", genero: "fantasia", idade: "primeiros-livros", chegouEm: "2026-05-20", preco: 30 },
  { id: "fahrenheit-451", titulo: "Fahrenheit 451", autor: "Ray Bradbury", editora: "Globo", ano: 2009, estado: "Bom, páginas amareladas pelo tempo", genero: "fantasia", idade: "adulto", chegouEm: "2026-05-08", preco: 32 },
];

export const livros: Livro[] = CADASTRO.map((c, i) => {
  const n = String((i % 10) + 1).padStart(2, "0");
  return {
    ...c,
    conservacao: conservacaoDe(c.estado),
    reservado: false,
    capa: `/livros/exemplo-${n}/capa.webp`,
    capaReal: false,
    fotos: [],
    proporcao: 472 / 684,
    altura: c.altura ?? ALTURAS[i % ALTURAS.length],
    novidade: ehNovidade(c.chegouEm),
  };
});

export function formatarPreco(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Preço de um livro na loja. Exemplar ainda sem preço vira "A combinar", nunca "R$ 0,00". */
export function formatarPrecoLivro(preco: number) {
  return preco > 0 ? formatarPreco(preco) : "A combinar";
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

function conservacaoDe(estado: string): Conservacao {
  const c = separarEstado(estado).categoria.toLowerCase();
  if (c.startsWith("regular")) return "regular";
  if (c.startsWith("bom")) return "bom";
  return "otimo"; // "Ótimo" e "Novo"
}

/** Mais recentes primeiro. */
export function porChegada(a: Livro, b: Livro) {
  return b.chegouEm.localeCompare(a.chegouEm);
}

/**
 * Livros da estante "Chegaram agora": as novidades, das mais recentes para as mais
 * antigas, até `maximo`. Com menos de 4 novidades, completa com os últimos cadastrados
 * (até 8) para a seção nunca parecer vazia.
 */
export function livrosDaEstante(lista: Livro[] = livros, maximo = 12) {
  const ordenados = [...lista].sort(porChegada);
  const novidades = ordenados.filter((l) => l.novidade).slice(0, maximo);
  if (novidades.length >= 4) return novidades;
  return ordenados.slice(0, Math.min(8, maximo));
}

export type InfoSaga = {
  slug: string;
  nome: string;
  tipo: Tipo;
  quantidade: number;
};

/** Transforma o nome da saga em slug de URL legível (ex.: "Hush, Hush" → "hush-hush"). */
export function slugSaga(nome: string): string {
  return nome
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Livros na ordem do cadastro, que segue a da saga; HQs pelo número na capa ("nº 3" antes de "nº 12"). */
function compararVolumes(a: Livro, b: Livro) {
  const campo = tipoDe(a) === "hq" && tipoDe(b) === "hq" ? "titulo" : "id";
  return a[campo].localeCompare(b[campo], "pt-BR", { numeric: true });
}

/** Sagas e coleções com pelo menos 2 volumes na lista (os reservados contam: também aparecem na grade). */
export function sagasDisponiveis(lista: Livro[] = livros): InfoSaga[] {
  const mapa = new Map<string, InfoSaga>();
  for (const l of lista) {
    if (!l.saga) continue;
    const slug = slugSaga(l.saga);
    if (!slug) continue;
    const atual = mapa.get(slug);
    if (atual) atual.quantidade += 1;
    else mapa.set(slug, { slug, nome: l.saga, tipo: tipoDe(l), quantidade: 1 });
  }
  return Array.from(mapa.values())
    .filter((s) => s.quantidade >= 2)
    .sort((a, b) => b.quantidade - a.quantidade || a.nome.localeCompare(b.nome, "pt-BR"));
}

/** Todos os volumes da mesma saga na lista (incluindo o livro atual e os reservados), se houver 2+. */
export function livrosDaSaga(livro: Livro, lista: Livro[] = livros): Livro[] {
  if (!livro.saga) return [];
  const alvo = slugSaga(livro.saga);
  if (!alvo) return [];
  const volumes = lista.filter((l) => l.saga && slugSaga(l.saga) === alvo).sort(compararVolumes);
  return volumes.length >= 2 ? volumes : [];
}

/**
 * "Você também pode gostar": até 4 livros da MESMA faixa de idade, sem repetir autor
 * (nem o autor do livro aberto), sem repetir volumes da mesma saga e sem reservados.
 */
export function parecidos(livro: Livro, lista: Livro[] = livros, quantidade = 4) {
  const escolhidos: Livro[] = [];
  // Livros sem autor definido não contam como sendo do mesmo autor.
  const autores = new Set([autorConhecido(livro.autor)]);
  const slugProprio = livro.saga ? slugSaga(livro.saga) : "";
  const etapas: ((l: Livro) => boolean)[] = [
    (l) => l.genero === livro.genero && l.idade === livro.idade,
    (l) => l.idade === livro.idade,
  ];
  const candidatos = [...lista]
    .filter(
      (l) => !l.reservado && l.idade === livro.idade && (!slugProprio || !l.saga || slugSaga(l.saga) !== slugProprio),
    )
    .sort(porChegada);
  for (const criterio of etapas) {
    for (const l of candidatos) {
      if (escolhidos.length >= quantidade) return escolhidos;
      const autor = autorConhecido(l.autor);
      if (l.id === livro.id || escolhidos.includes(l) || (autor && autores.has(autor)) || !criterio(l)) continue;
      escolhidos.push(l);
      autores.add(autor);
    }
  }
  return escolhidos;
}
