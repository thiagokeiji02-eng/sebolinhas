/*
 * Endereço pelo CEP (ViaCEP, gratuito, sem chave). SÓ NO SERVIDOR.
 * Também serve para recusar CEP que não existe: o sandbox do Melhor Envio aceita qualquer um.
 */

export type EnderecoCep = { logradouro: string; bairro: string; cidade: string; uf: string };

export type ResultadoCep = { ok: true; endereco: EnderecoCep } | { ok: false; motivo: "inexistente" | "indisponivel" };

const cache = new Map<string, { quando: number; r: ResultadoCep }>();

export async function buscarCep(cep: string): Promise<ResultadoCep> {
  const limpo = cep.replace(/\D/g, "");
  if (limpo.length !== 8) return { ok: false, motivo: "inexistente" };
  const guardado = cache.get(limpo);
  if (guardado && Date.now() - guardado.quando < 24 * 3600_000) return guardado.r;
  const base = process.env.VIACEP_URL?.trim() || "https://viacep.com.br";
  try {
    const resp = await fetch(`${base}/ws/${limpo}/json/`, { signal: AbortSignal.timeout(5_000), cache: "no-store" });
    if (resp.status === 400) return { ok: false, motivo: "inexistente" };
    if (!resp.ok) return { ok: false, motivo: "indisponivel" };
    const d = (await resp.json()) as { erro?: boolean | string; logradouro?: string; bairro?: string; localidade?: string; uf?: string };
    const r: ResultadoCep =
      d.erro === true || d.erro === "true"
        ? { ok: false, motivo: "inexistente" }
        : {
            ok: true,
            endereco: {
              logradouro: String(d.logradouro ?? "").slice(0, 120),
              bairro: String(d.bairro ?? "").slice(0, 80),
              cidade: String(d.localidade ?? "").slice(0, 80),
              uf: String(d.uf ?? "").slice(0, 2).toUpperCase(),
            },
          };
    if (cache.size > 3000) cache.clear();
    cache.set(limpo, { quando: Date.now(), r });
    return r;
  } catch {
    return { ok: false, motivo: "indisponivel" };
  }
}
