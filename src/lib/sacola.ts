"use client";

import { useCallback, useSyncExternalStore } from "react";
import { formatarPreco, formatarPrecoLivro, separarEstado, type Livro } from "@/data/livros";
import { linkWhatsappLoja } from "@/lib/whatsapp";

/*
 * Sacola da loja, compartilhada entre a página inicial e o acervo.
 * Fica no localStorage (chave "sebolinhas:sacola", lista de ids de livros) para não
 * se perder ao trocar de página ou recarregar. Cada exemplar é único: sem quantidade.
 */

const CHAVE = "sebolinhas:sacola";
const EVENTO = "sebolinhas:sacola";
const VAZIA: string[] = [];

let cacheTexto: string | null = null;
let cacheLista: string[] = VAZIA;

function ler(): string[] {
  if (typeof window === "undefined") return VAZIA;
  let texto: string | null = null;
  try {
    texto = window.localStorage.getItem(CHAVE);
  } catch {
    return cacheLista;
  }
  if (texto === cacheTexto) return cacheLista;
  cacheTexto = texto;
  try {
    const valor: unknown = texto ? JSON.parse(texto) : [];
    cacheLista = Array.isArray(valor) ? valor.filter((v): v is string => typeof v === "string") : VAZIA;
  } catch {
    cacheLista = VAZIA;
  }
  return cacheLista;
}

function gravar(lista: string[]) {
  cacheLista = lista;
  if (typeof window === "undefined") return;
  try {
    cacheTexto = JSON.stringify(lista);
    window.localStorage.setItem(CHAVE, cacheTexto);
  } catch {
    // Sem localStorage (modo privado antigo): a sacola vale só nesta página.
  }
  window.dispatchEvent(new Event(EVENTO));
}

function assinar(avisar: () => void) {
  const aoMudar = (e: Event) => {
    if (e instanceof StorageEvent && e.key !== CHAVE) return;
    avisar();
  };
  window.addEventListener(EVENTO, aoMudar);
  window.addEventListener("storage", aoMudar);
  return () => {
    window.removeEventListener(EVENTO, aoMudar);
    window.removeEventListener("storage", aoMudar);
  };
}

export function useSacola() {
  const ids = useSyncExternalStore(assinar, ler, () => VAZIA);

  const adicionar = useCallback((id: string) => {
    const atual = ler();
    if (!atual.includes(id)) gravar([...atual, id]);
  }, []);

  const remover = useCallback((id: string) => {
    const atual = ler();
    if (!atual.includes(id)) return;
    gravar(atual.filter((item) => item !== id));
  }, []);

  const restaurar = useCallback((id: string, indice?: number) => {
    const atual = ler();
    if (atual.includes(id)) return;
    if (typeof indice === "number" && indice >= 0 && indice <= atual.length) {
      const proxima = [...atual];
      proxima.splice(indice, 0, id);
      gravar(proxima);
      return;
    }
    gravar([...atual, id]);
  }, []);

  const limpar = useCallback(() => {
    if (ler().length > 0) gravar([]);
  }, []);

  const sincronizarDisponiveis = useCallback((idsValidos: Set<string>): string[] => {
    const atual = ler();
    if (atual.length === 0) return [];
    const retirados = atual.filter((id) => !idsValidos.has(id));
    if (retirados.length > 0) {
      gravar(atual.filter((id) => idsValidos.has(id)));
    }
    return retirados;
  }, []);

  return { ids, adicionar, remover, restaurar, limpar, sincronizarDisponiveis };
}

/*
 * Pedido feito neste aparelho que ainda espera pagamento ("sebolinhas:pedido-aberto:v1"). Guarda só o
 * código, o link da página do pedido, o prazo da reserva e os ids dos livros. Com ele, a sacola leva a
 * pessoa de volta ao pagamento em vez de mostrar os próprios livros como separados para outra pessoa.
 */
export type PedidoAberto = { codigo: string; link: string; prazo: number; livros: string[] };

const CHAVE_PEDIDO = "sebolinhas:pedido-aberto:v1";
const EVENTO_PEDIDO = "sebolinhas:pedido-aberto";

let cachePedidoTexto: string | null = null;
let cachePedido: PedidoAberto | null = null;
/** Código do pedido gravado por esta própria página (a que foi para o Mercado Pago). */
let pedidoGravadoAqui: string | null = null;

export function lerPedidoAberto(): PedidoAberto | null {
  if (typeof window === "undefined") return null;
  let texto: string | null = null;
  try {
    texto = window.localStorage.getItem(CHAVE_PEDIDO);
  } catch {
    return cachePedido;
  }
  if (texto === cachePedidoTexto) return cachePedido;
  cachePedidoTexto = texto;
  cachePedido = null;
  try {
    const v = (texto ? JSON.parse(texto) : null) as Partial<PedidoAberto> | null;
    if (
      v &&
      typeof v.codigo === "string" &&
      typeof v.link === "string" &&
      v.link.startsWith("/pedido/") &&
      typeof v.prazo === "number" &&
      Array.isArray(v.livros) &&
      v.livros.every((id) => typeof id === "string")
    ) {
      cachePedido = { codigo: v.codigo, link: v.link, prazo: v.prazo, livros: v.livros };
    }
  } catch {
    // formato estranho: como se não houvesse pedido
  }
  return cachePedido;
}

