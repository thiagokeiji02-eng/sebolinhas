import type { Metadata } from "next";
import { Download, Plus } from "lucide-react";
import { CabecalhoPagina } from "@/components/dashboard/CabecalhoPagina";
import { TabelaAcervo } from "@/components/dashboard/TabelaAcervo";

export const metadata: Metadata = { title: "Acervo" };

export default function Acervo() {
  return (
    <>
      <CabecalhoPagina
        titulo="Acervo"
        descricao="Cadastre, edite e fotografe os exemplares. Livro sem foto não aparece na vitrine."
        acoes={
          <>
            <button type="button" className="botao botao--discreto">
              <Download size={20} strokeWidth={1.75} aria-hidden="true" />
              Exportar
            </button>
            <button type="button" className="botao botao--principal">
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
              Cadastrar livro
            </button>
          </>
        }
      />
      <TabelaAcervo />
    </>
  );
}
