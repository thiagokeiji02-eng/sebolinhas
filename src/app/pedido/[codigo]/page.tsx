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
import { linkWhatsappLoja } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Seu pedido · sebolinhas",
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
      <h1 className="titulo text-[32px] leading-10">Seu pedido</h1>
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

async function ConteudoPedido({ params, searchParams }: Props) {
  const { codigo } = await params;
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : "";

  let pedido = await consultarPedido(token);
  if (!pedido || pedido.codigo !== decodificar(codigo)) return <NaoEncontrado codigo={codigo} />;

  // Voltou do Mercado Pago: confere na hora, sem esperar o aviso.
  if (pedido.situacao === "Aguardando pagamento" && pedido.mpOrderId) {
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
  const talvez = decodificar(codigo).trim().toUpperCase();
  const mensagem = /^SB-\d{1,9}$/.test(talvez)
    ? `Olá! Não consegui abrir o pedido ${talvez} no site do sebolinhas.`
    : "Olá! Não consegui abrir meu pedido no site do sebolinhas.";
  return (
    <div>
      <h1 className="titulo text-[32px] leading-10">Pedido não encontrado</h1>
      <p className="mt-3 text-lg leading-7 text-texto-2">
        O link pode estar incompleto. Abra de novo o link inteiro do seu pedido ou fale com a gente, que conferimos
        para você.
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
  // Análise de verdade: antifraude do Mercado Pago, ou cartão (ou outra forma que não seja Pix nem boleto)
  // sendo processado. Pix ou boleto gerado e ainda não pago é "falta pagar".
  const emAnalise =
    aberto &&
    (/^in_review|pending_review/.test(mp) || (mp.startsWith("processing") && forma !== "" && forma !== "Pix" && forma !== "Boleto"));
  const faltaPagar = aberto && !emAnalise && /^(action_required|processing)/.test(mp);
  const linkPagamento = aberto && !emAnalise ? pedido.checkoutUrl : null;
  // Sem o número configurado, o contato é o Instagram.
  const mensagem = `Olá! Fiz o pedido ${pedido.codigo} no site do sebolinhas.`;
  const canal = linkWhatsappLoja(mensagem) ? "WhatsApp" : "Instagram";
  const retirada = pedido.entrega === "retirada";
  const rastreioEmDestaque = pedido.situacao === "Enviado" && !retirada && pedido.rastreio ? pedido.rastreio : null;

  let titulo: string;
  let texto: string;
  let tom: "sucesso" | "aviso" | "neutro";
  if (pedido.situacao === "Pago" && pedido.conflito) {
    // Pagou, mas algum livro já tinha outro destino: a devolução é combinada com a loja.
    titulo = "Pagamento recebido";
    texto = `O pagamento chegou, mas um ou mais livros deste pedido já não estavam disponíveis. Fale com a gente pelo ${canal} para receber o dinheiro de volta.`;
    tom = "aviso";
  } else if (pedido.situacao === "Enviado" && retirada) {
    titulo = "Seus livros estão separados";
    texto = `Combine a retirada com a gente pelo ${canal}.`;
    tom = "sucesso";
  } else if (pedido.situacao === "Enviado") {
    titulo = "Seu pedido foi enviado";
    texto = rastreioEmDestaque
      ? "Seus livros estão a caminho. Acompanhe a entrega com o código de rastreio abaixo."
      : `Seus livros estão a caminho. Se quiser o código de rastreio, peça para a gente pelo ${canal}.`;
    tom = "sucesso";
  } else if (pedido.situacao === "Entregue") {
    titulo = "Pedido entregue";
    texto = `Seus livros foram entregues. Boa leitura! Se algo não estiver certo, fale com a gente pelo ${canal}.`;
    tom = "sucesso";
  } else if (pago) {
    titulo = "Pagamento aprovado!";
    texto = retirada
      ? `Já estamos separando seus livros. Combine a retirada com a gente pelo ${canal}.`
      : `Já estamos separando seus livros. Quando eles forem postados, esta página mostra o código de rastreio. Qualquer dúvida, fale com a gente pelo ${canal}.`;
    tom = "sucesso";
  } else if (pedido.situacao === "Cancelado") {
    titulo = "Pedido cancelado";
    texto = "O pagamento não foi concluído, e os livros voltaram para a vitrine.";
    tom = "neutro";
  } else if (emAnalise) {
    titulo = "Pagamento em análise";
    texto = `Assim que o Mercado Pago confirmar, esta página mostra o resultado. Seus livros ficam guardados até ${hora(pedido.reservaAte)} (horário de Brasília).`;
    tom = "aviso";
  } else if (faltaPagar) {
    titulo = "Falta pagar";
    const doQue = forma === "Pix" ? " do Pix" : forma === "Boleto" ? " do boleto" : "";
    texto = `O pagamento${doQue} ainda não chegou. Seus livros ficam guardados até ${hora(pedido.reservaAte)} (horário de Brasília).${
      linkPagamento ? "" : ` Se precisar do link de pagamento, fale com a gente pelo ${canal}.`
    }`;
    tom = "aviso";
  } else if (reservaValendo) {
    titulo = "Pagamento não concluído";
    texto = linkPagamento
      ? `Seus livros continuam separados até ${hora(pedido.reservaAte)} (horário de Brasília). Você pode tentar de novo.`
      : `Seus livros continuam separados até ${hora(pedido.reservaAte)} (horário de Brasília). Fale com a gente para concluir.`;
    tom = "aviso";
  } else {
    titulo = "A reserva venceu";
    texto = "O tempo para pagar acabou e os livros podem voltar para a vitrine. Se ainda quiser, faça um novo pedido.";
    tom = "neutro";
  }

  const corFaixa =
    tom === "sucesso" ? "bg-sucesso-fundo text-sucesso" : tom === "aviso" ? "bg-aviso-fundo text-aviso" : "bg-superficie-2 text-texto-2";

  return (
    <div>
      {pago && <LimparSacola ids={pedido.itens.map((i) => i.livroId)} />}
      <p className="text-sm font-medium text-texto-3 tabular-nums">Pedido {pedido.codigo}</p>
      <h1 className="titulo mt-1 text-[32px] leading-10 md:text-[40px] md:leading-[48px]">{titulo}</h1>
      <p className={`mt-4 rounded-m px-4 py-3 text-base leading-6 ${corFaixa}`} role="status">
        {texto}
      </p>
      {rastreioEmDestaque && (
        <div className="mt-4 rounded-m border border-borda bg-superficie px-4 py-3">
          <p className="text-sm text-texto-2">Código de rastreio</p>
          <p className="mt-1 text-xl leading-7 font-semibold tracking-wide break-all text-texto select-all">
            {rastreioEmDestaque}
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {linkPagamento && (
          <a href={linkPagamento} className={BOTAO_PRINCIPAL}>
            {faltaPagar ? "Voltar ao pagamento" : `Tentar de novo (${formatarPreco(pedido.total)})`}
          </a>
        )}
        {emAnalise && (
          <a
            href=""
            className="pressionavel inline-flex h-12 items-center justify-center rounded-m border border-borda bg-superficie px-5 font-semibold text-texto hover:bg-superficie-2"
          >
            Atualizar
          </a>
        )}
        {(pedido.situacao === "Cancelado" || (!pago && !reservaValendo && !emAnalise)) && (
          <Link href="/acervo" className={BOTAO_PRINCIPAL}>
            Voltar ao acervo
          </Link>
        )}
        <BotaoContato mensagem={mensagem} destaque={pago} />
      </div>

      <section aria-labelledby="resumo" className="mt-10 rounded-g border border-borda bg-superficie p-5">
        <h2 id="resumo" className="titulo text-[22px] leading-7">
          Resumo
        </h2>
        <ul className="mt-3 divide-y divide-borda">
          {pedido.itens.map((i) => (
            <li key={i.livroId} className="flex items-baseline justify-between gap-4 py-2.5">
              <span className="min-w-0">
                <span className="block font-medium text-texto">{i.titulo}</span>
                {i.autor && <span className="block text-sm text-texto-2">{i.autor}</span>}
              </span>
              <span className="shrink-0 tabular-nums">{formatarPreco(i.preco)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-borda pt-3 text-sm">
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
        </dl>
        <p className="mt-4 text-sm leading-6 text-texto-2">
          {pedido.entrega === "retirada" ? (
            <>
              Retirada: {RETIRADA.endereco}, {RETIRADA.cidade}, <span className="whitespace-nowrap">CEP {RETIRADA.cep}</span>.{" "}
              {RETIRADA.horario}.
            </>
          ) : pedido.fretePrazo ? (
            `Entrega em ${pedido.fretePrazo}, contados a partir do envio.`
          ) : null}
          {pedido.formaPagamento
            ? ` ${pedido.situacao === "Aguardando pagamento" || pedido.situacao === "Cancelado" ? "Forma de pagamento" : "Pago com"}: ${nomeDaForma(pedido.formaPagamento)}.`
            : ""}
          {pedido.rastreio && !rastreioEmDestaque ? ` Rastreio: ${pedido.rastreio}.` : ""}
        </p>
      </section>
      <p className="mt-6 text-sm text-texto-3">Guarde este link para acompanhar o pedido.</p>
    </div>
  );
}
