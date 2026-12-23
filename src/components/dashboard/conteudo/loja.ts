"use client";

import { useSyncExternalStore } from "react";
import {
  ETAPAS_PADRAO,
  diaDe,
  horaDe,
  postagensExemplo,
  type Etapa,
  type EtapaId,
  type Postagem,
} from "@/data/conteudo";
import { obterClienteNavegador } from "@/lib/supabase/cliente";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { comLimite, comStatus, foiRecusado } from "@/lib/acervo/limite";
import { isoDe } from "./datas";
import {
  colunasDaLinha,
  conciliar,
  igual,
  linhaParaPostagem,
  mesclarPrazos,
  postagemParaColunas,
  type Coluna,
  type LinhaPostagem,
  type Mudancas,
} from "./mesclar";

export const VERSAO_ESQUEMA = 1;
const CHAVE = "sebolinhas:conteudo";
/** Formato antigo, com a postagem inteira. Só é lido, para não perder o que ficou sem enviar. */
const CHAVE_PENDENTES_ANTIGA = "sebolinhas:conteudo:pendentes";
const CHAVE_PENDENTES = "sebolinhas:conteudo:pendentes:v2";

export type EstadoConteudo = {
  versao: number;
  etapas: Etapa[];
  postagens: Postagem[];
};

export type StatusSincronizacao = "carregando" | "salvo" | "salvando" | "offline" | "pausado" | "recusado" | "conflito";

export type EstadoSincronizacao = {
  status: StatusSincronizacao;
  /** As postagens já vieram do banco ao menos uma vez. Antes disso, não dá para dizer que uma não existe. */
  carregou?: boolean;
  remoto?: string;
  erro?: string;
};

/**
 * O que ainda não chegou ao banco: só os campos que esta aba mudou, com o valor que estava lá quando a
 * mudança começou (`base`). `conflito` guarda o valor atual dos campos que outra pessoa também mudou:
 * eles esperam a escolha, e o resto é gravado normalmente.
 */
type PendenciaPostagem = {
  tipo: "postagem";
  id: string;
  aba: string;
  /** Título de quando a mudança começou, para dizer de qual postagem se trata se ela for excluída. */
  titulo?: string;
  nova?: boolean;
  base: Mudancas;
  mudancas: Mudancas;
  tentado?: Mudancas;
  conflito?: Mudancas;
  /** Alguém excluiu a postagem enquanto havia mudanças a gravar: como ela era, para poder recriar. */
  excluida?: Mudancas;
};
type PendenciaExclusao = {
  tipo: "excluir";
  id: string;
  aba: string;
  titulo: string;
  /** Versão que a pessoa via ao excluir. Se mudou depois, pergunta antes. */
  versao?: string;
  confirmar?: boolean;
  /** Mudanças que estavam por gravar, para o "Desfazer". */
  guardada?: PendenciaPostagem;
};
type PendenciaEtapa = {
  tipo: "etapa";
  id: string;
  aba: string;
  nome: string;
  ordem: number;
  base?: string;
  conflito?: string;
};
type Pendencia = PendenciaPostagem | PendenciaExclusao | PendenciaEtapa;

export type Conflito =
  | { tipo: "campo"; id: string; titulo: string; coluna: Coluna; atual: Mudancas; minha: Mudancas }
  | { tipo: "excluida"; id: string; titulo: string; minha: Mudancas }
  | { tipo: "excluir"; id: string; titulo: string }
  | { tipo: "etapa"; id: string; atual: string; minha: string };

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
  carregou: !supabaseConfigurado(),
};
let equipe: string[] = EQUIPE_VAZIA;

let carregadoLocal = false;
let iniciouRemoto = false;
let carregandoRemoto = false;
let meuUserId: string | null = null;
let meuNome = "Equipe";
let timerAvisoRemoto: number | null = null;

