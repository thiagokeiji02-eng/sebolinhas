import type { Metadata } from "next";
import { Suspense } from "react";
import { CabecalhoPagina } from "@/components/dashboard/CabecalhoPagina";
import { FaixaExemplo } from "@/components/dashboard/FaixaExemplo";
import { CaixaAtendimento } from "@/components/dashboard/atendimento/CaixaAtendimento";
import { CONTATO } from "@/lib/sac/config";

export const metadata: Metadata = { title: "Atendimento" };

export default function Atendimento() {
  return (
    <>
      {/* A faixa vem antes do cabeçalho, como nas outras telas com dados de exemplo. */}
      <FaixaExemplo>
        Estas conversas são inventadas. O que os clientes escrevem no chat do site não chega aqui: quem precisa
        falar com vocês é levado ao {CONTATO} da loja.
      </FaixaExemplo>
      <CabecalhoPagina
        titulo="Atendimento"
        descricao="Quem espera por vocês fica no topo, com as reclamações primeiro."
      />
      {/* useSearchParams (?c=, vindo da notificação) precisa de um Suspense em volta. */}
      <Suspense>
        <CaixaAtendimento />
      </Suspense>
    </>
  );
}
