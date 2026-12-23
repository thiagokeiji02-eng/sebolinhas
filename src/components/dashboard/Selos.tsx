import {
  CircleCheck,
  CircleX,
  Clock3,
  CreditCard,
  Hourglass,
  PackageCheck,
  Tag,
  Truck,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import type { Estado, SituacaoLivro, SituacaoPedido } from "@/data/dashboard";

type Tom = "sucesso" | "aviso" | "erro" | "info" | "neutro";

const situacoes: Record<SituacaoLivro | SituacaoPedido, { tom: Tom; Icone: LucideIcon }> = {
  Disponível: { tom: "sucesso", Icone: CircleCheck },
  Reservado: { tom: "aviso", Icone: Clock3 },
  Vendido: { tom: "neutro", Icone: Tag },
  "Aguardando pagamento": { tom: "aviso", Icone: Hourglass },
  Pago: { tom: "info", Icone: CreditCard },
  Enviado: { tom: "info", Icone: Truck },
  Entregue: { tom: "sucesso", Icone: PackageCheck },
  Cancelado: { tom: "erro", Icone: CircleX },
  Devolvido: { tom: "neutro", Icone: Undo2 },
};

/** Chip de situação: sempre ícone + texto, nunca só a cor. `rotulo` troca só o texto ("Retirado"). */
export function ChipSituacao({ situacao, rotulo }: { situacao: SituacaoLivro | SituacaoPedido; rotulo?: string }) {
  const { tom, Icone } = situacoes[situacao];
  return (
    <span className={`chip chip--${tom}`}>
      <Icone size={16} strokeWidth={1.75} aria-hidden="true" />
      {rotulo ?? situacao}
    </span>
  );
}

/** Selo de estado do livro: neutro, lido pelo texto. */
export function SeloEstado({ estado }: { estado: Estado }) {
  return <span className="selo-estado">{estado}</span>;
}
