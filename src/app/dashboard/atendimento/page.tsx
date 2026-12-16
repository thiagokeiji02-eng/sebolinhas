import type { Metadata } from "next";
import { Suspense } from "react";
import { CabecalhoPagina } from "@/components/dashboard/CabecalhoPagina";
import { CaixaAtendimento } from "@/components/dashboard/atendimento/CaixaAtendimento";

export const metadata: Metadata = { title: "Atendimento" };

export default function Atendimento() {
  return (
    <>
      <CabecalhoPagina
        titulo="Atendimento"
        descricao="Conversas do chat do site. Quem espera por vocês fica no topo, com as reclamações primeiro."
      />
      {/* useSearchParams (?c=, vindo da notificação) precisa de um Suspense em volta. */}
      <Suspense>
        <CaixaAtendimento />
      </Suspense>
    </>
  );
}
