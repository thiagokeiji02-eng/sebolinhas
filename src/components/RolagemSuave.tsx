"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { ouvirTrava, rolagemTravada } from "@/lib/travaRolagem";

/*
  A instância ativa do Lenis fica publicada aqui para quem precisa reagir à rolagem
  (o cabeçalho), sem contexto do React nem re-render: quem ouve recebe a instância
  atual na hora e de novo a cada troca (ligar/desligar com prefers-reduced-motion).
*/
let lenisAtual: Lenis | null = null;
const ouvintes = new Set<(lenis: Lenis | null) => void>();

function publicar(lenis: Lenis | null) {
  lenisAtual = lenis;
  ouvintes.forEach((ouvir) => ouvir(lenis));
}

export function ouvirLenis(ouvir: (lenis: Lenis | null) => void) {
  ouvintes.add(ouvir);
  ouvir(lenisAtual);
  return () => {
    ouvintes.delete(ouvir);
  };
}

/**
 * Rolagem suave da loja com Lenis. Desligada para quem pede menos movimento
 * (prefers-reduced-motion) e em telas de toque, onde a rolagem nativa já é a melhor.
 * Áreas com data-lenis-prevent (a gaveta da sacola) rolam do jeito nativo.
 * As âncoras param abaixo do cabeçalho fixo: o Lenis lê o scroll-padding-top do
 * <html> (globals.css), o mesmo que a rolagem nativa usa.
 */
export function RolagemSuave() {
  useEffect(() => {
    const menosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ponteiroFino = window.matchMedia("(hover: hover) and (pointer: fine)");
    let lenis: Lenis | null = null;

    const ligar = () => {
      lenis?.destroy();
      lenis = null;
      if (!menosMovimento.matches && ponteiroFino.matches) {
        lenis = new Lenis({
          autoRaf: true,
          // Curva de saída longa e sem quique, no tom calmo da marca.
          duration: 1.1,
          easing: (t) => 1 - Math.pow(1 - t, 4),
          anchors: true,
        });
        if (rolagemTravada()) lenis.stop();
      }
      publicar(lenis);
    };

    ligar();
    const pararTrava = ouvirTrava((travada) => {
      if (!lenis) return;
      if (travada) lenis.stop();
      else lenis.start();
    });
    menosMovimento.addEventListener("change", ligar);
    ponteiroFino.addEventListener("change", ligar);
    return () => {
      pararTrava();
      menosMovimento.removeEventListener("change", ligar);
      ponteiroFino.removeEventListener("change", ligar);
      lenis?.destroy();
      publicar(null);
    };
  }, []);

  return null;
}
