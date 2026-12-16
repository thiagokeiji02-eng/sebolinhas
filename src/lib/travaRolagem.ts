/*
 * Trava de rolagem da página com contador: cada modal (ficha do livro, folha de
 * filtros, chat em tela cheia, menu) chama travarRolagem() ao abrir e a função
 * devolvida ao fechar. A página só destrava quando o último soltar, então abrir
 * e fechar modais rápido, ou um em cima do outro, nunca deixa a rolagem presa.
 *
 * Quem precisa saber se há modal aberto (chat, cabeçalho) usa rolagemTravada()
 * ou ouvirTrava(), em vez de ler document.body.style.overflow.
 * Fonte única: não trave a rolagem por outro caminho.
 */

let travas = 0;
const ouvintes = new Set<(travada: boolean) => void>();

function aplicar() {
  if (typeof document === "undefined") return;
  const travada = travas > 0;
  document.documentElement.toggleAttribute("data-rolagem-travada", travada);
  document.body.style.overflow = travada ? "hidden" : "";
  ouvintes.forEach((ouvir) => ouvir(travada));
}

/** Trava a rolagem e devolve a função que solta esta trava (chamá-la duas vezes não faz mal). */
export function travarRolagem(): () => void {
  travas += 1;
  aplicar();
  let solta = false;
  return () => {
    if (solta) return;
    solta = true;
    travas = Math.max(0, travas - 1);
    aplicar();
  };
}

export function rolagemTravada(): boolean {
  return travas > 0;
}

/** Avisa a cada mudança (e já chama uma vez com o estado atual). Devolve a função de parar. */
export function ouvirTrava(ouvir: (travada: boolean) => void): () => void {
  ouvintes.add(ouvir);
  ouvir(travas > 0);
  return () => {
    ouvintes.delete(ouvir);
  };
}
