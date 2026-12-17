import type { Metadata } from "next";
import { AcervoTela } from "@/components/dashboard/AcervoTela";

export const metadata: Metadata = { title: "Acervo" };

export default function Acervo() {
  return <AcervoTela />;
}
