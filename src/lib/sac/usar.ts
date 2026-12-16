"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { canalAtendimento } from "./canal";
import type { Conversa } from "./tipos";

const NENHUMA: Conversa[] = [];

const assinar = (avisar: () => void) =>
  canalAtendimento.assinar((e) => {
    if (e.tipo === "mudou") avisar();
  });

/** Todas as conversas, sempre atualizadas (inclusive quando outra aba muda algo). */
export function useConversas(): Conversa[] {
  return useSyncExternalStore(assinar, canalAtendimento.listar, () => NENHUMA);
}

/** Mostra "digitando…" por alguns segundos quando chega o sinal de quem está do outro lado. */
export function useDigitando(id: string | undefined, quem: "cliente" | "equipe"): boolean {
  const [ate, setAte] = useState(0);
  const [agora, setAgora] = useState(0);
  useEffect(() => {
    if (!id) return;
    return canalAtendimento.assinar((e) => {
      if (e.tipo === "digitando" && e.id === id && e.quem === quem) {
        const t = Date.now();
        setAgora(t);
        setAte(t + 3000);
      }
      // Mensagem nova de quem digitava: some o indicador.
      if (e.tipo === "mudou" && (e.id === id || e.id === "*")) setAte(0);
    });
  }, [id, quem]);
  useEffect(() => {
    if (ate === 0) return;
    const t = window.setTimeout(() => setAte(0), Math.max(0, ate - agora));
    return () => window.clearTimeout(t);
  }, [ate, agora]);
  return ate > 0;
}
