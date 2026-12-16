import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { Painel } from "@/components/dashboard/Painel";
import "./dashboard.css";

// Fontes da marca, carregadas só no painel (o site da loja usa as dele).
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  variable: "--fonte-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--fonte-dmsans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s · Painel sebolinhas",
    default: "Painel sebolinhas",
  },
  robots: { index: false, follow: false },
};

export default function LayoutPainel({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className={`painel-fontes ${fraunces.variable} ${dmSans.variable}`}>
      <Painel>{children}</Painel>
    </div>
  );
}
