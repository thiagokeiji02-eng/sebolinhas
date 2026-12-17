"use client";

import { useSyncExternalStore } from "react";
import {
  ETAPAS_PADRAO,
  diaDe,
  horaDe,
  postagensExemplo,
  type Bloco,
  type Etapa,
  type EtapaId,
  type ItemChecklist,
  type Postagem,
  type RedeId,
  type StatusPostagem,
} from "@/data/conteudo";
import { obterClienteNavegador } from "@/lib/supabase/cliente";
import { supabaseConfigurado } from "@/lib/supabase/config";

export const VERSAO_ESQUEMA = 1;
const CHAVE = "sebolinhas:conteudo";
const CHAVE_PENDENTES = "sebolinhas:conteudo:pendentes";

export type EstadoConteudo = {
  versao: number;
  etapas: Etapa[];
  postagens: Postagem[];
};

export type StatusSincronizacao = "carregando" | "salvo" | "salvando" | "offline" | "pausado";

export type EstadoSincronizacao = {
  status: StatusSincronizacao;
  remoto?: string;
  erro?: string;
};

type PostagemBanco = {
  id: string;
  titulo: string | null;
  redes: string[] | null;
  formato: string | null;
  publicacao: string;
  prazos: Record<string, string> | null;
  etapa: string;
  status: string;
  responsavel: string | null;
  livros: string[] | null;
  legenda: string | null;
  hashtags: string[] | null;
  blocos: Bloco[] | null;
  checklist: ItemChecklist[] | null;
  google_event_id: string | null;
  atualizado_em?: string;
  atualizado_por?: string | null;
  atualizado_por_nome?: string | null;
};

type Pendencia =
  | { tipo: "upsert_postagem"; id: string; postagem: Postagem }
  | { tipo: "delete_postagem"; id: string }
  | { tipo: "upsert_etapa"; id: EtapaId; nome: string; ordem: number };

const exemplo = (): EstadoConteudo => ({
  versao: VERSAO_ESQUEMA,
  etapas: ETAPAS_PADRAO.map((e) => ({ ...e })),
  postagens: postagensExemplo(),
});

const SEMENTE = exemplo();
const ESTADO_VAZIO_REMOTO: EstadoConteudo = {
  versao: VERSAO_ESQUEMA,
  etapas: ETAPAS_PADRAO.map((e) => ({ ...e })),
  postagens: [],
};
const EQUIPE_VAZIA: string[] = [];

let estado: EstadoConteudo = supabaseConfigurado() ? ESTADO_VAZIO_REMOTO : SEMENTE;
let sincronizacao: EstadoSincronizacao = {
  status: supabaseConfigurado() ? "carregando" : "salvo",
};
let equipe: string[] = EQUIPE_VAZIA;

let carregadoLocal = false;
let iniciouRemoto = false;
let carregandoRemoto = false;
let meuUserId: string | null = null;
let meuNome = "Equipe";
let timerAvisoRemoto: number | null = null;

const ouvintes = new Set<() => void>();
const ouvintesSync = new Set<() => void>();
const ouvintesEquipe = new Set<() => void>();
const debounces = new Map<string, number>();
const camposEmDigitacao = new Map<string, Set<keyof Postagem>>();
const CAMPOS_TEXTO_DEBOUNCE = new Set<keyof Postagem>([
  "titulo",
  "legenda",
  "blocos",
  "hashtags",
  "responsavel",
  "formato",
  "prazos",
]);

function valido(d: unknown): d is EstadoConteudo {
  const e = d as EstadoConteudo;
  return !!e && e.versao === VERSAO_ESQUEMA && Array.isArray(e.postagens) && Array.isArray(e.etapas);
}

function avisar() {
  ouvintes.forEach((f) => f());
}

function avisarSync() {
  ouvintesSync.forEach((f) => f());
}

function avisarEquipe() {
  ouvintesEquipe.forEach((f) => f());
}

