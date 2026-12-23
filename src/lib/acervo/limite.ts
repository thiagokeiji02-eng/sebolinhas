/** Quanto esperar pelo banco antes de avisar que não deu. */
const LIMITE_MS = 20_000;

/**
 * Desiste depois do limite, para nada ficar em "Salvando..." sem fim. O sinal vai em cada consulta: passado
 * o limite, nenhuma nova consulta sai.
 */
export function comLimite<T>(fazer: (sinal: AbortSignal) => Promise<T>): Promise<T> {
  const sinal = AbortSignal.timeout(LIMITE_MS);
  return Promise.race([
    fazer(sinal),
    new Promise<never>((_, recusar) => {
      sinal.addEventListener("abort", () => recusar(new Error("timeout: o banco não respondeu.")), { once: true });
    }),
  ]);
}

/** Leva junto o código HTTP, que diz se o banco recusou o pedido ou nem chegou a responder. */
export const comStatus = (erro: object, status: number) => Object.assign(erro, { status });

/** O banco respondeu que não aceita o pedido (sessão vencida, sem permissão, dado inválido). */
export function foiRecusado(erro: unknown): boolean {
  const status = (erro as { status?: number } | null)?.status ?? 0;
  return status >= 400 && status < 500;
}
