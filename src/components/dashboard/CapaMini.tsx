import { CameraOff } from "lucide-react";
import type { Livro } from "@/data/dashboard";

// PROVISÓRIO: enquanto as fotos reais dos exemplares não estão no painel, a miniatura
// é um bloco liso em um dos fundos claros da marca. Livro sem foto aparece como
// cartão gelo tracejado com o ícone de câmera riscada, para chamar a atenção da dona.
const TONS = ["t1", "t2", "t3", "t4", "t5", "t6"];

export function CapaMini({ livro, tamanho = "p" }: { livro: Livro; tamanho?: "p" | "m" }) {
  if (!livro.foto) {
    return (
      <span className={`capa-mini capa-mini--${tamanho} capa-mini--sem-foto`} title="Sem foto">
        <CameraOff size={14} strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">Sem foto</span>
      </span>
    );
  }
  const tom = TONS[Number(livro.id.slice(1)) % TONS.length];
  return (
    <span
      className={`capa-mini capa-mini--${tamanho} capa-mini--${tom}`}
      role="img"
      aria-label={`Capa de ${livro.titulo}, de ${livro.autor}`}
    >
      <span className="capa-mini__faixa" aria-hidden="true" />
    </span>
  );
}
