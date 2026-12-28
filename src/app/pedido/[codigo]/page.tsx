import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CascaAcervo } from "@/components/acervo/CascaAcervo";
import { INSTAGRAM, Rodape } from "@/components/Secoes";
import { LimparSacola } from "@/components/pedido/LimparSacola";
import { formatarPreco } from "@/data/livros";
import { RETIRADA } from "@/data/loja";
import { nomeDaForma } from "@/lib/pagamento/mercadoPago";
import { sincronizarOrder } from "@/lib/pagamento/sincronizar";
import { consultarPedido, type PedidoPublico } from "@/lib/pedidos/servidor";
import { autorConhecido } from "@/lib/autor";
import { formatarRastreio, linkRastreio } from "@/lib/rastreio";
import { linkWhatsappLoja } from "@/lib/whatsapp";
import { AtualizarPedido } from "./AtualizarPedido";

export const metadata: Metadata = {
  title: "Seu pedido · Seboreando",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ codigo: string }>; searchParams: Promise<{ t?: string | string[] }> };

export default function PaginaPedido(props: Props) {
  // Rota dinâmica: o cabeçalho lê o endereço (usePathname), então a moldura inteira fica no Suspense.
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[640px] px-4 pt-8 pb-16 md:px-8 md:pt-12">
          <Carregando />
        </div>
      }
    >
      <CascaAcervo rodape={<Rodape />}>
        <div className="mx-auto w-full max-w-[640px] px-4 pt-8 pb-16 md:px-8 md:pt-12">
          <Suspense fallback={<Carregando />}>
            <ConteudoPedido {...props} />
          </Suspense>
        </div>
      </CascaAcervo>
    </Suspense>
  );
}

function Carregando() {
  return (
    <div aria-busy="true">
      <h1 className="text-[28px] leading-9 font-medium">Seu pedido</h1>
      <p className="mt-2 text-lg leading-7 text-texto-2">Conferindo o pagamento…</p>
      <div className="mt-8 h-40 rounded-g bg-superficie-2" />
    </div>
  );
}

const hora = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Endereço com "%" quebrado não derruba a página: vira "não encontrado". */
const decodificar = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** O código como o banco guarda. Um link copiado pode vir com espaço, ponto no fim ou letras minúsculas. */
const limparCodigo = (codigo: string) =>
  decodificar(codigo)
    .trim()
    .replace(/[\s.,;:!?)\]"'”’]+$/, "")
    .toUpperCase();

/** Criado há até 10 dias: a reserva pode durar 3 e o pagamento atrasado ainda é aceito por mais 7. */
const feitoHaPouco = (criadoEm: string) => Date.now() - Date.parse(criadoEm) < 10 * 24 * 60 * 60_000;

async function ConteudoPedido({ params, searchParams }: Props) {
  const { codigo } = await params;
  const { t } = await searchParams;
  const token = (typeof t === "string" && t.match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i)?.[0]) || "";

  let pedido = await consultarPedido(token);
  if (!pedido || pedido.codigo !== limparCodigo(codigo)) return <NaoEncontrado codigo={codigo} />;

  // Voltou do Mercado Pago: confere na hora, sem esperar o aviso. O cancelado há pouco também: o pagamento
  // pode ter chegado depois do prazo.
  const canceladoHaPouco = pedido.situacao === "Cancelado" && feitoHaPouco(pedido.criadoEm);
  if ((pedido.situacao === "Aguardando pagamento" || canceladoHaPouco) && pedido.mpOrderId) {
    const r = await sincronizarOrder(pedido.mpOrderId, pedido.codigo);
    if (r.estado === "registrado") pedido = (await consultarPedido(token)) ?? pedido;
  }
  return <Pedido pedido={pedido} />;
}

