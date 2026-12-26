import type { Metadata } from "next";
import { PlanoConteudo } from "@/components/dashboard/conteudo/PlanoConteudo";

export const metadata: Metadata = { title: "Categorias de conteúdo" };

export default function Plano() {
  return <PlanoConteudo />;
}
