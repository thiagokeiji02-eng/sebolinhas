import type { Metadata } from "next";
import { Printer } from "lucide-react";
import { CabecalhoPagina } from "@/components/dashboard/CabecalhoPagina";
import { PedidosTela } from "@/components/dashboard/PedidosTela";

export const metadata: Metadata = { title: "Pedidos" };

export default function Pedidos() {
  return (
    <>
      <CabecalhoPagina
        titulo="Pedidos"
        descricao="Clique num pedido para ver os exemplares, o andamento e o que falta fazer."
        acoes={
          <button type="button" className="botao botao--secundario">
            <Printer size={20} strokeWidth={1.75} aria-hidden="true" />
            Imprimir etiquetas do dia
          </button>
        }
      />
      <PedidosTela />
    </>
  );
}
