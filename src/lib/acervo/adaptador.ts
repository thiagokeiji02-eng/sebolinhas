import { GENEROS, type Genero, type Idade } from "@/data/categorias";
import {
  livros as livrosExemploPainel,
  type Categoria,
  type Estado,
  type Livro as LivroPainel,
  type SituacaoLivro,
} from "@/data/dashboard";
import {
  DIAS_NOVIDADE,
  HOJE_LOJA,
  diasDesde,
  livros as livrosExemploSite,
  type Conservacao,
  type FotoLivro,
  type Livro as LivroSite,
} from "@/data/livros";
import { AUTOR_A_DEFINIR, autorConhecido } from "@/lib/autor";
import { ALTURA_DETALHE, ALTURA_FOTO, LARGURA_DETALHE, LARGURA_FOTO, fotoGrande, fotoPequena } from "@/lib/fotos";

export type RegistroLivroBanco = {
  id: string;
  titulo: string;
  autor: string;
  editora: string;
  ano: number | null;
  categoria: string;
  genero: string;
  idade: string;
  estado: string;
  conservacao: Conservacao;
  preco: number;
  situacao: SituacaoLivro;
  entrada: string;
  capa_url: string | null;
  /** Fotos de detalhe, no formato "/livros/L069/detalhe-1.webp#Canto de baixo gasto". */
  paginas: string[];
  tem_foto: boolean;
  altura: number;
  reserva_ate: string | null;
  reservado_para: string | null;
  observacoes: string | null;
  atualizado_em?: string;
};

const SLUGS_GENERO = new Set<string>(GENEROS.map((g) => g.slug));

const MAPA_CATEGORIA_GENERO: Record<string, Genero> = {
  romance: "romance",
  "clássicos brasileiros": "classicos",
  "classicos brasileiros": "classicos",
  classicos: "classicos",
  clássicos: "classicos",
  fantasia: "fantasia",
  "fantasia e ficção científica": "fantasia",
  suspense: "suspense",
  "suspense e policial": "suspense",
  poesia: "poesia",
  biografias: "biografias",
  história: "historia",
  historia: "historia",
  "não ficção": "nao-ficcao",
  "não ficção e ensaios": "nao-ficcao",
  autoajuda: "autoajuda",
  "autoajuda e bem-estar": "autoajuda",
  religião: "religiao",
  "religião e espiritualidade": "religiao",
  hq: "hq",
  "hq e mangá": "hq",
  didáticos: "didaticos",
  "didáticos e vestibular": "didaticos",
  culinária: "culinaria",
  culinaria: "culinaria",
  arte: "arte",
  "arte e fotografia": "arte",
  infantil: "fantasia",
  juvenil: "romance",
};

const MAPA_GENERO_CATEGORIA: Record<Genero, string> = {
  romance: "Romance",
  classicos: "Clássicos brasileiros",
  fantasia: "Fantasia",
  suspense: "Suspense e policial",
  poesia: "Poesia",
  biografias: "Biografias",
  historia: "História",
  "nao-ficcao": "Não ficção e ensaios",
  autoajuda: "Autoajuda e bem-estar",
  religiao: "Religião e espiritualidade",
  hq: "HQ e mangá",
  didaticos: "Didáticos e vestibular",
  culinaria: "Culinária",
  arte: "Arte e fotografia",
};

export function normalizarTexto(s: string): string {
  return s.toLocaleLowerCase("pt-BR").trim();
}

export function categoriaParaGenero(categoria: string, generoExplicito?: string): Genero {
  if (generoExplicito && SLUGS_GENERO.has(generoExplicito)) {
    return generoExplicito as Genero;
  }
  const norm = normalizarTexto(categoria);
  if (norm in MAPA_CATEGORIA_GENERO) {
    return MAPA_CATEGORIA_GENERO[norm];
  }
  if (SLUGS_GENERO.has(norm)) {
    return norm as Genero;
  }
  const porPrefixo = GENEROS.find((g) => normalizarTexto(g.nome).startsWith(norm) || norm.includes(g.slug));
  return porPrefixo?.slug ?? "romance";
}

export function generoParaCategoria(genero: Genero, idade?: string): string {
  if (idade === "primeiros-livros" || idade === "infantil") return "Infantil";
  return MAPA_GENERO_CATEGORIA[genero] ?? "Romance";
}