/** Botão de contato com a loja: WhatsApp com a mensagem pronta ou, sem o número configurado, o Instagram. */
function BotaoContato({ mensagem, destaque }: { mensagem: string; destaque: boolean }) {
  const whatsapp = linkWhatsappLoja(mensagem);
  return (
    <a
      href={whatsapp ?? INSTAGRAM}
      target="_blank"
      rel="noopener noreferrer"
      className={`pressionavel inline-flex h-12 items-center justify-center rounded-m px-5 font-semibold ${
        destaque
          ? "bg-verde-acao text-superficie hover:bg-verde-acao-hover"
          : "border border-borda bg-superficie text-texto hover:bg-superficie-2"
      }`}
    >
      Falar com a gente no {whatsapp ? "WhatsApp" : "Instagram"}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}

const BOTAO_PRINCIPAL =
  "pressionavel inline-flex h-12 items-center justify-center rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover";

function NaoEncontrado({ codigo }: { codigo: string }) {
  // O código vem do endereço: só entra na mensagem se tiver o formato de um código de pedido.
  const talvez = limparCodigo(codigo);
  const mensagem = /^SB-\d{1,9}$/.test(talvez)
    ? `Olá! Não consegui abrir o pedido ${talvez} no site do Seboreando.`
    : "Olá! Não consegui abrir meu pedido no site do Seboreando.";
  return (
    <div>
      <h1 className="text-[28px] leading-9 font-medium">Pedido não encontrado</h1>
      <p className="mt-3 text-lg leading-7 text-texto-2">
        O link pode estar incompleto. Abra o link inteiro do seu pedido, que também vai nos e-mails que mandamos sobre
        ele, ou fale com a gente, que conferimos para você.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <BotaoContato mensagem={mensagem} destaque />
        <Link href="/acervo" className="pressionavel inline-flex h-12 items-center justify-center rounded-m border border-borda bg-superficie px-5 font-semibold text-texto hover:bg-superficie-2">
          Voltar ao acervo
        </Link>
      </div>
    </div>
  );
}

function Pedido({ pedido }: { pedido: PedidoPublico }) {
  const pago = pedido.situacao === "Pago" || pedido.situacao === "Enviado" || pedido.situacao === "Entregue";
  const reservaValendo = pedido.reservaValendo;
  const aberto = pedido.situacao === "Aguardando pagamento" && reservaValendo;
  const mp = pedido.mpStatus ?? "";
  const forma = pedido.formaPagamento ? nomeDaForma(pedido.formaPagamento) : "";
  // Análise de verdade: antifraude do Mercado Pago, ou cartão (ou outra forma que não seja Pix) sendo
  // processado. Pix gerado e ainda não pago é "falta pagar".
  const emAnalise =
    aberto &&
    (/^in_review|pending_review/.test(mp) || (mp.startsWith("processing") && forma !== "" && forma !== "Pix"));
  const recusado = aberto && /^failed/.test(mp);
  const linkPagamento = aberto && !emAnalise ? pedido.checkoutUrl : null;
  // Sem o número configurado, o contato é o Instagram.
  const mensagem = `Olá! Fiz o pedido ${pedido.codigo} no site do Seboreando.`;
  const canal = linkWhatsappLoja(mensagem) ? "WhatsApp" : "Instagram";
  const retirada = pedido.entrega === "retirada";
  const rastreio = formatarRastreio(pedido.rastreio);
  const rastreioEmDestaque = (pedido.situacao === "Enviado" || pedido.situacao === "Entregue") && !retirada ? rastreio : null;
  const linkEntrega = linkRastreio(rastreioEmDestaque);

  const varios = pedido.itens.length !== 1;
  const seusLivros = varios ? "seus livros" : "seu livro";
  const guardados = `${varios ? "Seus livros ficam guardados" : "Seu livro fica guardado"} até ${hora(pedido.reservaAte)} (horário de Brasília).`;
  const voltaram = varios ? "os livros voltaram para a vitrine" : "o livro voltou para a vitrine";

  // Livros pagos que já tinham outro comprador. O aviso continua mesmo depois de a equipe resolver.
  const faltam = pago ? pedido.itens.filter((i) => i.indisponivel).length : 0;
  const todosFaltam = faltam > 0 && faltam === pedido.itens.length;
  // `conflito` sem `problema`: pedido anterior ao campo novo do banco.
  const livroVendido =
    pedido.situacao === "Pago" &&
    (pedido.problema === "livro_vendido" || (pedido.conflito && !pedido.problema) || todosFaltam);
  const jaVendidos = todosFaltam
    ? varios
      ? "os livros deste pedido já tinham sido vendidos"
      : "o livro deste pedido já tinha sido vendido"
    : faltam === 1
      ? "um livro deste pedido já tinha sido vendido"
      : faltam > 1
        ? `${faltam} livros deste pedido já tinham sido vendidos`
        : "um ou mais livros deste pedido já tinham sido vendidos";
  const devolvemosParte = pedido.valorDevolvido > 0 && pedido.situacao !== "Devolvido";
  const contestado = pedido.situacao === "Pago" && pedido.problema === "contestacao";

  let titulo: string;
  let texto: string;
  let tom: "sucesso" | "aviso" | "neutro";
  if (pedido.situacao === "Devolvido") {
    titulo = "Pagamento devolvido";
    texto = `Devolvemos ${pedido.valorDevolvido > 0 ? formatarPreco(pedido.valorDevolvido) : "o valor"} pelo Mercado Pago. O prazo para o dinheiro aparecer depende da forma de pagamento. Qualquer dúvida, fale com a gente pelo ${canal}.`;
    tom = "neutro";
  } else if (contestado) {
    titulo = "Pagamento contestado";
    texto = `O pagamento deste pedido foi contestado. Fale com a gente pelo ${canal} para resolvermos juntos.`;
    tom = "aviso";
  } else if (livroVendido) {
    // Pagou, mas algum livro já tinha outro destino: a equipe devolve pelo Mercado Pago.
    titulo = "Pagamento recebido";
    // Resolvido pela equipe sem devolução registrada: não dá para prometer de novo.
    const aDevolver = !devolvemosParte && (pedido.problema !== null || pedido.conflito);
    texto = `Recebemos seu pagamento, mas ${jaVendidos}. ${aDevolver ? "Vamos devolver o valor. " : ""}${
      aDevolver || devolvemosParte ? "Qualquer dúvida" : "Se tiver dúvida sobre a devolução"
    }, fale com a gente pelo ${canal}.`;
    tom = "aviso";
  } else if (pedido.situacao === "Pago" && pedido.problema === "valor_diferente") {
    titulo = "Pagamento recebido";
    texto = `Recebemos seu pagamento e estamos conferindo o valor. Qualquer dúvida, fale com a gente pelo ${canal}.`;
    tom = "aviso";
  } else if (pedido.situacao === "Enviado" && retirada) {
    titulo = varios ? "Seus livros estão separados" : "Seu livro está separado";
    texto = `Combine a retirada com a gente pelo ${canal}.`;
    tom = "sucesso";
  } else if (pedido.situacao === "Enviado" && pedido.saiuEntregaEm) {
    titulo = "Saiu para entrega";
    texto = "Seu pedido está a caminho e deve chegar em breve.";
    tom = "sucesso";
  } else if (pedido.situacao === "Enviado") {
    titulo = "Seu pedido foi enviado";
    texto = rastreioEmDestaque
      ? "Seu pedido está a caminho. Acompanhe a entrega com o código de rastreio abaixo."
      : `Seu pedido está a caminho. Se quiser o código de rastreio, peça para a gente pelo ${canal}.`;
    tom = "sucesso";
  } else if (pedido.situacao === "Entregue") {
    titulo = retirada ? "Pedido retirado" : "Pedido entregue";
    texto = `${retirada ? "Seu pedido já foi retirado." : "Seu pedido foi entregue."} Boa leitura! Se algo não estiver certo, fale com a gente pelo ${canal}.`;
    tom = "sucesso";
  } else if (pago) {
    titulo = "Pagamento aprovado!";
    const separando = faltam > 0 || devolvemosParte ? "Já estamos separando seu pedido." : `Já estamos separando ${seusLivros}.`;
    texto = retirada
      ? `${separando} Combine a retirada com a gente pelo ${canal}.`
      : `${separando} Quando o pedido for enviado, esta página mostra o código de rastreio. Qualquer dúvida, fale com a gente pelo ${canal}.`;
    tom = "sucesso";
  } else if (pedido.situacao === "Cancelado") {
    titulo = "Pedido cancelado";
    texto =
      pedido.motivoCancelamento === "loja"
        ? `Cancelamos este pedido, e ${voltaram}. Se tiver dúvida, fale com a gente pelo ${canal}.`
        : pedido.motivoCancelamento === "prazo"
          ? `O prazo para pagar acabou, e ${voltaram}. Se ainda quiser, faça um novo pedido.`
          : pedido.motivoCancelamento === "cobranca"
            ? `A cobrança venceu ou foi cancelada no Mercado Pago, e ${voltaram}. Se ainda quiser, faça um novo pedido.`
            : `O pagamento não foi concluído, e ${voltaram}.`;
    tom = "neutro";
  } else if (emAnalise) {
    titulo = "Pagamento em análise";
    texto = `Assim que o Mercado Pago confirmar, esta página mostra o resultado. ${guardados}`;
    tom = "aviso";
  } else if (recusado) {
    titulo = "O pagamento não foi aprovado";
    texto = `O pagamento não foi aprovado e nada foi cobrado. ${guardados} ${linkPagamento ? "Você pode tentar de novo." : `Fale com a gente pelo ${canal} para concluir.`}`;
    tom = "aviso";
  } else if (reservaValendo) {
    titulo = "Falta pagar";
    texto = `O pagamento${forma === "Pix" ? " do Pix" : ""} ainda não chegou. ${guardados}${
      linkPagamento ? "" : ` Se precisar do link de pagamento, fale com a gente pelo ${canal}.`
    }`;
    tom = "aviso";
  } else {
    titulo = "A reserva venceu";
    texto = `O tempo para pagar acabou e ${varios ? "os livros podem" : "o livro pode"} voltar para a vitrine. Se ainda quiser, faça um novo pedido.`;
    tom = "neutro";
  }

  // O que mudou no pedido e vale saber em qualquer etapa.
  const avisos: string[] = [];
  if (devolvemosParte) avisos.push(`Devolvemos ${formatarPreco(pedido.valorDevolvido)} pelo Mercado Pago.`);
  if (faltam > 0 && !livroVendido && !contestado) {
    avisos.push(
      `${jaVendidos.charAt(0).toUpperCase()}${jaVendidos.slice(1)} quando o pagamento chegou.${
        devolvemosParte ? "" : ` Se tiver dúvida sobre a devolução, fale com a gente pelo ${canal}.`
      }`,
    );
  }

  const datas: [string, string | null][] = [
    ["Enviado", retirada ? null : pedido.enviadoEm],
    ["Saiu para entrega", retirada ? null : pedido.saiuEntregaEm],
    [retirada ? "Retirado" : "Entregue", pedido.entregueEm],
    ["Devolvido", pedido.devolvidoEm],
  ];
  const mostraPrazo = ["Aguardando pagamento", "Pago", "Enviado"].includes(pedido.situacao) && !livroVendido && !contestado;

  const corFaixa =
    tom === "sucesso" ? "bg-sucesso-fundo text-sucesso" : tom === "aviso" ? "bg-aviso-fundo text-aviso" : "bg-superficie-2 text-texto-2";

  return (
    <div>
      {pago && <LimparSacola ids={pedido.itens.map((i) => i.livroId)} />}
      <p className="text-sm font-medium text-texto-3 tabular-nums">Pedido {pedido.codigo}</p>
      <h1 className="mt-1 text-[28px] leading-9 font-medium md:text-[34px] md:leading-[42px]">{titulo}</h1>
      <p className={`mt-4 rounded-m px-4 py-3 text-base leading-6 ${corFaixa}`} role="status">
        {texto}
      </p>
      {avisos.map((aviso) => (
        <p key={aviso} className="mt-3 rounded-m bg-aviso-fundo px-4 py-3 text-base leading-6 font-medium text-aviso">
          {aviso}
        </p>
      ))}
      {rastreioEmDestaque && (
        <div className="mt-4 rounded-m border border-borda bg-superficie px-4 py-3">
          <p className="text-sm text-texto-2">Código de rastreio</p>
          <p className="mt-1 text-xl leading-7 font-semibold tracking-wide break-all text-texto select-all">
            {rastreioEmDestaque}
          </p>
          {linkEntrega && (
            <a
              href={linkEntrega}
              target="_blank"
              rel="noopener noreferrer"
              className="-ml-1 mt-1 inline-flex min-h-11 items-center rounded-p px-1 font-semibold text-verde-acao underline underline-offset-2 hover:text-verde-acao-hover"
            >
              Acompanhar a entrega
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          )}
        </div>
      )}

      <div data-sac-livre className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
        {linkPagamento && (
          <a href={linkPagamento} className={BOTAO_PRINCIPAL}>
            {recusado ? "Tentar de novo" : "Ir para o pagamento"} ({formatarPreco(pedido.total)})
          </a>
        )}
        {aberto && <AtualizarPedido />}
        {(pedido.situacao === "Cancelado" || (!pago && !reservaValendo && !emAnalise)) && (
          <Link href="/acervo" className={BOTAO_PRINCIPAL}>
            Voltar ao acervo
          </Link>
        )}
        <BotaoContato mensagem={mensagem} destaque={pago} />
      </div>

      <section aria-labelledby="resumo" className="mt-10 rounded-g border border-borda bg-superficie p-5">
        <h2 id="resumo" className="text-[20px] leading-7 font-medium">
          Resumo
        </h2>
        <ul data-sac-livre className="mt-3 divide-y divide-borda">
          {pedido.itens.map((i) => (
            <li key={i.livroId} className="flex items-baseline justify-between gap-4 py-2.5">
              <span className="min-w-0">
                <span className="block font-medium text-texto">{i.titulo}</span>
                {autorConhecido(i.autor) && <span className="block text-sm text-texto-2">{autorConhecido(i.autor)}</span>}
                {pago && i.indisponivel && (
                  <span className="mt-1 inline-block rounded-p bg-aviso-fundo px-2 py-0.5 text-xs font-medium text-aviso">
                    Já tinha sido vendido
                  </span>
                )}
              </span>
              <span className="shrink-0 tabular-nums">{formatarPreco(i.preco)}</span>
            </li>
          ))}
        </ul>
        <dl data-sac-livre className="mt-3 space-y-1.5 border-t border-borda pt-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-texto-2">Livros</dt>
            <dd className="tabular-nums">{formatarPreco(pedido.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-texto-2">
              {pedido.entrega === "retirada" ? "Retirada" : `Frete${pedido.freteServico ? ` (${pedido.freteServico})` : ""}`}
            </dt>
            <dd className="tabular-nums">{pedido.entrega === "retirada" ? "Grátis" : formatarPreco(pedido.frete)}</dd>
          </div>
          <div className="flex justify-between gap-4 pt-1.5 text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatarPreco(pedido.total)}</dd>
          </div>
          {pedido.valorDevolvido > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-texto-2">Valor devolvido</dt>
              <dd className="tabular-nums">{formatarPreco(pedido.valorDevolvido)}</dd>
            </div>
          )}
        </dl>
        <p className="mt-4 text-sm leading-6 text-texto-2">
          {pedido.entrega === "retirada" ? (
            <>
              Retirada: {RETIRADA.endereco}, {RETIRADA.cidade}, <span className="whitespace-nowrap">CEP {RETIRADA.cep}</span>.{" "}
              {RETIRADA.horario}.
            </>
          ) : pedido.fretePrazo && mostraPrazo ? (
            `Entrega em ${pedido.fretePrazo}, contados a partir do envio.`
          ) : null}
          {pedido.formaPagamento
            ? ` ${pedido.situacao === "Aguardando pagamento" || pedido.situacao === "Cancelado" ? "Forma de pagamento" : "Pago com"}: ${nomeDaForma(pedido.formaPagamento)}.`
            : ""}
          {rastreio && !rastreioEmDestaque && !retirada ? ` Rastreio: ${rastreio}.` : ""}
        </p>
        {datas.some(([, quando]) => quando) && (
          <dl data-sac-livre className="mt-3 space-y-1.5 border-t border-borda pt-3 text-sm">
            {datas.map(
              ([rotulo, quando]) =>
                quando && (
                  <div key={rotulo} className="flex justify-between gap-4">
                    <dt className="text-texto-2">{rotulo}</dt>
                    <dd className="tabular-nums">{hora(quando)}</dd>
                  </div>
                ),
            )}
          </dl>
        )}
      </section>
      <p className="mt-6 text-sm text-texto-3">Guarde este link para acompanhar o pedido.</p>
    </div>
  );
}
