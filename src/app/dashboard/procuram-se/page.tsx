import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/dashboard/CabecalhoPagina";
import { ProcuramSeTela } from "@/components/dashboard/procuram-se/ProcuramSeTela";

export const metadata: Metadata = { title: "Procuram-se" };

export default function ProcuramSe() {
  return (
    <>
      <CabecalhoPagina titulo="Procuram-se" descricao="Livros que clientes pediram e ainda não temos." />
      <ProcuramSeTela />
    </>
  );
}
