// Consultas que o robô faz (só leitura). Livros: catálogo real do Supabase (./catalogo.ts);
// pedidos e frete ainda são dados de exemplo.

import { HOJE, livroPorId, pedidos, type Pedido } from "@/data/dashboard";
import { livrosDoCatalogo } from "./catalogo";
import { GENEROS, IDADES, linkAcervo, type Genero, type Idade } from "@/data/categorias";
import { bate, normalizar, palavras } from "./texto";
import type { ResultadoLivro } from "./tipos";

/* ---------- Pedidos ---------- */

const dataCurta = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const diasEntre = (de: string, ate: string) =>
  Math.round((Date.parse(ate) - Date.parse(de)) / 86_400_000);

/** Postagem em até 2 dias depois do pagamento; entrega PAC em até 10, SEDEX em até 5. */
export function pedidoAtrasado(p: Pedido): boolean {
  if (p.situacao === "Pago" && p.pagoEm) return diasEntre(p.pagoEm, HOJE) >= 2;
  if (p.situacao === "Enviado" && p.enviadoEm) {
    return diasEntre(p.enviadoEm, HOJE) > (p.envio === "SEDEX" ? 5 : 10);
  }
  return false;
}

export function acharPedido(texto: string): { ref: string; pedido?: Pedido } | null {
  const email = texto.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0]?.toLowerCase();
  if (email) {
    const doEmail = pedidos.filter((p) => p.email.toLowerCase() === email);
    return { ref: email, pedido: doEmail[0] };
  }
  const numero = texto.match(/(?:^|[^\d])#?(\d{3,6})(?!\d)/)?.[1];
  if (numero) {
    return { ref: `#${numero}`, pedido: pedidos.find((p) => p.numero === Number(numero)) };
  }
  return null;
}

/**
 * Todos os números de pedido e o e-mail citados numa mensagem (para a fila de espera,
 * onde a pessoa costuma mandar vários dados de uma vez). CEP e cartão mascarado não contam.
 */
export function dadosDoTexto(texto: string): { existentes: number[]; citados: string[]; email?: string } {
  const limpo = texto.replace(/•[•\s.-]*\d{0,4}/g, " ").replace(/\d{5}-\d{3}/g, " ");
  const email = limpo.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0]?.replace(/\.$/, "").toLowerCase();
  const semEmail = email ? limpo.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, " ") : limpo;
  const existentes: number[] = [];
  const citados: string[] = [];
  for (const m of semEmail.matchAll(/(?:^|[^\d])#?(\d{3,6})(?!\d)/g)) {
    const n = Number(m[1]);
    const p = pedidos.find((x) => x.numero === n);
    if (p) {
      if (!existentes.includes(n)) existentes.push(n);
    } else if (!citados.includes(`#${m[1]}`)) citados.push(`#${m[1]}`);
  }
  return { existentes, citados, email };
}

export function pedidosDoEmail(email: string): Pedido[] {
  return pedidos.filter((p) => p.email.toLowerCase() === email.toLowerCase());
}

export function pedidoPorNumero(n: number): Pedido | undefined {
  return pedidos.find((p) => p.numero === n);
}

export function situacaoDoPedido(p: Pedido): string {
  const n = `#${p.numero}`;
  switch (p.situacao) {
    case "Aguardando pagamento":
      return `O pedido ${n} está aguardando o pagamento (${p.pagamento}). Assim que ele for confirmado, separamos o livro e postamos em até 2 dias úteis.`;
    case "Pago":
      return `O pedido ${n} foi pago em ${dataCurta(p.pagoEm ?? p.data)} e está sendo embalado. Postamos em até 2 dias úteis e mandamos o código de rastreio por e-mail.`;
    case "Enviado":
      return `Seu pedido ${n} foi enviado em ${dataCurta(p.enviadoEm ?? p.data)} pelos Correios (${p.envio}). Código: ${p.rastreio ?? "a caminho"}.`;
    case "Entregue":
      return `O pedido ${n} foi entregue em ${dataCurta(p.entregueEm ?? p.data)}. Se algo não chegou como esperado, me conta.`;
    case "Cancelado":
      return `O pedido ${n} foi cancelado.${p.nota ? ` ${p.nota}` : ""}`;
    default:
      return `O pedido ${n} está como "${p.situacao}".`;
  }
}