function definirSync(prox: Partial<EstadoSincronizacao>) {
  sincronizacao = { ...sincronizacao, ...prox };
  avisarSync();
}

function mostrarAvisoRemoto(nome: string) {
  if (typeof window === "undefined") return;
  if (timerAvisoRemoto) window.clearTimeout(timerAvisoRemoto);
  definirSync({ remoto: `Atualizado por ${nome} agora há pouco.` });
  timerAvisoRemoto = window.setTimeout(() => {
    definirSync({ remoto: undefined });
  }, 5000);
}

function salvarLocal() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch {
    // Modo privado ou sem espaço: segue em memória.
  }
}

function carregarLocal() {
  if (carregadoLocal || typeof window === "undefined") return;
  carregadoLocal = true;
  if (supabaseConfigurado()) return;
  try {
    const bruto = window.localStorage.getItem(CHAVE);
    if (bruto) {
      const d = JSON.parse(bruto);
      if (valido(d)) estado = d;
    }
  } catch {
    // Segue com o exemplo.
  }
}

function deBancoParaPostagem(row: PostagemBanco): Postagem {
  return {
    id: row.id,
    titulo: row.titulo ?? "",
    redes: (Array.isArray(row.redes) && row.redes.length ? row.redes : ["ig-reels"]) as RedeId[],
    formato: row.formato ?? "Vídeo 9:16 · até 60 s",
    publicacao: row.publicacao,
    prazos: (row.prazos ?? {}) as Partial<Record<EtapaId, string>>,
    etapa: (row.etapa ?? "ideia") as EtapaId,
    status: (row.status ?? "em-dia") as StatusPostagem,
    responsavel: row.responsavel ?? undefined,
    livros: Array.isArray(row.livros) ? row.livros : [],
    legenda: row.legenda ?? "",
    hashtags: Array.isArray(row.hashtags) ? row.hashtags : [],
    blocos: Array.isArray(row.blocos) ? row.blocos : [],
    checklist: Array.isArray(row.checklist) ? row.checklist : [],
    googleEventId: row.google_event_id ?? undefined,
  };
}

function dePostagemParaBanco(p: Postagem): PostagemBanco {
  return {
    id: p.id,
    titulo: p.titulo,
    redes: p.redes,
    formato: p.formato,
    publicacao: p.publicacao,
    prazos: p.prazos,
    etapa: p.etapa,
    status: p.status,
    responsavel: p.responsavel ?? null,
    livros: p.livros,
    legenda: p.legenda,
    hashtags: p.hashtags,
    blocos: p.blocos,
    checklist: p.checklist,
    google_event_id: p.googleEventId ?? null,
    atualizado_por: meuUserId,
    atualizado_por_nome: meuNome,
  };
}

function lerPendentes(): Pendencia[] {
  if (typeof window === "undefined") return [];
  try {
    const bruto = window.localStorage.getItem(CHAVE_PENDENTES);
    const lista = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(lista) ? (lista as Pendencia[]) : [];
  } catch {
    return [];
  }
}

function gravarPendentes(lista: Pendencia[]) {
  if (typeof window === "undefined") return;
  try {
    if (lista.length === 0) {
      window.localStorage.removeItem(CHAVE_PENDENTES);
    } else {
      window.localStorage.setItem(CHAVE_PENDENTES, JSON.stringify(lista));
    }
  } catch {
    // Ignora falha de localStorage.
  }
}

function enfileirarPendencia(nova: Pendencia) {
  const atuais = lerPendentes().filter((p) => !(p.tipo === nova.tipo && p.id === nova.id));
  if (nova.tipo === "delete_postagem") {
    const filtrados = atuais.filter((p) => !(p.tipo === "upsert_postagem" && p.id === nova.id));
    gravarPendentes([...filtrados, nova]);
    return;
  }
  if (nova.tipo === "upsert_postagem") {
    const filtrados = atuais.filter((p) => !(p.tipo === "delete_postagem" && p.id === nova.id));
    gravarPendentes([...filtrados, nova]);
    return;
  }
  gravarPendentes([...atuais, nova]);
}

