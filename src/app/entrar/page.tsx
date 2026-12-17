import { Suspense } from "react";
import type { Metadata } from "next";
import { FormularioEntrar } from "@/components/auth/FormularioEntrar";

export const metadata: Metadata = {
  title: "Entrar · sebolinhas",
  robots: { index: false, follow: false },
};

export default function PaginaEntrar() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen grid place-items-center bg-[#EEF1EE] p-4">
          <div className="h-[360px] w-full max-w-[420px] rounded-[16px] border border-[#D3DAD3] bg-white" />
        </main>
      }
    >
      <FormularioEntrar />
    </Suspense>
  );
}
