"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { animate, useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { Variacao } from "@/data/dashboard";
import { sessao } from "./movimento";

type Formato = "reais" | "reais-inteiro" | "numero";

const fmt = (v: number, formato: Formato) =>
  new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: formato === "reais" ? 2 : 0,
    maximumFractionDigits: formato === "reais" ? 2 : 0,
  }).format(v);

/** Quártica de saída: o número já se lê em ~400 ms e assenta sem quique. */
const quartica = (t: number) => 1 - Math.pow(1 - t, 4);

export function Kpi({
  rotulo,
  valor,
  formato,
  variacao,
  ordem = 0,
}: {
  ordem?: number;
  rotulo: string;
  valor: number;
  formato: Formato;
  variacao: Variacao;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduzir = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    // Conta só na primeira carga da sessão e nunca com "reduzir movimento".
    if (!el || reduzir || sessao.entrou) return;
    const controle = animate(0, valor, {
      duration: 0.65,
      ease: quartica,
      onUpdate: (v) => {
        el.textContent = fmt(v, formato);
      },
    });
    return () => {
      controle.stop();
      el.textContent = fmt(valor, formato);
    };
  }, [valor, formato, reduzir]);

  const subiu = variacao.valor >= 0;
  const bom = subiu === (variacao.melhorQuando === "subir");
  const Seta = subiu ? ArrowUpRight : ArrowDownRight;
  const sinal = subiu ? "+" : "−";
  const mes = variacao.texto.replace("vs. ", "");

  return (
    <div className="cartao kpi entra" style={{ "--i": ordem } as CSSProperties}>
      <p className="kpi__rotulo">{rotulo}</p>
      <p className="kpi__valor">
        {formato !== "numero" && <span className="kpi__unidade">R$</span>}
        <span ref={ref}>{fmt(valor, formato)}</span>
      </p>
      <p className={`kpi__variacao ${bom ? "kpi__variacao--bom" : "kpi__variacao--ruim"}`}>
        <Seta size={16} strokeWidth={2} aria-hidden="true" />
        <span aria-hidden="true">
          {sinal}
          {Math.abs(variacao.valor)}%
        </span>
        <span className="kpi__vs" aria-hidden="true">
          {variacao.texto}
        </span>
        <span className="sr-only">
          {subiu ? "Subiu" : "Caiu"} {Math.abs(variacao.valor)}% em relação a {mes}
        </span>
      </p>
    </div>
  );
}