function removerPendencia(tipo: Pendencia["tipo"], id: string) {
  const restantes = lerPendentes().filter((p) => !(p.tipo === tipo && p.id === id));
  gravarPendentes(restantes);
}

function classificarErroBanco(err: unknown): StatusSincronizacao {
  if (typeof navigator !== "undefined" && !navigator.onLine) return "offline";
  const msg = String((err as { message?: string } | null)?.message ?? err ?? "").toLowerCase();
  const status = (err as { status?: number } | null)?.status;
  if (status === 503 || status === 504 || msg.includes("timeout") || msg.includes("503") || msg.includes("504")) {
    return "pausado";
  }
  return "offline";
}

async function executarPendencia(p: Pendencia): Promise<boolean> {
  const supabase = obterClienteNavegador();
  if (!supabase) return false;

  if (p.tipo === "upsert_postagem") {
    const { error } = await supabase.from("postagens").upsert(dePostagemParaBanco(p.postagem), { onConflict: "id" });
    if (error) throw error;
    return true;
  }
  if (p.tipo === "delete_postagem") {
    const { error } = await supabase.from("postagens").delete().eq("id", p.id);
    if (error) throw error;
    return true;
  }
  if (p.tipo === "upsert_etapa") {
    const { error } = await supabase
      .from("etapas_conteudo")
      .upsert({ id: p.id, nome: p.nome, ordem: p.ordem }, { onConflict: "id" });
    if (error) throw error;
    return true;
  }
  return false;
}

export async function tentarReenviarConteudo(): Promise<void> {
  if (!supabaseConfigurado()) return;
  const fila = lerPendentes();
  if (fila.length === 0) {
    if (sincronizacao.status !== "carregando") definirSync({ status: "salvo", erro: undefined });
    return;
  }

  definirSync({ status: "salvando", erro: undefined });
  for (const item of fila) {
    try {
      await executarPendencia(item);
      removerPendencia(item.tipo, item.id);
    } catch (err) {
      const tipoErro = classificarErroBanco(err);
      definirSync({
        status: tipoErro,
        erro:
          tipoErro === "pausado"
            ? "O banco de dados está acordando. Aguarde alguns segundos e tente de novo."
            : "Sem conexão. Suas alterações serão salvas assim que a internet voltar.",
      });
      return;
    }
  }
  definirSync({ status: debounces.size > 0 ? "salvando" : "salvo", erro: undefined });
}

async function persistirAgora(p: Pendencia) {
  if (!supabaseConfigurado()) return;
  definirSync({ status: "salvando", erro: undefined });
  try {
    await executarPendencia(p);
    removerPendencia(p.tipo, p.id);
    const temMais = debounces.size > 0 || lerPendentes().length > 0;
    definirSync({ status: temMais ? "salvando" : "salvo", erro: undefined });
  } catch (err) {
    enfileirarPendencia(p);
    const tipoErro = classificarErroBanco(err);
    definirSync({
      status: tipoErro,
      erro:
        tipoErro === "pausado"
          ? "O banco de dados está acordando. Aguarde alguns segundos e tente de novo."
          : "Sem conexão. Suas alterações serão salvas assim que a internet voltar.",
    });
  }
}

async function identificarUsuario() {
  const supabase = obterClienteNavegador();
  if (!supabase) return;
  const { data } = await supabase.auth.getUser();
  const user = data?.user;
  if (!user) return;
  meuUserId = user.id;
  const { data: perfil } = await supabase.from("perfis").select("nome").eq("id", user.id).maybeSingle();
  if (perfil?.nome) {
    meuNome = perfil.nome;
  } else if (typeof user.user_metadata?.nome === "string" && user.user_metadata.nome.trim()) {
    meuNome = user.user_metadata.nome.trim();
  } else if (user.email) {
    meuNome = user.email.split("@")[0];
  }
}

