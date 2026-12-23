"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { precisaDaEquipe, usePedidos, type PedidoPainel } from "@/lib/pedidos/painel";
import { emReais } from "../formato";
import { tocarAviso } from "../atendimento/ContadorAtendimento";
import { mostrarAviso } from "./avisos";
import { PROBLEMAS, quantosLivros } from "./textos";
import "./pedidos.css";

const CHAVE = "sebolinhas:vendas-avisadas:v1";
/** Sem armazenamento no navegador, a memória da aba evita repetir o aviso. */
let naMemoria: string[] | null = null;

function jaAvisadas(): string[] | null {
  try {
    const lista: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? "null");
    if (Array.isArray(lista)) return lista.map(String);
  } catch {
    /* sem armazenamento ou conteúdo estragado */
  }
  return naMemoria;
}

function guardar(lista: string[]) {
  naMemoria = lista.slice(-3000);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(naMemoria));
  } catch {
    /* fica só na memória */
  }
}

const chaveVenda = (p: PedidoPainel) => (p.pagoEm ? `${p.codigo}:pago` : null);
const chaveProblema = (p: PedidoPainel) => (p.problema ? `${p.codigo}:${p.problema}` : null);

/** Separa o que este navegador ainda não avisou e já marca como avisado. */
function novidades(pedidos: PedidoPainel[]) {
  const antes = jaAvisadas();
  const chaves = pedidos.flatMap((p) => [chaveVenda(p), chaveProblema(p)]).filter((c) => c !== null);
  const vistas = new Set(antes ?? []);
  const novas = new Set(chaves.filter((c) => !vistas.has(c)));
  if (antes === null || novas.size > 0) guardar([...vistas, ...novas]);
  // Primeira vez neste navegador: só memoriza, sem avisar vendas antigas.
  if (antes === null) return { vendas: [], problemas: [] };
  const problemas = pedidos.filter((p) => novas.has(chaveProblema(p) ?? ""));
  // Se outra pessoa já enviou, não é mais novidade. Com problema, o aviso é o do problema.
  const vendas = pedidos.filter((p) => novas.has(chaveVenda(p) ?? "") && p.situacao === "Pago" && !p.problema);
  return { vendas, problemas };
}

/**
 * Contador do item "Pedidos" no menu: pagos ainda não enviados e com problema. Fica montado em todas
 * as telas do painel, então também é ele que avisa (som e aviso na tela) quando entra uma venda.
 */
export function ContadorPedidos() {
  const { pedidos, carregado } = usePedidos();
  const router = useRouter();

  useEffect(() => {
    if (!carregado) return;
    let cancelado = false;

    const avisar = () => {
      if (cancelado) return;
      // O pedido que a pessoa está vendo já mudou na frente dela: não precisa de aviso.
      const aVista =
        document.visibilityState === "visible" && window.location.pathname === "/dashboard/pedidos"
          ? new URLSearchParams(window.location.search).get("pedido")?.trim().toUpperCase()
          : undefined;
      const novas = novidades(pedidos);
      const vendas = novas.vendas.filter((p) => p.codigo !== aVista);
      const problemas = novas.problemas.filter((p) => p.codigo !== aVista);
      if (vendas.length + problemas.length === 0) return;
      tocarAviso();
      const textos: { id: string; tom: "sucesso" | "atencao"; texto: string; pedido?: string }[] = [];
      if (vendas.length === 1) {
        const [p] = vendas;
        const entrega = p.entrega === "retirada" ? "para retirar" : "para enviar";
        const texto = `Venda nova: ${p.codigo}, ${quantosLivros(p.itens.length)}, ${emReais(p.total)}, ${entrega}.`;
        textos.push({ id: `venda-${p.codigo}`, tom: "sucesso", texto, pedido: p.codigo });
      } else if (vendas.length > 1) {
        textos.push({
          id: "vendas",
          tom: "sucesso",
          texto: `${vendas.length} vendas novas: ${vendas.slice(0, 3).map((p) => p.codigo).join(", ")}${vendas.length > 3 ? " e outras" : ""}.`,
          pedido: vendas[0].codigo,
        });
      }
      for (const p of problemas.slice(0, 2)) {
        textos.push({
          id: `problema-${p.codigo}`,
          tom: "atencao",
          texto: `${p.codigo} precisa de atenção: ${PROBLEMAS[p.problema!].toLocaleLowerCase("pt-BR")}.`,
          pedido: p.codigo,
        });
      }
      for (const t of textos) {
        mostrarAviso({ ...t, duracao: 15_000, esperarAba: true });
        if ("Notification" in window && Notification.permission === "granted") {
          try {
            const n = new Notification("Pedidos do sebolinhas", { body: t.texto, tag: `sebolinhas-${t.id}` });
            n.onclick = () => {
              window.focus();
              router.push(`/dashboard/pedidos?pedido=${t.pedido}`);
            };
          } catch {
            /* alguns celulares não deixam a página criar a notificação */
          }
        }
      }
    };

    // Com o painel aberto em mais de uma aba, só uma avisa: a que está à vista tem preferência.
    const reservar = () => {
      if (navigator.locks) void navigator.locks.request("sebolinhas:venda-nova", avisar);
      else avisar();
    };
    const t = window.setTimeout(reservar, document.visibilityState === "visible" ? 0 : 1500);
    return () => {
      cancelado = true;
      window.clearTimeout(t);
    };
  }, [pedidos, carregado, router]);

  const total = pedidos.filter(precisaDaEquipe).length;
  if (total === 0) return null;
  return (
    <span
      className="menu__contador pd-contador"
      aria-label={`${total} ${total === 1 ? "pedido para resolver" : "pedidos para resolver"}`}
    >
      {total}
    </span>
  );
}
