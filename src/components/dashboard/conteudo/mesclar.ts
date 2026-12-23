import type { Bloco, EtapaId, ItemChecklist, Postagem, RedeId, StatusPostagem } from "@/data/conteudo";

// Junta o que esta aba mudou numa postagem com o que está no banco. Só contas, sem rede nem tela.

/** As colunas da postagem que o painel edita, com os nomes do banco. */
export type Colunas = {
  titulo: string;
  redes: string[];
  formato: string;
  publicacao: string;
  prazos: Record<string, string>;
  etapa: string;
  status: string;
  responsavel: string | null;
  livros: string[];
  legenda: string;
  hashtags: string[];
  blocos: Bloco[];
  checklist: ItemChecklist[];
  google_event_id: string | null;
};
export type Coluna = keyof Colunas;
export type LinhaPostagem = { [C in Coluna]?: Colunas[C] | null } & {
  id: string;
  atualizado_em?: string;
  atualizado_por?: string | null;
  atualizado_por_nome?: string | null;
};

export function linhaParaPostagem(l: LinhaPostagem): Postagem {
  return {
    id: l.id,
    titulo: l.titulo ?? "",
    redes: (Array.isArray(l.redes) && l.redes.length ? l.redes : ["ig-reels"]) as RedeId[],
    formato: l.formato ?? "Vídeo 9:16 · até 60 s",
    publicacao: l.publicacao ?? "",
    prazos: (l.prazos ?? {}) as Partial<Record<EtapaId, string>>,
    etapa: (l.etapa ?? "ideia") as EtapaId,
    status: (l.status ?? "em-dia") as StatusPostagem,
    responsavel: l.responsavel ?? undefined,
    livros: Array.isArray(l.livros) ? l.livros : [],
    legenda: l.legenda ?? "",
    hashtags: Array.isArray(l.hashtags) ? l.hashtags : [],
    blocos: Array.isArray(l.blocos) ? l.blocos : [],
    checklist: Array.isArray(l.checklist) ? l.checklist : [],
    googleEventId: l.google_event_id ?? undefined,
  };
}

export function postagemParaColunas(p: Postagem): Colunas {
  return {
    titulo: p.titulo,
    redes: p.redes,
    formato: p.formato,
    publicacao: p.publicacao,
    prazos: p.prazos as Record<string, string>,
    etapa: p.etapa,
    status: p.status,
    responsavel: p.responsavel ?? null,
    livros: p.livros,
    legenda: p.legenda,
    hashtags: p.hashtags,
    blocos: p.blocos,
    checklist: p.checklist,
    google_event_id: p.googleEventId ?? null,
  };
}

/** Valores do banco já no formato da tela, para comparar sem estranhar vazio, nulo ou ausente. */
export const colunasDaLinha = (l: LinhaPostagem) => postagemParaColunas(linhaParaPostagem(l));

/** Igualdade por conteúdo: o banco devolve os objetos com as chaves em outra ordem. */
export function igual(a: unknown, b: unknown): boolean {
  if ((a ?? null) === (b ?? null)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  return [...new Set([...Object.keys(x), ...Object.keys(y)])].every((k) => igual(x[k], y[k]));
}

type Prazos = Record<string, string | undefined>;

/** Prazos têm uma data por etapa: etapas diferentes se juntam. null = a mesma etapa mudou dos dois lados. */
export function mesclarPrazos(base: Prazos, meus: Prazos, atuais: Prazos): Record<string, string> | null {
  const junto: Record<string, string> = {};
  for (const k of new Set([...Object.keys(base), ...Object.keys(meus), ...Object.keys(atuais)])) {
    const mudei = !igual(meus[k], base[k]);
    if (mudei && !igual(atuais[k], base[k]) && !igual(atuais[k], meus[k])) return null;
    const valor = mudei ? meus[k] : atuais[k];
    if (valor) junto[k] = valor;
  }
  return junto;
}

export type Mudancas = Partial<Colunas>;

/** Separa o que dá para gravar já do que as duas pessoas mudaram e precisa de escolha. */
export function conciliar(
  p: { base: Mudancas; mudancas: Mudancas; tentado?: Mudancas },
  atual: Colunas,
): { gravar: Mudancas; conflito: Mudancas } {
  const gravar: Mudancas = {};
  const conflito: Mudancas = {};
  const por = (alvo: Mudancas, c: Coluna, valor: unknown) => Object.assign(alvo, { [c]: valor });
  for (const c of Object.keys(p.mudancas) as Coluna[]) {
    const meu = p.mudancas[c];
    const agora = atual[c];
    if (igual(agora, meu)) continue;
    // "tentado": enviado antes sem resposta. Se é o que está no banco, fui eu que gravei.
    const euQueGravei = !!p.tentado && c in p.tentado && igual(agora, p.tentado[c]);
    if (euQueGravei || (c in p.base && igual(agora, p.base[c]))) por(gravar, c, meu);
    else {
      const prazos = c === "prazos" && p.base.prazos ? mesclarPrazos(p.base.prazos, meu as Prazos, agora as Prazos) : null;
      if (prazos) por(gravar, c, prazos);
      else por(conflito, c, agora);
    }
  }
  return { gravar, conflito };
}
