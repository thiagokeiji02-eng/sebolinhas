import type { Metadata } from "next";
import { ConteudoTela } from "@/components/dashboard/conteudo/ConteudoTela";

export const metadata: Metadata = { title: "Conteúdo" };

export default function Conteudo() {
  return <ConteudoTela />;
}
