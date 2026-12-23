"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CircleAlert, CircleCheck, TriangleAlert, X } from "lucide-react";
import { MOLA_RAPIDA, SAIDA } from "../movimento";
import { fecharAviso, medirAltura, recuperarFoco, useAvisosTela, type AvisoTela } from "./avisos";
import { useSegundoToque } from "./segundoToque";
import "./pedidos.css";

const ICONES = { sucesso: CircleCheck, erro: CircleAlert, atencao: TriangleAlert };

const medirAvisos = (el: HTMLElement | null) => medirAltura(el, "--pd-avisos");

export function AvisosPedidos() {
  const avisos = useAvisosTela();
  return (
    <div ref={medirAvisos} className="avisos pd-avisos" aria-live="polite">
      <AnimatePresence>
        {avisos.map((a) => (
          <Aviso key={a.vez} aviso={a} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function Aviso({ aviso: a }: { aviso: AvisoTela }) {
  const Icone = ICONES[a.tom];
  const { vez, duracao, esperarAba } = a;
  const [desfazendo, setDesfazendo] = useState(false);
  /** Mouse em cima ou foco dentro: a pessoa está lendo ou indo tocar. */
  const [parado, setParado] = useState(false);
  const jaDesfez = useRef(false);
  const toque = useSegundoToque(String(vez));

  useEffect(() => {
    if (desfazendo || parado) return;
    let t: number | undefined;
    const contar = () => {
      window.clearTimeout(t);
      if (esperarAba && document.visibilityState !== "visible") return;
      t = window.setTimeout(() => fecharAviso(vez), duracao);
    };
    contar();
    if (esperarAba) document.addEventListener("visibilitychange", contar);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("visibilitychange", contar);
    };
  }, [vez, duracao, esperarAba, desfazendo, parado]);

  const desfazer = async () => {
    // Clique duplo: desfaz uma vez só.
    if (jaDesfez.current) return;
    jaDesfez.current = true;
    setDesfazendo(true);
    await a.desfazer?.();
    fecharAviso(vez);
    recuperarFoco();
  };

  const fechar = () => {
    fecharAviso(vez);
    recuperarFoco();
  };

  return (
    <motion.div
      className={`aviso pd-aviso pd-aviso--${a.tom}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0, transition: MOLA_RAPIDA }}
      exit={{ opacity: 0, y: 8, transition: SAIDA }}
      {...toque}
      onPointerEnter={(e) => e.pointerType === "mouse" && setParado(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setParado(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setParado(true)}
      onBlur={() => setParado(false)}
    >
      <Icone size={20} strokeWidth={1.75} aria-hidden="true" />
      <span>{a.texto}</span>
      {a.desfazer && (
        <button
          type="button"
          className="botao botao--discreto botao--p"
          onClick={desfazer}
          aria-disabled={desfazendo || undefined}
        >
          {desfazendo ? "Desfazendo..." : "Desfazer"}
        </button>
      )}
      {a.pedido && (
        <Link
          href={`/dashboard/pedidos?pedido=${a.pedido}`}
          className="botao botao--discreto botao--p"
          onClick={() => fecharAviso(vez)}
        >
          Ver pedido
        </Link>
      )}
      {a.entrar && <EntrarDeNovo className="botao botao--discreto botao--p" />}
      <button type="button" className="botao-icone botao-icone--p" aria-label="Fechar aviso" onClick={fechar}>
        <X size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </motion.div>
  );
}

/** Em outra aba, para não perder o que está escrito nesta. Ao voltar, os pedidos se atualizam. */
export function EntrarDeNovo({ className }: { className: string }) {
  return (
    <a className={className} href="/entrar?proximo=%2Fdashboard%2Fpedidos" target="_blank">
      Entrar de novo
      <span className="sr-only">(em outra aba)</span>
    </a>
  );
}
