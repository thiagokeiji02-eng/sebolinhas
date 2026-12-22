export function supabaseConfigurado(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim(),
  );
}

export function obterConfigSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";
  return { url, chave };
}

// Base fixa só para ler o endereço do jeito que o navegador lê. Ela nunca sai no resultado.
const ORIGEM_INTERNA = "https://sebolinhas.invalid";

/**
 * Para onde ir depois do login: só o painel (/dashboard e o que fica dentro dele) ou a troca de
 * senha (/auth/redefinir), sempre neste site. Qualquer outro endereço vira o destino padrão.
 */
export function sanitizarDestino(proximo: string | null | undefined, padrao = "/dashboard"): string {
  if (!proximo) return padrao;
  try {
    const { origin, pathname, search, hash } = new URL(proximo, ORIGEM_INTERNA);
    const permitido =
      pathname === "/dashboard" || pathname.startsWith("/dashboard/") || pathname === "/auth/redefinir";
    if (origin === ORIGEM_INTERNA && permitido) return `${pathname}${search}${hash}`;
  } catch {
    // Endereço que não dá para ler: segue para o padrão.
  }
  return padrao;
}
