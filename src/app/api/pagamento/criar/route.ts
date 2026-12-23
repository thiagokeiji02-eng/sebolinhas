import { criarClienteServidor } from "@/lib/supabase/servidor";
import { cotarFrete } from "@/lib/frete/melhorEnvio";
import { cepValido } from "@/lib/frete/pacote";
import { buscarCep } from "@/lib/frete/viaCep";
import { LIVROS_POR_PEDIDO, PAGAMENTO_ONLINE } from "@/data/loja";
import { cpfValido, digitosCpf } from "@/lib/cpf";
import { emailValido } from "@/lib/email";
import { cancelarOrder, criarOrder, mercadoPagoConfigurado, type ItemOrder } from "@/lib/pagamento/mercadoPago";
import {
  cancelarSemPagamento,
  consultarPedido,
  criarPedido,
  liberarReservasVencidas,
  pedidoDaTentativa,
  pedidosConfigurados,
  vincularPagamento,
  type DadosEntrega,
  type PedidoCriado,
} from "@/lib/pedidos/servidor";
import { validarWhatsapp } from "@/lib/whatsapp";

/*
 * POST /api/pagamento/criar
 * {
 *   livros: ["L101", ...],
 *   cliente: { nome, whatsapp, email, cpf? },   (cpf obrigatório no envio)
 *   entrega: { tipo: "retirada" }
 *          | { tipo: "envio", cep, servicoId, numero, complemento?, logradouro?, bairro?, cidade?, uf? }
 *   totalVisto: 53.10   (o total que a pessoa viu antes de confirmar)
 *   tentativa?: uuid    (a mesma chave devolve o mesmo pedido, se a primeira resposta se perdeu)
 * }
 * → 200 { codigo, checkoutUrl, pedidoUrl, total, reservaAte, situacao, repetido }
 *         repetido: true = o pedido já existia; checkoutUrl é null se ele não espera mais pagamento
 * → 409 { erro: "valor-mudou", subtotal, frete, total, precos: [{ id, preco }] }   (nada fica reservado)
 * → 4xx/5xx { erro, campo?, livros? }
 *
 * Preço dos livros e do frete vêm do banco e do Melhor Envio, nunca do navegador.
 * Os livros ficam reservados no banco antes de abrir o Mercado Pago.
 * Com o pagamento pelo site desligado (PAGAMENTO_ONLINE), responde sempre 503 pagamento-indisponivel.
 */

export const maxDuration = 60;

/** O Pix gerado vale por 60 minutos, como a página do pedido promete; a cobrança dura o mesmo. */
const MINUTOS_COBRANCA = 60;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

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

const centavos = (v: number) => Math.round(v * 100);

type Comprador = { origem: string; email: string; nome: string };

const responderPedido = (pedido: PedidoCriado, checkoutUrl: string | null, pedidoUrl: string) =>
  Response.json(
    {
      codigo: pedido.codigo,
      checkoutUrl,
      pedidoUrl,
      total: pedido.total,
      reservaAte: pedido.reservaAte,
      situacao: pedido.situacao,
      repetido: pedido.repetido,
    },
    { headers: { "Cache-Control": "no-store" } },
  );

/** Abre a cobrança do pedido no Mercado Pago, guarda o link nele e responde à sacola. */
async function abrirPagamento(pedido: PedidoCriado, itens: ItemOrder[], { origem, email, nome }: Comprador) {
  const pedidoUrl = `${origem}/pedido/${pedido.codigo}?t=${pedido.token}`;
  const mp = await criarOrder({ codigo: pedido.codigo, itens, email, nome, urlRetorno: pedidoUrl, minutosValidade: MINUTOS_COBRANCA });
  if (!mp.ok) {
    // Repetido: a primeira chamada pode ainda estar abrindo a cobrança. Só desfaz se foi recusada de vez.
    if (!pedido.repetido || mp.status === 400 || mp.status === 422) await cancelarSemPagamento(pedido.codigo);
    return erro(502, "pagamento-indisponivel");
  }
  if (!(await vincularPagamento(pedido.codigo, mp.order.id, mp.order.checkoutUrl))) {
    // Sem o vínculo, a página do pedido não saberia conferir o pagamento: desfaz tudo.
    await Promise.all([cancelarOrder(mp.order.id), cancelarSemPagamento(pedido.codigo)]);
    return erro(502, "pagamento-indisponivel");
  }
  return responderPedido(pedido, mp.order.checkoutUrl, pedidoUrl);
}

/** Itens da cobrança, sempre na mesma ordem: repetir a chamada precisa mandar o mesmo conteúdo. */
const itensDaCobranca = (livros: { id: string; titulo: string; preco: number }[], frete: number, servico: string | null): ItemOrder[] => [
  ...[...livros].sort((a, b) => (a.id < b.id ? -1 : 1)).map((l) => ({ titulo: l.titulo, preco: l.preco, codigo: l.id })),
  ...(frete > 0 ? [{ titulo: `Frete (${servico ?? "envio"})`, preco: frete }] : []),
];

