"use client";

// Catálogo que o robô do SAC consulta: os livros reais do Supabase, os mesmos que aparecem em / e /acervo
// (tudo que não foi vendido). Enquanto a leitura não termina, ou se ela falhar, o catálogo é null e o robô
// diz que não conseguiu abrir o acervo: nunca mostra livro de exemplo.
// Se a leitura der certo e vier vazia (nada à venda), o catálogo é uma lista vazia de verdade.

import type { Livro } from "@/data/livros";
import { bancoParaLivroSite, type RegistroLivroBanco } from "@/lib/acervo/adaptador";
import { obterClienteNavegador } from "@/lib/supabase/cliente";

let catalogo: Livro[] | null = null;
let carregando: Promise<void> | null = null;

/** Livros que o robô usa agora (síncrono). null: o acervo ainda não abriu. */
export function livrosDoCatalogo(): Livro[] | null {
  return catalogo;
}

/**
 * Carrega os livros reais uma vez por visita. Chamadas repetidas reaproveitam a mesma leitura; depois de
 * uma falha, a próxima chamada tenta de novo.
 */
export function carregarCatalogoSac(): Promise<void> {
  if (catalogo) return Promise.resolve();
  if (carregando) return carregando;
  carregando = (async () => {
    const supabase = obterClienteNavegador();
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from("livros_vitrine")
        .select("*")
        .order("entrada", { ascending: false })
        .order("titulo", { ascending: true });
      if (error || !Array.isArray(data)) return;
      const hoje = new Date().toISOString().slice(0, 10);
      catalogo = (data as RegistroLivroBanco[]).map((r) => bancoParaLivroSite(r, hoje));
    } catch {
      // Sem rede ou sem permissão: o catálogo segue null.
    }
  })().finally(() => {
    carregando = null;
  });
  return carregando;
}
