// Tempos e curvas do painel. Uma curva só (a do guia de marca) e springs sem quique.

export const CURVA = [0.2, 0, 0, 1] as const;

/** Spring amortecido, sem overshoot visível. */
export const MOLA = { type: "spring", bounce: 0, duration: 0.4 } as const;
export const MOLA_RAPIDA = { type: "spring", bounce: 0, duration: 0.3 } as const;

/** Saída sempre curta: o que sai não segura quem entra. */
export const SAIDA = { duration: 0.12, ease: CURVA } as const;

/** Estado da sessão no navegador: a entrada com cascata e a contagem só rodam na primeira carga. */
export const sessao = { entrou: false };

/** Último valor mostrado de cada número, para recontar do anterior ao trocar de tela. */
export const memoriaNumeros = new Map<string, number>();

/**
 * Linhas de tabela ao trocar aba ou filtro: entram em cascata curta (20 ms, só as 10 primeiras;
 * o resto chega junto com a décima), saem em 120 ms e as que ficam deslizam para o lugar novo.
 */
export const linhaTabela = (i: number) =>
  ({
    layout: "position",
    initial: { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, transition: SAIDA },
    transition: {
      duration: 0.28,
      ease: CURVA,
      delay: Math.min(i, 9) * 0.02,
      layout: MOLA_RAPIDA,
    },
  }) as const;

/** "Ver como tabela" ↔ gráfico: crossfade com leve escala; a vista antiga sai do fluxo na hora. */
export const trocaVista = {
  initial: { opacity: 0, scale: 0.98 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.32, ease: CURVA } },
  exit: { opacity: 0, scale: 0.99, transition: SAIDA },
  style: { transformOrigin: "50% 0%" },
} as const;
