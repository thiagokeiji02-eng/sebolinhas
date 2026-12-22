import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

/**
 * Aviso no topo das telas que ainda mostram dados inventados. Não tem botão de fechar de propósito:
 * só sai quando a tela passar a ler dados de verdade. Fica antes do título da página e é uma região
 * com nome (e não um alerta): o leitor de tela lê o aviso primeiro, sem interromper ninguém. O "título"
 * da faixa não é um h2, para não vir antes do h1. Usa aria-label, e não um id, porque o Next guarda as
 * telas já visitadas na página e o id se repetiria.
 */
export function FaixaExemplo({ children }: { children: ReactNode }) {
  return (
    <section className="faixa-exemplo entra" aria-label="Dados de exemplo">
      <TriangleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
      <div>
        <p className="faixa-exemplo__titulo">Dados de exemplo</p>
        <p>{children}</p>
      </div>
    </section>
  );
}
