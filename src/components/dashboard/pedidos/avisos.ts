"use client";

import { useSyncExternalStore } from "react";

/*
 * Avisos rápidos dos pedidos (feito, desfazer, erro, venda nova). Ficam no Painel, e não na tela, para
 * o "Desfazer" continuar valendo quando a pessoa troca de tela.
 */

export type AvisoTela = {
  /** Um aviso novo com o mesmo id toma o lugar do anterior. */
  id: string;
  tom: "sucesso" | "erro" | "atencao";
  texto: string;
  /** Botão "Desfazer". O aviso fica na tela até a promessa terminar. */
  desfazer?: () => Promise<void>;
  /** Código do pedido para o link "Ver pedido". */
  pedido?: string;
  /** Link para entrar de novo, quando a sessão terminou. */
  entrar?: boolean;
  /** Quanto tempo fica na tela, em ms. */
  duracao: number;
  /** O tempo só corre com a aba à vista (venda nova não some sem ninguém ver). */
  esperarAba?: boolean;
  /** Muda a cada aviso, para o tempo recomeçar mesmo quando o id se repete. */
  vez: number;
};

const VAZIO: AvisoTela[] = [];
/** Em cima da lista, mais do que isto taparia o que a pessoa está fazendo. */
const NA_TELA = 3;
let avisos = VAZIO;
let naTela = VAZIO;
let vez = 0;
const ouvintes = new Set<() => void>();

function mudar(novos: AvisoTela[]) {
  avisos = novos;
  // "Desfazer" tem hora para acabar: nunca espera nem sai para dar lugar a outro. O resto faz fila.
  const vagas = Math.max(0, NA_TELA - avisos.filter((a) => a.desfazer).length);
  const outros = avisos.filter((a) => !a.desfazer);
  const primeiro = [...outros.filter((a) => a.tom === "erro"), ...outros.filter((a) => a.tom !== "erro")].slice(0, vagas);
  naTela = avisos.filter((a) => a.desfazer || primeiro.includes(a));
  ouvintes.forEach((f) => f());
}

export function mostrarAviso(a: Omit<AvisoTela, "vez" | "duracao"> & { duracao?: number }) {
  vez += 1;
  mudar([...avisos.filter((x) => x.id !== a.id), { duracao: 6000, ...a, vez }]);
}

export function fecharAviso(numero: number) {
  mudar(avisos.filter((a) => a.vez !== numero));
}

/** Tira os avisos que deixaram de valer (um erro antigo, a venda do pedido que a pessoa já abriu). */
export function fecharAvisos(quais: (a: AvisoTela) => boolean) {
  if (avisos.some(quais)) mudar(avisos.filter((a) => !quais(a)));
}

export const useAvisosTela = () =>
  useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => naTela,
    () => VAZIO,
  );

/** Se o botão tocado saiu da tela (ou está saindo, num aviso), o foco vai para o título do pedido em vez de se perder. */
export function recuperarFoco() {
  requestAnimationFrame(() => {
    const atual = document.activeElement;
    if (atual && atual !== document.body && !atual.closest(".pd-avisos")) return;
    document.querySelector<HTMLElement>(".pd-detalhe .detalhe__titulo")?.focus({ preventScroll: true });
  });
}

/** Mede um elemento e deixa a altura em `.painel`, para o CSS arrumar avisos e detalhe sem se cobrirem. */
export function medirAltura(el: HTMLElement | null, variavel: string) {
  const painel = el?.closest<HTMLElement>(".painel");
  if (!el || !painel) return;
  const obs = new ResizeObserver(() => painel.style.setProperty(variavel, `${el.offsetHeight}px`));
  obs.observe(el);
  return () => {
    obs.disconnect();
    painel.style.removeProperty(variavel);
  };
}
