// Canal do atendimento: como as conversas vão e voltam entre o chat do site e o dashboard.
//
// PROTÓTIPO: tudo fica no localStorage deste navegador e as abas se avisam pelo
// BroadcastChannel. Por isso o site e o dashboard só conversam no mesmo computador.
//
// PRODUÇÃO: escreva outra implementação de CanalAtendimento (Supabase, API própria…)
// e troque a linha `export const canalAtendimento = …` no fim do arquivo. Nada mais
// no widget nem no dashboard precisa mudar. Veja docs/sac.md.

import { conversasDeExemplo } from "./exemplos";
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

const CHAVE = "sebolinhas:sac:conversas:v1";
const NOME_CANAL = "sebolinhas-sac";

function criarCanalLocal(): CanalAtendimento {
  const ouvintes = new Set<(e: EventoCanal) => void>();
  let canal: BroadcastChannel | null = null;
  let cache: Conversa[] | null = null;

  const emitir = (e: EventoCanal) => ouvintes.forEach((o) => o(e));

  const ler = (): Conversa[] => {
    if (typeof window === "undefined") return [];
    try {
      const bruto = localStorage.getItem(CHAVE);
      if (bruto === null) {
        const iniciais = conversasDeExemplo();
        localStorage.setItem(CHAVE, JSON.stringify(iniciais));
        return iniciais;
      }
      const lido = JSON.parse(bruto);
      return Array.isArray(lido) ? (lido as Conversa[]) : [];
    } catch {
      return [];
    }
  };

  const todas = () => (cache ??= ler());

  const gravar = (lista: Conversa[], id: string) => {
    cache = lista;
    try {
      localStorage.setItem(CHAVE, JSON.stringify(lista));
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
      canal = new BroadcastChannel(NOME_CANAL);
      canal.onmessage = (m: MessageEvent<EventoCanal>) => {
        if (m.data.tipo === "mudou") cache = null; // outra aba gravou: relê
        emitir(m.data);
      };
    }
    window.addEventListener("storage", aoGuardar);
  };

  // Reserva para navegadores sem BroadcastChannel: o evento "storage" chega nas outras abas.
  const aoGuardar = (e: StorageEvent) => {
    if (e.key !== CHAVE) return;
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

export const canalAtendimento: CanalAtendimento = criarCanalLocal();

/** Só no protótipo: apaga tudo e volta às conversas de exemplo (as outras abas recarregam os dados). */
export function recomecarPrototipo() {
  localStorage.removeItem(CHAVE);
  localStorage.removeItem(CHAVE_MINHA);
}

/** Onde o site guarda o id da conversa desta pessoa. */
export const CHAVE_MINHA = "sebolinhas:sac:minha";
