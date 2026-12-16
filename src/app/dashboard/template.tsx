import type { ReactNode } from "react";

// O template remonta a cada troca de tela do menu. A coreografia de entrada é toda em CSS
// (dashboard.css, "Troca de tela"): título palavra a palavra, cartões em cascata curta,
// linha que se desenha e barras que crescem. A saída da tela anterior fica no Painel.
export default function TemplatePainel({ children }: { children: ReactNode }) {
  return <div className="troca">{children}</div>;
}
