/** Endereço público do site: SITE_URL, ou o de produção que a Vercel informa. Só no servidor. */
export function enderecoDoSite(): string {
  const escolhido = process.env.SITE_URL?.trim().replace(/\/+$/, "");
  if (escolhido) return escolhido;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}
