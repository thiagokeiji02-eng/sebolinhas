import type { Metadata } from "next";
import { Suspense } from "react";
import { Acervo } from "@/components/acervo/Acervo";
import { AcervoCarregando, CascaAcervo } from "@/components/acervo/CascaAcervo";
import { Rodape } from "@/components/Secoes";
import { carregarLivrosSiteServidor } from "@/lib/acervo/servidor";

export const metadata: Metadata = {
  title: "Acervo completo · sebolinhas",
  description:
    "Todos os livros do sebolinhas, com busca e filtros por gênero, idade do leitor, estado do exemplar e preço.",
};

async function GradeAcervoServidor() {
  const livros = await carregarLivrosSiteServidor();
  return <Acervo livros={livros} />;
}

export default function PaginaAcervo() {
  return (
    <CascaAcervo rodape={<Rodape />}>
      <Suspense fallback={<AcervoCarregando />}>
        <GradeAcervoServidor />
      </Suspense>
    </CascaAcervo>
  );
}
