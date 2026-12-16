import { Suspense } from "react";
import type { Metadata } from "next";
import { PaginaPostagem } from "@/components/dashboard/conteudo/PaginaPostagem";

export const metadata: Metadata = { title: "Postagem" };

// /dashboard/conteudo/postagem?id=... — a postagem mora no navegador (localStorage),
// então o id vem da busca da URL e só essa parte espera o navegador.
export default function Postagem() {
  return (
    <Suspense fallback={<div className="cartao ct-pagina-esqueleto" aria-busy="true" />}>
      <PaginaPostagem />
    </Suspense>
  );
}
