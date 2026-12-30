"use client";

import { Share2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Livro } from "@/data/livros";
import { autorConhecido } from "@/lib/autor";
import { linkLivro } from "@/lib/linkLivro";
import { IconeCheck } from "../Icones";
import { copiarTexto } from "../SacolaGaveta";

const AVISO_MS = 3000;

/**
 * No celular, abre as opções do aparelho (WhatsApp, Instagram, copiar). No computador, copia o link. Se não
 * der para copiar, o endereço aparece selecionado para a pessoa copiar.
 */
export function BotaoCompartilhar({ livro }: { livro: Livro }) {
  const [situacao, setSituacao] = useState<"" | "copiado" | "manual">("");
  const [url, setUrl] = useState("");
  const campo = useRef<HTMLInputElement>(null);
  const espera = useRef<number | undefined>(undefined);
  const idCampo = useId();

  useEffect(() => () => window.clearTimeout(espera.current), []);

  useEffect(() => {
    if (situacao !== "manual") return;
    campo.current?.focus();
    campo.current?.select();
  }, [situacao]);

  const compartilhar = async () => {
    const endereco = `${window.location.origin}${linkLivro(livro)}`;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      const autor = autorConhecido(livro.autor);
      try {
        await navigator.share({ title: autor ? `${livro.titulo}, de ${autor}` : livro.titulo, url: endereco });
        return;
      } catch (e) {
        // Fechou as opções sem escolher: não é erro.
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    setUrl(endereco);
    window.clearTimeout(espera.current);
    if (await copiarTexto(endereco)) {
      setSituacao("copiado");
      espera.current = window.setTimeout(() => setSituacao(""), AVISO_MS);
    } else {
      setSituacao("manual");
    }
  };

  const copiado = situacao === "copiado";
  return (
    <>
      <button
        type="button"
        onClick={() => void compartilhar()}
        className="pressionavel inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-m border-[1.5px] border-verde-acao bg-superficie px-5 font-semibold whitespace-nowrap text-verde-acao hover:bg-verde-suave sm:min-w-[11rem] sm:flex-none"
      >
        {copiado ? <IconeCheck /> : <Share2 size={20} strokeWidth={1.75} aria-hidden />}
        {copiado ? "Link copiado" : "Compartilhar"}
      </button>
      <span role="status" className="sr-only">
        {copiado ? "Link copiado" : ""}
      </span>
      {situacao === "manual" && (
        <div className="w-full">
          <label htmlFor={idCampo} className="text-sm text-texto-2">
            Copie o endereço deste livro:
          </label>
          <input
            ref={campo}
            id={idCampo}
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            className="mt-1.5 h-11 w-full rounded-m border border-borda-campo bg-superficie px-3 text-texto"
          />
        </div>
      )}
    </>
  );
}