/** Postagens como estão no banco, sem o que esta aba ainda não enviou. */
const servidor = new Map<string, LinhaPostagem>();
/** Postagens que mudaram durante um carregamento: o que chegou agora é mais novo que a lista pedida. */
let tocadasNaCarga = new Set<string>();
/** Cada aba cuida só das próprias pendências; as de uma aba fechada passam para outra (veja adotar). */
const ABA = Math.random().toString(36).slice(2);
let fila: Pendencia[] = [];
const SEM_CONFLITOS: Conflito[] = [];
let conflitos: Conflito[] = SEM_CONFLITOS;
let enviando = false;
let enviarDeNovo = false;
let emEnvio: Pendencia | null = null;
let jaConectou = false;

const ouvintes = new Set<() => void>();
const ouvintesSync = new Set<() => void>();
const ouvintesEquipe = new Set<() => void>();
const debounces = new Map<string, number>();
const CAMPOS_TEXTO_DEBOUNCE = new Set<keyof Postagem>([
  "titulo",
  "legenda",
  "blocos",
  "hashtags",
  "responsavel",
  "formato",
  "prazos",
  "checklist",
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

// ---------- Pendências ----------

function lerGuardadas(): Pendencia[] {
  if (typeof window === "undefined") return [];
  try {
    const lista = JSON.parse(window.localStorage.getItem(CHAVE_PENDENTES) ?? "[]");
    return Array.isArray(lista) ? (lista as Pendencia[]) : [];
  } catch {
    return [];
  }
}

function guardar(lista: Pendencia[]) {
  try {
    if (lista.length === 0) window.localStorage.removeItem(CHAVE_PENDENTES);
    else window.localStorage.setItem(CHAVE_PENDENTES, JSON.stringify(lista));
  } catch {
    // Modo privado ou sem espaço: segue em memória.
  }
}

/** Grava a fila desta aba no navegador (sem tocar nas outras) e refaz a lista de conflitos. */
function filaMudou() {
  guardar([...lerGuardadas().filter((p) => p.aba !== ABA), ...fila]);
  const lista = fila.flatMap<Conflito>((p) => {
    if (p.tipo === "etapa") {
      return p.conflito === undefined ? [] : [{ tipo: "etapa", id: p.id, atual: p.conflito, minha: p.nome }];
    }
    if (p.tipo === "excluir") return p.confirmar ? [{ tipo: "excluir", id: p.id, titulo: p.titulo }] : [];
    const titulo = p.mudancas.titulo ?? p.excluida?.titulo ?? servidor.get(p.id)?.titulo ?? p.titulo ?? "";
    if (p.excluida) return [{ tipo: "excluida", id: p.id, titulo, minha: p.mudancas }];
    return (Object.keys(p.conflito ?? {}) as Coluna[]).map((coluna) => ({
      tipo: "campo",
      id: p.id,
      titulo,
      coluna,
      atual: p.conflito!,
      minha: p.mudancas,
    }));
  });
  conflitos = lista.length > 0 ? lista : SEM_CONFLITOS;
}

function tirarDaFila(p: Pendencia) {
  fila = fila.filter((x) => x !== p);
}

const pendenciaDa = (id: string) =>
  fila.find((p): p is PendenciaPostagem => p.tipo === "postagem" && p.id === id);

/** Refaz a postagem da tela: o que está no banco, com o que esta aba ainda não enviou por cima. */
function recompor(id: string) {
  const linha = servidor.get(id);
  const p = pendenciaDa(id);
  const excluindo = fila.some((x) => x.tipo === "excluir" && x.id === id && !x.confirmar);
  const existe = !excluindo && (!!linha || !!p?.nova);
  const postagem = existe ? linhaParaPostagem({ id, ...linha, ...p?.mudancas }) : null;
  const naTela = estado.postagens.some((x) => x.id === id);
  estado = {
    ...estado,
    postagens: !postagem
      ? estado.postagens.filter((x) => x.id !== id)
      : naTela
        ? estado.postagens.map((x) => (x.id === id ? postagem : x))
        : [...estado.postagens, postagem],
  };
}

/** Uma postagem chegou do banco (lista, tempo real ou resposta de gravação). */
function receberLinha(linha: LinhaPostagem) {
  const conhecida = servidor.get(linha.id);
  // O tempo real pode entregar uma versão que já ficou para trás.
  if (Date.parse(linha.atualizado_em ?? "") < Date.parse(conhecida?.atualizado_em ?? "")) return;
  if (carregandoRemoto) tocadasNaCarga.add(linha.id);
  servidor.set(linha.id, linha);
  const p = pendenciaDa(linha.id);
  if (p?.conflito) {
    const atual = colunasDaLinha(linha);
    for (const c of Object.keys(p.conflito) as Coluna[]) Object.assign(p.conflito, { [c]: atual[c] });
  }
  recompor(linha.id);
}

/** Sumiu do banco. Se esta aba ainda tinha mudanças por gravar, elas ficam guardadas até a escolha. */
function marcarExcluida(id: string) {
  const linha = servidor.get(id);
  const p = pendenciaDa(id);
  if (p && !p.nova) p.excluida ??= linha ? colunasDaLinha(linha) : {};
  servidor.delete(id);
  recompor(id);
}

/** Anota o que a pessoa acabou de mudar na postagem. Devolve false se nada mudou de fato. */
function anotarMudancas(antes: Postagem, depois: Postagem): boolean {
  const de = postagemParaColunas(antes);
  const para = postagemParaColunas(depois);
  const colunas = (Object.keys(para) as Coluna[]).filter((c) => !igual(de[c], para[c]));
  if (colunas.length === 0) return false;
  let p = pendenciaDa(depois.id);
  if (!p) {
    p = { tipo: "postagem", id: depois.id, aba: ABA, titulo: antes.titulo, base: {}, mudancas: {} };
    fila = [...fila, p];
  }
  for (const c of colunas) {
    if (!p.nova && !(c in p.mudancas)) Object.assign(p.base, { [c]: de[c] });
    Object.assign(p.mudancas, { [c]: para[c] });
  }
  filaMudou();
  return true;
}

/** Pendência do formato antigo: tem a postagem inteira e não diz o que mudou, então vai sem `base`. */
function converterAntiga(a: Record<string, unknown>): Pendencia | null {
  const id = String(a.id ?? "");
  if (!id) return null;
  if (a.tipo === "delete_postagem") return { tipo: "excluir", id, aba: ABA, titulo: "" };
  if (a.tipo === "upsert_etapa") return { tipo: "etapa", id, aba: ABA, nome: String(a.nome ?? ""), ordem: Number(a.ordem) || 1 };
  if (a.tipo !== "upsert_postagem" || !a.postagem) return null;
  return { tipo: "postagem", id, aba: ABA, nova: true, base: {}, mudancas: postagemParaColunas(a.postagem as Postagem) };
}

const travaDaAba = (aba: string) => `sebolinhas:conteudo:aba:${aba}`;
const abasEsperadas = new Set<string>();

/** Assume as pendências de abas que já fecharam e as do formato antigo. */
function adotar() {
  try {
    const antigas = JSON.parse(window.localStorage.getItem(CHAVE_PENDENTES_ANTIGA) ?? "[]");
    if (Array.isArray(antigas) && antigas.length > 0) {
      const espera = antigas.filter((a) => fila.some((x) => x.id === a?.id));
      const novas = antigas
        .filter((a) => !espera.includes(a))
        .map(converterAntiga)
        .filter((p) => p !== null);
      fila = [...fila, ...novas];
      filaMudou();
      if (espera.length === 0) window.localStorage.removeItem(CHAVE_PENDENTES_ANTIGA);
      else window.localStorage.setItem(CHAVE_PENDENTES_ANTIGA, JSON.stringify(espera));
      novas.forEach((p) => recompor(p.id));
      avisar();
    }
  } catch {
    // Sem armazenamento ou conteúdo ilegível: nada a assumir.
  }

  for (const aba of new Set(lerGuardadas().map((p) => p.aba))) {
    if (aba === ABA || abasEsperadas.has(aba)) continue;
    abasEsperadas.add(aba);
    const assumir = () => {
      abasEsperadas.delete(aba);
      const todas = lerGuardadas();
      // Se esta aba já mexe na mesma postagem, a pendência espera a vez dela.
      const livres = todas.filter((p) => p.aba === aba && !fila.some((x) => x.id === p.id));
      if (livres.length === 0) return;
      guardar(todas.filter((p) => !livres.includes(p)));
      fila = [...fila, ...livres.map((p) => ({ ...p, aba: ABA }))];
      filaMudou();
      livres.forEach((p) => recompor(p.id));
      avisar();
      void enviarFila();
    };
    // A trava só é entregue quando a outra aba fecha.
    if (navigator.locks) void navigator.locks.request(travaDaAba(aba), assumir).catch(() => abasEsperadas.delete(aba));
    else assumir();
  }
}

function classificarErroBanco(err: unknown): StatusSincronizacao {
  if (typeof navigator !== "undefined" && !navigator.onLine) return "offline";
  const msg = String((err as { message?: string } | null)?.message ?? err ?? "").toLowerCase();
  const status = (err as { status?: number } | null)?.status;
  if (status === 503 || status === 504 || msg.includes("timeout") || msg.includes("503") || msg.includes("504")) {
    return "pausado";
  }
  if (foiRecusado(err)) return "recusado";
  return "offline";
}

type Cliente = NonNullable<ReturnType<typeof obterClienteNavegador>>;

const autoria = () => ({ atualizado_por: meuUserId, atualizado_por_nome: meuNome });

/** Depois de gravar: tira da pendência o que foi enviado e mantém o que a pessoa mudou nesse meio-tempo. */
function confirmarEnvio(p: PendenciaPostagem, enviadas: Mudancas, linha: LinhaPostagem, versaoLida?: string) {
  const agora = colunasDaLinha(linha);
  for (const c of Object.keys(enviadas) as Coluna[]) {
    if (igual(p.mudancas[c], enviadas[c])) {
      delete p.mudancas[c];
      delete p.base[c];
      continue;
    }
    if (c === "prazos") {
      const junto = mesclarPrazos(enviadas.prazos!, p.mudancas.prazos!, agora.prazos);
      if (junto) p.mudancas.prazos = junto;
    }
    Object.assign(p.base, { [c]: agora[c] });
  }
  delete p.nova;
  delete p.tentado;
  if (Object.keys(p.mudancas).length === 0) tirarDaFila(p);
  // Excluída enquanto a gravação ia: a versão nova é minha, não de outra pessoa.
  for (const x of fila) {
    if (x.tipo === "excluir" && x.id === p.id && x.versao === versaoLida) x.versao = linha.atualizado_em;
  }
  receberLinha(linha);
}

async function enviarPostagem(supabase: Cliente, p: PendenciaPostagem, sinal: AbortSignal): Promise<void> {
  if (p.excluida) return;
  // Se a postagem mudar entre a leitura e a gravação, nada é gravado: lê e confere de novo.
  for (let tentativa = 0; tentativa < 5; tentativa += 1) {
    const lido = await supabase.from("postagens").select("*").eq("id", p.id).abortSignal(sinal).maybeSingle().retry(false);
    if (lido.error) throw comStatus(lido.error, lido.status);
    const linha = lido.data as LinhaPostagem | null;
    const enviadas: Mudancas = { ...p.mudancas };

    if (!linha) {
      if (!p.nova) {
        marcarExcluida(p.id);
        return;
      }
      p.tentado = enviadas;
      filaMudou();
      const { data, error, status } = await supabase
        .from("postagens")
        .insert({ id: p.id, ...enviadas, ...autoria() })
        .select("*")
        .abortSignal(sinal);
      // Já existe: foi gravada por um envio que ficou sem resposta. Confere na próxima volta.
      if (error?.code === "23505") continue;
      if (error) throw comStatus(error, status);
      confirmarEnvio(p, enviadas, (data as LinhaPostagem[])[0]);
      return;
    }

    receberLinha(linha);
    const { gravar, conflito } = conciliar(p, colunasDaLinha(linha));
    const emConflito = Object.keys(conflito) as Coluna[];
    if (emConflito.length > 0) p.conflito = conflito;
    else delete p.conflito;
    for (const c of emConflito) delete enviadas[c];
    if (Object.keys(gravar).length === 0) {
      confirmarEnvio(p, enviadas, linha, linha.atualizado_em);
      return;
    }
    p.tentado = { ...p.tentado, ...gravar };
    filaMudou();
    let gravacao = supabase.from("postagens").update({ ...gravar, ...autoria() }).eq("id", p.id);
    if (linha.atualizado_em) gravacao = gravacao.eq("atualizado_em", linha.atualizado_em);
    const { data, error, status } = await gravacao.select("*").abortSignal(sinal);
    if (error) throw comStatus(error, status);
    if (data?.length) {
      confirmarEnvio(p, enviadas, data[0] as LinhaPostagem, linha.atualizado_em);
      return;
    }
  }
  throw new Error("A postagem mudou várias vezes seguidas.");
}

async function enviarExclusao(supabase: Cliente, p: PendenciaExclusao, sinal: AbortSignal): Promise<void> {
  if (p.confirmar) return;
  // Só exclui a versão que a pessoa viu. Se a postagem mudar neste instante, nada sai: lê e confere de novo.
  for (let tentativa = 0; tentativa < 5; tentativa += 1) {
    const lido = await supabase.from("postagens").select("*").eq("id", p.id).abortSignal(sinal).maybeSingle().retry(false);
    if (lido.error) throw comStatus(lido.error, lido.status);
    const linha = lido.data as LinhaPostagem | null;
    if (linha && linha.atualizado_em !== p.versao) {
      p.confirmar = true;
      p.titulo = linha.titulo || p.titulo;
      receberLinha(linha);
      return;
    }
    if (linha) {
      let exclusao = supabase.from("postagens").delete().eq("id", p.id);
      if (linha.atualizado_em) exclusao = exclusao.eq("atualizado_em", linha.atualizado_em);
      const { data, error, status } = await exclusao.select("id").abortSignal(sinal);
      if (error) throw comStatus(error, status);
      if (!data?.length) continue;
    }
    servidor.delete(p.id);
    tirarDaFila(p);
    return;
  }
  throw new Error("A postagem mudou várias vezes seguidas.");
}

async function enviarEtapa(supabase: Cliente, p: PendenciaEtapa, sinal: AbortSignal): Promise<void> {
  if (p.conflito !== undefined) return;
  const lido = await supabase.from("etapas_conteudo").select("nome").eq("id", p.id).abortSignal(sinal).maybeSingle().retry(false);
  if (lido.error) throw comStatus(lido.error, lido.status);
  const atual = (lido.data as { nome: string } | null)?.nome;
  if (atual !== undefined && atual !== p.nome && atual !== p.base) {
    p.conflito = atual;
    return;
  }
  const nome = p.nome;
  if (atual !== nome) {
    const { data, error, status } =
      atual === undefined
        ? await supabase.from("etapas_conteudo").insert({ id: p.id, nome, ordem: p.ordem }).select("id").abortSignal(sinal)
        : await supabase.from("etapas_conteudo").update({ nome }).eq("id", p.id).eq("nome", atual).select("id").abortSignal(sinal);
    if (error) throw comStatus(error, status);
    // Mudou entre a leitura e a gravação: confere de novo na próxima volta.
    if (atual !== undefined && !data?.length) {
      enviarDeNovo = true;
      return;
    }
  }
  if (p.nome === nome) tirarDaFila(p);
  else p.base = nome;
}

function situacaoDaFila(): Partial<EstadoSincronizacao> {
  if (debounces.size > 0) return { status: "salvando", erro: undefined };
  return { status: conflitos.length > 0 ? "conflito" : "salvo", erro: undefined };
}

function avisarFalha(err: unknown) {
  const tipoErro = classificarErroBanco(err);
  definirSync({
    status: tipoErro,
    erro:
      tipoErro === "pausado"
        ? "O banco de dados está acordando. Aguarde alguns segundos e tente de novo."
        : tipoErro === "recusado"
          ? "O banco não aceitou a gravação. Sua sessão pode ter terminado: recarregue a página e, se ela pedir, entre de novo. O que você mudou está guardado neste navegador."
          : "Sem conexão. Suas alterações serão salvas assim que a internet voltar.",
  });
}

/** Envia as pendências desta aba, uma por vez. Chamada durante um envio, faz mais uma volta no fim. */
async function enviarFila(): Promise<void> {
  const supabase = supabaseConfigurado() ? obterClienteNavegador() : null;
  if (!supabase) return;
  if (enviando) {
    enviarDeNovo = true;
    return;
  }
  enviando = true;
  let falha: unknown = null;
  try {
    do {
      enviarDeNovo = false;
      falha = null;
      if (fila.length > 0) definirSync({ status: "salvando", erro: undefined });
      for (const p of [...fila]) {
        if (!fila.includes(p)) continue;
        emEnvio = p;
        try {
          if (!navigator.onLine) throw new Error("Sem conexão.");
          await comLimite((sinal) => {
            if (p.tipo === "postagem") return enviarPostagem(supabase, p, sinal);
            if (p.tipo === "excluir") return enviarExclusao(supabase, p, sinal);
            return enviarEtapa(supabase, p, sinal);
          });
        } catch (err) {
          falha = err;
        }
        emEnvio = null;
        filaMudou();
        avisar();
        // Sem resposta do banco, as próximas também falhariam. Recusa de uma só não segura as outras.
        if (falha && !(falha as { code?: string }).code) break;
      }
    } while (enviarDeNovo);
  } finally {
    enviando = false;
  }
  if (falha) avisarFalha(falha);
  else if (!carregandoRemoto) definirSync(situacaoDaFila());
}

export async function tentarReenviarConteudo(): Promise<void> {
  if (!supabaseConfigurado()) return;
  adotar();
  await enviarFila();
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
  tocadasNaCarga = new Set();
  if (estado.postagens.length === 0) {
    definirSync({ status: "carregando", erro: undefined });
  }

  try {
    const [resEtapas, resPostagens, resPerfis] = await comLimite(async (sinal) => {
      await identificarUsuario();
      return Promise.all([
        supabase.from("etapas_conteudo").select("id, nome, ordem").order("ordem", { ascending: true }).abortSignal(sinal),
        supabase.from("postagens").select("*").order("publicacao", { ascending: true }).abortSignal(sinal),
        supabase.from("perfis").select("nome").order("nome", { ascending: true }).abortSignal(sinal),
      ]);
    });

    if (resEtapas.error) throw comStatus(resEtapas.error, resEtapas.status);
    if (resPostagens.error) throw comStatus(resPostagens.error, resPostagens.status);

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

    const chegaram = new Map(((resPostagens.data ?? []) as LinhaPostagem[]).map((l) => [l.id, l]));
    for (const id of [...servidor.keys()]) if (!chegaram.has(id) && !tocadasNaCarga.has(id)) marcarExcluida(id);
    for (const [id, linha] of chegaram) if (!tocadasNaCarga.has(id)) servidor.set(id, linha);
    const etapasPendentes = new Map(fila.flatMap((p) => (p.tipo === "etapa" ? [[p.id, p.nome] as const] : [])));
    estado = {
      versao: VERSAO_ESQUEMA,
      etapas: etapasBanco.map((e) => ({ ...e, nome: etapasPendentes.get(e.id) ?? e.nome })),
      postagens: [...servidor.values()].map(linhaParaPostagem),
    };
    fila.forEach((p) => p.tipo !== "etapa" && recompor(p.id));
    filaMudou();
    carregandoRemoto = false;
    definirSync({ carregou: true, erro: undefined });
    salvarLocal();
    avisar();
    await tentarReenviarConteudo();
  } catch (err) {
    const tipoErro = classificarErroBanco(err);
    const motivo =
      tipoErro === "pausado"
        ? "Não consegui carregar as postagens: o banco de dados pode estar acordando. Aguarde alguns segundos e tente de novo."
        : tipoErro === "recusado"
          ? "O banco não deixou carregar as postagens. Sua sessão pode ter terminado: recarregue a página e, se ela pedir, entre de novo."
          : "Não consegui carregar as postagens agora. Confira sua conexão.";
    const guardadas = lerGuardadas().length > 0 ? " O que você mudou e ainda não foi enviado está guardado neste navegador." : "";
    definirSync({ status: tipoErro, erro: motivo + guardadas });
  } finally {
    carregandoRemoto = false;
  }
}

function aplicarPostagemRealtime(row: LinhaPostagem) {
  receberLinha(row);
  filaMudou();
  salvarLocal();
  avisar();
  if (pendenciaDa(row.id)?.conflito) void enviarFila();

  if (row.atualizado_por && row.atualizado_por !== meuUserId) {
    mostrarAvisoRemoto(row.atualizado_por_nome || "Equipe");
  }
}

function iniciarSupabaseRealtime() {
  if (iniciouRemoto || typeof window === "undefined" || !supabaseConfigurado()) return;
  const supabase = obterClienteNavegador();
  if (!supabase) return;
  iniciouRemoto = true;

  // Enquanto esta aba viver, a trava avisa as outras que as pendências dela têm dono.
  void navigator.locks?.request(travaDaAba(ABA), () => new Promise(() => {}));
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
          if (carregandoRemoto) tocadasNaCarga.add(antigo.id);
          marcarExcluida(antigo.id);
          filaMudou();
          salvarLocal();
          avisar();
          return;
        }
        const novo = payload.new as LinhaPostagem | null;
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
    .subscribe((situacao: string) => {
      if (situacao !== "SUBSCRIBED") return;
      // Voltou depois de cair: o que mudou nesse meio-tempo não chega sozinho.
      if (jaConectou) void recarregarConteudo();
      jaConectou = true;
    });

  window.addEventListener("online", () => {
    void recarregarConteudo().then(tentarReenviarConteudo);
  });
}

function mudar(fn: (e: EstadoConteudo) => EstadoConteudo) {
  carregarLocal();
  estado = fn(estado);
  salvarLocal();
  avisar();
}

/** Envia já, ou 450 ms depois da última tecla quando é texto. A mudança já está anotada na fila. */
function agendarEnvio(id: string, imediato: boolean) {
  const anterior = debounces.get(id);
  if (anterior) window.clearTimeout(anterior);
  debounces.delete(id);
  if (imediato) {
    void enviarFila();
    return;
  }
  definirSync({ status: "salvando", erro: undefined });
  debounces.set(
    id,
    window.setTimeout(() => {
      debounces.delete(id);
      void enviarFila();
    }, 450),
  );
}

/** Muda a postagem na tela, anota só os campos que mudaram e agenda o envio. */
function editar(id: string, imediato: boolean, fn: (p: Postagem) => Postagem) {
  const antes = estado.postagens.find((p) => p.id === id);
  if (!antes) return;
  const depois = fn(antes);
  mudar((e) => ({ ...e, postagens: e.postagens.map((p) => (p.id === id ? depois : p)) }));
  if (supabaseConfigurado() && anotarMudancas(antes, depois)) agendarEnvio(id, imediato);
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
  carregou: !supabaseConfigurado(),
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

export function useConflitos(): Conflito[] {
  return useSyncExternalStore(
    assinar,
    () => conflitos,
    () => SEM_CONFLITOS,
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

function enfileirarNova(p: Postagem) {
  if (!supabaseConfigurado()) return;
  fila = [
    ...fila.filter((x) => x.tipo !== "postagem" || x.id !== p.id),
    { tipo: "postagem", id: p.id, aba: ABA, nova: true, base: {}, mudancas: postagemParaColunas(p) },
  ];
  filaMudou();
  agendarEnvio(p.id, true);
}

export const acoes = {
  atualizar(id: string, patch: Partial<Postagem>) {
    const chaves = Object.keys(patch) as (keyof Postagem)[];
    const somenteTexto = chaves.length > 0 && chaves.every((c) => CAMPOS_TEXTO_DEBOUNCE.has(c));
    editar(id, !somenteTexto, (p) => ({ ...p, ...patch }));
  },

  /** Muda o dia da publicação mantendo o horário. */
  moverData(id: string, dia: string) {
    editar(id, true, (p) =>
      diaDe(p.publicacao) === dia ? p : { ...p, publicacao: `${dia}T${horaDe(p.publicacao) || "18:00"}` },
    );
  },

  moverEtapa(id: string, etapa: EtapaId) {
    editar(id, true, (p) =>
      p.etapa === etapa
        ? p
        : { ...p, etapa, status: etapa === "publicado" && p.status === "alteracoes" ? "em-dia" : p.status },
    );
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
    enfileirarNova(nova);
    return id;
  },

  excluir(id: string) {
    const t = debounces.get(id);
    if (t) {
      window.clearTimeout(t);
      debounces.delete(id);
    }
    const titulo = estado.postagens.find((p) => p.id === id)?.titulo ?? "";
    mudar((e) => ({ ...e, postagens: e.postagens.filter((p) => p.id !== id) }));
    if (!supabaseConfigurado()) return;
    const guardada = pendenciaDa(id);
    const versao = servidor.get(id)?.atualizado_em;
    fila = [...fila.filter((p) => p.tipo === "etapa" || p.id !== id), { tipo: "excluir", id, aba: ABA, titulo, versao, guardada }];
    filaMudou();
    void enviarFila();
  },

  /** Devolve uma postagem excluída (para o "Desfazer"). */
  reinserir(p: Postagem) {
    if (!supabaseConfigurado()) {
      mudar((e) => ({ ...e, postagens: [...e.postagens.filter((x) => x.id !== p.id), p] }));
      return;
    }
    const exclusao = fila.find((x): x is PendenciaExclusao => x.tipo === "excluir" && x.id === p.id);
    if (exclusao) tirarDaFila(exclusao);
    if (exclusao && exclusao !== emEnvio && servidor.has(p.id)) {
      // A exclusão nem chegou ao banco: volta tudo ao que era, com o que faltava gravar.
      if (exclusao.guardada) fila = [...fila, exclusao.guardada];
      filaMudou();
      recompor(p.id);
      salvarLocal();
      avisar();
      editar(p.id, true, () => p);
      void enviarFila();
      return;
    }
    servidor.delete(p.id);
    mudar((e) => ({ ...e, postagens: [...e.postagens.filter((x) => x.id !== p.id), p] }));
    enfileirarNova(p);
  },

  renomearEtapa(id: EtapaId, nome: string) {
    const limpo = nome.trim();
    if (!limpo) return;
    let ordem = 1;
    const anterior = estado.etapas.find((x) => x.id === id)?.nome;
    if (anterior === limpo) return;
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
      const pendente = fila.find((p): p is PendenciaEtapa => p.tipo === "etapa" && p.id === id);
      if (pendente) pendente.nome = limpo;
      else fila = [...fila, { tipo: "etapa", id, aba: ABA, nome: limpo, ordem, base: anterior }];
      filaMudou();
      void enviarFila();
    }
  },

  /** Resolve um conflito: fica a minha versão ou a que está no banco agora. */
  resolver(c: Conflito, ficarComMinha: boolean) {
    const p = fila.find((x) => x.id === c.id && (x.tipo === "etapa") === (c.tipo === "etapa"));
    if (!p) return;
    if (p.tipo === "etapa") {
      if (ficarComMinha) p.base = p.conflito;
      else tirarDaFila(p);
      const nome = ficarComMinha ? p.nome : p.conflito!;
      delete p.conflito;
      estado = { ...estado, etapas: estado.etapas.map((e) => (e.id === p.id ? { ...e, nome } : e)) };
    } else if (p.tipo === "excluir") {
      if (ficarComMinha) {
        p.versao = servidor.get(p.id)?.atualizado_em;
        delete p.confirmar;
      } else {
        tirarDaFila(p);
        if (p.guardada) fila = [...fila, p.guardada];
      }
    } else if (c.tipo === "excluida") {
      tirarDaFila(p);
      if (ficarComMinha) {
        const publicacao = `${isoDe(new Date())}T18:00`;
        enfileirarNova(linhaParaPostagem({ id: p.id, publicacao, titulo: p.titulo, ...p.excluida, ...p.mudancas }));
      }
    } else if (c.tipo === "campo" && p.conflito) {
      const atual = p.conflito[c.coluna];
      delete p.conflito[c.coluna];
      if (Object.keys(p.conflito).length === 0) delete p.conflito;
      if (ficarComMinha) Object.assign(p.base, { [c.coluna]: atual });
      else {
        delete p.mudancas[c.coluna];
        delete p.base[c.coluna];
        if (Object.keys(p.mudancas).length === 0) tirarDaFila(p);
      }
    }
    filaMudou();
    if (p.tipo !== "etapa") recompor(p.id);
    salvarLocal();
    avisar();
    void enviarFila();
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