/** Texto para pedido atrasado (sem prometer prazo que já passou). */
export function situacaoAtrasada(p: Pedido): string {
  const quando =
    p.situacao === "Pago"
      ? `foi pago em ${dataCurta(p.pagoEm ?? p.data)} e ainda não foi postado`
      : `foi enviado em ${dataCurta(p.enviadoEm ?? p.data)} e ainda não chegou`;
  return `O pedido #${p.numero} ${quando}. Ele está mais demorado do que deveria.`;
}

export function titulosDoPedido(p: Pedido): string[] {
  return p.itens.map((id) => {
    try {
      return livroPorId(id)?.titulo ?? id;
    } catch {
      return id;
    }
  });
}

/* ---------- Frete (estimativa fictícia do protótipo) ---------- */

/** CEPs sem entrega comum dos Correios (exemplo: Fernando de Noronha). */
const SEM_ENTREGA = ["53990"];

export function acharCep(texto: string): string | null {
  const m = texto.match(/(?:^|\D)(\d{5})-?(\d{3})(?!\d)/);
  return m ? `${m[1]}-${m[2]}` : null;
}

export function estimarFrete(cep: string): { semEntrega: boolean; texto: string } {
  if (SEM_ENTREGA.some((p) => cep.replace("-", "").startsWith(p))) return { semEntrega: true, texto: "" };
  const regiao = Number(cep[0]);
  // 0-1: SP · 2-3: RJ, ES, MG · 8-9: Sul · 4-7: Nordeste, Norte e Centro-Oeste
  const tabela: Record<number, [string, number, string, number]> = {
    0: ["3 a 5", 16, "1 a 2", 27],
    1: ["3 a 5", 16, "1 a 2", 27],
    2: ["4 a 6", 20, "2 a 3", 30],
    3: ["4 a 6", 20, "2 a 3", 30],
    8: ["5 a 7", 23, "2 a 4", 33],
    9: ["5 a 7", 23, "2 a 4", 33],
  };
  const [pac, vPac, sedex, vSedex] = tabela[regiao] ?? ["7 a 10", 31, "3 a 5", 42];
  return {
    semEntrega: false,
    texto: `Para o CEP ${cep}: PAC de ${pac} dias úteis, por volta de R$ ${vPac}; SEDEX de ${sedex} dias úteis, por volta de R$ ${vSedex}. O valor exato aparece na sacola, antes de pagar.`,
  };
}

/* ---------- Busca no acervo ---------- */

/** Palavras que nunca são título nem autor ("vocês têm livro pra criança de 8 anos?"). */
const VAZIAS = new Set(
  (
    "procuro procura procurando acham achar encontrar tem tenho teria voces vcs vc voce o a os as um uma uns umas " +
    "de do da dos das no na nos nas em livro livros livrinho livrinhos quero queria gostaria saber se algum alguma " +
    "alguns algumas algo por favor sobre e ou que para pra pro com me eu ai la ano anos aninho aninhos idade mes meses " +
    "tipo indica indicam indicacao recomenda recomendam recomendacao sugere sugestao sugestoes presente presentear " +
    "bom boa legal meu minha meus minhas ele ela dele dela tambem mais menos ainda agora hoje aqui ola oi bem estar"
  ).split(" "),
);

