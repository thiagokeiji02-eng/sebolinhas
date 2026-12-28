/*
 * Textos dos e-mails de pedido (docs/proposta-venda-ponta-a-ponta.md, seção 2). Só monta: recebe os
 * dados e devolve assunto, texto e HTML; não lê banco, ambiente nem relógio.
 * Nada de CPF nem endereço completo. Nos e-mails da equipe, nenhum dado do cliente.
 */

import { RETIRADA } from "@/data/loja";
import { formatarPreco } from "@/data/livros";
import { autorConhecido } from "@/lib/autor";
import { nomeDaForma } from "@/lib/pagamento/mercadoPago";
import { linkRastreio } from "@/lib/rastreio";

export type PedidoAviso = {
  codigo: string;
  token: string;
  situacao: string;
  cliente_nome: string | null;
  cliente_email: string | null;
  entrega: "retirada" | "envio";
  cidade: string | null;
  uf: string | null;
  frete_servico: string | null;
  frete_prazo: string | null;
  frete: number | string;
  subtotal: number | string;
  total: number | string;
  forma_pagamento: string | null;
  mp_status: string | null;
  reserva_ate: string | null;
  reserva_valendo: boolean;
  rastreio: string | null;
  valor_devolvido: number | string | null;
  motivo_cancelamento: string | null;
  qtd_livros: number;
  /** `indisponivel`: já tinha outro destino quando o pagamento chegou, então não vai neste pedido. */
  itens: { livro_id: string; titulo: string; autor: string | null; preco: number | string; indisponivel?: boolean }[];
};

export type Aviso = { aviso_id: string; evento: string; destinatario: "cliente" | "equipe"; pedido: PedidoAviso };

export type ContextoEmail = {
  /** Endereço público do site, sem barra no fim. */
  site: string;
  contato: { nome: "WhatsApp" | "Instagram"; url: string };
  agora: Date;
};

export type Email = { assunto: string; texto: string; html: string };

type Conteudo = {
  assunto: string;
  /** Frase que aparece ao lado do assunto na lista de e-mails. */
  previa: string;
  titulo: string;
  paragrafos: string[];
  destaque?: { rotulo: string; valor: string };
  botao?: { texto: string; url: string };
  resumo?: boolean;
};

// ---------- Pedaços de texto ----------

// O formato de moeda usa um espaço especial, que alguns leitores de e-mail em texto mostram errado.
const dinheiro = (v: number | string | null) => formatarPreco(Number(v) || 0).replace(/\u00a0/g, " ");

const partesSp = (d: Date) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((p) => [p.type, p.value]),
  );

/** "15h40", ou "25/12 às 15h40" se não for hoje. Horário de São Paulo. */
export function horaCurta(iso: string, agora: Date): string {
  const p = partesSp(new Date(iso));
  const h = partesSp(agora);
  const hora = `${Number(p.hour)}h${p.minute === "00" ? "" : p.minute}`;
  const hoje = p.day === h.day && p.month === h.month && p.year === h.year;
  return hoje ? hora : `${p.day}/${p.month} às ${hora}`;
}

const TRATAMENTO = /^(seu|dona|sr|sra|srta|senhor|senhora)\.?$/i;

