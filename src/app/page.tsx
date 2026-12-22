import { Suspense } from "react";
import { Vitrine } from "@/components/Vitrine";
import { Abertura, Categorias, ComoFunciona, Convite, QuemEsta, Rodape } from "@/components/Secoes";
import { carregarLivrosSiteServidor } from "@/lib/acervo/servidor";

async function VitrineComBanco() {
  const livros = await carregarLivrosSiteServidor();
  return (
    <Vitrine livros={livros} abertura={<Abertura />} rodape={<Rodape />}>
      {/* Sem livros (banco fora do ar ou tudo vendido), as categorias levariam a páginas vazias. */}
      {livros && livros.length > 0 && <Categorias livros={livros} />}
      <QuemEsta />
      <ComoFunciona />
      <Convite />
    </Vitrine>
  );
}

function HomeCarregando() {
  return (
    <main aria-busy="true" className="min-h-screen bg-[#EEF1EE] px-4 py-12 md:px-8 lg:px-12">
      <div className="mx-auto max-w-[1200px] space-y-6">
        <div className="h-10 w-48 rounded-m bg-superficie" />
        <div className="h-64 w-full rounded-g bg-superficie" />
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<HomeCarregando />}>
      <VitrineComBanco />
    </Suspense>
  );
}