export async function recarregarConteudo(): Promise<void> {
  if (!supabaseConfigurado() || carregandoRemoto) return;
  const supabase = obterClienteNavegador();
  if (!supabase) return;

  carregandoRemoto = true;
  if (estado.postagens.length === 0) {
    definirSync({ status: "carregando", erro: undefined });
  }

  try {
    await identificarUsuario();
    const [resEtapas, resPostagens, resPerfis] = await Promise.all([
      supabase.from("etapas_conteudo").select("id, nome, ordem").order("ordem", { ascending: true }),
      supabase.from("postagens").select("*").order("publicacao", { ascending: true }),
      supabase.from("perfis").select("nome").order("nome", { ascending: true }),
    ]);

    if (resEtapas.error) throw resEtapas.error;
    if (resPostagens.error) throw resPostagens.error;

    if (!resPerfis.error && Array.isArray(resPerfis.data)) {
      const listaPerfis = resPerfis.data as Array<{ nome?: string | null }>;
      const nomes = Array.from(
        new Set<string>(
          listaPerfis
            .map((r) => (typeof r.nome === "string" ? r.nome.trim() : ""))
            .filter(Boolean),
        ),
      );
      if (nomes.join("\0") !== equipe.join("\0")) {
        equipe = nomes.length > 0 ? nomes : EQUIPE_VAZIA;
        avisarEquipe();
      }
    }

    const etapasBanco: Etapa[] =
      resEtapas.data && resEtapas.data.length > 0
        ? resEtapas.data.map((r: { id: string; nome: string }) => ({
            id: r.id as EtapaId,
            nome: r.nome,
          }))
        : ETAPAS_PADRAO.map((e) => ({ ...e }));

    const postagensBanco = (resPostagens.data ?? []).map((r: PostagemBanco) => deBancoParaPostagem(r));
    estado = {
      versao: VERSAO_ESQUEMA,
      etapas: etapasBanco,
      postagens: postagensBanco,
    };
    salvarLocal();
    avisar();
    await tentarReenviarConteudo();
    if (lerPendentes().length === 0 && debounces.size === 0) {
      definirSync({ status: "salvo", erro: undefined });
    }
  } catch (err) {
    const tipoErro = classificarErroBanco(err);
    definirSync({
      status: tipoErro,
      erro:
        tipoErro === "pausado"
          ? "O banco de dados está acordando. Aguarde alguns segundos e tente de novo."
          : "Não consegui carregar as postagens agora. Confira sua conexão.",
    });
  } finally {
    carregandoRemoto = false;
  }
}

function aplicarPostagemRealtime(row: PostagemBanco) {
  const recebida = deBancoParaPostagem(row);
  const editandoLocalmente = debounces.has(recebida.id);
  const camposDigitados = camposEmDigitacao.get(recebida.id);

  estado = {
    ...estado,
    postagens: (() => {
      const existe = estado.postagens.some((p) => p.id === recebida.id);
      if (!existe) return [...estado.postagens, recebida];
      return estado.postagens.map((atual) => {
        if (atual.id !== recebida.id) return atual;
        if (!editandoLocalmente || !camposDigitados) return recebida;
        // Preserva o campo de texto que está em debounce local e mescla o restante.
        const mesclada: Postagem = { ...recebida };
        for (const campo of camposDigitados) {
          (mesclada as Record<string, unknown>)[campo] = (atual as Record<string, unknown>)[campo];
        }
        return mesclada;
      });
    })(),
  };

  salvarLocal();
  avisar();

  if (row.atualizado_por && row.atualizado_por !== meuUserId) {
    mostrarAvisoRemoto(row.atualizado_por_nome || "Equipe");
  }
}

