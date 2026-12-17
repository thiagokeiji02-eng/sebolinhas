"use client";

import { createBrowserClient } from "@supabase/ssr";
import { obterConfigSupabase, supabaseConfigurado } from "./config";

let instancia: ReturnType<typeof createBrowserClient> | null = null;

export function obterClienteNavegador() {
  if (!supabaseConfigurado()) return null;
  if (!instancia) {
    const { url, chave } = obterConfigSupabase();
    instancia = createBrowserClient(url, chave);
  }
  return instancia;
}
