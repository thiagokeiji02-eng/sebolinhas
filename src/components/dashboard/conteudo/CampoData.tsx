"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, type InputHTMLAttributes } from "react";
import "../edicao.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange" | "onBlur" | "onKeyDown"> & {
  tipo: "date" | "datetime-local" | "time";
  valor: string;
  aoMudar: (valor: string) => void;
  /** Apagar a data é uma escolha válida (prazos). Sem isto, o campo apagado volta ao valor de antes. */
  podeLimpar?: boolean;
};

/**
 * Data ou hora que só é gravada inteira. Digitada, espera a pessoa sair do campo (ou Enter): no meio do
 * caminho o navegador entrega anos como 0027. Escolhida no calendário, grava na hora.
 */
export function CampoData({ tipo, valor, aoMudar, podeLimpar = false, ...resto }: Props) {
  const [rascunho, setRascunho] = useState<{ texto: string; de: string } | null>(null);
  const [aviso, setAviso] = useState("");
  const digitando = useRef(false);
  const idAviso = useId();
  const plausivel = (texto: string) => tipo === "time" || /^20\d\d-/.test(texto);

  const gravar = (texto: string, de: string) => {
    if (texto && !plausivel(texto)) {
      setAviso("Confira o ano: a data não foi gravada.");
      return;
    }
    setRascunho(null);
    if (valor !== de && texto !== valor) {
      setAviso("Outra pessoa mudou este campo enquanto você digitava. Confira e, se precisar, mude de novo.");
      return;
    }
    setAviso("");
    if (texto !== valor && (texto || podeLimpar)) aoMudar(texto);
  };

  const sair = (el: HTMLInputElement) => {
    digitando.current = false;
    if (el.validity.badInput) setAviso(tipo === "time" ? "Horário incompleto: não foi gravado." : "Data incompleta: não foi gravada.");
    else if (rascunho) gravar(rascunho.texto, rascunho.de);
    else setAviso("");
  };

  // Fechou o painel com o cursor ainda no campo: o que já estava completo é gravado.
  const aoDesmontar = useEffectEvent(() => {
    if (rascunho?.texto && plausivel(rascunho.texto)) gravar(rascunho.texto, rascunho.de);
  });
  useEffect(() => () => aoDesmontar(), []);

  return (
    <>
      <input
        {...resto}
        type={tipo}
        value={rascunho?.texto ?? valor}
        aria-invalid={!!aviso || undefined}
        aria-describedby={[resto["aria-describedby"], aviso && idAviso].filter(Boolean).join(" ") || undefined}
        onKeyDown={(e) => {
          if (e.key === "Enter") sair(e.currentTarget);
          else if (e.key !== "Tab") digitando.current = true;
        }}
        onChange={(e) => {
          const novo = { texto: e.target.value, de: rascunho?.de ?? valor };
          setRascunho(novo);
          if (!digitando.current && novo.texto) gravar(novo.texto, novo.de);
        }}
        onBlur={(e) => sair(e.currentTarget)}
      />
      {aviso && (
        <span id={idAviso} className="ct-erro ev-aviso-data" role="alert">
          {aviso}
        </span>
      )}
    </>
  );
}