function iniciarSupabaseRealtime() {
  if (iniciouRemoto || typeof window === "undefined" || !supabaseConfigurado()) return;
  const supabase = obterClienteNavegador();
  if (!supabase) return;
  iniciouRemoto = true;

  void recarregarConteudo();

  supabase
    .channel("sebolinhas:conteudo")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "postagens" },
      (payload: { eventType: string; old: unknown; new: unknown }) => {
        if (payload.eventType === "DELETE") {
          const antigo = payload.old as { id?: string } | null;
          if (!antigo?.id) return;
          estado = { ...estado, postagens: estado.postagens.filter((p) => p.id !== antigo.id) };
          salvarLocal();
          avisar();
          return;
        }
        const novo = payload.new as PostagemBanco | null;
        if (novo?.id) aplicarPostagemRealtime(novo);
      },
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "etapas_conteudo" },
      (payload: { new: unknown }) => {
        const row = payload.new as { id?: string; nome?: string } | null;
        if (!row?.id || !row.nome) return;
        estado = {
          ...estado,
          etapas: estado.etapas.map((e) => (e.id === row.id ? { ...e, nome: row.nome! } : e)),
        };
        salvarLocal();
        avisar();
      },
    )
    .subscribe();

  window.addEventListener("online", () => {
    void tentarReenviarConteudo();
  });
}

function mudar(fn: (e: EstadoConteudo) => EstadoConteudo) {
  carregarLocal();
  estado = fn(estado);
  salvarLocal();
  avisar();
}

function agendarOuSalvarPostagem(id: string, imediato: boolean, campos?: (keyof Postagem)[]) {
  if (!supabaseConfigurado()) return;
  const postagem = estado.postagens.find((p) => p.id === id);
  if (!postagem) return;

  if (imediato) {
    const t = debounces.get(id);
    if (t) {
      window.clearTimeout(t);
      debounces.delete(id);
      camposEmDigitacao.delete(id);
    }
    void persistirAgora({ tipo: "upsert_postagem", id, postagem });
    return;
  }

  if (campos?.length) {
    const atualSet = camposEmDigitacao.get(id) ?? new Set<keyof Postagem>();
    campos.forEach((c) => atualSet.add(c));
    camposEmDigitacao.set(id, atualSet);
  }

  const anterior = debounces.get(id);
  if (anterior) window.clearTimeout(anterior);
  definirSync({ status: "salvando", erro: undefined });

  const timer = window.setTimeout(() => {
    debounces.delete(id);
    camposEmDigitacao.delete(id);
    const maisAtual = estado.postagens.find((p) => p.id === id);
    if (maisAtual) {
      void persistirAgora({ tipo: "upsert_postagem", id, postagem: maisAtual });
    }
  }, 450);

  debounces.set(id, timer);
}

function assinar(f: () => void) {
  ouvintes.add(f);
  iniciarSupabaseRealtime();

  const aoArmazenar = (ev: StorageEvent) => {
    if (supabaseConfigurado() || ev.key !== CHAVE || !ev.newValue) return;
    try {
      const d = JSON.parse(ev.newValue);
      if (valido(d)) {
        estado = d;
        avisar();
      }
    } catch {}
  };
  window.addEventListener("storage", aoArmazenar);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", aoArmazenar);
  };
}

function assinarSync(f: () => void) {
  ouvintesSync.add(f);
  return () => {
    ouvintesSync.delete(f);
  };
}

function assinarEquipe(f: () => void) {
  ouvintesEquipe.add(f);
  iniciarSupabaseRealtime();
  return () => {
    ouvintesEquipe.delete(f);
  };
}

const SERVIDOR_CONT: EstadoConteudo = supabaseConfigurado() ? ESTADO_VAZIO_REMOTO : SEMENTE;
const SERVIDOR_SYNC: EstadoSincronizacao = {
  status: supabaseConfigurado() ? "carregando" : "salvo",
};

export function useConteudo() {
  return useSyncExternalStore(
    assinar,
    () => {
      carregarLocal();
      return estado;
    },
    () => SERVIDOR_CONT,
  );
}

export function useStatusSincronizacao(): EstadoSincronizacao {
  return useSyncExternalStore(
    assinarSync,
    () => sincronizacao,
    () => SERVIDOR_SYNC,
  );
}

