import { criarClienteServidor } from "./servidor";

export type PerfilEquipe = {
  id: string;
  nome: string;
  email: string;
  papel: string;
};

/** Resposta da conferência de acesso. Só "liberado" é gente da equipe, com linha em `perfis`. */
export type SessaoServidor =
  | { acesso: "liberado"; perfil: PerfilEquipe }
  | { acesso: "sem-perfil"; email: string }
  | { acesso: "sem-sessao" }
  | { acesso: "erro" }
  | { acesso: "sem-configuracao" };

/** Lê usuário e perfil atual em Server Components/Actions (sem cache público). */
export async function obterSessaoServidor(): Promise<SessaoServidor> {
  const supabase = await criarClienteServidor();
  if (!supabase) return { acesso: "sem-configuracao" };

  const { data, error: erroLogin } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) {
    // Servidor de login sem resposta (rede ou 5xx) não é o mesmo que estar sem sessão.
    const status = erroLogin?.status ?? 0;
    return { acesso: erroLogin && (status === 0 || status >= 500) ? "erro" : "sem-sessao" };
  }

  // O limite de tempo vale para a leitura com as novas tentativas que o cliente faz sozinho.
  const { data: perfil, error } = await supabase
    .from("perfis")
    .select("id, nome, email, papel")
    .eq("id", uid)
    .abortSignal(AbortSignal.timeout(5000))
    .maybeSingle();

  if (error) return { acesso: "erro" };
  if (!perfil) {
    return { acesso: "sem-perfil", email: typeof data.claims.email === "string" ? data.claims.email : "" };
  }
  return { acesso: "liberado", perfil: perfil as PerfilEquipe };
}
