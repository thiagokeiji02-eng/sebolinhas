import { Suspense } from "react";
import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/dashboard/CabecalhoPagina";
import { PedidosTela } from "@/components/dashboard/PedidosTela";

export const metadata: Metadata = { title: "Pedidos" };

export default function Pedidos() {
  return (
    <>
      <CabecalhoPagina
        titulo="Pedidos"
        descricao="Toque num pedido para ver os livros, o andamento e o que falta fazer."
      />
      {/* O pedido aberto vem do endereço (?pedido=SB-1042), que só existe na hora da visita. */}
      <Suspense>
        <PedidosTela />
      </Suspense>
    </>
  );
}
