import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CascaAcervo } from "@/components/acervo/CascaAcervo";
import { Rodape } from "@/components/Secoes";
import { LimparSacola } from "@/components/pedido/LimparSacola";
import { formatarPreco } from "@/data/livros";
import { RETIRADA } from "@/data/loja";
import { sincronizarOrder } from "@/lib/pagamento/sincronizar";
import { consultarPedido, type PedidoPublico } from "@/lib/pedidos/servidor";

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

function linkWhatsapp(codigo: string) {
  const numero = (process.env.NEXT_PUBLIC_WHATSAPP_LOJA ?? "").replace(/\D/g, "");
  if (numero.length < 10) return null;
  const texto = `Olá! Fiz o pedido ${codigo} no site do sebolinhas.`;
  return `https://wa.me/${numero.startsWith("55") ? numero : `55${numero}`}?text=${encodeURIComponent(texto)}`;
}

async function ConteudoPedido({ params, searchParams }: Props) {
  const { codigo } = await params;
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : "";

  let pedido = await consultarPedido(token);
  if (!pedido || pedido.codigo !== decodeURIComponent(codigo)) return <NaoEncontrado />;

  // Voltou do Mercado Pago: confere na hora, sem esperar o aviso.
  if (pedido.situacao === "Aguardando pagamento" && pedido.mpOrderId) {
    const r = await sincronizarOrder(pedido.mpOrderId, pedido.codigo);
    if (r.estado === "registrado") pedido = (await consultarPedido(token)) ?? pedido;
  }
  return <Pedido pedido={pedido} />;
}

function NaoEncontrado() {
  return (
    <div>
      <h1 className="titulo text-[32px] leading-10">Pedido não encontrado</h1>
      <p className="mt-3 text-lg leading-7 text-texto-2">
        Confira se o endereço está completo, do jeito que veio do Mercado Pago. Se precisar, fale com a gente.
      </p>
      <Link
        href="/acervo"
        className="pressionavel mt-6 inline-flex h-12 items-center rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover"
      >
        Voltar ao acervo
      </Link>
    </div>
  );
}

function Pedido({ pedido }: { pedido: PedidoPublico }) {
  const pago = pedido.situacao === "Pago" || pedido.situacao === "Enviado" || pedido.situacao === "Entregue";
  const emAnalise =
    pedido.situacao === "Aguardando pagamento" && /^(action_required|processing|in_review)/.test(pedido.mpStatus ?? "");
  const whatsapp = linkWhatsapp(pedido.codigo);
  const reservaValendo = pedido.reservaValendo;

  let titulo: string;
  let texto: string;
  let tom: "sucesso" | "aviso" | "neutro";
  if (pago) {
    titulo = "Pagamento aprovado!";
    texto =
      pedido.entrega === "retirada"
        ? "Já estamos separando seus livros. Combine a retirada com a gente pelo WhatsApp."
        : "Já estamos separando seus livros. Avisamos pelo WhatsApp quando forem enviados.";
    tom = "sucesso";
  } else if (pedido.situacao === "Cancelado") {
    titulo = "Pedido cancelado";
    texto = "A reserva venceu antes do pagamento, e os livros voltaram para a vitrine.";
    tom = "neutro";
  } else if (emAnalise) {
    titulo = "Pagamento em análise";
    texto = `Assim que o Mercado Pago confirmar, avisamos você. Seus livros ficam guardados até ${hora(pedido.reservaAte)}.`;
    tom = "aviso";
  } else if (reservaValendo) {
    titulo = "Pagamento não concluído";
    texto = pedido.checkoutUrl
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

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {!pago && pedido.situacao === "Aguardando pagamento" && pedido.checkoutUrl && !emAnalise && (
          <a
            href={pedido.checkoutUrl}
            className="pressionavel inline-flex h-12 items-center justify-center rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover"
          >
            Tentar de novo ({formatarPreco(pedido.total)})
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
        {whatsapp && (pago || pedido.situacao === "Aguardando pagamento") && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className={`pressionavel inline-flex h-12 items-center justify-center rounded-m px-5 font-semibold ${
              pago
                ? "bg-verde-acao text-superficie hover:bg-verde-acao-hover"
                : "border border-borda bg-superficie text-texto hover:bg-superficie-2"
            }`}
          >
            Falar com a gente no WhatsApp
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        )}
        {(pedido.situacao === "Cancelado" || (!pago && !reservaValendo && !emAnalise)) && (
          <Link
            href="/acervo"
            className="pressionavel inline-flex h-12 items-center justify-center rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover"
          >
            Voltar ao acervo
          </Link>
        )}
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
          {pedido.entrega === "retirada"
            ? `Retirada: ${RETIRADA.endereco}, CEP ${RETIRADA.cep}. ${RETIRADA.horario}.`
            : pedido.fretePrazo
              ? `Entrega em ${pedido.fretePrazo}, contados a partir do envio.`
              : null}
          {pedido.formaPagamento
            ? ` ${pedido.situacao === "Aguardando pagamento" || pedido.situacao === "Cancelado" ? "Forma de pagamento" : "Pago com"}: ${pedido.formaPagamento}.`
            : ""}
          {pedido.rastreio ? ` Rastreio: ${pedido.rastreio}.` : ""}
        </p>
      </section>
      <p className="mt-6 text-sm text-texto-3">Guarde este link para acompanhar o pedido.</p>
    </div>
  );
}
