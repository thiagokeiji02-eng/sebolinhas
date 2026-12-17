"use client";

import type { CSSProperties } from "react";
import {
  CalendarClock,
  Camera,
  CircleCheck,
  CircleDashed,
  Clapperboard,
  Eye,
  Lightbulb,
  MonitorPlay,
  Music2,
  PauseCircle,
  PenLine,
  RotateCcw,
  Scissors,
  ThumbsUp,
  TriangleAlert,
  Video,
  type LucideIcon,
} from "lucide-react";
import { REDES, type EtapaId, type RedeId, type StatusPostagem } from "@/data/conteudo";
import { difDias } from "./datas";

export const ICONE_REDE: Record<RedeId, LucideIcon> = {
  "ig-reels": Clapperboard,
  "ig-feed": Camera,
  "ig-stories": CircleDashed,
  tiktok: Music2,
  "yt-shorts": MonitorPlay,
  facebook: ThumbsUp,
};

export const ICONE_ETAPA: Record<EtapaId, LucideIcon> = {
  ideia: Lightbulb,
  roteiro: PenLine,
  captacao: Video,
  edicao: Scissors,
  revisao: Eye,
  agendado: CalendarClock,
  publicado: CircleCheck,
};

const corRede = (r: RedeId) => ({ "--rede": REDES[r].cor }) as CSSProperties;

/** Rede: marca de cor + ícone + nome (nunca só a cor). */
export function ChipRede({ rede, curto = true }: { rede: RedeId; curto?: boolean }) {
  const Icone = ICONE_REDE[rede];
  return (
    <span className="ct-rede" data-rede={rede} style={corRede(rede)}>
      <Icone size={14} strokeWidth={1.75} aria-hidden="true" />
      {curto ? REDES[rede].curto : REDES[rede].nome}
    </span>
  );
}

/** Pontinhos de cor das redes, com o nome para leitor de tela. */
export function PontosRedes({ redes }: { redes: RedeId[] }) {
  return (
    <span className="ct-pontos" aria-label={redes.map((r) => REDES[r].nome).join(", ")} role="img">
      {redes.map((r) => {
        const Icone = ICONE_REDE[r];
        return (
          <span key={r} className="ct-pontos__item" data-rede={r} style={corRede(r)} aria-hidden="true">
            <Icone size={12} strokeWidth={2} />
          </span>
        );
      })}
    </span>
  );
}

export function ChipEtapa({ etapa, nome }: { etapa: EtapaId; nome: string }) {
  const Icone = ICONE_ETAPA[etapa];
  return (
    <span className={`chip ${etapa === "publicado" ? "chip--sucesso" : "chip--neutro"}`}>
      <Icone size={14} strokeWidth={1.75} aria-hidden="true" />
      {nome}
    </span>
  );
}

export function ChipAtraso({ desde, hoje, curto }: { desde: string; hoje: string; curto?: boolean }) {
  const n = difDias(desde, hoje);
  return (
    <span className="chip chip--erro ct-atraso">
      <TriangleAlert size={14} strokeWidth={1.75} aria-hidden="true" />
      {curto ? `${n} ${n === 1 ? "dia" : "dias"}` : n === 1 ? "Atrasada há 1 dia" : `Atrasada há ${n} dias`}
      {curto && <span className="sr-only"> de atraso</span>}
    </span>
  );
}

export function ChipStatus({ status }: { status: StatusPostagem }) {
  if (status === "alteracoes")
    return (
      <span className="chip chip--aviso">
        <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
        Alterações
      </span>
    );
  if (status === "pausada")
    return (
      <span className="chip chip--neutro">
        <PauseCircle size={14} strokeWidth={1.75} aria-hidden="true" />
        Pausada
      </span>
    );
  return null;
}
