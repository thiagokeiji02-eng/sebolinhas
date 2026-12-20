/*
 * Cotação de frete no Melhor Envio. SÓ NO SERVIDOR: usa MELHOR_ENVIO_TOKEN, que nunca leva
 * o prefixo NEXT_PUBLIC_ e por isso não vai para o navegador.
 *
 * Variáveis (na Vercel e no .env.local):
 *   MELHOR_ENVIO_TOKEN     token gerado em Integrações → Permissões de acesso
 *   MELHOR_ENVIO_AMBIENTE  "sandbox" (padrão, testes) ou "producao"
 *   FRETE_CEP_ORIGEM       CEP de onde os livros saem (padrão: CEP_ORIGEM_PADRAO)
 *   FRETE_CONTATO_EMAIL    e-mail técnico que o Melhor Envio exige no User-Agent
 */

import { CEP_ORIGEM_PADRAO } from "@/data/loja";
import { pacoteParaLivros } from "./pacote";

export type OpcaoFrete = {
  /** Id do serviço no Melhor Envio (1 PAC, 2 SEDEX, 3 Jadlog .Package, 4 Jadlog .Com). */
  id: number;
  servico: string;
  empresa: string;
  /** Em reais, já com os descontos da conta. */
  preco: number;
  prazoMin: number;
  prazoMax: number;
};

export type ResultadoCotacao =
  | { ok: true; opcoes: OpcaoFrete[] }
  | { ok: false; motivo: "nao-configurado" | "pacote-grande" | "cep-sem-entrega" | "falhou" };

const SERVICOS = [1, 2, 3, 4];
const URL_BASE = {
  sandbox: "https://sandbox.melhorenvio.com.br",
  producao: "https://www.melhorenvio.com.br",
} as const;

export function freteConfigurado(): boolean {
  return Boolean(process.env.MELHOR_ENVIO_TOKEN?.trim());
}

type RespostaServico = {
  id?: number;
  name?: string;
  price?: string | number;
  custom_price?: string | number;
  delivery_time?: number;
  custom_delivery_time?: number;
  delivery_range?: { min?: number; max?: number };
  custom_delivery_range?: { min?: number; max?: number };
  company?: { name?: string };
  error?: string;
};

const numero = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
};

/** Cota o frete para `quantidade` livros até o CEP de destino. `valorLivros` vai como valor segurado. */
export async function cotarFrete(cepDestino: string, quantidade: number, valorLivros: number): Promise<ResultadoCotacao> {
  const token = process.env.MELHOR_ENVIO_TOKEN?.trim();
  if (!token) return { ok: false, motivo: "nao-configurado" };
  const pacote = pacoteParaLivros(quantidade);
  if (!pacote) return { ok: false, motivo: "pacote-grande" };

  const ambiente = process.env.MELHOR_ENVIO_AMBIENTE === "producao" ? "producao" : "sandbox";
  const origem = (process.env.FRETE_CEP_ORIGEM || CEP_ORIGEM_PADRAO).replace(/\D/g, "");
  const contato = process.env.FRETE_CONTATO_EMAIL?.trim() || "contato@sebolinhas.invalid";

  let resposta: Response;
  try {
    // MELHOR_ENVIO_URL só serve para testes locais (um servidor falso no lugar do Melhor Envio).
    const base = process.env.MELHOR_ENVIO_URL?.trim() || URL_BASE[ambiente];
    resposta = await fetch(`${base}/api/v2/me/shipment/calculate`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "User-Agent": `sebolinhas (${contato})`,
      },
      body: JSON.stringify({
        from: { postal_code: origem },
        to: { postal_code: cepDestino.replace(/\D/g, "") },
        package: {
          height: pacote.alturaCm,
          width: pacote.larguraCm,
          length: pacote.comprimentoCm,
          weight: pacote.pesoKg,
        },
        options: { insurance_value: Math.max(0, Math.round(valorLivros * 100) / 100), receipt: false, own_hand: false },
        services: SERVICOS.join(","),
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
  } catch (e) {
    console.error("[frete] Melhor Envio sem resposta:", e instanceof Error ? e.name : "erro");
    return { ok: false, motivo: "falhou" };
  }
  if (!resposta.ok) {
    // Registra só o status e o começo da resposta (nunca o token), para diagnosticar pela Vercel.
    const trecho = (await resposta.text().catch(() => "")).slice(0, 200).replace(/\s+/g, " ");
    console.error(`[frete] Melhor Envio respondeu ${resposta.status} (${ambiente}): ${trecho}`);
    return { ok: false, motivo: "falhou" };
  }

  let dados: unknown;
  try {
    dados = await resposta.json();
  } catch {
    return { ok: false, motivo: "falhou" };
  }
  if (!Array.isArray(dados)) {
    console.error("[frete] resposta inesperada do Melhor Envio:", JSON.stringify(dados).slice(0, 200));
    return { ok: false, motivo: "falhou" };
  }

  const opcoes: OpcaoFrete[] = [];
  for (const s of dados as RespostaServico[]) {
    if (s.error || typeof s.id !== "number" || !SERVICOS.includes(s.id)) continue;
    const preco = numero(s.custom_price ?? s.price);
    if (!Number.isFinite(preco) || preco <= 0) continue;
    const faixa = s.custom_delivery_range ?? s.delivery_range;
    const prazo = s.custom_delivery_time ?? s.delivery_time ?? 0;
    opcoes.push({
      id: s.id,
      servico: s.name?.trim() || `Serviço ${s.id}`,
      empresa: s.company?.name?.trim() || "",
      preco: Math.round(preco * 100) / 100,
      prazoMin: faixa?.min ?? prazo,
      prazoMax: faixa?.max ?? prazo,
    });
  }
  if (opcoes.length === 0) return { ok: false, motivo: "cep-sem-entrega" };
  opcoes.sort((a, b) => a.preco - b.preco);
  return { ok: true, opcoes };
}
