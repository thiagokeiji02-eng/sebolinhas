import { criarClienteServidor } from "@/lib/supabase/servidor";
import { cotarFrete, type OpcaoFrete } from "@/lib/frete/melhorEnvio";
import { LIVROS_POR_PACOTE, cepValido } from "@/lib/frete/pacote";
import { buscarCep, type EnderecoCep } from "@/lib/frete/viaCep";

/*
 * POST /api/frete  { cep: "79621040", livros: ["L101", "L102"] }
 * → 200 { opcoes: OpcaoFrete[], endereco: { logradouro, bairro, cidade, uf } | null }
 * → 4xx/5xx { erro: "cep-invalido" | "cep-inexistente" | "sacola-invalida" | "livro-indisponivel" | "pacote-grande"
 *             | "cep-sem-entrega" | "frete-indisponivel" | "muitas-consultas", livros?: string[] }
 *
 * Quantidade e valor dos livros vêm do banco (vista livros_vitrine), nunca do navegador.
 */

const CACHE_MS = 10 * 60_000;
const cache = new Map<string, { quando: number; opcoes: OpcaoFrete[] }>();

// Limite simples por IP (por instância do servidor): evita gastar a cota do Melhor Envio com abuso.
const JANELA_MS = 10 * 60_000;
const MAX_POR_JANELA = 40;
const consultas = new Map<string, number[]>();

function passouDoLimite(ip: string) {
  const agora = Date.now();
  const recentes = (consultas.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  recentes.push(agora);
  consultas.set(ip, recentes);
  if (consultas.size > 5000) consultas.clear();
  return recentes.length > MAX_POR_JANELA;
}

const erro = (status: number, codigo: string, extra: Record<string, unknown> = {}) =>
  Response.json({ erro: codigo, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (passouDoLimite(ip)) return erro(429, "muitas-consultas");

  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return erro(400, "sacola-invalida");
  }
  const { cep, livros } = (corpo ?? {}) as { cep?: unknown; livros?: unknown };
  if (typeof cep !== "string" || !cepValido(cep)) return erro(400, "cep-invalido");
  if (!Array.isArray(livros) || livros.length === 0 || livros.some((id) => typeof id !== "string" || id.length > 80)) {
    return erro(400, "sacola-invalida");
  }
  const ids = [...new Set(livros as string[])];
  if (ids.length > LIVROS_POR_PACOTE) return erro(422, "pacote-grande");

  const supabase = await criarClienteServidor();
  if (!supabase) return erro(503, "frete-indisponivel");
  const cepLimpo = cep.replace(/\D/g, "");
  const [{ data, error }, cepInfo] = await Promise.all([
    supabase.from("livros_vitrine").select("id, preco").in("id", ids),
    buscarCep(cepLimpo),
  ]);
  // CEP que não existe para aqui. Se o ViaCEP estiver fora, segue: a pessoa digita o endereço.
  if (!cepInfo.ok && cepInfo.motivo === "inexistente") return erro(422, "cep-inexistente");
  const endereco: EnderecoCep | null = cepInfo.ok ? cepInfo.endereco : null;
  if (error || !Array.isArray(data)) {
    console.error("[frete] falha ao ler livros_vitrine:", error?.code, error?.message);
    return erro(503, "frete-indisponivel");
  }
  const achados = new Map((data as { id: string; preco: number }[]).map((l) => [l.id, Number(l.preco) || 0]));
  const faltando = ids.filter((id) => !achados.has(id));
  if (faltando.length) return erro(409, "livro-indisponivel", { livros: faltando });

  const valor = [...achados.values()].reduce((s, v) => s + v, 0);
  const chave = `${cepLimpo}:${ids.length}:${Math.ceil(valor)}`;
  const guardado = cache.get(chave);
  if (guardado && Date.now() - guardado.quando < CACHE_MS) {
    return Response.json({ opcoes: guardado.opcoes, endereco }, { headers: { "Cache-Control": "no-store" } });
  }

  const resultado = await cotarFrete(cepLimpo, ids.length, valor);
  if (!resultado.ok) {
    if (resultado.motivo === "pacote-grande") return erro(422, "pacote-grande");
    if (resultado.motivo === "cep-sem-entrega") return erro(422, "cep-sem-entrega");
    if (resultado.motivo === "nao-configurado") console.error("[frete] MELHOR_ENVIO_TOKEN ausente");
    return erro(503, "frete-indisponivel");
  }
  if (cache.size > 2000) cache.clear();
  cache.set(chave, { quando: Date.now(), opcoes: resultado.opcoes });
  return Response.json({ opcoes: resultado.opcoes, endereco }, { headers: { "Cache-Control": "no-store" } });
}
