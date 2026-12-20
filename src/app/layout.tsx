import type { Metadata } from "next";
import { Suspense } from "react";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { AtendimentoSite } from "@/components/sac/AtendimentoSite";

// Fraunces: títulos, título do livro, slogan, citações e o logo provisório.
// Variável, com os eixos SOFT (usado em 100) e opsz (tamanho óptico automático).
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
});

// DM Sans: todo o resto da interface (400 texto, 500 rótulos, 600 botões e preços).
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "sebolinhas",
  description:
    "sebolinhas, onde a realidade e a imaginação se encontram. Livros do meu acervo pessoal, com o estado de cada exemplar descrito, preço justo e entrega em casa.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${fraunces.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        {/* Chat de atendimento (SAC). Some sozinho no /dashboard e com a ficha de um livro aberta. */}
        {/* Suspense: o chat lê o endereço (usePathname), o que nas rotas dinâmicas (/pedido/[codigo]) só existe na hora. */}
        <Suspense fallback={null}>
          <AtendimentoSite />
        </Suspense>
      </body>
    </html>
  );
}
