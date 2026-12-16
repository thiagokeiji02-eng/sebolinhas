"use client";

import { useEffect, type RefObject } from "react";
import { travarRolagem } from "./travaRolagem";

/*
 * useModal(ref, ativo): o que todo diálogo modal do site precisa enquanto está aberto.
 *
 *   - trava a rolagem da página pela trava com contador (lib/travaRolagem);
 *   - deixa o resto da página `inert` (nem clique, nem Tab, nem leitor de tela lá atrás);
 *   - prende o foco: Tab e Shift+Tab circulam só dentro do diálogo.
 *
 * Uso:
 *   const caixa = useRef<HTMLDivElement>(null);
 *   const presente = useIsPresent(); // do motion: false assim que a saída começa
 *   useModal(caixa, presente);
 *   <div ref={caixa} role="dialog" aria-modal="true">…</div>
 *
 * Passe `ativo = false` quando o diálogo começa a sair (animação de saída): a trava, o
 * inert e a prisão do foco soltam na hora, então o foco pode voltar ao botão de origem
 * e várias saídas acumuladas (abrir e fechar rápido) nunca seguram a página.
 *
 * O foco inicial e a devolução do foco ao fechar ficam com quem usa o hook, porque
 * cada diálogo sabe para onde o foco deve ir.
 */

/** Quantos modais pediram inert para cada elemento (dois modais podem pedir o mesmo). */
const pedidosInert = new Map<Element, number>();

function pedirInert(el: Element) {
  const n = pedidosInert.get(el) ?? 0;
  // Só mexe no que nós deixamos inert: o que já era inert por outro motivo fica como está.
  if (n === 0 && el.hasAttribute("inert")) return false;
  pedidosInert.set(el, n + 1);
  el.setAttribute("inert", "");
  return true;
}

function soltarInert(el: Element) {
  const n = pedidosInert.get(el) ?? 0;
  if (n <= 1) {
    pedidosInert.delete(el);
    el.removeAttribute("inert");
  } else {
    pedidosInert.set(el, n - 1);
  }
}

/** Deixa inert tudo o que não contém o diálogo: os irmãos dele e de cada ancestral até o <body>. */
function isolar(dialogo: HTMLElement): () => void {
  const marcados: Element[] = [];
  let atual: HTMLElement | null = dialogo;
  while (atual && atual !== document.body && atual.parentElement) {
    for (const irmao of Array.from(atual.parentElement.children)) {
      if (irmao === atual || irmao.tagName === "SCRIPT") continue;
      if (pedirInert(irmao)) marcados.push(irmao);
    }
    atual = atual.parentElement;
  }
  return () => marcados.forEach(soltarInert);
}

const FOCAVEIS = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
  "[contenteditable='true']",
].join(",");

function focaveis(dialogo: HTMLElement): HTMLElement[] {
  return Array.from(dialogo.querySelectorAll<HTMLElement>(FOCAVEIS)).filter(
    (el) => !el.closest("[inert]") && el.getClientRects().length > 0,
  );
}

export function useModal(ref: RefObject<HTMLElement | null>, ativo = true) {
  useEffect(() => {
    const dialogo = ref.current;
    if (!ativo || !dialogo) return;

    const soltarRolagem = travarRolagem();
    const soltarFundo = isolar(dialogo);

    const prender = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || e.defaultPrevented) return;
      const lista = focaveis(dialogo);
      if (lista.length === 0) {
        e.preventDefault();
        return;
      }
      const primeiro = lista[0];
      const ultimo = lista[lista.length - 1];
      const ativoAgora = document.activeElement;
      const dentro = ativoAgora instanceof Node && dialogo.contains(ativoAgora);
      if (e.shiftKey && (!dentro || ativoAgora === primeiro || ativoAgora === dialogo)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (!dentro || ativoAgora === ultimo)) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    document.addEventListener("keydown", prender);

    return () => {
      document.removeEventListener("keydown", prender);
      soltarFundo();
      soltarRolagem();
    };
  }, [ref, ativo]);
}
