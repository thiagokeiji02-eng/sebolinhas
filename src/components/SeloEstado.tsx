import { separarEstado, type Conservacao } from "@/data/livros";

/** Ícones de 14 px para o estado, no traço da marca. Só decorativos. */
function IconeEstado({ tipo }: { tipo: Conservacao }) {
  const comum = {
    viewBox: "0 0 16 16",
    width: 14,
    height: 14,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (tipo === "otimo") {
    // Estrela de quatro pontas: "como novo".
    return (
      <svg {...comum}>
        <path d="M8 1.75c.4 3.1 1.65 4.35 4.75 4.75-3.1.4-4.35 1.65-4.75 4.75-.4-3.1-1.65-4.35-4.75-4.75 3.1-.4 4.35-1.65 4.75-4.75Z" />
        <path d="M12.75 11.25v3M11.25 12.75h3" />
      </svg>
    );
  }
  if (tipo === "bom") {
    return (
      <svg {...comum}>
        <circle cx="8" cy="8" r="6.25" />
        <path d="m5.25 8.25 1.9 1.9 3.6-3.9" />
      </svg>
    );
  }
  // Regular: meio círculo preenchido, "já foi bem lido".
  return (
    <svg {...comum}>
      <circle cx="8" cy="8" r="6.25" />
      <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function conservacaoDoTexto(categoria: string): Conservacao {
  const c = categoria.toLowerCase();
  if (c.startsWith("regular")) return "regular";
  if (c.startsWith("bom")) return "bom";
  return "otimo";
}

/**
 * Selo de estado do exemplar (Novo, Ótimo, Bom, Regular). Neutro de propósito:
 * o estado é lido pelo texto, nenhum estado ganha cor de alerta. Com `icone`,
 * mostra o desenho do estado na frente (usado na grade do acervo).
 */
export function SeloEstado({
  estado,
  icone = false,
  className = "",
}: {
  estado: string;
  icone?: boolean;
  className?: string;
}) {
  const { categoria } = separarEstado(estado);
  return (
    <span
      className={`inline-flex h-6 items-center gap-1 rounded-p border border-borda bg-superficie-2 px-2 text-[13px] leading-[18px] font-medium text-texto ${className}`}
    >
      {icone && <IconeEstado tipo={conservacaoDoTexto(categoria)} />}
      <span className="sr-only">Estado: </span>
      {categoria}
    </span>
  );
}

/** Selo "Reservado": separado para outra pessoa, fora da venda por enquanto. Tom de aviso do guia (5,3:1). */
export function SeloReservado({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded-p bg-aviso-fundo px-2 text-[13px] leading-[18px] font-medium text-aviso ${className}`}
    >
      Reservado
    </span>
  );
}

/**
 * Selo "Chegou agora" para os exemplares recém-chegados ao acervo. Acento cobre:
 * fundo cobre-suave com texto cobre-texto (5,31:1) e um ponto cobre só gráfico.
 */
export function SeloNovidade({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 rounded-p bg-cobre-suave px-2 text-[13px] leading-[18px] font-medium text-cobre-texto ${className}`}
    >
      <span aria-hidden className="size-1.5 rounded-pilula bg-cobre" />
      Chegou agora
    </span>
  );
}
