import type { Metadata } from "next";
import { Suspense } from "react";
import { Acervo } from "@/components/acervo/Acervo";
import { AcervoCarregando, CascaAcervo } from "@/components/acervo/CascaAcervo";
import { Rodape } from "@/components/Secoes";
import { EstanteVazia, VoltamosJa } from "@/components/VoltamosJa";
import { carregarLivrosSiteServidor } from "@/lib/acervo/servidor";

export const metadata: Metadata = {
  title: "Acervo completo · Seboreando",
  description:
    "Todos os livros do Seboreando, com busca e filtros por gênero, idade do leitor, estado do exemplar e preço.",
};

async function GradeAcervoServidor() {
  const livros = await carregarLivrosSiteServidor();
  if (livros && livros.length > 0) return <Acervo livros={livros} />;
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pt-8 pb-16 md:px-8 md:pt-12 md:pb-24 lg:px-12">
      <h1 className="titulo text-[48px] leading-[0.98] md:text-[60px]">acervo completo</h1>
      <div className="mt-6">{livros ? <EstanteVazia /> : <VoltamosJa />}</div>
    </div>
  );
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