/** Só entra no "Oi" o que parece mesmo um nome; o resto vira um "Oi!" simples. */
function saudacao(nome: string | null): string {
  const primeiro = (nome ?? "").trim().split(/\s+/).find((p) => !TRATAMENTO.test(p)) ?? "";
  return /^[\p{L}\p{M}'’-]{2,30}$/u.test(primeiro) ? `Oi, ${primeiro}!` : "Oi!";
}

const livros = (n: number) => (n === 1 ? "1 livro" : `${n} livros`);
/** Escolhe o texto certo para um ou vários livros. */
const plural = (n: number, um: string, varios: string) => (n === 1 ? um : varios);

const RETIRAR = `${RETIRADA.endereco}, ${RETIRADA.cidade}, CEP ${RETIRADA.cep}. ${RETIRADA.horario}.`;

// ---------- E-mails do cliente ----------

function doCliente(evento: string, p: PedidoAviso, ctx: ContextoEmail): Conteudo | null {
  const linkPedido = `${ctx.site}/pedido/${encodeURIComponent(p.codigo)}?t=${encodeURIComponent(p.token)}`;
  const acervo = { texto: "Ver o acervo", url: `${ctx.site}/acervo` };
  const verPedido = { texto: "Ver o pedido", url: linkPedido };
  const guardados = plural(p.qtd_livros, "Seu livro está guardado", "Seus livros estão guardados");
  const ate = p.reserva_ate ? `${horaCurta(p.reserva_ate, ctx.agora)} (horário de Brasília)` : "";
  const valendo = p.reserva_valendo && ate !== "";
  const contato = `Fale com a gente pelo ${ctx.contato.nome}`;
  const retirada = p.entrega === "retirada";
  const rastreio = p.rastreio?.trim() || null;
  const acompanhar = linkRastreio(rastreio);
  const faltam = p.itens.filter((i) => i.indisponivel);
  /** Quantos livros vão mesmo neste pedido. */
  const vao = p.qtd_livros - faltam.length;

  switch (evento) {
    case "pagamento_analise":
      return {
        assunto: `Pagamento em análise: pedido ${p.codigo}`,
        previa: "Você não precisa fazer nada.",
        titulo: "Seu pagamento está em análise",
        paragrafos: [
          "O Mercado Pago está conferindo seu pagamento. Você não precisa fazer nada.",
          valendo
            ? `${guardados} até ${ate}. Avisamos por aqui assim que sair o resultado.`
            : "Avisamos por aqui assim que sair o resultado.",
        ],
        botao: verPedido,
        resumo: true,
      };

    case "pagamento_conferindo":
      return {
        assunto: `Recebemos seu pagamento: pedido ${p.codigo}`,
        previa: "Estamos conferindo o valor.",
        titulo: "Estamos conferindo o valor",
        paragrafos: [
          "Recebemos seu pagamento e estamos conferindo o valor.",
          "Você não precisa fazer nada agora. Avisamos por aqui assim que terminarmos.",
        ],
        botao: verPedido,
      };

    case "pagamento_pendente":
      return {
        assunto: `Falta pagar o pedido ${p.codigo}`,
        previa: valendo ? `${guardados} até ${ate}.` : "O prazo para pagar terminou.",
        titulo: `Falta pagar o pedido ${p.codigo}`,
        paragrafos: valendo
          ? [`${guardados} até ${ate}.`, "Se você já pagou, pode ignorar este e-mail: a confirmação chega em seguida."]
          : ["O prazo para pagar terminou. Se você já pagou, a confirmação chega em seguida. Se ainda quiser, faça um novo pedido."],
        botao: valendo ? { texto: "Continuar o pagamento", url: linkPedido } : acervo,
        resumo: true,
      };

    case "pagamento_negado":
      return {
        assunto: `Pagamento não aprovado: pedido ${p.codigo}`,
        previa: "Nada foi cobrado.",
        titulo: "O pagamento não foi aprovado",
        paragrafos: [
          "O pagamento não foi aprovado e nada foi cobrado.",
          valendo
            ? `${guardados} até ${ate}. Até lá, você pode tentar de novo, com outro cartão ou por Pix.`
            : "O prazo da reserva terminou. Se ainda quiser, é só fazer um novo pedido.",
        ],
        botao: valendo ? { texto: "Tentar de novo", url: linkPedido } : acervo,
        resumo: valendo,
      };

    case "pagamento_confirmado":
      return {
        assunto: `Pagamento confirmado: pedido ${p.codigo}`,
        previa: plural(vao, "Já estamos separando seu livro.", "Já estamos separando seus livros."),
        titulo: "Pagamento confirmado!",
        paragrafos: [
          plural(vao, "Obrigado pela compra. Já estamos separando seu livro.", "Obrigado pela compra. Já estamos separando seus livros."),
          retirada
            ? `Combine o dia da retirada com a gente pelo ${ctx.contato.nome}.`
            : "Quando o pacote for enviado, você recebe outro e-mail.",
        ],
        botao: verPedido,
        resumo: true,
      };

    case "problema_livro_vendido": {
      const vendido =
        faltam.length > 1
          ? `${faltam.length} livros já tinham sido vendidos`
          : `${plural(p.qtd_livros, "o livro", "um livro")} já tinha sido vendido`;
      return {
        assunto: `Sobre o seu pedido ${p.codigo}`,
        previa: `Recebemos seu pagamento, mas ${vendido}.`,
        titulo: vendido.charAt(0).toUpperCase() + vendido.slice(1),
        paragrafos: [
          `Recebemos seu pagamento, mas ${vendido}. Vamos devolver o valor.`,
          `Pedimos desculpas. ${contato} se quiser combinar de outro jeito ou tirar dúvidas.`,
        ],
        botao: { texto: `Falar no ${ctx.contato.nome}`, url: ctx.contato.url },
        resumo: true,
      };
    }

    case "devolvido": {
      const valor = Number(p.valor_devolvido) > 0 ? ` de ${dinheiro(p.valor_devolvido)}` : "";
      return {
        assunto: `Pagamento devolvido: pedido ${p.codigo}`,
        previa: "O valor do pedido foi devolvido.",
        titulo: "Devolvemos seu pagamento",
        paragrafos: [
          `O pagamento${valor} do pedido ${p.codigo} foi devolvido pelo Mercado Pago.`,
          `O prazo para o dinheiro aparecer depende do seu banco ou do cartão. ${contato} se tiver qualquer dúvida.`,
        ],
        botao: verPedido,
      };
    }

    case "cancelado": {
      const voltaram = plural(p.qtd_livros, "o livro voltou para a vitrine", "os livros voltaram para a vitrine");
      return {
        assunto: `Pedido ${p.codigo} cancelado`,
        previa: "Veja o que aconteceu.",
        titulo: "Seu pedido foi cancelado",
        paragrafos:
          p.motivo_cancelamento === "loja"
            ? [
                `Cancelamos o pedido ${p.codigo} antes de o pagamento ser confirmado.`,
                `${contato} se quiser saber o motivo ou se tiver feito algum pagamento.`,
              ]
            : [
                p.motivo_cancelamento === "cobranca"
                  ? `O pagamento do pedido ${p.codigo} não foi concluído, e ${voltaram}.`
                  : `O prazo para pagar o pedido ${p.codigo} terminou, e ${voltaram}.`,
                "Se ainda quiser, é só fazer um novo pedido.",
              ],
        botao: acervo,
      };
    }

    case "enviado": {
      const servico = p.frete_servico ? ` por ${p.frete_servico}` : "";
      return {
        assunto: `Pedido ${p.codigo} enviado`,
        previa: plural(vao, "Seu livro está a caminho.", "Seus livros estão a caminho."),
        titulo: "Seu pedido foi enviado",
        paragrafos: [
          `${plural(vao, "Seu livro foi enviado", "Seus livros foram enviados")}${servico}.`,
          ...(faltam.length ? [`Não ${plural(faltam.length, "vai", "vão")} no pacote: ${faltam.map((i) => i.titulo).join("; ")}.`] : []),
          ...(p.frete_prazo ? [`Prazo de entrega: ${p.frete_prazo}, contados a partir do envio.`] : []),
          ...(rastreio ? [] : [`Se quiser acompanhar a entrega, peça o código de rastreio pelo ${ctx.contato.nome}.`]),
        ],
        destaque: rastreio ? { rotulo: "Código de rastreio", valor: rastreio } : undefined,
        botao: acompanhar ? { texto: "Acompanhar a entrega", url: acompanhar } : verPedido,
      };
    }

    case "saiu_entrega":
      return {
        assunto: `Pedido ${p.codigo} saiu para entrega`,
        previa: "Deve chegar em breve.",
        titulo: "Saiu para entrega",
        paragrafos: ["Seu pedido está a caminho e deve chegar em breve."],
        destaque: rastreio ? { rotulo: "Código de rastreio", valor: rastreio } : undefined,
        botao: acompanhar ? { texto: "Acompanhar a entrega", url: acompanhar } : verPedido,
      };
  }
  return null;
}

// ---------- E-mails da equipe (sem dado do cliente) ----------

function daEquipe(evento: string, p: PedidoAviso, ctx: ContextoEmail): Conteudo | null {
  const entrega = p.entrega === "retirada" ? "retirada" : `envio${p.frete_servico ? ` por ${p.frete_servico}` : ""}`;
  const linha = `${p.codigo}, ${livros(p.qtd_livros)}, ${dinheiro(p.total)}, ${entrega}`;
  const botao = { texto: "Abrir no painel", url: `${ctx.site}/dashboard/pedidos?pedido=${encodeURIComponent(p.codigo)}` };
  const problema = (titulo: string, ...paragrafos: string[]): Conteudo => ({
    assunto: `Atenção no ${p.codigo}: ${titulo.charAt(0).toLowerCase()}${titulo.slice(1)}`,
    previa: paragrafos[0],
    titulo,
    paragrafos: [...paragrafos, `Pedido: ${linha}.`],
    botao,
  });

  switch (evento) {
    case "pagamento_confirmado":
      return {
        assunto: `Venda nova: ${p.codigo}`,
        previa: `${livros(p.qtd_livros)}, ${dinheiro(p.total)}, ${entrega}.`,
        titulo: "Venda nova",
        paragrafos: [`Venda nova: ${linha}. Abra o painel para ver.`],
        botao,
      };
    case "problema_livro_vendido":
      return problema(
        "Livro já vendido",
        "O pagamento chegou, mas pelo menos um livro do pedido já tinha outro destino. Não envie ainda.",
        "Devolva o valor pelo Mercado Pago ou combine outra solução com o cliente. O painel mostra os detalhes.",
      );
    case "problema_valor":
      return problema(
        "Valor diferente",
        "O valor pago é menor que o total do pedido ou não foi informado. Não envie ainda.",
        "Confira o pagamento no Mercado Pago. Se estiver tudo certo, marque como resolvido no painel.",
      );
    case "reembolso_parcial":
      return problema(
        "Reembolso parcial",
        Number(p.valor_devolvido) > 0
          ? `Parte do pagamento foi devolvida: ${dinheiro(p.valor_devolvido)}.`
          : "Parte do pagamento foi devolvida.",
        "Confira no painel se ainda há algo para enviar.",
      );
    case "contestacao":
      return problema(
        "Contestação no cartão",
        "Não envie ainda. O pagamento deste pedido foi contestado.",
        "Veja no Mercado Pago o que responder e até quando.",
      );
    case "devolvido":
      return {
        assunto: `Pagamento devolvido: ${p.codigo}`,
        previa: plural(p.qtd_livros, "O livro não volta sozinho para a vitrine.", "Os livros não voltam sozinhos para a vitrine."),
        titulo: "Pagamento devolvido",
        paragrafos: [
          `O pagamento do ${p.codigo} foi devolvido por inteiro. Se ainda não enviou, não envie.`,
          plural(
            p.qtd_livros,
            "O livro não volta sozinho para a vitrine: no painel, use “Voltar para a vitrine” se ele estiver com vocês.",
            "Os livros não voltam sozinhos para a vitrine: no painel, use “Voltar para a vitrine” se eles estiverem com vocês.",
          ),
          `Pedido: ${linha}.`,
        ],
        botao,
      };
  }
  return null;
}

// ---------- Texto e HTML ----------

const escapar = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Linhas do resumo: livros, frete, total, forma e entrega. */
function linhasResumo(p: PedidoAviso): { itens: [string, string][]; valores: [string, string][]; notas: string[] } {
  const retirada = p.entrega === "retirada";
  const pago = !["Aguardando pagamento", "Cancelado"].includes(p.situacao);
  const cidade = [p.cidade, p.uf].filter(Boolean).join("/");
  return {
    itens: p.itens.map((i) => {
      const autor = autorConhecido(i.autor);
      return [`${i.titulo}${autor ? `, de ${autor}` : ""}${i.indisponivel ? " (não vai neste pedido)" : ""}`, dinheiro(i.preco)];
    }),
    valores: [
      retirada ? ["Retirada", "Grátis"] : [`Frete${p.frete_servico ? ` (${p.frete_servico})` : ""}`, dinheiro(p.frete)],
      ["Total", dinheiro(p.total)],
    ],
    notas: [
      ...(p.forma_pagamento ? [`${pago ? "Pago com" : "Forma de pagamento"}: ${nomeDaForma(p.forma_pagamento)}.`] : []),
      retirada
        ? `Onde retirar: ${RETIRAR}`
        : `Entrega${cidade ? ` em ${cidade}` : ""}${p.frete_prazo ? `: ${p.frete_prazo}, contados a partir do envio` : ""}.`,
    ],
  };
}

const rodapeCliente = "Você recebeu este e-mail porque fez um pedido no site do Seboreando.";
const rodapeEquipe = "Aviso automático do site para a equipe do Seboreando.";

function emTexto(c: Conteudo, a: Aviso, ctx: ContextoEmail): string {
  const cliente = a.destinatario === "cliente";
  const r = c.resumo ? linhasResumo(a.pedido) : null;
  return [
    ...(cliente ? [saudacao(a.pedido.cliente_nome), ""] : []),
    c.titulo,
    "",
    ...c.paragrafos.flatMap((p) => [p, ""]),
    ...(c.destaque ? [`${c.destaque.rotulo}: ${c.destaque.valor}`, ""] : []),
    ...(c.botao ? [`${c.botao.texto}: ${c.botao.url}`, ""] : []),
    ...(r
      ? [
          `Pedido ${a.pedido.codigo}`,
          ...r.itens.map(([t, v]) => `- ${t}: ${v}`),
          ...r.valores.map(([t, v]) => `${t}: ${v}`),
          ...r.notas,
          "",
        ]
      : []),
    "--",
    "Seboreando",
    ...(cliente ? [`Fale com a gente no ${ctx.contato.nome}: ${ctx.contato.url}`, rodapeCliente] : [rodapeEquipe]),
  ].join("\n");
}

const FONTE = "font-family:'Hanken Grotesk',-apple-system,'Segoe UI',Roboto,Arial,sans-serif;";
const TITULO = "font-family:'Hanken Grotesk',-apple-system,'Segoe UI',Roboto,Arial,sans-serif;font-weight:500;";

function emHtml(c: Conteudo, a: Aviso, ctx: ContextoEmail): string {
  const cliente = a.destinatario === "cliente";
  const r = c.resumo ? linhasResumo(a.pedido) : null;
  const e = escapar;
  const paragrafo = (t: string) =>
    `<p style="margin:0 0 14px;${FONTE}font-size:16px;line-height:24px;color:#6B443E;">${e(t)}</p>`;
  const linha = ([rotulo, valor]: [string, string], forte: boolean, borda: boolean) => {
    const estilo = `${FONTE}font-size:${forte ? 16 : 15}px;line-height:22px;padding:9px 0;color:#4C1B17;${forte ? "font-weight:700;" : ""}${borda ? "border-top:1px solid #DED7CA;" : ""}`;
    return `<tr><td valign="top" style="${estilo}word-break:break-word;">${e(rotulo)}</td><td valign="top" align="right" style="${estilo}padding-left:16px;white-space:nowrap;">${e(valor)}</td></tr>`;
  };

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${e(c.assunto)}</title>
</head>
<body style="margin:0;padding:0;background:#FBFAF7;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${e(c.previa)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FBFAF7" style="background:#FBFAF7;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td style="padding:0 8px 16px;${TITULO}font-size:24px;line-height:32px;color:#4C1B17;">Seboreando</td></tr>
<tr><td bgcolor="#FFFFFF" style="background:#FFFFFF;border:1px solid #DED7CA;border-radius:16px;padding:28px 24px;">
<p style="margin:0 0 6px;${FONTE}font-size:14px;line-height:20px;color:#7D5952;">Pedido ${e(a.pedido.codigo)}</p>
<h1 style="margin:0 0 16px;${TITULO}font-size:26px;line-height:34px;color:#4C1B17;">${e(c.titulo)}</h1>
${[...(cliente ? [saudacao(a.pedido.cliente_nome)] : []), ...c.paragrafos].map(paragrafo).join("\n")}
${
  c.destaque
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 14px;"><tr><td bgcolor="#E9E4DA" style="background:#E9E4DA;border-radius:10px;padding:12px 16px;${FONTE}font-size:14px;line-height:20px;color:#6B443E;">${e(c.destaque.rotulo)}<br><strong style="font-size:18px;line-height:26px;color:#4C1B17;word-break:break-all;">${e(c.destaque.valor)}</strong></td></tr></table>`
    : ""
}
${
  c.botao
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 6px;"><tr><td bgcolor="#4C1B17" style="background:#4C1B17;border-radius:999px;"><a href="${e(c.botao.url)}" target="_blank" style="display:inline-block;padding:13px 24px;${FONTE}font-size:16px;line-height:22px;font-weight:500;color:#FBFAF7;text-decoration:none;">${e(c.botao.texto)}</a></td></tr></table>`
    : ""
}
${
  r
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px;">
${r.itens.map((i) => linha(i, false, true)).join("\n")}
${r.valores.map((v, i) => linha(v, i === r.valores.length - 1, true)).join("\n")}
</table>
${r.notas.map((n) => `<p style="margin:8px 0 0;${FONTE}font-size:14px;line-height:21px;color:#7D5952;">${e(n)}</p>`).join("\n")}`
    : ""
}
</td></tr>
<tr><td style="padding:18px 8px 0;${FONTE}font-size:13px;line-height:20px;color:#7D5952;">
${
  cliente
    ? `<a href="${e(ctx.contato.url)}" target="_blank" style="color:#4C1B17;font-weight:500;">Fale com a gente no ${e(ctx.contato.nome)}</a><br>${e(rodapeCliente)}`
    : e(rodapeEquipe)
}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** Monta o e-mail do aviso. null se o acontecimento não tem e-mail para esse destinatário. */
export function montarEmail(aviso: Aviso, ctx: ContextoEmail): Email | null {
  const montar = aviso.destinatario === "equipe" ? daEquipe : doCliente;
  const c = montar(aviso.evento, aviso.pedido, ctx);
  return c && { assunto: c.assunto, texto: emTexto(c, aviso, ctx), html: emHtml(c, aviso, ctx) };
}
