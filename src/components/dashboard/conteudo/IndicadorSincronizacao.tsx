"use client";

import { Check, CloudOff, GitCompare, Loader2, RefreshCw } from "lucide-react";
import { recarregarConteudo, tentarReenviarConteudo, useStatusSincronizacao } from "./loja";
import { supabaseConfigurado } from "@/lib/supabase/config";

export function IndicadorSincronizacao({ compacto = false }: { compacto?: boolean }) {
  const { status, remoto, erro } = useStatusSincronizacao();

  if (!supabaseConfigurado()) return null;

  const emAlerta = status === "offline" || status === "pausado" || status === "recusado";

  return (
    <div className={`ct-sync ${compacto ? "ct-sync--compacto" : ""}`} data-estado={status} aria-live="polite">
      {status === "carregando" && (
        <span className="ct-sync__selo">
          <Loader2 size={14} strokeWidth={2} className="ct-sync__girar" aria-hidden="true" />
          <span>Sincronizando...</span>
        </span>
      )}

      {status === "salvando" && (
        <span className="ct-sync__selo">
          <Loader2 size={14} strokeWidth={2} className="ct-sync__girar" aria-hidden="true" />
          <span>Salvando...</span>
        </span>
      )}

      {status === "salvo" && (
        <span className="ct-sync__selo ct-sync__selo--ok">
          <Check size={14} strokeWidth={2} aria-hidden="true" />
          <span>Salvo</span>
        </span>
      )}

      {status === "conflito" && (
        <span className="ct-sync__selo ct-sync__selo--alerta">
          <GitCompare size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>Escolha a versão</span>
        </span>
      )}

      {emAlerta && (
        <span className="ct-sync__selo ct-sync__selo--alerta">
          <CloudOff size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>{status === "pausado" ? "Banco acordando" : status === "recusado" ? "Não gravou" : "Sem conexão"}</span>
          <button
            type="button"
            className="ct-sync__tentar"
            onClick={() => {
              void (erro?.includes("carregar") ? recarregarConteudo() : tentarReenviarConteudo());
            }}
          >
            <RefreshCw size={12} strokeWidth={2} aria-hidden="true" />
            Tentar agora
          </button>
        </span>
      )}

      {remoto && !compacto && (
        <span className="ct-sync__remoto" role="status">
          {remoto}
        </span>
      )}
    </div>
  );
}
