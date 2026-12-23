"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

/** De 10 em 10 s nos dois primeiros minutos, depois de 30 em 30 s, até completar 15 minutos. */
const PRIMEIROS_MS = 2 * 60_000;
const LIMITE_MS = 15 * 60_000;

/**
 * Botão "Atualizar" da página do pedido. Enquanto o pagamento é esperado, a página também se atualiza
 * sozinha por um tempo, só com a aba à vista, e ao voltar para ela.
 */
export function AtualizarPedido() {
  const router = useRouter();
  const [atualizando, iniciar] = useTransition();
  const [conferido, setConferido] = useState("");
  const pedidoPelaPessoa = useRef(false);

  useEffect(() => {
    const inicio = Date.now();
    let espera: number | undefined;
    const agendar = () => {
      window.clearTimeout(espera);
      const passou = Date.now() - inicio;
      if (passou > LIMITE_MS || document.hidden) return;
      espera = window.setTimeout(() => {
        router.refresh();
        agendar();
      }, passou < PRIMEIROS_MS ? 10_000 : 30_000);
    };
    const aoTrocarDeAba = () => {
      if (!document.hidden) router.refresh();
      agendar();
    };
    agendar();
    document.addEventListener("visibilitychange", aoTrocarDeAba);
    return () => {
      window.clearTimeout(espera);
      document.removeEventListener("visibilitychange", aoTrocarDeAba);
    };
  }, [router]);

  // Só o toque no botão tem resposta escrita: a atualização automática não interrompe quem usa leitor de tela.
  useEffect(() => {
    if (atualizando || !pedidoPelaPessoa.current) return;
    pedidoPelaPessoa.current = false;
    // A hora em que a resposta chegou.
    setConferido(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
  }, [atualizando]);

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        aria-disabled={atualizando}
        onClick={() => {
          if (atualizando) return;
          pedidoPelaPessoa.current = true;
          iniciar(() => router.refresh());
        }}
        className="pressionavel inline-flex h-12 items-center justify-center rounded-m border border-borda bg-superficie px-5 font-semibold text-texto hover:bg-superficie-2 aria-disabled:opacity-70"
      >
        {atualizando ? "Atualizando…" : "Atualizar"}
      </button>
      <p role="status" className="text-center text-xs text-texto-3 tabular-nums empty:hidden">
        {conferido && !atualizando ? `Atualizado às ${conferido}` : ""}
      </p>
    </div>
  );
}
