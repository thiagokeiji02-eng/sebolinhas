"use client";

import { useSyncExternalStore } from "react";
import { REDES, diaDe, type Etapa, type Postagem } from "@/data/conteudo";
import { acoes, lerEstado } from "./loja";

// Google Agenda em dois níveis:
// 1. Sem configurar nada: link "Adicionar ao Google Agenda" e arquivo .ics.
// 2. Sincronização real (opcional): Google Identity Services (token no navegador,
//    sem client secret) + Calendar API REST. Ativa quando NEXT_PUBLIC_GOOGLE_CLIENT_ID existe.

export const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
export const ESCOPO = "https://www.googleapis.com/auth/calendar.events";
const API = "https://www.googleapis.com/calendar/v3/calendars/primary/events";
const FUSO = "America/Sao_Paulo";
const DURACAO_MIN = 30;

// ---------- Texto do evento ----------

const somarMinutos = (dataHora: string, min: number) => {
  const d = new Date(dataHora);
  d.setMinutes(d.getMinutes() + min);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export function descricaoEvento(p: Postagem, etapas: Etapa[]) {
  const nomeEtapa = (id: string) => etapas.find((e) => e.id === id)?.nome ?? id;
  const linhas = [
    `Redes: ${p.redes.map((r) => REDES[r].nome).join(", ")}`,
    `Formato: ${p.formato}`,
    `Etapa atual: ${nomeEtapa(p.etapa)}`,
  ];
  const prazos = etapas.filter((e) => p.prazos[e.id]).map((e) => `• ${e.nome}: ${p.prazos[e.id]!.split("-").reverse().join("/")}`);
  if (prazos.length) linhas.push("", "Prazos:", ...prazos);
  if (p.legenda) linhas.push("", "Legenda:", p.legenda);
  if (p.hashtags.length) linhas.push(p.hashtags.map((h) => `#${h}`).join(" "));
  linhas.push("", "Painel sebolinhas · Conteúdo");
  return linhas.join("\n");
}

const tituloEvento = (p: Postagem) => `Publicar: ${p.titulo || "Postagem sem título"}`;

// ---------- 1. Link de criação de evento ----------

const compacta = (dataHora: string) => dataHora.replace(/[-:]/g, "") + "00";

export function linkGoogleAgenda(p: Postagem, etapas: Etapa[]) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: tituloEvento(p),
    dates: `${compacta(p.publicacao)}/${compacta(somarMinutos(p.publicacao, DURACAO_MIN))}`,
    details: descricaoEvento(p, etapas),
    ctz: FUSO,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// ---------- 1b. Arquivo .ics ----------

const utcDe = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const utc = (dataHora: string) => utcDe(new Date(dataHora));
const escaparIcs = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** Linhas do .ics têm no máximo 75 caracteres; o resto continua com um espaço. */
const dobrar = (linha: string) => {
  const partes: string[] = [];
  let resto = linha;
  while (resto.length > 74) {
    partes.push(resto.slice(0, 74));
    resto = " " + resto.slice(74);
  }
  partes.push(resto);
  return partes.join("\r\n");
};

export function gerarIcs(postagens: Postagem[], etapas: Etapa[]) {
  const agora = utcDe(new Date());
  const eventos = postagens.flatMap((p) => [
    "BEGIN:VEVENT",
    `UID:${p.id}@sebolinhas`,
    `DTSTAMP:${agora}`,
    `DTSTART:${utc(p.publicacao)}`,
    `DTEND:${utc(somarMinutos(p.publicacao, DURACAO_MIN))}`,
    `SUMMARY:${escaparIcs(tituloEvento(p))}`,
    `DESCRIPTION:${escaparIcs(descricaoEvento(p, etapas))}`,
    `CATEGORIES:${escaparIcs(p.redes.map((r) => REDES[r].nome).join(","))}`,
    "END:VEVENT",
  ]);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//sebolinhas//Conteudo//PT-BR", "CALSCALE:GREGORIAN", ...eventos, "END:VCALENDAR"]
    .map(dobrar)
    .join("\r\n");
}

export function baixarIcs(postagens: Postagem[], etapas: Etapa[], nome: string) {
  const blob = new Blob([gerarIcs(postagens, etapas)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- 2. Sincronização real ----------

type TokenResposta = { access_token?: string; expires_in?: number; error?: string; error_description?: string };
type TokenClient = { requestAccessToken: (o?: { prompt?: string }) => void };
type GoogleGis = {
  accounts: {
    oauth2: {
      initTokenClient: (o: {
        client_id: string;
        scope: string;
        callback: (r: TokenResposta) => void;
        error_callback?: (e: { type: string; message?: string }) => void;
      }) => TokenClient;
      revoke: (token: string, done?: () => void) => void;
    };
  };
};

export type EventoGoogle = { id: string; titulo: string; dia: string; hora?: string; link?: string };

export type EstadoGoogle = {
  conectado: boolean;
  carregando: boolean;
  erro?: string;
  camada: boolean;
  eventos: EventoGoogle[];
  ultimaSinc?: string;
};

let g: EstadoGoogle = { conectado: false, carregando: false, camada: true, eventos: [] };
const ouvintes = new Set<() => void>();
const SERVIDOR: EstadoGoogle = g;
const definir = (patch: Partial<EstadoGoogle>) => {
  g = { ...g, ...patch };
  ouvintes.forEach((f) => f());
};

export function useGoogle() {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => g,
    () => SERVIDOR,
  );
}

// Token só em memória: some ao recarregar a página (é o modelo do token client).
let token: { valor: string; expira: number } | null = null;
let cliente: TokenClient | null = null;
let pendente: ((t: string) => void) | null = null;
let pendenteErro: ((e: Error) => void) | null = null;

function carregarScript(): Promise<GoogleGis> {
  const w = window as unknown as { google?: GoogleGis };
  if (w.google?.accounts?.oauth2) return Promise.resolve(w.google);
  return new Promise((ok, falha) => {
    const existente = document.querySelector<HTMLScriptElement>("script[data-gis]");
    const s = existente ?? document.createElement("script");
    s.addEventListener("load", () => (w.google ? ok(w.google) : falha(new Error("Script do Google sem a API esperada."))));
    s.addEventListener("error", () => falha(new Error("Não consegui carregar o login do Google. Confira a internet.")));
    if (!existente) {
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.dataset.gis = "";
      document.head.appendChild(s);
    }
  });
}

async function pedirToken(prompt: "" | "consent"): Promise<string> {
  if (!CLIENT_ID) throw new Error("NEXT_PUBLIC_GOOGLE_CLIENT_ID não está definido.");
  const google = await carregarScript();
  if (!cliente) {
    cliente = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: ESCOPO,
      callback: (r) => {
        if (r.error || !r.access_token) {
          pendenteErro?.(new Error(r.error_description || r.error || "O Google não devolveu o acesso."));
        } else {
          token = { valor: r.access_token, expira: Date.now() + (r.expires_in ?? 3600) * 1000 - 60_000 };
          pendente?.(r.access_token);
        }
        pendente = pendenteErro = null;
      },
      error_callback: (e) => {
        pendenteErro?.(new Error(e.type === "popup_closed" ? "A janela do Google foi fechada antes de terminar." : e.message || e.type));
        pendente = pendenteErro = null;
      },
    });
  }
  return new Promise((ok, falha) => {
    pendente = ok;
    pendenteErro = falha;
    cliente!.requestAccessToken({ prompt });
  });
}

async function tokenValido() {
  if (token && token.expira > Date.now()) return token.valor;
  return pedirToken("");
}

async function api<T>(caminho: string, init: RequestInit = {}): Promise<T> {
  const t = await tokenValido();
  const r = await fetch(`${API}${caminho}`, {
    ...init,
    headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json", ...init.headers },
  });
  if (r.status === 401) {
    token = null;
    definir({ conectado: false });
    throw new Error("O acesso ao Google expirou. Conecte de novo.");
  }
  if (!r.ok && r.status !== 204 && r.status !== 410) {
    const corpo = await r.text();
    throw new Error(`Google Agenda respondeu ${r.status}: ${corpo.slice(0, 160)}`);
  }
  return (r.status === 204 || r.status === 410 ? undefined : await r.json()) as T;
}

function corpoEvento(p: Postagem, etapas: Etapa[]) {
  return {
    summary: tituloEvento(p),
    description: descricaoEvento(p, etapas),
    start: { dateTime: `${p.publicacao}:00`, timeZone: FUSO },
    end: { dateTime: `${somarMinutos(p.publicacao, DURACAO_MIN)}:00`, timeZone: FUSO },
    extendedProperties: { private: { sebolinhasId: p.id } },
    reminders: { useDefault: true },
  };
}

export const google = {
  async conectar() {
    definir({ carregando: true, erro: undefined });
    try {
      await pedirToken("consent");
      definir({ conectado: true });
      await google.listarEventos();
    } catch (e) {
      definir({ erro: (e as Error).message });
    } finally {
      definir({ carregando: false });
    }
  },

  desconectar() {
    const w = window as unknown as { google?: GoogleGis };
    if (token) w.google?.accounts.oauth2.revoke(token.valor);
    token = null;
    definir({ conectado: false, eventos: [], ultimaSinc: undefined });
  },

  alternarCamada() {
    definir({ camada: !g.camada });
  },

  /** Eventos da agenda principal (de 1 mês atrás a 3 meses à frente), sem os criados pelo painel. */
  async listarEventos() {
    const inicio = new Date();
    inicio.setMonth(inicio.getMonth() - 1, 1);
    const fim = new Date();
    fim.setMonth(fim.getMonth() + 3);
    const q = new URLSearchParams({
      timeMin: inicio.toISOString(),
      timeMax: fim.toISOString(),
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "250",
    });
    type Item = {
      id: string;
      summary?: string;
      htmlLink?: string;
      start?: { date?: string; dateTime?: string };
      extendedProperties?: { private?: { sebolinhasId?: string } };
    };
    const r = await api<{ items?: Item[] }>(`?${q}`);
    const eventos: EventoGoogle[] = (r?.items ?? [])
      .filter((i) => !i.extendedProperties?.private?.sebolinhasId)
      .map((i) => {
        const dt = i.start?.dateTime;
        const dia = dt ? new Date(dt) : null;
        const p = (n: number) => String(n).padStart(2, "0");
        return {
          id: i.id,
          titulo: i.summary || "(sem título)",
          dia: dia ? `${dia.getFullYear()}-${p(dia.getMonth() + 1)}-${p(dia.getDate())}` : (i.start?.date ?? ""),
          hora: dia ? `${p(dia.getHours())}:${p(dia.getMinutes())}` : undefined,
          link: i.htmlLink,
        };
      })
      .filter((e) => e.dia);
    definir({ eventos });
  },

  /** Cria ou atualiza o evento da postagem e guarda o eventId nela. */
  async enviar(p: Postagem) {
    const { etapas } = lerEstado();
    const corpo = JSON.stringify(corpoEvento(p, etapas));
    if (p.googleEventId) {
      try {
        await api(`/${encodeURIComponent(p.googleEventId)}`, { method: "PATCH", body: corpo });
        return;
      } catch (e) {
        if (!(e as Error).message.includes("404")) throw e;
        // Evento apagado no Google: cria de novo.
      }
    }
    const criado = await api<{ id: string }>("", { method: "POST", body: corpo });
    acoes.atualizar(p.id, { googleEventId: criado.id });
  },

  async remover(p: Postagem) {
    if (!p.googleEventId) return;
    await api(`/${encodeURIComponent(p.googleEventId)}`, { method: "DELETE" });
    acoes.atualizar(p.id, { googleEventId: undefined });
  },

  /** Envia todas as postagens ainda não publicadas (ou de hoje em diante). */
  async sincronizarTudo(hoje: string) {
    definir({ carregando: true, erro: undefined });
    try {
      const { postagens } = lerEstado();
      for (const p of postagens) {
        if (p.etapa === "publicado" && diaDe(p.publicacao) < hoje && !p.googleEventId) continue;
        await google.enviar(p);
      }
      await google.listarEventos();
      definir({ ultimaSinc: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) });
    } catch (e) {
      definir({ erro: (e as Error).message });
    } finally {
      definir({ carregando: false });
    }
  },

  async tentar(fn: () => Promise<unknown>) {
    definir({ carregando: true, erro: undefined });
    try {
      await fn();
    } catch (e) {
      definir({ erro: (e as Error).message });
    } finally {
      definir({ carregando: false });
    }
  },
};
