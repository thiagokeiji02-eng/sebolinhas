"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { useSacola } from "@/lib/sacola";
import { Cabecalho, type Pagina } from "../Cabecalho";
import { RolagemSuave } from "../RolagemSuave";
import { ProvedorSacola, useSacolaUi } from "../SacolaGaveta";

type Props = {
  children: ReactNode;
  rodape: ReactNode;
  pagina?: Exclude<Pagina, "inicio">;
};

/**
 * Moldura do acervo e da página do livro: rolagem suave, cabeçalho (com a sacola compartilhada)
 * e o rodapé. Fica fora do Suspense do conteúdo, então aparece já no primeiro HTML.
 */
export function CascaAcervo({ children, rodape, pagina = "acervo" }: Props) {
  return (
    <MotionConfig reducedMotion="user">
      <ProvedorSacola pagina={pagina}>
        <CascaConteudo rodape={rodape} pagina={pagina}>
          {children}
        </CascaConteudo>
      </ProvedorSacola>
    </MotionConfig>
  );
}

function CascaConteudo({ children, rodape, pagina }: Required<Props>) {
  const { ids } = useSacola();
  const { aberta: sacolaAberta, abrirSacola } = useSacolaUi();
  return (
    <>
      <RolagemSuave />
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-m focus:bg-superficie focus:px-4 focus:font-semibold focus:text-verde-acao focus:shadow-2 focus:outline-2 focus:outline-offset-2 focus:outline-foco"
      >
        Pular para o conteúdo
      </a>
      <Cabecalho pagina={pagina} itensNaSacola={ids.length} sacolaAberta={sacolaAberta} onAbrirSacola={abrirSacola} />
      <main id="conteudo-principal" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      {rodape}
    </>
  );
}

/** O que aparece enquanto a grade lê os filtros do endereço. */
export function AcervoCarregando({ total }: { total?: number }) {
  return (
    <div aria-busy="true" className="mx-auto w-full max-w-[1400px] px-4 pt-8 pb-16 md:px-8 md:pt-12 lg:px-12">
      <h1 className="titulo text-[48px] leading-[0.98] md:text-[60px]">acervo completo</h1>
      <p className="mt-2 text-lg leading-7 text-texto-2 tabular-nums">
        {typeof total === "number" ? `${total} livros usados. ` : ""}Carregando a estante…
      </p>
      <div className="mt-6 h-12 max-w-[640px] rounded-m border border-borda bg-superficie" />
      <ul aria-hidden className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6 xl:grid-cols-5 min-[87.5rem]:grid-cols-6">
        {Array.from({ length: 12 }, (_, i) => (
          <li key={i} className="pt-4">
            <div className="aspect-[472/684] rounded-p bg-superficie-2" />
            <div className="mt-3 h-4 w-4/5 rounded-p bg-superficie-2" />
            <div className="mt-2 h-3.5 w-1/2 rounded-p bg-superficie-2" />
          </li>
        ))}
      </ul>
    </div>
  );
}
