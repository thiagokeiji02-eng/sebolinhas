import type { Metadata } from "next";
import { Suspense } from "react";
import { Hanken_Grotesk, Square_Peg } from "next/font/google";
import "./globals.css";
import { AtendimentoSite } from "@/components/sac/AtendimentoSite";
import { enderecoDoSite } from "@/lib/enderecoDoSite";
import { IMAGEM_DA_MARCA } from "@/lib/fotos";

// Square Peg: títulos grandes e em minúsculas no site (nunca em texto corrido nem no Dashboard).
const squarePeg = Square_Peg({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-square-peg",
  display: "swap",
});

// Hanken Grotesk: todo o resto da interface (preço, estado, botões, filtros e formulários).
const hankenGrotesk = Hanken_Grotesk({
  weight: ["300", "400", "500"],
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});

export const metadata: Metadata = {
  // Base dos endereços que saem do site (canonical e imagem dos links compartilhados).
  metadataBase: new URL(enderecoDoSite()),
  title: "Seboreando",
  description:
    "O Seboreando é um sebo online de livros usados do nosso acervo pessoal, com o estado de cada exemplar descrito, preço justo e entrega em casa.",
  // O título e a descrição do link vêm de cada página.
  openGraph: { type: "website", siteName: "Seboreando", locale: "pt_BR", images: [IMAGEM_DA_MARCA] },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${hankenGrotesk.variable} ${squarePeg.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        {/* Chat de atendimento (SAC). Some sozinho no /dashboard e com a sacola aberta. */}
        {/* Suspense: o chat lê o endereço (usePathname), o que nas rotas dinâmicas (/livro/[livro], /pedido/[codigo]) só existe na hora. */}
        <Suspense fallback={null}>
          <AtendimentoSite />
        </Suspense>
      </body>
    </html>
  );
}