export function resumoEstado(estado: string): Estado {
  const norm = normalizarTexto(estado);
  if (norm.startsWith("novo")) return "Novo";
  if (norm.startsWith("ótimo") || norm.startsWith("otimo")) return "Ótimo";
  if (norm.startsWith("regular")) return "Regular";
  return "Bom";
}

export function conservacaoDeEstado(estado: string): Conservacao {
  const resumo = resumoEstado(estado);
  if (resumo === "Regular") return "regular";
  if (resumo === "Bom") return "bom";
  return "otimo";
}

/** Código do pedido do site que prende o livro ("SB-1042"), ou null: reserva feita à mão ou livro livre. */
export function pedidoDoLivro(reservadoPara: string | null | undefined): string | null {
  return /^Pedido (SB-\d+) \(online\)( · pago)?$/.exec(reservadoPara ?? "")?.[1] ?? null;
}

/** O autor como aparece na loja e no painel: "A definir" enquanto não se sabe quem é. */
export const autorNaTela = (autor: string | null | undefined) => autorConhecido(autor) ?? AUTOR_A_DEFINIR;

export function ehCapaPlaceholder(url: string | null | undefined): boolean {
  return !url || url.startsWith("/livros/exemplo-");
}

/**
 * Foto que a loja consegue mostrar: arquivo do próprio site em `/livros/` (o único caminho de capa
 * liberado em `images.localPatterns`, no next.config.ts). Outro endereço quebraria a imagem; aí a loja
 * fica com a capa provisória.
 */
export function ehFotoPermitida(url: string | null | undefined): url is string {
  return !!url && url.startsWith("/livros/") && !url.includes("..") && !/[\s\\?#]/.test(url);
}

/**
 * As fotos da página do livro: a principal e os detalhes guardados em `paginas`. Só entram arquivos da
 * pasta do próprio livro, então as antigas páginas de exemplo, ainda gravadas no banco, ficam de fora.
 */
function fotosDoBanco(r: RegistroLivroBanco): FotoLivro[] {
  const principal = { src: r.capa_url!, largura: LARGURA_FOTO, altura: ALTURA_FOTO, legenda: "" };
  const detalhes = (Array.isArray(r.paginas) ? r.paginas : []).flatMap((p) => {
    const [src, ...legenda] = String(p ?? "").split("#");
    if (!src.startsWith(`/livros/${r.id}/detalhe-`) || !ehFotoPermitida(src)) return [];
    return [{ src, largura: LARGURA_DETALHE, altura: ALTURA_DETALHE, legenda: legenda.join("#").trim() }];
  });
  return [principal, ...detalhes];
}

/** Extrai "Saga: <Nome>" ou "Coleção <Nome>" do campo observacoes (antes do primeiro "·"). */
export function extrairSaga(observacoes: string | null | undefined): string | undefined {
  if (!observacoes) return undefined;
  const primeiraParte = observacoes.split("·")[0]?.trim() ?? "";
  if (/^saga\s*:/i.test(primeiraParte)) {
    const nome = primeiraParte.replace(/^saga\s*:\s*/i, "").trim();
    return nome || undefined;
  }
  if (/^cole[çc][ãa]o\s+/i.test(primeiraParte)) {
    return primeiraParte || undefined;
  }
  return undefined;
}

export function urlCapaGenerica({
  id,
  titulo,
  autor,
  categoria,
}: {
  id: string;
  titulo: string;
  autor?: string | null;
  categoria?: string | null;
}): string {
  const qs = new URLSearchParams({
    id,
    titulo: titulo || "Livro do acervo",
  });
  const nomeAutor = autorConhecido(autor);
  if (nomeAutor) qs.set("autor", nomeAutor);
  if (categoria) qs.set("categoria", categoria);
  return `/api/capa?${qs.toString()}`;
}

export function capaFallbackPorId(id: string, indice = 0): string {
  let hash = indice;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) % 1000;
  }
  const n = String((Math.abs(hash) % 10) + 1).padStart(2, "0");
  return `/livros/exemplo-${n}/capa.webp`;
}

