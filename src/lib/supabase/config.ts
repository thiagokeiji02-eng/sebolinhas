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

/** Garante redirecionamento apenas para caminhos internos relativos. */
export function sanitizarDestino(proximo: string | null | undefined, padrao = "/dashboard"): string {
  if (!proximo) return padrao;
  const limpo = proximo.trim();
  if (!limpo.startsWith("/") || limpo.startsWith("//") || limpo.startsWith("/\\")) {
    return padrao;
  }
  return limpo;
}
