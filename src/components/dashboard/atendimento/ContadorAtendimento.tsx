"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import { nomeDaIntencao } from "@/lib/sac/intencoes";
import { useConversas } from "@/lib/sac/usar";
import { precisaDeVoces, useLidas } from "./estadoLocal";
import "./atendimento.css";

/** Som discreto: duas notas curtas e baixas, geradas na hora (sem arquivo de áudio). */
export function tocarAviso() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const agora = ctx.currentTime;
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const t = agora + i * 0.12;
      vol.gain.setValueAtTime(0.0001, t);
      vol.gain.exponentialRampToValueAtTime(0.06, t + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(vol).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
    window.setTimeout(() => ctx.close(), 600);
  } catch {
    /* sem áudio: segue só com a notificação */
  }
}

/**
 * Contador vermelho do item "Atendimento" no menu. Fica montado em todas as telas do
 * dashboard, então também é ele que avisa (som + notificação do navegador) quando uma
 * conversa entra em "Aguardando vocês".
 */
export function ContadorAtendimento() {
  const conversas = useConversas();
  const esperando = useMemo(() => conversas.filter((c) => c.estado === "esperando"), [conversas]);
  // O número é o mesmo da aba "Aguardando vocês": esperando alguém assumir + minhas com mensagem nova.
  const lidas = useLidas();
  const total = useMemo(() => conversas.filter((c) => precisaDeVoces(c, lidas)).length, [conversas, lidas]);
  const vistos = useRef<Set<string> | null>(null);
  const router = useRouter();

  useEffect(() => {
    const ids = new Set(esperando.map((c) => c.id));
    // Primeira leitura: só memoriza, sem avisar das que já estavam esperando.
    if (vistos.current === null) {
      if (conversas.length > 0) vistos.current = ids;
      return;
    }
    const novas = esperando.filter((c) => !vistos.current!.has(c.id));
    vistos.current = ids;
    if (novas.length === 0) return;
    tocarAviso();
    if ("Notification" in window && Notification.permission === "granted") {
      for (const c of novas) {
        const n = new Notification(c.prioridade === "alta" ? "Reclamação no atendimento" : "Nova conversa no atendimento", {
          body: `${c.nome ?? "Visitante"} · ${c.assunto ? nomeDaIntencao(c.assunto) : "Atendimento"}${c.motivo ? `: ${c.motivo}` : ""}`,
          tag: `sebolinhas-sac-${c.id}`,
        });
        n.onclick = () => {
          window.focus();
          router.push(`/dashboard/atendimento?c=${encodeURIComponent(c.id)}`);
        };
      }
    }
  }, [esperando, conversas.length, router]);

  if (total === 0) return null;
  return (
    <span className="menu__contador atd-contador" aria-label={`${total} ${total === 1 ? "conversa precisa" : "conversas precisam"} de vocês`}>
      {total}
    </span>
  );
}
