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
