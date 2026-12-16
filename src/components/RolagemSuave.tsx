"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Rolagem suave da loja com Lenis. Desligada para quem pede menos movimento
 * (prefers-reduced-motion) e em telas de toque, onde a rolagem nativa já é a melhor.
 * Áreas com data-lenis-prevent (o modal do livro) rolam do jeito nativo.
 */
export function RolagemSuave() {
  useEffect(() => {
    const menosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    const ligar = () => {
      lenis?.destroy();
      lenis = null;
      if (menosMovimento.matches) return;
      lenis = new Lenis({
        autoRaf: true,
        // Curva de saída longa e sem quique, no tom calmo da marca.
        duration: 1.1,
        easing: (t) => 1 - Math.pow(1 - t, 4),
        anchors: { offset: -16 },
      });
    };

    ligar();
    menosMovimento.addEventListener("change", ligar);
    return () => {
      menosMovimento.removeEventListener("change", ligar);
      lenis?.destroy();
    };
  }, []);

  return null;
}
