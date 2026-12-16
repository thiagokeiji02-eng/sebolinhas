"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { livros as todosOsLivros, type Livro } from "@/data/livros";

type Ficha = {
  livro: Livro;
  /** Livro que foi clicado na estante/grade (a capa voou dele). */
  origemId: string | null;
  /** Muda a cada abertura, para o AnimatePresence tratar cada ficha como nova. */
  chave: number | string;
};

/** Parâmetro do endereço com o livro aberto: /?livro=<id>, /acervo?genero=x&livro=<id>. */
export const PARAM_LIVRO = "livro";
/** Marca, no history.state, a entrada que a própria ficha empurrou (fechar = voltar). */
const MARCA_ESTADO = "sebolinhasFicha";

/* ---------- O livro do endereço, como fonte externa (useSyncExternalStore) ---------- */

const avisos = new Set<() => void>();
function avisar() {
  avisos.forEach((a) => a());
}
function assinar(aviso: () => void) {
  avisos.add(aviso);
  window.addEventListener("popstate", aviso);
  return () => {
    avisos.delete(aviso);
    window.removeEventListener("popstate", aviso);
  };
}
function livroDaUrl(): string | null {
  return new URLSearchParams(window.location.search).get(PARAM_LIVRO);
}
/** No servidor (e na hidratação) não há livro aberto: a ficha abre logo depois, no navegador. */
function livroNoServidor(): string | null {
  return null;
}

/** O endereço atual com ?livro= trocado (ou tirado), preservando os outros parâmetros. */
function urlCom(id: string | null) {
  const params = new URLSearchParams(window.location.search);
  if (id) params.set(PARAM_LIVRO, id);
  else params.delete(PARAM_LIVRO);
  const busca = params.toString();
  return `${window.location.pathname}${busca ? `?${busca}` : ""}${window.location.hash}`;
}

function veioDoPush() {
  const estado: unknown = window.history.state;
  return typeof estado === "object" && estado !== null && MARCA_ESTADO in estado;
}

/**
 * Estado da ficha do livro (LivroAberto), igual na estante e no acervo.
 *
 * O livro aberto mora no endereço (`?livro=<id>`, os outros parâmetros ficam):
 * - abrir empurra uma entrada no histórico, então o voltar do celular fecha a ficha;
 * - fechar volta essa entrada (history.back) se foi a ficha que a empurrou; se a página
 *   já abriu com ?livro= (link compartilhado), só tira o parâmetro (replace);
 * - trocar pelas sugestões ("Você também pode gostar") troca o parâmetro com replace;
 * - abrir direto um endereço com ?livro= mostra a ficha já aberta.
 * Usa pushState/replaceState nativos, que o Next integra ao roteador (os filtros do
 * acervo, lidos por useSearchParams, continuam valendo). Este hook não usa
 * useSearchParams, então não precisa de <Suspense>.
 *
 * Ao fechar (pelo botão, Esc ou voltar do navegador) o foco volta ao botão de origem.
 *
 * @param lista livros em que procurar o id do endereço (padrão: o acervo inteiro).
 */
export function useFicha(lista: Livro[] = todosOsLivros) {
  const idDaUrl = useSyncExternalStore(assinar, livroDaUrl, livroNoServidor);

  // O que o endereço não guarda: de onde a capa voou e a chave desta abertura.
  const [meta, setMeta] = useState<{ id: string; origemId: string | null; chave: number } | null>(null);
  // Fechou com history.back(): esconde já, sem esperar o popstate.
  const [voltando, setVoltando] = useState(false);
  const voltandoRef = useRef(false);
  /** Livro pedido enquanto o history.back() ainda não terminou: abre logo depois. */
  const pendente = useRef<{ livro: Livro; botao: HTMLElement | null } | null>(null);
  const origem = useRef<HTMLElement | null>(null);
  const contador = useRef(0);

  const empurrar = useCallback((livro: Livro, botao: HTMLElement | null) => {
    contador.current += 1;
    setMeta({ id: livro.id, origemId: botao ? livro.id : null, chave: contador.current });
    const url = urlCom(livro.id);
    // Já está no endereço (ex.: voltou e avançou): só troca, sem empilhar outra entrada.
    if (livroDaUrl() === livro.id) window.history.replaceState(window.history.state, "", url);
    else window.history.pushState({ [MARCA_ESTADO]: true }, "", url);
    avisar();
  }, []);

  /** Abre a ficha. `botao`: de onde a capa voa. `focoAoFechar`: quem recebe o foco ao fechar (padrão: o botão). */
  const abrir = useCallback(
    (livro: Livro, botao?: HTMLElement | null, focoAoFechar?: HTMLElement | null) => {
      origem.current = focoAoFechar ?? botao ?? null;
      if (voltandoRef.current) {
        pendente.current = { livro, botao: botao ?? null };
        return;
      }
      empurrar(livro, botao ?? null);
    },
    [empurrar],
  );

  const trocar = useCallback((livro: Livro) => {
    setMeta((m) => (m ? { ...m, id: livro.id } : m));
    window.history.replaceState(window.history.state, "", urlCom(livro.id));
    avisar();
  }, []);

  const fechar = useCallback(() => {
    if (!livroDaUrl()) return;
    if (veioDoPush()) {
      voltandoRef.current = true;
      setVoltando(true);
      window.history.back();
    } else {
      window.history.replaceState(window.history.state, "", urlCom(null));
      avisar();
    }
  }, []);

  // Fim do history.back() (ou voltar/avançar do navegador).
  useEffect(() => {
    const aoVoltar = () => {
      if (!voltandoRef.current) return;
      voltandoRef.current = false;
      setVoltando(false);
      const p = pendente.current;
      pendente.current = null;
      if (p) empurrar(p.livro, p.botao);
    };
    window.addEventListener("popstate", aoVoltar);
    return () => window.removeEventListener("popstate", aoVoltar);
  }, [empurrar]);

  const livro = !voltando && idDaUrl ? (lista.find((l) => l.id === idDaUrl) ?? null) : null;
  let ficha: Ficha | null = null;
  if (livro) {
    ficha =
      meta && meta.id === livro.id
        ? { livro, origemId: meta.origemId, chave: meta.chave }
        : // Veio do endereço (link, voltar/avançar): sem voo, com chave própria.
          { livro, origemId: null, chave: `url-${livro.id}` };
  }

  // Fechou por qualquer caminho: devolve o foco a quem abriu, para quem navega pelo teclado.
  const abertoAgora = ficha !== null;
  const estavaAberto = useRef(abertoAgora);
  useEffect(() => {
    if (estavaAberto.current && !abertoAgora) {
      const alvo = origem.current;
      requestAnimationFrame(() => alvo?.focus({ preventScroll: true }));
    }
    estavaAberto.current = abertoAgora;
  }, [abertoAgora]);

  /** O livro cujo lugar na estante/grade fica vazio enquanto a capa está na ficha. */
  const abertoId = ficha && ficha.livro.id === ficha.origemId ? ficha.origemId : null;
  const voar = Boolean(ficha && ficha.livro.id === ficha.origemId);

  return { ficha, abrir, trocar, fechar, abertoId, voar };
}
