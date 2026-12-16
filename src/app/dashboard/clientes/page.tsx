import type { Metadata } from "next";
import Link from "next/link";
import { CabecalhoPagina, EstadoVazio } from "@/components/dashboard/CabecalhoPagina";

export const metadata: Metadata = { title: "Clientes" };

export default function Clientes() {
  return (
    <>
      <CabecalhoPagina
        titulo="Clientes"
        descricao="Quem já comprou no sebolinhas, o que levou e o que costuma procurar."
      />
      <EstadoVazio
        frase="Esta tela ainda está sendo desenhada."
        detalhe="Por enquanto, os dados de cada leitor aparecem no detalhe do pedido."
        acao={
          <Link className="botao botao--secundario" href="/dashboard/pedidos">
            Ver pedidos
          </Link>
        }
      />
    </>
  );
}