export function useEquipe(): string[] {
  return useSyncExternalStore(
    assinarEquipe,
    () => equipe,
    () => EQUIPE_VAZIA,
  );
}

export const novoId = (prefixo: string) =>
  `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const trocar = (id: string, fn: (p: Postagem) => Postagem) =>
  mudar((e) => ({ ...e, postagens: e.postagens.map((p) => (p.id === id ? fn(p) : p)) }));

export const acoes = {
  atualizar(id: string, patch: Partial<Postagem>) {
    trocar(id, (p) => ({ ...p, ...patch }));
    const chaves = Object.keys(patch) as (keyof Postagem)[];
    const somenteTexto = chaves.length > 0 && chaves.every((c) => CAMPOS_TEXTO_DEBOUNCE.has(c));
    agendarOuSalvarPostagem(id, !somenteTexto, chaves);
  },

  /** Muda o dia da publicação mantendo o horário. */
  moverData(id: string, dia: string) {
    trocar(id, (p) =>
      diaDe(p.publicacao) === dia ? p : { ...p, publicacao: `${dia}T${horaDe(p.publicacao) || "18:00"}` },
    );
    agendarOuSalvarPostagem(id, true);
  },

  moverEtapa(id: string, etapa: EtapaId) {
    trocar(id, (p) =>
      p.etapa === etapa
        ? p
        : { ...p, etapa, status: etapa === "publicado" && p.status === "alteracoes" ? "em-dia" : p.status },
    );
    agendarOuSalvarPostagem(id, true);
  },

  criar(dados: Partial<Postagem> = {}): string {
    const id = novoId("p");
    const nova: Postagem = {
      id,
      titulo: "",
      redes: ["ig-reels"],
      formato: "Vídeo 9:16 · até 60 s",
      publicacao: "2026-12-31T18:00",
      prazos: {},
      etapa: "ideia",
      status: "em-dia",
      livros: [],
      legenda: "",
      hashtags: [],
      blocos: [{ id: novoId("b"), tipo: "texto", texto: "" }],
      checklist: [
        { id: novoId("c"), texto: "Roteiro aprovado", feito: false },
        { id: novoId("c"), texto: "Bruto gravado", feito: false },
        { id: novoId("c"), texto: "Render final", feito: false },
      ],
      ...dados,
    };
    mudar((e) => ({ ...e, postagens: [...e.postagens, nova] }));
    agendarOuSalvarPostagem(id, true);
    return id;
  },

  excluir(id: string) {
    const t = debounces.get(id);
    if (t) {
      window.clearTimeout(t);
      debounces.delete(id);
      camposEmDigitacao.delete(id);
    }
    mudar((e) => ({ ...e, postagens: e.postagens.filter((p) => p.id !== id) }));
    if (supabaseConfigurado()) {
      void persistirAgora({ tipo: "delete_postagem", id });
    }
  },

  /** Devolve uma postagem excluída (para o "Desfazer"). */
  reinserir(p: Postagem) {
    mudar((e) => ({ ...e, postagens: [...e.postagens.filter((x) => x.id !== p.id), p] }));
    agendarOuSalvarPostagem(p.id, true);
  },

  renomearEtapa(id: EtapaId, nome: string) {
    const limpo = nome.trim();
    if (!limpo) return;
    let ordem = 1;
    mudar((e) => ({
      ...e,
      etapas: e.etapas.map((x, idx) => {
        if (x.id === id) {
          ordem = idx + 1;
          return { ...x, nome: limpo };
        }
        return x;
      }),
    }));
    if (supabaseConfigurado()) {
      void persistirAgora({ tipo: "upsert_etapa", id, nome: limpo, ordem });
    }
  },

  restaurarExemplo() {
    if (supabaseConfigurado()) {
      void recarregarConteudo();
      return;
    }
    mudar(() => exemplo());
  },
};

export const lerEstado = () => {
  carregarLocal();
  return estado;
};
