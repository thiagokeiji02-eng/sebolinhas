import { connection } from "next/server";
import { livros as livrosExemploSite, type Livro as LivroSite } from "@/data/livros";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { bancoParaLivroSite, type RegistroLivroBanco } from "./adaptador";

/** Carrega livros disponíveis para o site; deve rodar dentro de <Suspense> (Next 16 cacheComponents). */
export async function carregarLivrosSiteServidor(): Promise<LivroSite[]> {
  // O cliente do Supabase lê Date.now() (validade da sessão) antes de qualquer fetch, e o
  // "hoje" da novidade usa new Date(). Com cacheComponents, isso precisa rodar só no pedido:
  // connection() para a pré-renderização aqui (aviso "Date.now() while prerendering").
  await connection();

  if (!supabaseConfigurado()) {
    return livrosExemploSite;
  }

  const supabase = await criarClienteServidor();
  if (!supabase) {
    return livrosExemploSite;
  }

  try {
    const { data, error } = await supabase
      // Vista pública (migration 20261219200000): só livros à venda, sem dados internos.
      // Funciona para visitantes sem login e para a equipe logada.
      .from("livros_vitrine")
      .select("*")
      .order("entrada", { ascending: false })
      .order("titulo", { ascending: true });

    // Falha de consulta: fica a lista de exemplo. Resposta vazia é o acervo real vazio (tudo
    // vendido): o site público não pode mostrar livros de exemplo como se estivessem à venda.
    if (error || !Array.isArray(data)) {
      return livrosExemploSite;
    }

    const hojeRef = new Date().toISOString().slice(0, 10);
    return (data as RegistroLivroBanco[]).map((r) => bancoParaLivroSite(r, hojeRef));
  } catch {
    return livrosExemploSite;
  }
}
