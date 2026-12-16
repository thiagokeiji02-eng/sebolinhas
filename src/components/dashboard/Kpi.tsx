"use client";

import type { CSSProperties } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { Variacao } from "@/data/dashboard";
import { Numero, type Formato } from "./Numeros";

export function Kpi({
  id,
  rotulo,
  valor,
  formato,
  variacao,
  ordem = 0,
}: {
  ordem?: number;
  id?: string;
  rotulo: string;
  valor: number;
  formato: Formato;
  variacao: Variacao;
}) {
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
        <Numero valor={valor} formato={formato} id={id ? `kpi-${id}` : undefined} />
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
