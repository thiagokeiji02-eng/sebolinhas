import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { obterConfigSupabase, supabaseConfigurado } from "./config";

export async function criarClienteServidor() {
  if (!supabaseConfigurado()) return null;

  const { url, chave } = obterConfigSupabase();
  const lojaCookies = await cookies();

  return createServerClient(url, chave, {
    cookies: {
      getAll() {
        return lojaCookies.getAll();
      },
      setAll(cookiesParaDefinir) {
        try {
          cookiesParaDefinir.forEach(({ name, value, options }) => {
            lojaCookies.set(name, value, options);
          });
        } catch {
          // Chamado de Server Component: o proxy cuida de gravar cookies atualizados.
        }
      },
    },
  });
}
