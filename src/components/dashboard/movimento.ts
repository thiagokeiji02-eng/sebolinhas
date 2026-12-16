// Tempos e curvas do painel. Uma curva só (a do guia de marca) e springs sem quique.

export const CURVA = [0.2, 0, 0, 1] as const;

/** Spring amortecido, sem overshoot visível. */
export const MOLA = { type: "spring", bounce: 0, duration: 0.4 } as const;
export const MOLA_RAPIDA = { type: "spring", bounce: 0, duration: 0.3 } as const;

/** Estado da sessão no navegador: a entrada com cascata e a contagem só rodam na primeira carga. */
export const sessao = { entrou: false };