/** A mesma tentativa já tinha criado o pedido: devolve a cobrança dele, ou a abre se tinha faltado. */
async function continuarPedido(pedido: PedidoCriado, comprador: Comprador) {
  const pedidoUrl = `${comprador.origem}/pedido/${pedido.codigo}?t=${pedido.token}`;
  if (pedido.situacao !== "Aguardando pagamento") return responderPedido(pedido, null, pedidoUrl);
  if (pedido.checkoutUrl) return responderPedido(pedido, pedido.checkoutUrl, pedidoUrl);
  const p = await consultarPedido(pedido.token);
  if (!p) return erro(503, "pagamento-indisponivel");
  const livros = p.itens.map((i) => ({ id: i.livroId, titulo: i.titulo, preco: i.preco }));
  return abrirPagamento(pedido, itensDaCobranca(livros, p.frete, p.freteServico), comprador);
}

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
    const bruto = await request.text();
    // O banco não guarda o caractere nulo.
    if (/\\u0000|\0/.test(bruto)) return erro(400, "dados-invalidos");
    corpo = (JSON.parse(bruto) ?? {}) as Record<string, unknown>;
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
  if (!emailValido(email)) return erro(400, "dados-invalidos", { campo: "email" });

  const totalVisto = corpo.totalVisto;
  if (typeof totalVisto !== "number" || !Number.isFinite(totalVisto)) return erro(400, "dados-invalidos", { campo: "totalVisto" });

  // ---- Repetição de um pedido que já existe ----
  const comprador: Comprador = { origem: new URL(request.url).origin, email, nome };
  const tentativa = typeof corpo.tentativa === "string" && UUID.test(corpo.tentativa) ? corpo.tentativa.toLowerCase() : undefined;
  const anterior = tentativa ? await pedidoDaTentativa(tentativa) : null;
  if (anterior) return continuarPedido(anterior, comprador);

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
  if (faltando.length) {
    // Duas chamadas iguais ao mesmo tempo: a outra pode ter acabado de reservar estes livros.
    const mesmo = tentativa ? await pedidoDaTentativa(tentativa) : null;
    return mesmo ? continuarPedido(mesmo, comprador) : erro(409, "livro-indisponivel", { livros: faltando });
  }
  const semPreco = ids.filter((id) => !(Number(porId.get(id)!.preco) > 0));
  if (semPreco.length) return erro(409, "livro-sem-preco", { livros: semPreco });
  const valorLivros = ids.reduce((s, id) => s + Number(porId.get(id)!.preco), 0);

  // ---- Entrega ----
  const e = (corpo.entrega ?? {}) as Record<string, unknown>;
  let entrega: DadosEntrega;
  let cpf: string | undefined;
  if (e.tipo === "retirada") {
    entrega = { tipo: "retirada" };
  } else if (e.tipo === "envio") {
    const cep = typeof e.cep === "string" ? e.cep.replace(/\D/g, "") : "";
    if (!cepValido(cep)) return erro(400, "dados-invalidos", { campo: "cep" });
    // Quem recebe pelos Correios precisa informar o CPF; na retirada ele nem é guardado.
    if (typeof c.cpf !== "string" || !cpfValido(c.cpf)) return erro(400, "dados-invalidos", { campo: "cpf" });
    cpf = digitosCpf(c.cpf);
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

  // ---- O total ainda é o que a pessoa viu? ----
  const frete = entrega.tipo === "envio" ? entrega.frete : 0;
  const valorMudou = (precoDe: (id: string) => number) => {
    const precos = ids.map((id) => ({ id, preco: precoDe(id) }));
    const subtotal = precos.reduce((s, p) => s + centavos(p.preco), 0) / 100;
    return erro(409, "valor-mudou", { subtotal, frete, total: (centavos(subtotal) + centavos(frete)) / 100, precos });
  };
  const precoLido = (id: string) => Number(porId.get(id)!.preco);
  const total = centavos(valorLivros) + centavos(frete);
  if (centavos(totalVisto) !== total) return valorMudou(precoLido);

  // ---- Pedido e reserva (uma operação no banco) ----
  // Só vale o endereço que a própria Vercel informa, e só rodando na Vercel. Sem ele, vale só o limite
  // por WhatsApp.
  const ipVercel = process.env.VERCEL
    ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || undefined
    : undefined;
  const r = await criarPedido(ids, { nome, whatsapp: whatsapp.digitos, email, cpf, tentativa, ip: ipVercel }, entrega);
  if (!r.ok) {
    if (r.motivo === "livro-indisponivel") return erro(409, "livro-indisponivel", { livros: r.livros });
    if (r.motivo === "livro-sem-preco") return erro(409, "livro-sem-preco", { livros: r.livros });
    if (r.motivo === "muitos-pedidos") return erro(429, "muitos-pedidos");
    if (r.motivo === "dados-invalidos" || r.motivo === "sacola-invalida") return erro(400, "dados-invalidos");
    return erro(503, "pagamento-indisponivel");
  }
  const pedido = r.pedido;
  if (pedido.repetido) return continuarPedido(pedido, comprador);
  if (centavos(pedido.total) !== total) {
    // Um preço mudou entre a leitura e a reserva: desfaz e mostra o valor novo antes de cobrar.
    await cancelarSemPagamento(pedido.codigo);
    const { data: agora } = await lerLivros();
    const novos = new Map((agora ?? []).map((l) => [String(l.id), Number(l.preco)]));
    return valorMudou((id) => novos.get(id) ?? precoLido(id));
  }

  // ---- Mercado Pago ----
  const livrosDoPedido = ids.map((id) => ({ id, titulo: porId.get(id)!.titulo, preco: precoLido(id) }));
  return abrirPagamento(pedido, itensDaCobranca(livrosDoPedido, frete, entrega.tipo === "envio" ? entrega.servico : null), comprador);
}
