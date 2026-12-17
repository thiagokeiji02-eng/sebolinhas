import { Suspense } from "react";
import type { Metadata } from "next";
import { PaginaPostagem } from "@/components/dashboard/conteudo/PaginaPostagem";

export const metadata: Metadata = { title: "Postagem" };

// /dashboard/conteudo/postagem?id=... — a postagem mora no navegador (localStorage),
// então o id vem da busca da URL e só essa parte espera o navegador.
export default function Postagem() {
  return (
    <Suspense
      fallback={
        <div className="esqueleto" style={{ maxWidth: 880, margin: "0 auto" }} aria-busy="true" aria-label="Carregando postagem">
          <div className="esqueleto__bloco esqueleto__bloco--titulo" />
          <div className="esqueleto__bloco esqueleto__bloco--grande" />
        </div>
      }
    >
      <PaginaPostagem />
    </Suspense>
  );
}
