"use client";

import { useProcuramSe } from "./dados";
import "./procuram-se.css";

/** Contador do item "Procuram-se" no menu: pedidos que ainda ninguém avisou. */
export function ContadorProcuramSe() {
  const { pedidos } = useProcuramSe();
  const novos = pedidos.filter((p) => p.situacao === "novo").length;
  if (novos === 0) return null;
  return (
    <span className="menu__contador ps-contador" aria-label={`${novos} ${novos === 1 ? "pedido novo" : "pedidos novos"}`}>
      {novos}
    </span>
  );
}
