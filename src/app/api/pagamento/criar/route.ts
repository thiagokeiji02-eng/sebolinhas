import { criarClienteServidor } from "@/lib/supabase/servidor";
import { cotarFrete } from "@/lib/frete/melhorEnvio";
import { cepValido } from "@/lib/frete/pacote";
import { buscarCep } from "@/lib/frete/viaCep";
import { LIVROS_POR_PEDIDO, MINUTOS_RESERVA, PAGAMENTO_ONLINE } from "@/data/loja";
import { criarOrder, mercadoPagoConfigurado, type ItemOrder } from "@/lib/pagamento/mercadoPago";
import {
  cancelarSemPagamento,
  criarPedido,
  liberarReservasVencidas,
  pedidosConfigurados,
  vincularPagamento,
  type DadosEntrega,
} from "@/lib/pedidos/servidor";
import { validarWhatsapp } from "@/lib/whatsapp";

/*
 * POST /api/pagamento/criar
 * {
 *   livros: ["L101", ...],
 *   cliente: { nome, whatsapp, email },
 *   entrega: { tipo: "retirada" }
 *          | { tipo: "envio", cep, servicoId, numero, complemento?, logradouro?, bairro?, cidade?, uf? }
 * }
 * → 200 { codigo, checkoutUrl, pedidoUrl }
 * → 4xx/5xx { erro, campo?, livros? }
 *
 * Preço dos livros e do frete vêm do banco e do Melhor Envio, nunca do navegador.
 * Os livros ficam reservados por 30 min no banco antes de abrir o Mercado Pago.
 * Com o pagamento pelo site desligado (PAGAMENTO_ONLINE), responde sempre 503 pagamento-indisponivel.
 */

const JANELA_MS = 10 * 60_000;
const MAX_POR_JANELA = 8;
const tentativas = new Map<string, number[]>();

