"use client";

import { useCallback, useSyncExternalStore } from "react";
import { formatarPreco, separarEstado, type Livro } from "@/data/livros";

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

/** Número do WhatsApp da loja configurado em NEXT_PUBLIC_WHATSAPP_LOJA (só dígitos). */
export function numeroWhatsappLoja(): string {
  const bruto = (process.env.NEXT_PUBLIC_WHATSAPP_LOJA ?? "").replace(/\D/g, "");
  return bruto.length >= 10 ? bruto : "";
}

/** Máscara simples de CEP brasileiro: 00000-000. */
export function formatarCep(texto: string): string {
  const d = texto.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

export function formatarPrecoSacola(preco: number): string {
  return preco > 0 ? formatarPreco(preco) : "A combinar";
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
    return `- ${l.titulo} (${l.id}) · ${categoria} · ${formatarPrecoSacola(l.preco)}`;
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
    "Oi, sebolinhas! Gostaria de reservar estes livros da minha sacola:",
    "",
    ...linhas,
    "",
    linhaSubtotal + blocoCep,
  ].join("\n");
}

export function linkWhatsappSacola(itens: Livro[], cep = ""): string | null {
  const numero = numeroWhatsappLoja();
  if (!numero || itens.length === 0) return null;
  const texto = montarMensagemSacola(itens, cep);
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
