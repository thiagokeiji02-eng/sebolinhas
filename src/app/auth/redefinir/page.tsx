import type { Metadata } from "next";
import { FormularioRedefinir } from "@/components/auth/FormularioRedefinir";

export const metadata: Metadata = {
  title: "Definir nova senha · sebolinhas",
  robots: { index: false, follow: false },
};

export default function PaginaRedefinir() {
  return <FormularioRedefinir />;
}
