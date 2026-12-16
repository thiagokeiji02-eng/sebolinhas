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

// Loja das postagens: estado único, salvo no localStorage com a versão do esquema.
// Se a versão mudar, os dados antigos são trocados pelo exemplo (sem quebrar a tela).

export const VERSAO_ESQUEMA = 1;
const CHAVE = "sebolinhas:conteudo";

export type EstadoConteudo = {
  versao: number;
  etapas: Etapa[];
  postagens: Postagem[];
};

const exemplo = (): EstadoConteudo => ({
  versao: VERSAO_ESQUEMA,
  etapas: ETAPAS_PADRAO.map((e) => ({ ...e })),
  postagens: postagensExemplo(),
});

const SEMENTE = exemplo();
let estado: EstadoConteudo = SEMENTE;
let carregado = false;
const ouvintes = new Set<() => void>();

function valido(d: unknown): d is EstadoConteudo {
  const e = d as EstadoConteudo;
  return !!e && e.versao === VERSAO_ESQUEMA && Array.isArray(e.postagens) && Array.isArray(e.etapas);
}

function carregar() {
  if (carregado || typeof window === "undefined") return;
  carregado = true;
  try {
    const bruto = window.localStorage.getItem(CHAVE);
    if (bruto) {
      const d = JSON.parse(bruto);
      if (valido(d)) estado = d;
    }
  } catch {
    // localStorage bloqueado ou JSON quebrado: segue com o exemplo.
  }
}

function avisar() {
  ouvintes.forEach((f) => f());
}

function salvar() {
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch {
    // Sem espaço ou modo privado: a sessão continua funcionando em memória.
  }
}

function mudar(fn: (e: EstadoConteudo) => EstadoConteudo) {
  carregar();
  estado = fn(estado);
  salvar();
  avisar();
}

function assinar(f: () => void) {
  ouvintes.add(f);
  // Outra aba editou: recarrega.
  const aoArmazenar = (ev: StorageEvent) => {
    if (ev.key !== CHAVE || !ev.newValue) return;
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

export function useConteudo() {
  return useSyncExternalStore(
    assinar,
    () => {
      carregar();
      return estado;
    },
    () => SEMENTE,
  );
}

export const novoId = (prefixo: string) =>
  `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

// ---------- Ações ----------

const trocar = (id: string, fn: (p: Postagem) => Postagem) =>
  mudar((e) => ({ ...e, postagens: e.postagens.map((p) => (p.id === id ? fn(p) : p)) }));

export const acoes = {
  atualizar(id: string, patch: Partial<Postagem>) {
    trocar(id, (p) => ({ ...p, ...patch }));
  },

  /** Muda o dia da publicação mantendo o horário. */
  moverData(id: string, dia: string) {
    trocar(id, (p) => (diaDe(p.publicacao) === dia ? p : { ...p, publicacao: `${dia}T${horaDe(p.publicacao) || "18:00"}` }));
  },

  moverEtapa(id: string, etapa: EtapaId) {
    trocar(id, (p) =>
      p.etapa === etapa ? p : { ...p, etapa, status: etapa === "publicado" && p.status === "alteracoes" ? "em-dia" : p.status },
    );
  },

  criar(dados: Partial<Postagem> = {}): string {
    const id = novoId("p");
    const nova: Postagem = {
      id,
      titulo: "",
      redes: ["ig-reels"],
      formato: "Vídeo 9:16 · até 60 s",
      publicacao: "2026-12-31T18:00", // quem cria sempre passa a data escolhida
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
    return id;
  },

  excluir(id: string) {
    mudar((e) => ({ ...e, postagens: e.postagens.filter((p) => p.id !== id) }));
  },

  /** Devolve uma postagem excluída (para o "Desfazer"). */
  reinserir(p: Postagem) {
    mudar((e) => ({ ...e, postagens: [...e.postagens.filter((x) => x.id !== p.id), p] }));
  },

  renomearEtapa(id: EtapaId, nome: string) {
    const limpo = nome.trim();
    if (!limpo) return;
    mudar((e) => ({ ...e, etapas: e.etapas.map((x) => (x.id === id ? { ...x, nome: limpo } : x)) }));
  },

  restaurarExemplo() {
    mudar(() => exemplo());
  },
};

export const lerEstado = () => {
  carregar();
  return estado;
};
