// Canal do atendimento: onde as conversas ficam e como as abas se avisam quando algo muda.
//
// HOJE: tudo fica no localStorage deste navegador e as abas se avisam pelo BroadcastChannel. A conversa
// do visitante não chega à equipe (veja EQUIPE_NO_CHAT, em config.ts), e a tela Atendimento do
// dashboard tem um canal só dela, com as conversas de exemplo.
//
// PRODUÇÃO: escreva outra implementação de CanalAtendimento (Supabase, API própria…), use-a em
// `canalSite`, no fim do arquivo, e ligue EQUIPE_NO_CHAT. Veja docs/sac.md.

import { EQUIPE_NO_CHAT } from "./config";
import type { Conversa } from "./tipos";

export type EventoCanal =
  | { tipo: "mudou"; id: string }
  | { tipo: "digitando"; id: string; quem: "cliente" | "equipe" };

export interface CanalAtendimento {
  /** Todas as conversas (o dashboard usa; o site só lê a sua). */
  listar(): Conversa[];
  obter(id: string): Conversa | undefined;
  /** Grava uma conversa nova. */
  criar(conversa: Conversa): void;
  /** Lê a versão mais recente, aplica a mudança e grava. Devolve a conversa gravada. */
  atualizar(id: string, mudar: (c: Conversa) => Conversa): Conversa | undefined;
  /** Avisa quando qualquer conversa muda (inclusive em outra aba). Devolve a função para parar. */
  assinar(ouvinte: (e: EventoCanal) => void): () => void;
  /** Sinal passageiro de "digitando…", não é gravado. */
  avisarDigitando(id: string, quem: "cliente" | "equipe"): void;
}

/** chave: onde as conversas ficam no localStorage. nome: o canal por onde as abas se avisam. */
function criarCanalLocal(chave: string, nome: string): CanalAtendimento {
  const ouvintes = new Set<(e: EventoCanal) => void>();
  let canal: BroadcastChannel | null = null;
  let cache: Conversa[] | null = null;

  const emitir = (e: EventoCanal) => ouvintes.forEach((o) => o(e));

  const ler = (): Conversa[] => {
    if (typeof window === "undefined") return [];
    try {
      const lido = JSON.parse(localStorage.getItem(chave) ?? "[]");
      return Array.isArray(lido)
        ? lido.filter((c): c is Conversa => typeof c?.id === "string" && Array.isArray(c.mensagens))
        : [];
    } catch {
      return [];
    }
  };

  const todas = () => (cache ??= ler());

  const gravar = (lista: Conversa[], id: string) => {
    cache = lista;
    try {
      localStorage.setItem(chave, JSON.stringify(lista));
    } catch {
      // Sem espaço ou modo privado: segue só na memória desta aba.
    }
    const e: EventoCanal = { tipo: "mudou", id };
    canal?.postMessage(e);
    emitir(e);
  };

  const ligar = () => {
    if (typeof window === "undefined" || canal || ouvintes.size === 0) return;
    if ("BroadcastChannel" in window) {
      canal = new BroadcastChannel(nome);
      canal.onmessage = (m: MessageEvent<EventoCanal>) => {
        if (m.data.tipo === "mudou") cache = null; // outra aba gravou: relê
        emitir(m.data);
      };
    }
    window.addEventListener("storage", aoGuardar);
  };

  // Reserva para navegadores sem BroadcastChannel: o evento "storage" chega nas outras abas.
  const aoGuardar = (e: StorageEvent) => {
    if (e.key !== chave) return;
    cache = null;
    emitir({ tipo: "mudou", id: "*" });
  };

  return {
    listar: () => todas(),
    obter: (id) => todas().find((c) => c.id === id),
    criar(conversa) {
      cache = null;
      gravar([...todas(), conversa], conversa.id);
    },
    atualizar(id, mudar) {
      cache = null; // sempre a versão mais nova antes de mexer
      const lista = todas();
      const i = lista.findIndex((c) => c.id === id);
      if (i < 0) return undefined;
      const nova = { ...mudar(lista[i]), atualizadaEm: Date.now() };
      const copia = [...lista];
      copia[i] = nova;
      gravar(copia, id);
      return nova;
    },
    assinar(ouvinte) {
      ouvintes.add(ouvinte);
      ligar();
      return () => {
        ouvintes.delete(ouvinte);
        if (ouvintes.size === 0) {
          canal?.close();
          canal = null;
          window.removeEventListener("storage", aoGuardar);
        }
      };
    },
    avisarDigitando(id, quem) {
      canal?.postMessage({ tipo: "digitando", id, quem } satisfies EventoCanal);
    },
  };
}

/** As conversas do chat do site. */
export const canalSite: CanalAtendimento = criarCanalLocal("sebolinhas:sac:conversas:v2", "sebolinhas-sac");

const CHAVE_EXEMPLOS = "sebolinhas:sac:exemplos:v1";

/**
 * As conversas da tela Atendimento do dashboard: as do site, quando a equipe responde no chat; até lá,
 * só as de exemplo, guardadas à parte para nunca aparecerem no chat de quem visita a loja.
 */
export const canalAtendimento: CanalAtendimento = EQUIPE_NO_CHAT
  ? canalSite
  : criarCanalLocal(CHAVE_EXEMPLOS, "sebolinhas-sac-exemplos");

/** Só na demonstração: apaga as conversas de exemplo, e a tela Atendimento cria outras ao recarregar. */
export function recomecarPrototipo() {
  localStorage.removeItem(CHAVE_EXEMPLOS);
}

/** Onde o site guarda o id da conversa desta pessoa. */
export const CHAVE_MINHA = "sebolinhas:sac:minha:v2";

/** O que o protótipo guardava: conversas na fila, promessas de resposta e os exemplos do dashboard. */
const CHAVES_ANTIGAS = ["sebolinhas:sac:conversas:v1", "sebolinhas:sac:minha", "sebolinhas:sac:lidas"];

/** Apaga as conversas da versão anterior deste navegador, para as promessas de lá não reaparecerem. */
export function apagarVersaoAntiga() {
  try {
    CHAVES_ANTIGAS.forEach((chave) => localStorage.removeItem(chave));
  } catch {
    // Sem acesso ao localStorage: não há o que apagar.
  }
}
