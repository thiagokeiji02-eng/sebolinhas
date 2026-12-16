import type { Metadata } from "next";
import Link from "next/link";
import { CabecalhoPagina, EstadoVazio } from "@/components/dashboard/CabecalhoPagina";

export const metadata: Metadata = { title: "Relatórios" };

export default function Relatorios() {
  return (
    <>
      <CabecalhoPagina
        titulo="Relatórios"
        descricao="Vendas por período, categorias que mais giram e livros que pedem um preço novo."
      />
      <EstadoVazio
        frase="Os relatórios completos chegam numa próxima versão."
        detalhe="Os números do mês e os gráficos principais já estão na visão geral."
        acao={
          <Link className="botao botao--secundario" href="/dashboard">
            Ir para a visão geral
          </Link>
        }
      />
    </>
  );
}
