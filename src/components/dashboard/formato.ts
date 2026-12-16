import { HOJE, livroPorId, type Pedido } from "@/data/dashboard";

const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const reaisInteiro = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});
const numero = new Intl.NumberFormat("pt-BR");

/** R$ 34,90 (troca o espaço especial por um espaço comum para não quebrar a busca). */
export const emReais = (v: number) => reais.format(v).replace(/ /g, " ");
export const emReaisInteiro = (v: number) => reaisInteiro.format(v).replace(/ /g, " ");
export const emNumero = (v: number) => numero.format(v);

const dia = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return Date.UTC(a, m - 1, d);
};

/** Dias entre a data e "hoje" da prévia. */
export const diasAtras = (iso: string) => Math.round((dia(HOJE) - dia(iso)) / 86_400_000);

export const diaMes = (iso: string) => {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
};

const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const diaSemana = (iso: string) => SEMANA[new Date(dia(iso)).getUTCDay()];

export const relativo = (iso: string) => {
  const n = diasAtras(iso);
  if (n === 0) return "hoje";
  if (n === 1) return "ontem";
  if (n < 0) return n === -1 ? "amanhã" : `em ${-n} dias`;
  return `há ${n} dias`;
};

export const subtotal = (p: Pedido) => p.itens.reduce((s, id) => s + livroPorId(id).preco, 0);
export const totalPedido = (p: Pedido) => subtotal(p) + p.frete;
