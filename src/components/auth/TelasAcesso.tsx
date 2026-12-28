"use client";

import { useId, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import "./auth.css";

/*
 * O que aparece no lugar do painel quando a conferência de acesso (app/dashboard/layout.tsx)
 * não libera a entrada. Usa o mesmo cartão da tela de entrar.
 */

/** A conta entrou, mas não está na equipe. */
export function SemAcesso({ email }: { email: string }) {
  return (
    <Cartao
      titulo="Sua conta não tem acesso ao painel"
      texto={
        <>
          {email && (
            <>
              Você entrou como <strong>{email}</strong>.{" "}
            </>
          )}
          Para usar outra conta, saia e entre de novo.
        </>
      }
    >
      <form action="/auth/sair" method="post">
        <button type="submit" className="entrar-botao">
          Sair
        </button>
      </form>
    </Cartao>
  );
}

/** Não deu para conferir a conta porque o banco não respondeu. */
export function BancoAcordando() {
  const router = useRouter();
  const [tentando, iniciar] = useTransition();
  const [tentou, setTentou] = useState(false);

  // Pede o painel de novo ao servidor. Se o banco voltou, ele abre no lugar deste aviso.
  const tentarDeNovo = () => {
    if (tentando) return;
    setTentou(true);
    iniciar(() => router.refresh());
  };

  return (
    <Cartao titulo="O banco está acordando" texto="Tente de novo em instantes.">
      <button type="button" className="entrar-botao" aria-disabled={tentando} onClick={tentarDeNovo}>
        {tentando ? "Tentando..." : "Tentar de novo"}
      </button>
      <p role="status" className="entrar-subtitulo not-empty:pt-4">
        {tentou && !tentando ? "Ainda não deu. Espere um pouco e tente de novo." : ""}
      </p>
    </Cartao>
  );
}

/** Site publicado sem as variáveis do Supabase: o painel não abre. */
export function PainelNaoConfigurado() {
  return (
    <Cartao
      titulo="O painel não está configurado"
      texto="Falta ligar o banco de dados neste endereço. Avise quem cuida do site."
    />
  );
}

function Cartao({ titulo, texto, children }: { titulo: string; texto: ReactNode; children?: ReactNode }) {
  const idTitulo = useId();
  return (
    <main className="entrar-tela">
      <section className="entrar-cartao" aria-labelledby={idTitulo}>
        <div className="entrar-topo">
          <div className="entrar-logo">
            <Logo versao="cor" pequeno className="h-9" />
          </div>
          <h1 id={idTitulo} className="entrar-titulo text-balance">
            {titulo}
          </h1>
          <p className="entrar-subtitulo wrap-anywhere">{texto}</p>
        </div>
        {children}
      </section>
    </main>
  );
}