export function bancoParaLivroSite(r: RegistroLivroBanco, hojeRef: string = HOJE_LOJA): LivroSite {
  const dias = diasDesde(r.entrada, hojeRef);
  const capaReal = r.tem_foto && !ehCapaPlaceholder(r.capa_url) && ehFotoPermitida(r.capa_url);
  const capa = capaReal
    ? r.capa_url === fotoGrande(r.id)
      ? fotoPequena(r.id)
      : r.capa_url!
    : urlCapaGenerica({
        id: r.id,
        titulo: r.titulo,
        autor: r.autor,
        // No cadastro, a categoria das HQs é "Romance": na capa provisória vale o gênero.
        categoria: r.genero === "hq" ? "HQ" : r.categoria,
      });

  return {
    id: r.id,
    titulo: r.titulo,
    autor: autorNaTela(r.autor),
    editora: r.editora || "",
    ano: r.ano,
    estado: r.estado,
    conservacao: r.conservacao ?? conservacaoDeEstado(r.estado),
    genero: categoriaParaGenero(r.categoria, r.genero),
    idade: (r.idade || "adulto") as Idade,
    chegouEm: r.entrada,
    preco: Number(r.preco),
    reservado: r.situacao === "Reservado",
    capa,
    capaReal,
    fotos: capaReal ? fotosDoBanco(r) : [],
    proporcao: 472 / 684,
    altura: Number(r.altura) || 0.94,
    novidade: dias >= 0 && dias <= DIAS_NOVIDADE,
    saga: extrairSaga(r.observacoes),
  };
}

export function bancoParaLivroPainel(r: RegistroLivroBanco): LivroPainel {
  return {
    id: r.id,
    titulo: r.titulo,
    autor: autorNaTela(r.autor),
    categoria: r.categoria as Categoria,
    estado: resumoEstado(r.estado),
    preco: Number(r.preco),
    situacao: r.situacao,
    entrada: r.entrada,
    foto: r.tem_foto,
    editora: r.editora || "",
    ano: r.ano,
    reservaAte: r.reserva_ate ?? undefined,
    reservadoPara: r.reservado_para ?? undefined,
  };
}

export function registrosExemploBanco(): RegistroLivroBanco[] {
  const porTitulo = new Map<string, LivroSite>(
    livrosExemploSite.map((l) => [normalizarTexto(l.titulo), l]),
  );

  const listaPainel: RegistroLivroBanco[] = livrosExemploPainel.map((l, idx) => {
    const correspondente = porTitulo.get(normalizarTexto(l.titulo));
    const genero = correspondente?.genero ?? categoriaParaGenero(l.categoria);
    const idade: Idade =
      correspondente?.idade ??
      (l.categoria === "Infantil" ? "infantil" : l.categoria === "Juvenil" ? "juvenil" : "adulto");
    return {
      id: l.id,
      titulo: l.titulo,
      autor: l.autor,
      editora: l.editora,
      ano: l.ano,
      categoria: l.categoria,
      genero,
      idade,
      estado: correspondente?.estado ?? l.estado,
      conservacao: conservacaoDeEstado(l.estado),
      preco: l.preco,
      situacao: l.situacao,
      entrada: l.entrada,
      capa_url: capaFallbackPorId(l.id, idx),
      paginas: [],
      tem_foto: l.foto,
      altura: correspondente?.altura ?? 0.92,
      reserva_ate: l.reservaAte ?? null,
      reservado_para: l.reservadoPara ?? null,
      observacoes: null,
    };
  });

  const titulosExistentes = new Set(listaPainel.map((l) => normalizarTexto(l.titulo)));
  for (const s of livrosExemploSite) {
    if (titulosExistentes.has(normalizarTexto(s.titulo))) continue;
    listaPainel.push({
      id: s.id,
      titulo: s.titulo,
      autor: s.autor,
      editora: s.editora,
      ano: s.ano,
      categoria: generoParaCategoria(s.genero, s.idade),
      genero: s.genero,
      idade: s.idade,
      estado: s.estado,
      conservacao: s.conservacao,
      preco: s.preco,
      situacao: "Disponível",
      entrada: s.chegouEm,
      capa_url: s.capa,
      paginas: [],
      tem_foto: true,
      altura: s.altura,
      reserva_ate: null,
      reservado_para: null,
      observacoes: null,
    });
  }

  return listaPainel;
}
