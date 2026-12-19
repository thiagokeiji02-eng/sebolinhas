"use client";

// Catálogo que o robô do SAC consulta. Começa com a lista de exemplo e, assim que o chat abre,
// troca pelos livros reais do Supabase (os mesmos que aparecem em / e /acervo: tudo que não foi vendido).
// Se o Supabase não estiver configurado ou a leitura falhar, o robô continua com a lista de exemplo.

import { livros as livrosExemplo, type Livro } from "@/data/livros";
import { bancoParaLivroSite, type RegistroLivroBanco } from "@/lib/acervo/adaptador";
import { obterClienteNavegador } from "@/lib/supabase/cliente";

let catalogo: Livro[] = livrosExemplo;
let origem: "exemplo" | "supabase" = "exemplo";
let carregando: Promise<void> | null = null;

/** Livros que o robô usa agora (síncrono: o robô responde na hora). */
export function livrosDoCatalogo(): Livro[] {
  return catalogo;
}

export function origemDoCatalogo(): "exemplo" | "supabase" {
  return origem;
}

/** Carrega os livros reais uma vez por visita. Chamadas repetidas reaproveitam a mesma leitura. */
export function carregarCatalogoSac(): Promise<void> {
  if (origem === "supabase") return Promise.resolve();
  if (carregando) return carregando;
  carregando = (async () => {
    const supabase = obterClienteNavegador();
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from("livros")
        .select("*")
        .neq("situacao", "Vendido")
        .order("entrada", { ascending: false })
        .order("titulo", { ascending: true });
      if (error || !data || data.length === 0) return;
      const hoje = new Date().toISOString().slice(0, 10);
      catalogo = (data as RegistroLivroBanco[]).map((r) => bancoParaLivroSite(r, hoje));
      origem = "supabase";
    } catch {
      // Sem rede ou sem permissão: fica a lista de exemplo.
    } finally {
      carregando = null;
    }
  })();
  return carregando;
}