function passouDoLimite(ip: string) {
  const agora = Date.now();
  const recentes = (tentativas.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  recentes.push(agora);
  tentativas.set(ip, recentes);
  if (tentativas.size > 5000) tentativas.clear();
  return recentes.length > MAX_POR_JANELA;
}

const erro = (status: number, codigo: string, extra: Record<string, unknown> = {}) =>
  Response.json({ erro: codigo, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max + 1) : "");

/** Nome de verdade tem pelo menos duas letras, com ou sem acento ("Li", "Jô"). */
const temLetras = (nome: string) => (nome.match(/\p{L}/gu)?.length ?? 0) >= 2;

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;

export async function POST(request: Request) {
  if (!PAGAMENTO_ONLINE) return erro(503, "pagamento-indisponivel");
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (passouDoLimite(ip)) return erro(429, "muitas-tentativas");
  if (!pedidosConfigurados() || !mercadoPagoConfigurado()) {
    console.error("[pagamento] falta configurar:", { pedidos: pedidosConfigurados(), mercadoPago: mercadoPagoConfigurado() });
    return erro(503, "pagamento-indisponivel");
  }

  let corpo: Record<string, unknown>;
  try {
    corpo = ((await request.json()) ?? {}) as Record<string, unknown>;
  } catch {
    return erro(400, "dados-invalidos");
  }

  // ---- Livros ----
  const livros = corpo.livros;
  if (!Array.isArray(livros) || livros.length === 0 || livros.some((id) => typeof id !== "string" || id.length > 80)) {
    return erro(400, "sacola-invalida");
  }
  const ids = [...new Set(livros as string[])];
  if (ids.length > LIVROS_POR_PEDIDO) return erro(422, "pacote-grande");

  // ---- Cliente ----
  const c = (corpo.cliente ?? {}) as Record<string, unknown>;
  const nome = texto(c.nome, 120);
  if (!temLetras(nome) || nome.length > 120) return erro(400, "dados-invalidos", { campo: "nome" });
  const whatsapp = validarWhatsapp(typeof c.whatsapp === "string" ? c.whatsapp : "");
  if (!whatsapp.ok) return erro(400, "dados-invalidos", { campo: "whatsapp" });
  const email = texto(c.email, 160).toLowerCase();
  if (!EMAIL.test(email) || email.length > 160) return erro(400, "dados-invalidos", { campo: "email" });

  // ---- Livros no banco (preço, título e situação de agora) ----
  const supabase = await criarClienteServidor();
  if (!supabase) return erro(503, "pagamento-indisponivel");
  const lerLivros = () => supabase.from("livros_vitrine").select("id, titulo, preco, situacao").in("id", ids);
  let { data, error } = await lerLivros();
  // A reserva pode já ter vencido: solta as vencidas e lê de novo antes de recusar o livro.
  if (data?.some((l) => l.situacao === "Reservado")) {
    await liberarReservasVencidas();
    ({ data, error } = await lerLivros());
  }
  if (error || !Array.isArray(data)) {
    console.error("[pagamento] falha ao ler livros_vitrine:", error?.code, error?.message);
    return erro(503, "pagamento-indisponivel");
  }
  const livres = (data as { id: string; titulo: string; preco: number; situacao: string }[]).filter(
    (l) => l.situacao === "Disponível",
  );
  const porId = new Map(livres.map((l) => [l.id, l]));
  const faltando = ids.filter((id) => !porId.has(id));
  if (faltando.length) return erro(409, "livro-indisponivel", { livros: faltando });
  const semPreco = ids.filter((id) => !(Number(porId.get(id)!.preco) > 0));
  if (semPreco.length) return erro(409, "livro-sem-preco", { livros: semPreco });
  const valorLivros = ids.reduce((s, id) => s + Number(porId.get(id)!.preco), 0);

  // ---- Entrega ----
  const e = (corpo.entrega ?? {}) as Record<string, unknown>;
  let entrega: DadosEntrega;
  if (e.tipo === "retirada") {
    entrega = { tipo: "retirada" };
  } else if (e.tipo === "envio") {
    const cep = typeof e.cep === "string" ? e.cep.replace(/\D/g, "") : "";
    if (!cepValido(cep)) return erro(400, "dados-invalidos", { campo: "cep" });
    const servicoId = Number(e.servicoId);
    if (!Number.isInteger(servicoId) || servicoId < 1 || servicoId > 99) return erro(400, "dados-invalidos", { campo: "frete" });
    const numero = texto(e.numero, 20);
    if (!numero || numero.length > 20) return erro(400, "dados-invalidos", { campo: "numero" });
    const complemento = texto(e.complemento, 60);
    if (complemento.length > 60) return erro(400, "dados-invalidos", { campo: "complemento" });

    const [cepInfo, cotacao] = await Promise.all([buscarCep(cep), cotarFrete(cep, ids.length, valorLivros)]);
    if (!cepInfo.ok && cepInfo.motivo === "inexistente") return erro(422, "cep-inexistente");
    const doCep = cepInfo.ok ? cepInfo.endereco : null;
    // O que o CEP informa vale mais do que o que veio do navegador; o resto a pessoa digitou.
    const logradouro = doCep?.logradouro || texto(e.logradouro, 120);
    const bairro = doCep?.bairro || texto(e.bairro, 80);
    const cidade = doCep?.cidade || texto(e.cidade, 80);
    const uf = (doCep?.uf || texto(e.uf, 2)).toUpperCase();
    if (!logradouro || logradouro.length > 120) return erro(400, "dados-invalidos", { campo: "logradouro" });
    if (!bairro || bairro.length > 80) return erro(400, "dados-invalidos", { campo: "bairro" });
    if (!cidade || cidade.length > 80 || !/^[A-Z]{2}$/.test(uf)) return erro(400, "dados-invalidos", { campo: "cidade" });

    if (!cotacao.ok) {
      if (cotacao.motivo === "pacote-grande") return erro(422, "pacote-grande");
      if (cotacao.motivo === "cep-sem-entrega") return erro(422, "cep-sem-entrega");
      return erro(503, "frete-indisponivel");
    }
    const opcao = cotacao.opcoes.find((o) => o.id === servicoId);
    if (!opcao) return erro(409, "frete-mudou");
    entrega = {
      tipo: "envio",
      endereco: { cep, logradouro, numero, complemento: complemento || undefined, bairro, cidade, uf },
      frete: opcao.preco,
      servicoId: opcao.id,
      servico: opcao.servico.toLowerCase().includes(opcao.empresa.toLowerCase()) ? opcao.servico : `${opcao.empresa} ${opcao.servico}`,
      prazo: opcao.prazoMin === opcao.prazoMax ? `${opcao.prazoMax} dias úteis` : `${opcao.prazoMin} a ${opcao.prazoMax} dias úteis`,
    };
  } else {
    return erro(400, "dados-invalidos", { campo: "entrega" });
  }

  // ---- Pedido e reserva (uma operação no banco) ----
  // Só vale o endereço que a própria Vercel informa, e só rodando na Vercel. Sem ele, vale só o limite
  // por WhatsApp.
  const ipVercel = process.env.VERCEL
    ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || undefined
    : undefined;
  const r = await criarPedido(ids, { nome, whatsapp: whatsapp.digitos, email, ip: ipVercel }, entrega);
  if (!r.ok) {
    if (r.motivo === "livro-indisponivel") return erro(409, "livro-indisponivel", { livros: r.livros });
    if (r.motivo === "livro-sem-preco") return erro(409, "livro-sem-preco", { livros: r.livros });
    if (r.motivo === "muitos-pedidos") return erro(429, "muitos-pedidos");
    if (r.motivo === "dados-invalidos" || r.motivo === "sacola-invalida") return erro(400, "dados-invalidos");
    return erro(503, "pagamento-indisponivel");
  }
  const pedido = r.pedido;

  // ---- Mercado Pago ----
  const itens: ItemOrder[] = ids.map((id) => ({ titulo: porId.get(id)!.titulo, preco: Number(porId.get(id)!.preco), codigo: id }));
  if (entrega.tipo === "envio") itens.push({ titulo: `Frete (${entrega.servico})`, preco: entrega.frete });
  const somaItens = itens.reduce((s, i) => s + Math.round(i.preco * 100), 0);
  // O total que vale é o do banco. Se algum preço mudou no meio do caminho, vai uma linha só.
  const itensFinais =
    somaItens === Math.round(pedido.total * 100) ? itens : [{ titulo: `Pedido ${pedido.codigo} · sebolinhas`, preco: pedido.total }];

  const origem = new URL(request.url).origin;
  const pedidoUrl = `${origem}/pedido/${pedido.codigo}?t=${pedido.token}`;
  const mp = await criarOrder({
    codigo: pedido.codigo,
    itens: itensFinais,
    email,
    nome,
    urlRetorno: pedidoUrl,
    minutosValidade: MINUTOS_RESERVA,
  });
  if (!mp.ok) {
    await cancelarSemPagamento(pedido.codigo);
    return erro(502, "pagamento-indisponivel");
  }
  await vincularPagamento(pedido.codigo, mp.order.id, mp.order.checkoutUrl);

  return Response.json(
    { codigo: pedido.codigo, checkoutUrl: mp.order.checkoutUrl, pedidoUrl, total: pedido.total, reservaAte: pedido.reservaAte },
    { headers: { "Cache-Control": "no-store" } },
  );
}
