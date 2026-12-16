import type { Metadata } from "next";
import { CabecalhoPagina, EstadoVazio } from "@/components/dashboard/CabecalhoPagina";

export const metadata: Metadata = { title: "Configurações" };

export default function Configuracoes() {
  return (
    <>
      <CabecalhoPagina titulo="Configurações" descricao="Dados da loja, frete e formas de pagamento." />
      <EstadoVazio
        frase="Nada para ajustar por aqui ainda."
        detalhe="Frete, Pix e horário de coleta dos Correios vão ficar nesta tela."
      />
    </>
  );
}
