"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { canalAtendimento, canalSite, type CanalAtendimento } from "./canal";
import type { Conversa } from "./tipos";

const NENHUMA: Conversa[] = [];

const assinar = (canal: CanalAtendimento) => (avisar: () => void) =>
  canal.assinar((e) => {
    if (e.tipo === "mudou") avisar();
  });

const assinarAtendimento = assinar(canalAtendimento);
const assinarSite = assinar(canalSite);

/** Todas as conversas da tela Atendimento, sempre atualizadas (inclusive quando outra aba muda algo). */
export function useConversas(): Conversa[] {
  return useSyncExternalStore(assinarAtendimento, canalAtendimento.listar, () => NENHUMA);
}

/** As conversas do chat do site neste navegador, sempre atualizadas. */
export function useConversasDoSite(): Conversa[] {
  return useSyncExternalStore(assinarSite, canalSite.listar, () => NENHUMA);
}

/** Mostra "digitando…" por alguns segundos quando chega o sinal de quem está do outro lado. */
export function useDigitando(id: string | undefined, quem: "cliente" | "equipe"): boolean {
  const [ate, setAte] = useState(0);
  const [agora, setAgora] = useState(0);
  useEffect(() => {
    if (!id) return;
    // O site espera a equipe digitar; o dashboard, o cliente.
    const canal = quem === "equipe" ? canalSite : canalAtendimento;
    return canal.assinar((e) => {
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