function assinarPedido(avisar: () => void) {
  const aoMudar = (e: Event) => {
    if (e instanceof StorageEvent && e.key !== CHAVE_PEDIDO && e.key !== null) return;
    avisar();
  };
  window.addEventListener(EVENTO_PEDIDO, aoMudar);
  window.addEventListener("storage", aoMudar);
  return () => {
    window.removeEventListener(EVENTO_PEDIDO, aoMudar);
    window.removeEventListener("storage", aoMudar);
  };
}

/** Guarda o pedido recém-criado. Sem o prazo do servidor, vale o tempo padrão da reserva. */
export function guardarPedidoAberto(dados: Omit<PedidoAberto, "prazo">, reservaAte: string | undefined, minutosReserva: number) {
  const prazoServidor = Date.parse(reservaAte ?? "");
  const pedido: PedidoAberto = {
    ...dados,
    prazo: Number.isFinite(prazoServidor) ? prazoServidor : Date.now() + minutosReserva * 60_000,
  };
  pedidoGravadoAqui = pedido.codigo;
  try {
    window.localStorage.setItem(CHAVE_PEDIDO, JSON.stringify(pedido));
  } catch {
    // Sem localStorage: a sacola só não vai lembrar do pedido.
  }
  window.dispatchEvent(new Event(EVENTO_PEDIDO));
}

/*
 * Número desta tentativa de compra ("sebolinhas:tentativa:v1"), guardado com os ids dos livros. Se a
 * resposta do servidor se perder, tentar de novo com o mesmo número devolve o mesmo pedido, em vez de
 * criar outro. Muda quando a sacola muda ou quando o pedido termina.
 */
const CHAVE_TENTATIVA = "sebolinhas:tentativa:v1";
let tentativaAtual: { id: string; livros: string } | null = null;

export function tentativaDaSacola(ids: string[]): string | undefined {
  const livros = [...ids].sort().join(",");
  try {
    const v = JSON.parse(window.localStorage.getItem(CHAVE_TENTATIVA) ?? "null") as Partial<{ id: string; livros: string }> | null;
    if (typeof v?.id === "string" && typeof v.livros === "string") tentativaAtual = { id: v.id, livros: v.livros };
  } catch {
    // Sem localStorage: vale a desta página.
  }
  if (tentativaAtual?.livros === livros) return tentativaAtual.id;
  // Navegador antigo ou endereço sem https: segue sem o número.
  if (typeof crypto === "undefined" || !crypto.randomUUID) return undefined;
  tentativaAtual = { id: crypto.randomUUID(), livros };
  try {
    window.localStorage.setItem(CHAVE_TENTATIVA, JSON.stringify(tentativaAtual));
  } catch {
    // idem
  }
  return tentativaAtual.id;
}

function esquecerTentativa() {
  tentativaAtual = null;
  try {
    window.localStorage.removeItem(CHAVE_TENTATIVA);
  } catch {
    // idem
  }
}

export function esquecerPedidoAberto() {
  esquecerTentativa();
  try {
    if (window.localStorage.getItem(CHAVE_PEDIDO) === null) return;
    window.localStorage.removeItem(CHAVE_PEDIDO);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(EVENTO_PEDIDO));
}

export function foiGravadoAqui(codigo: string) {
  return pedidoGravadoAqui === codigo;
}

export function usePedidoAberto() {
  return useSyncExternalStore(assinarPedido, lerPedidoAberto, () => null);
}

/** Máscara simples de CEP brasileiro: 00000-000. */
export function formatarCep(texto: string): string {
  const d = texto.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

export function resumoPrecosSacola(itens: Livro[]) {
  let soma = 0;
  let comPreco = 0;
  let semPreco = 0;
  for (const l of itens) {
    if (l.preco > 0) {
      soma += l.preco;
      comPreco += 1;
    } else {
      semPreco += 1;
    }
  }
  return { soma, comPreco, semPreco };
}

export function montarMensagemSacola(itens: Livro[], cep = ""): string {
  const linhas = itens.map((l) => {
    const { categoria } = separarEstado(l.estado);
    return `- ${l.titulo} (${l.id}) · ${categoria} · ${formatarPrecoLivro(l.preco)}`;
  });

  const { soma, semPreco, comPreco } = resumoPrecosSacola(itens);
  let linhaSubtotal = "";
  if (comPreco === 0) {
    linhaSubtotal = "Valor total: A combinar";
  } else if (semPreco > 0) {
    const complemento = semPreco === 1 ? "1 a combinar" : `${semPreco} a combinar`;
    linhaSubtotal = `Subtotal parcial: ${formatarPreco(soma)} (+ ${complemento})`;
  } else {
    linhaSubtotal = `Subtotal: ${formatarPreco(soma)}`;
  }

  const cepLimpo = formatarCep(cep);
  const blocoCep = cepLimpo.replace(/\D/g, "").length === 8 ? `\nCEP para calcular o frete: ${cepLimpo}` : "";

  return [
    "Oi, sebolinhas! Gostaria de pedir estes livros da minha sacola:",
    "",
    ...linhas,
    "",
    linhaSubtotal + blocoCep,
  ].join("\n");
}

export function linkWhatsappSacola(itens: Livro[], cep = ""): string | null {
  if (itens.length === 0) return null;
  return linkWhatsappLoja(montarMensagemSacola(itens, cep));
}
