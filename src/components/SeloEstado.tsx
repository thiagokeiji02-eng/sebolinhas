import { separarEstado } from "@/data/livros";

/**
 * Selo de estado do exemplar (Novo, Ótimo, Bom, Regular). Neutro de propósito:
 * o estado é lido pelo texto, nenhum estado ganha cor de alerta.
 */
export function SeloEstado({ estado, className = "" }: { estado: string; className?: string }) {
  const { categoria } = separarEstado(estado);
  return (
    <span
      className={`inline-flex h-6 items-center rounded-p border border-borda bg-superficie-2 px-2 text-[13px] leading-[18px] font-medium text-texto ${className}`}
    >
      <span className="sr-only">Estado: </span>
      {categoria}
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
