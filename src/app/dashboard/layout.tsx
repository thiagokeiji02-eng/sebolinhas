import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { redirect } from "next/navigation";
import { BancoAcordando, PainelNaoConfigurado, SemAcesso } from "@/components/auth/TelasAcesso";
import { LogoProvisorio } from "@/components/dashboard/LogoProvisorio";
import { Painel } from "@/components/dashboard/Painel";
import { obterSessaoServidor } from "@/lib/supabase/sessao";
import Carregando from "./loading";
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
      <Suspense fallback={<EsqueletoPainel />}>
        <AcessoPainel>{children}</AcessoPainel>
      </Suspense>
    </div>
  );
}

/**
 * Confere o acesso no servidor, depois do proxy (lib/supabase/proxy.ts). Só quem está sem sessão
 * é redirecionado: o proxy traz de volta quem abre /entrar já com sessão, então os outros casos
 * respondem com uma tela aqui mesmo.
 *
 * Esta conferência decide a tela. Quem protege os dados é a RLS do banco: toda página que ler
 * dado real no servidor confere a sessão perto da leitura, com obterSessaoServidor.
 */
async function AcessoPainel({ children }: { children: ReactNode }) {
  const sessao = await obterSessaoServidor();
  if (sessao.acesso === "sem-sessao") redirect("/entrar");
  if (sessao.acesso === "sem-perfil") return <SemAcesso email={sessao.email} />;
  if (sessao.acesso === "erro") return <BancoAcordando />;
  // Sem Supabase configurado: em produção o painel fica fechado; em desenvolvimento (sem
  // .env.local) abre como antes, igual ao proxy.
  if (sessao.acesso === "sem-configuracao" && process.env.NODE_ENV === "production") {
    return <PainelNaoConfigurado />;
  }
  return <Painel>{children}</Painel>;
}

/** A moldura do painel, vazia, enquanto o acesso é conferido. */
function EsqueletoPainel() {
  return (
    <div className="painel" data-menu="auto" data-gaveta="fechada">
      <div className="menu" aria-hidden="true">
        <div className="menu__topo">
          <span className="menu__logo">
            <LogoProvisorio />
          </span>
        </div>
      </div>
      <div className="coluna">
        <div className="barra" />
        <main className="conteudo">
          <Carregando />
        </main>
      </div>
    </div>
  );
}
