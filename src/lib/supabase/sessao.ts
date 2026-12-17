import { criarClienteServidor } from "./servidor";

export type PerfilEquipe = {
  id: string;
  nome: string;
  email: string;
  papel: string;
};

/** Lê usuário e perfil atual em Server Components/Actions (sem cache público). */
export async function obterSessaoServidor(): Promise<PerfilEquipe | null> {
  const supabase = await criarClienteServidor();
  if (!supabase) return null;

  const { data: claimsData } = await supabase.auth.getClaims();
  const uid = claimsData?.claims?.sub;
  if (!uid) return null;

  const emailClaim = typeof claimsData?.claims?.email === "string" ? claimsData.claims.email : "";

  const { data: perfil } = await supabase
    .from("perfis")
    .select("id, nome, email, papel")
    .eq("id", uid)
    .maybeSingle();

  if (perfil) {
    return perfil as PerfilEquipe;
  }

  return {
    id: uid,
    nome: emailClaim ? emailClaim.split("@")[0] : "Equipe",
    email: emailClaim,
    papel: "equipe",
  };
}
