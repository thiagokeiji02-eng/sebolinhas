import type { Metadata } from "next";
import { Printer } from "lucide-react";
import { CabecalhoPagina } from "@/components/dashboard/CabecalhoPagina";
import { FaixaExemplo } from "@/components/dashboard/FaixaExemplo";
import { PedidosTela } from "@/components/dashboard/PedidosTela";
import { PAGAMENTO_ONLINE } from "@/data/loja";
import { CONTATO } from "@/lib/sac/config";

export const metadata: Metadata = { title: "Pedidos" };

export default function Pedidos() {
  return (
    <>
      {/* A faixa vem antes do cabeçalho: no celular, o botão dele ficaria acima do aviso. */}
      <FaixaExemplo>
        Estes pedidos são inventados. Os feitos no site ainda não aparecem aqui: chegam pelo {CONTATO} da loja
        {PAGAMENTO_ONLINE ? ", e os já pagos ficam na conta do Mercado Pago." : "."}
      </FaixaExemplo>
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