/** Palavras que interessam numa busca ("procuro um livro do Machado" → ["machado"]). */
export function termosDaBusca(texto: string): string[] {
  return palavras(normalizar(texto)).filter(
    (p) => p.length >= 3 && !VAZIAS.has(p) && !/^\d+$/.test(p) && !["sim", "nao", "isso", "esse", "este"].includes(p),
  );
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

/** Link que abre a ficha do próprio livro no acervo. */
export const linkDoLivro = (id: string) => `/acervo?livro=${encodeURIComponent(id)}`;

/** Lê um campo de texto com tolerância (o arquivo de livros está crescendo enquanto isso). */
const campo = (l: unknown, k: string): string => {
  const v = (l as Record<string, unknown>)[k];
  return typeof v === "string" ? v : "";
};

export function buscarLivros(texto: string): {
  livros: ResultadoLivro[];
  categoria?: { rotulo: string; href: string };
} {
  const todos = termosDaBusca(texto);

  // Palavras de gênero e de idade são filtro, não título: "criança" não deve casar com nenhum título.
  const usadas = new Set<string>();
  const NAO_CONTAM = ["fic", "nao", "bem", "estar", "dia", "para", "quem"];
  const generoAchado = GENEROS.find((g) => {
    const nomes = palavras(normalizar(g.nome)).filter((n) => n.length >= 3 && !NAO_CONTAM.includes(n));
    const achadas = todos.filter((t) => nomes.some((n) => bate(t, n)));
    achadas.forEach((t) => usadas.add(t));
    return achadas.length > 0;
  });
  const sinonimosIdade: Record<Idade, string[]> = {
    "primeiros-livros": ["bebe", "bebes", "primeiros", "nenem"],
    infantil: ["infantil", "infantis", "crianca", "criancas", "filho", "filha", "filhos", "filhas", "sobrinho", "sobrinha", "neto", "neta", "netos", "menino", "menina"],
    juvenil: ["juvenil", "juvenis", "adolescente", "adolescentes", "jovem", "jovens", "teen"],
    adulto: ["adulto", "adultos"],
  };
  const idadeTexto = IDADES.find((i) => {
    const achadas = todos.filter((t) => sinonimosIdade[i.slug].some((s) => bate(t, s)));
    achadas.forEach((t) => usadas.add(t));
    return achadas.length > 0;
  });
  // O número ("8 anos") é mais preciso que "criança".
  const idadeNumero = idadePorNumero(texto);
  const idadeAchada = idadeNumero ? IDADES.find((i) => i.slug === idadeNumero) : idadeTexto;

  const g: Genero | undefined = generoAchado?.slug;
  const i: Idade | undefined = idadeAchada?.slug;
  let categoria: { rotulo: string; href: string } | undefined;
  if (g || i) {
    const nome = [generoAchado?.nome, idadeAchada?.nome].filter(Boolean).join(" · ");
    categoria = { rotulo: `Ver “${nome}” no acervo`, href: linkAcervo({ genero: g, idade: i }) };
  }

  const termos = todos.filter((t) => !usadas.has(t));
  const livros = livrosDoCatalogo();
  // Quando a pessoa citou idade ou gênero, só valem livros daquela prateleira.
  const naPrateleira = livros.filter(
    (l) => (!i || campo(l, "idade") === i) && (!g || campo(l, "genero") === g),
  );

  let escolhidos: typeof livros;
  if (termos.length === 0) {
    // Só a prateleira ("livro pra criança de 8 anos"): mostra os primeiros dela.
    escolhidos = g || i ? naPrateleira.slice(0, 3) : [];
  } else {
    escolhidos = naPrateleira
      .map((l) => {
        const alvo = palavras(normalizar(`${campo(l, "titulo")} ${campo(l, "autor")}`));
        const acertos = termos.filter((t) => alvo.some((a) => a.length >= 3 && bate(a, t))).length;
        return { l, acertos };
      })
      .filter((x) => x.acertos > 0 && x.acertos >= Math.ceil(termos.length / 2))
      .sort((a, b) => b.acertos - a.acertos)
      .slice(0, 3)
      .map(({ l }) => l);
    // Palavras soltas que não são título ("pra minha sobrinha que adora ler"): fica a prateleira.
    if (escolhidos.length === 0 && (g || i)) escolhidos = naPrateleira.slice(0, 3);
  }

  return {
    livros: escolhidos.map((l) => ({
      id: campo(l, "id"),
      titulo: campo(l, "titulo"),
      autor: campo(l, "autor"),
      preco: Number((l as { preco?: unknown }).preco) || 0,
      href: linkDoLivro(campo(l, "id")),
    })),
    categoria,
  };
}
