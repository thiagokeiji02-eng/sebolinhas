import type { Metadata } from "next";
import { Suspense } from "react";
import { Acervo } from "@/components/acervo/Acervo";
import { AcervoCarregando, CascaAcervo } from "@/components/acervo/CascaAcervo";
import { Rodape } from "@/components/Secoes";
import { livros } from "@/data/livros";

export const metadata: Metadata = {
  title: "Acervo completo · sebolinhas",
  description:
    "Todos os livros da sebolinhas, com busca e filtros por gênero, idade do leitor, estado do exemplar e preço.",
};

/*
  Os filtros ficam no endereço (/acervo?genero=romance&idade=juvenil). A grade lê
  useSearchParams, então fica dentro de um Suspense: o resto da página (cabeçalho,
  rodapé) sai pronto no HTML e a grade entra assim que o navegador sabe os filtros.
*/
export default function PaginaAcervo() {
  return (
    <CascaAcervo rodape={<Rodape />}>
      <Suspense fallback={<AcervoCarregando total={livros.length} />}>
        <Acervo livros={livros} />
      </Suspense>
    </CascaAcervo>
  );
}
