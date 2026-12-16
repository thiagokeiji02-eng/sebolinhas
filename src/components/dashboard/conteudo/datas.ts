"use client";

import { useSyncExternalStore } from "react";
import { HOJE } from "@/data/dashboard";

// Datas como texto "AAAA-MM-DD" no fuso do navegador: comparar é comparar strings.

const dois = (n: number) => String(n).padStart(2, "0");

export const isoDe = (d: Date) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
export const dataDe = (iso: string) => {
  const [a, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(a, m - 1, d);
};
export const somarDias = (iso: string, n: number) => {
  const d = dataDe(iso);
  d.setDate(d.getDate() + n);
  return isoDe(d);
};
export const difDias = (de: string, ate: string) =>
  Math.round((dataDe(ate).getTime() - dataDe(de).getTime()) / 86_400_000);

/** Segunda-feira da semana do dia. */
export const inicioSemana = (iso: string) => {
  const dia = dataDe(iso).getDay(); // 0 = domingo
  return somarDias(iso, dia === 0 ? -6 : 1 - dia);
};

/** 6 semanas (42 dias) começando na segunda antes do dia 1 do mês. */
export function gradeMes(ano: number, mes: number) {
  const primeiro = isoDe(new Date(ano, mes, 1));
  const inicio = inicioSemana(primeiro);
  return Array.from({ length: 42 }, (_, i) => somarDias(inicio, i));
}

export const DIAS_SEMANA = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
export const DIAS_SEMANA_LONGOS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

export const nomeMes = (ano: number, mes: number) => `${MESES[mes]} de ${ano}`;
export const diaCurto = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
export const diaSemana = (iso: string) => DIAS_SEMANA[(dataDe(iso).getDay() + 6) % 7];
export const diaLongo = (iso: string) => {
  const d = dataDe(iso);
  return `${DIAS_SEMANA_LONGOS[(d.getDay() + 6) % 7]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
};

/** "hoje", "amanhã", "ontem", "em 3 dias", "há 2 dias". */
export function relativo(iso: string, hoje: string) {
  const n = difDias(hoje, iso);
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  if (n === -1) return "ontem";
  return n > 0 ? `em ${n} dias` : `há ${-n} dias`;
}

// "Hoje" vem do relógio do navegador. No servidor (pré-renderização) usa a data
// fixa do painel, para a página não depender do relógio na hora do build.
const nada = () => () => {};
let hojeCache = "";
let hojeQuando = 0;
function hojeNavegador() {
  const agora = Date.now();
  if (agora - hojeQuando > 60_000) {
    hojeCache = isoDe(new Date(agora));
    hojeQuando = agora;
  }
  return hojeCache;
}
export function useHoje() {
  return useSyncExternalStore(nada, hojeNavegador, () => HOJE);
}

/** Lê uma media query; no servidor responde `false`. */
export function useMidia(query: string) {
  return useSyncExternalStore(
    (avisar) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", avisar);
      return () => m.removeEventListener("change", avisar);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
