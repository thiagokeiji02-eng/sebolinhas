import type { AvisoEmail, EnderecoPedido, PedidoPainel, ProblemaPedido } from "@/lib/pedidos/painel";
import { emReais } from "../formato";

// Datas e textos dos pedidos reais. As datas usam o relógio de quem está no painel (as de
// ../formato usam o "hoje" fixo dos dados de exemplo).

const meiaNoite = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export function diasDesde(iso: string): number {
  return Math.round((meiaNoite(new Date()) - meiaNoite(new Date(iso))) / 86_400_000);
}

export function relativo(iso: string): string {
  const n = diasDesde(iso);
  if (n === 0) return "hoje";
  if (n < 0) return n === -1 ? "amanhã" : `em ${-n} dias`;
  return n === 1 ? "ontem" : `há ${n} dias`;
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/** "22/12", com o ano quando não é o atual. */
export function diaMes(iso: string): string {
  const d = new Date(iso);
  const ano = d.getFullYear() === new Date().getFullYear() ? "" : `/${d.getFullYear()}`;
  return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}${ano}`;
}

/** "15h40" */
export function hora(iso: string): string {
  const d = new Date(iso);
  return `${d.getHours()}h${doisDigitos(d.getMinutes())}`;
}

export const diaHora = (iso: string) => `${diaMes(iso)} às ${hora(iso)}`;

export type PeriodoPedidos = "tudo" | "hoje" | "7" | "30" | "mes";

export const PERIODOS: { id: PeriodoPedidos; rotulo: string }[] = [
  { id: "tudo", rotulo: "Tudo" },
  { id: "hoje", rotulo: "Hoje" },
  { id: "7", rotulo: "7 dias" },
  { id: "30", rotulo: "30 dias" },
  { id: "mes", rotulo: "Este mês" },
];

export function noPeriodo(iso: string, periodo: PeriodoPedidos): boolean {
  if (periodo === "tudo") return true;
  if (periodo === "mes") {
    const [d, hoje] = [new Date(iso), new Date()];
    return d.getMonth() === hoje.getMonth() && d.getFullYear() === hoje.getFullYear();
  }
  return diasDesde(iso) < (periodo === "hoje" ? 1 : Number(periodo));
}

export const quantosLivros = (n: number) => (n === 1 ? "1 livro" : `${n} livros`);

/** "São Paulo/SP" ou "Retirada" */
export function destino(p: PedidoPainel): string {
  if (p.entrega === "retirada") return "Retirada";
  return [p.endereco?.cidade, p.endereco?.uf].filter(Boolean).join("/") || "Envio";
}

export function linhasEndereco(e: EnderecoPedido): string[] {
  const cep = (e.cep ?? "").replace(/\D/g, "");
  return [
    [e.logradouro, e.numero, e.complemento].filter(Boolean).join(", "),
    e.bairro ?? "",
    [e.cidade, e.uf].filter(Boolean).join("/"),
    cep ? `CEP ${cep.replace(/^(\d{5})(\d{3})$/, "$1-$2")}` : "",
  ].filter(Boolean);
}

export const PROBLEMAS: Record<ProblemaPedido, string> = {
  livro_vendido: "Livro já vendido",
  valor_diferente: "Valor diferente",
  reembolso_parcial: "Reembolso parcial",
  contestacao: "Contestação no cartão",
};

/** Na retirada com a loja, "Entregue" quer dizer que o cliente já veio buscar. */
export const nomeDaSituacao = (p: PedidoPainel) =>
  p.situacao === "Entregue" && p.entrega === "retirada" ? "Retirado" : p.situacao;

const SETE_DIAS = 7 * 86_400_000;

/** Cancelado há pouco: um pagamento ainda pode ter entrado depois. */
export const canceladoHaPouco = (p: PedidoPainel) =>
  p.situacao === "Cancelado" && p.canceladoEm !== null && Date.now() - Date.parse(p.canceladoEm) < SETE_DIAS;

/** O que houve e o que fazer, em duas frases. */
export function explicarProblema(p: PedidoPainel): { houve: string; fazer: string } {
  const retirada = p.entrega === "retirada";
  const espere =
    p.situacao === "Pago" ? (retirada ? "Não entregue ainda. " : "Não envie ainda. ") : "";
  switch (p.problema) {
    case "livro_vendido":
      return {
        houve: `Quando o pagamento chegou, ${p.itens.length === 1 ? "o" : "um"} livro deste pedido já tinha outro destino.`,
        fazer:
          p.situacao === "Devolvido"
            ? "O valor já foi devolvido. Confira se o cliente está avisado e marque como resolvido."
            : `${espere}Combine com o cliente e devolva o valor no Mercado Pago. Se devolver tudo, o pedido vira Devolvido.`,
      };
    case "valor_diferente":
      return {
        houve:
          p.valorPago === null
            ? `O Mercado Pago não informou quanto foi pago. O total do pedido é ${emReais(p.total)}.`
            : `O Mercado Pago informou ${emReais(p.valorPago)}, e o total do pedido é ${emReais(p.total)}.`,
        fazer: `Confira o pagamento no Mercado Pago${
          p.situacao === "Pago" ? ` antes de ${retirada ? "entregar" : "enviar"}` : ""
        }. Se estiver certo, marque como resolvido.`,
      };
    case "reembolso_parcial":
      return {
        houve: `Foram devolvidos ${emReais(p.valorDevolvido)} de ${emReais(p.total)}.`,
        fazer: `Confira se a devolução foi combinada com o cliente${
          p.situacao === "Pago" ? ` e o que ainda precisa ser ${retirada ? "entregue" : "enviado"}` : ""
        }.`,
      };
    default:
      return {
        houve: "O cliente contestou a cobrança com o banco ou com o cartão.",
        fazer:
          !retirada && (p.situacao === "Enviado" || p.situacao === "Entregue")
            ? "Responda à contestação no Mercado Pago. O código de rastreio ajuda a mostrar que o pedido foi enviado."
            : `${espere}Responda à contestação no Mercado Pago e espere o resultado.`,
      };
  }
}

export function motivoCancelado(p: PedidoPainel): string {
  if (p.motivoCancelamento === "loja") return "Cancelado pela loja.";
  if (p.motivoCancelamento === "cobranca") return "A cobrança venceu ou foi cancelada no Mercado Pago.";
  if (p.motivoCancelamento === "prazo") return "O prazo para pagar venceu.";
  return "Cancelado sem pagamento.";
}

const EMAILS: Record<string, string> = {
  pagamento_pendente: "Pagamento pendente",
  pagamento_analise: "Pagamento em análise",
  pagamento_conferindo: "Pagamento em conferência",
  pagamento_negado: "Pagamento negado",
  pagamento_confirmado: "Pagamento confirmado",
  problema_livro_vendido: "Livro já vendido",
  problema_valor: "Valor diferente",
  reembolso_parcial: "Reembolso parcial",
  contestacao: "Contestação",
  devolvido: "Valor devolvido",
  cancelado: "Pedido cancelado",
  enviado: "Pedido enviado",
  saiu_entrega: "Saiu para entrega",
};

export const nomeDoEmail = (a: AvisoEmail) =>
  a.evento === "pagamento_confirmado" && a.destinatario === "equipe" ? "Venda nova" : (EMAILS[a.evento] ?? a.evento);

export function situacaoDoEmail(a: AvisoEmail): string {
  switch (a.situacao) {
    case "enviado":
      return a.enviadoEm ? `Enviado em ${diaHora(a.enviadoEm)}` : "Enviado";
    case "falhou":
      return "Não saiu";
    case "dispensado":
      return "Não foi preciso enviar";
    default:
      return "Na fila para sair";
  }
}

/** Mensagem que já vai escrita no WhatsApp. Quem envia é a pessoa. */
export function mensagemWhatsapp(p: PedidoPainel, origem: string): string {
  const nome = p.nome.trim().split(/\s+/)[0] ?? "";
  const inicio = `Oi, ${nome}! Aqui é do sebolinhas, sobre o seu pedido ${p.codigo}.`;
  const link = p.token ? ` ${origem}/pedido/${p.codigo}?t=${p.token}` : "";
  if (p.problema) return `${inicio} `;
  switch (p.situacao) {
    case "Aguardando pagamento":
      return `${inicio} Ele ainda está esperando o pagamento. Se quiser continuar, é por aqui:${link}`;
    case "Pago":
      return p.entrega === "retirada"
        ? `${inicio} O pagamento foi confirmado. Vamos combinar o dia da retirada?`
        : `${inicio} O pagamento foi confirmado e já vamos preparar o envio.`;
    case "Enviado":
      return `${inicio} Ele já foi enviado${p.rastreio ? `. O código de rastreio é ${p.rastreio}` : ""}.`;
    default:
      return `${inicio} `;
  }
}
