"use client";

import { CalendarRange } from "lucide-react";
import { HOJE } from "@/data/dashboard";
import { diasAtras } from "./formato";

export type PeriodoId = "tudo" | "hoje" | "7" | "30" | "mes";

const OPCOES: { id: PeriodoId; rotulo: string }[] = [
  { id: "tudo", rotulo: "Tudo" },
  { id: "hoje", rotulo: "Hoje" },
  { id: "7", rotulo: "7 dias" },
  { id: "30", rotulo: "30 dias" },
  { id: "mes", rotulo: "Este mês" },
];

export function dentroDoPeriodo(iso: string, periodo: PeriodoId) {
  const d = diasAtras(iso);
  switch (periodo) {
    case "hoje":
      return d === 0;
    case "7":
      return d < 7;
    case "30":
      return d < 30;
    case "mes":
      return iso.slice(0, 7) === HOJE.slice(0, 7);
    default:
      return true;
  }
}

/** Atalhos de período em pílulas, como pede o guia (Hoje, 7 dias, 30 dias, Este mês, Personalizado). */
export function Periodo({
  rotulo,
  valor,
  aoTrocar,
}: {
  rotulo: string;
  valor: PeriodoId;
  aoTrocar: (p: PeriodoId) => void;
}) {
  return (
    <fieldset className="periodo">
      <legend>{rotulo}</legend>
      <div className="periodo__pilulas">
        {OPCOES.map((o) => (
          <button
            key={o.id}
            type="button"
            className="pilula"
            aria-pressed={valor === o.id}
            onClick={() => aoTrocar(o.id)}
          >
            {o.rotulo}
          </button>
        ))}
        <button type="button" className="pilula" aria-disabled="true" title="Escolher datas: em breve">
          <CalendarRange size={16} strokeWidth={1.75} aria-hidden="true" />
          Personalizado
        </button>
      </div>
    </fieldset>
  );
}
