"use client";

import { useMemo, useSyncExternalStore } from "react";
import { HOJE, type Livro as LivroPainel } from "@/data/dashboard";
import { type Livro as LivroSite } from "@/data/livros";
import { obterClienteNavegador } from "@/lib/supabase/cliente";
import { supabaseConfigurado } from "@/lib/supabase/config";
import {
  bancoParaLivroPainel,
  bancoParaLivroSite,
  categoriaParaGenero,
  conservacaoDeEstado,
  registrosExemploBanco,
  type RegistroLivroBanco,
} from "./adaptador";

export type DadosFormularioLivro = {
  id?: string;
  titulo: string;
  autor: string;
  editora: string;
  /** `null` = ainda não conferido no exemplar (fica vazio no banco e escondido na loja). */
  ano: number | null;
  categoria: string;
  genero?: string;
  idade: string;
  estado: string;
  preco: number;
  situacao: "Disponível" | "Reservado" | "Vendido";
  entrada: string;
  tem_foto: boolean;
  capa_url?: string | null;
  reserva_ate?: string | null;
  reservado_para?: string | null;
  observacoes?: string | null;
};

type EstadoAcervo = {
  registros: RegistroLivroBanco[];
  carregando: boolean;
  erro: string | null;
};

const SEMENTE_REGISTROS = registrosExemploBanco();
const CHAVE_LOCAL = "sebolinhas:acervo";

let estado: EstadoAcervo = {
  registros: supabaseConfigurado() ? [] : SEMENTE_REGISTROS,
  carregando: supabaseConfigurado(),
  erro: null,
};

let carregadoLocal = false;
let iniciouRemoto = false;
let carregandoAgora = false;
const ouvintes = new Set<() => void>();

function avisar() {
  ouvintes.forEach((f) => f());
}

function salvarLocal() {
  if (typeof window === "undefined" || supabaseConfigurado()) return;
  try {
    window.localStorage.setItem(CHAVE_LOCAL, JSON.stringify(estado.registros));
  } catch {
    // Ignora falha de cota.
  }
}

function carregarLocal() {
  if (carregadoLocal || typeof window === "undefined" || supabaseConfigurado()) return;
  carregadoLocal = true;
  try {
    const bruto = window.localStorage.getItem(CHAVE_LOCAL);
    if (bruto) {
      const parsed = JSON.parse(bruto);
      if (Array.isArray(parsed) && parsed.length > 0) {
        estado = { ...estado, registros: parsed as RegistroLivroBanco[] };
      }
    }
  } catch {
    // Segue com os exemplos.
  }
}

function normalizarRowBanco(row: Record<string, unknown>): RegistroLivroBanco {
  return {
    id: String(row.id),
    titulo: String(row.titulo ?? ""),
    autor: String(row.autor ?? ""),
    editora: String(row.editora ?? ""),
    ano: typeof row.ano === "number" ? row.ano : row.ano ? Number(row.ano) : null,
    categoria: String(row.categoria ?? "Romance"),
    genero: String(row.genero ?? "romance"),
    idade: String(row.idade ?? "adulto"),
    estado: String(row.estado ?? "Bom"),
    conservacao: (row.conservacao as RegistroLivroBanco["conservacao"]) ?? "bom",
    preco: Number(row.preco ?? 0),
    situacao: (row.situacao as RegistroLivroBanco["situacao"]) ?? "Disponível",
    entrada: String(row.entrada ?? HOJE),
    capa_url: row.capa_url ? String(row.capa_url) : null,
    paginas: Array.isArray(row.paginas) ? row.paginas.map(String) : [],
    tem_foto: Boolean(row.tem_foto),
    altura: Number(row.altura ?? 0.94),
    reserva_ate: row.reserva_ate ? String(row.reserva_ate) : null,
    reservado_para: row.reservado_para ? String(row.reservado_para) : null,
    observacoes: row.observacoes ? String(row.observacoes) : null,
    atualizado_em: row.atualizado_em ? String(row.atualizado_em) : undefined,
  };
}

export async function recarregarAcervo(): Promise<void> {
  if (!supabaseConfigurado() || carregandoAgora) return;
  const supabase = obterClienteNavegador();
  if (!supabase) return;

  carregandoAgora = true;
  if (estado.registros.length === 0) {
    estado = { ...estado, carregando: true, erro: null };
    avisar();
  }

  try {
    const { data, error } = await supabase
      .from("livros")
      .select("*")
      .order("entrada", { ascending: false })
      .order("titulo", { ascending: true });

    if (error) throw error;
    const lista = (data ?? []).map((r: Record<string, unknown>) => normalizarRowBanco(r));
    estado = {
      registros: lista,
      carregando: false,
      erro: null,
    };
    avisar();
  } catch (err) {
    const msg = String((err as { message?: string } | null)?.message ?? "").toLowerCase();
    const erroTexto =
      msg.includes("503") || msg.includes("timeout")
        ? "O banco de dados está acordando. Aguarde alguns segundos e tente de novo."
        : "Não consegui carregar o acervo agora. Confira sua conexão.";
    estado = { ...estado, carregando: false, erro: erroTexto };
    avisar();
  } finally {
    carregandoAgora = false;
  }
}

function iniciarRealtimeAcervo() {
  if (iniciouRemoto || typeof window === "undefined" || !supabaseConfigurado()) return;
  const supabase = obterClienteNavegador();
  if (!supabase) return;
  iniciouRemoto = true;

  void recarregarAcervo();

  supabase
    .channel("sebolinhas:livros")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "livros" },
      (payload: { eventType: string; old: unknown; new: unknown }) => {
        if (payload.eventType === "DELETE") {
          const antigo = payload.old as { id?: string } | null;
          if (!antigo?.id) return;
          estado = {
            ...estado,
            registros: estado.registros.filter((r) => r.id !== antigo.id),
          };
          avisar();
          return;
        }
        const novoRaw = payload.new as Record<string, unknown> | null;
        if (!novoRaw?.id) return;
        const novo = normalizarRowBanco(novoRaw);
        const existe = estado.registros.some((r) => r.id === novo.id);
        estado = {
          ...estado,
          registros: existe
            ? estado.registros.map((r) => (r.id === novo.id ? novo : r))
            : [novo, ...estado.registros],
        };
        avisar();
      },
    )
    .subscribe();
}

function assinar(f: () => void) {
  ouvintes.add(f);
  iniciarRealtimeAcervo();
  return () => {
    ouvintes.delete(f);
  };
}

const SERVIDOR_ACERVO: EstadoAcervo = {
  registros: supabaseConfigurado() ? [] : SEMENTE_REGISTROS,
  carregando: supabaseConfigurado(),
  erro: null,
};

export function useAcervo() {
  const bruto = useSyncExternalStore(
    assinar,
    () => {
      carregarLocal();
      return estado;
    },
    () => SERVIDOR_ACERVO,
  );

  const livrosPainel = useMemo<LivroPainel[]>(
    () => bruto.registros.map(bancoParaLivroPainel),
    [bruto.registros],
  );

  const livrosSite = useMemo<LivroSite[]>(
    () =>
      bruto.registros
        .filter((r) => r.situacao !== "Vendido")
        .map((r) => bancoParaLivroSite(r, HOJE)),
    [bruto.registros],
  );

  const livroPainelPorId = useMemo(() => {
    const mapa = new Map<string, LivroPainel>();
    for (const l of livrosPainel) mapa.set(l.id, l);
    return (id: string) => mapa.get(id);
  }, [livrosPainel]);

  const registroPorId = useMemo(() => {
    const mapa = new Map<string, RegistroLivroBanco>();
    for (const r of bruto.registros) mapa.set(r.id, r);
    return (id: string) => mapa.get(id);
  }, [bruto.registros]);

  return {
    registros: bruto.registros,
    livrosPainel,
    livrosSite,
    carregando: bruto.carregando,
    erro: bruto.erro,
    livroPainelPorId,
    registroPorId,
    recarregar: recarregarAcervo,
  };
}

function gerarIdLivro(titulo: string): string {
  const slug = titulo
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 36);
  const sufixo = Date.now().toString(36).slice(-4);
  return `${slug || "livro"}-${sufixo}`;
}

function montarRegistro(dados: DadosFormularioLivro, existente?: RegistroLivroBanco): RegistroLivroBanco {
  const id = dados.id || existente?.id || gerarIdLivro(dados.titulo);
  const genero = categoriaParaGenero(dados.categoria, dados.genero);
  return {
    id,
    titulo: dados.titulo.trim(),
    autor: dados.autor.trim(),
    editora: dados.editora.trim(),
    ano: dados.ano && Number.isFinite(dados.ano) && dados.ano > 0 ? Math.round(dados.ano) : null,
    categoria: dados.categoria.trim() || "Romance",
    genero,
    idade: dados.idade || existente?.idade || "adulto",
    estado: dados.estado.trim() || "Bom",
    conservacao: conservacaoDeEstado(dados.estado),
    preco: Number(dados.preco) || 0,
    situacao: dados.situacao,
    entrada: dados.entrada || HOJE,
    // Campo enviado e vazio = apagar a foto; campo ausente = manter a que já existe.
    capa_url: "capa_url" in dados ? dados.capa_url?.trim() || null : (existente?.capa_url ?? null),
    paginas: existente?.paginas?.length
      ? existente.paginas
      : [
          "/livros/paginas-exemplo/esquerda.webp",
          "/livros/paginas-exemplo/direita.webp",
          "/livros/paginas-exemplo/esquerda.webp",
          "/livros/paginas-exemplo/direita.webp",
        ],
    tem_foto: dados.tem_foto,
    altura: existente?.altura ?? 0.92,
    reserva_ate: dados.situacao === "Reservado" ? dados.reserva_ate || null : null,
    reservado_para: dados.situacao === "Reservado" ? dados.reservado_para?.trim() || null : null,
    observacoes: dados.observacoes?.trim() || null,
  };
}

export const acoesAcervo = {
  async criar(dados: DadosFormularioLivro): Promise<RegistroLivroBanco> {
    const registro = montarRegistro(dados);
    if (!supabaseConfigurado()) {
      estado = { ...estado, registros: [registro, ...estado.registros] };
      salvarLocal();
      avisar();
      return registro;
    }

    const supabase = obterClienteNavegador();
    if (!supabase) throw new Error("Supabase indisponível.");
    const { data: userData } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("livros")
      .insert({ ...registro, atualizado_por: userData?.user?.id ?? null })
      .select("*")
      .single();

    if (error) throw error;
    const salvo = normalizarRowBanco(data as Record<string, unknown>);
    estado = {
      ...estado,
      registros: [salvo, ...estado.registros.filter((r) => r.id !== salvo.id)],
    };
    avisar();
    return salvo;
  },

  async atualizar(id: string, dados: DadosFormularioLivro): Promise<RegistroLivroBanco> {
    const existente = estado.registros.find((r) => r.id === id);
    const registro = montarRegistro({ ...dados, id }, existente);
    if (!supabaseConfigurado()) {
      estado = {
        ...estado,
        registros: estado.registros.map((r) => (r.id === id ? registro : r)),
      };
      salvarLocal();
      avisar();
      return registro;
    }

    const supabase = obterClienteNavegador();
    if (!supabase) throw new Error("Supabase indisponível.");
    const { data: userData } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("livros")
      .update({ ...registro, atualizado_por: userData?.user?.id ?? null })
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw error;
    const salvo = normalizarRowBanco(data as Record<string, unknown>);
    estado = {
      ...estado,
      registros: estado.registros.map((r) => (r.id === id ? salvo : r)),
    };
    avisar();
    return salvo;
  },

  /**
   * Troca o preço de vários livros de uma vez. Livros vendidos nunca mudam (o preço deles é
   * histórico de venda). Devolve quantos livros foram alterados de fato.
   */
  async alterarPrecoEmMassa(ids: string[], preco: number): Promise<number> {
    const valor = Math.round(preco * 100) / 100;
    if (!Number.isFinite(valor) || valor < 0 || valor > 100000) throw new Error("Preço inválido.");
    const alvo = new Set(
      estado.registros.filter((r) => ids.includes(r.id) && r.situacao !== "Vendido").map((r) => r.id),
    );
    if (alvo.size === 0) return 0;

    if (!supabaseConfigurado()) {
      estado = {
        ...estado,
        registros: estado.registros.map((r) => (alvo.has(r.id) ? { ...r, preco: valor } : r)),
      };
      salvarLocal();
      avisar();
      return alvo.size;
    }

    const supabase = obterClienteNavegador();
    if (!supabase) throw new Error("Supabase indisponível.");
    const { data: userData } = await supabase.auth.getUser();
    const lista = Array.from(alvo);
    const alterados = new Map<string, RegistroLivroBanco>();
    // Em lotes, para a URL do filtro não ficar grande demais.
    for (let i = 0; i < lista.length; i += 100) {
      const lote = lista.slice(i, i + 100);
      const { data, error } = await supabase
        .from("livros")
        .update({ preco: valor, atualizado_por: userData?.user?.id ?? null })
        .in("id", lote)
        .neq("situacao", "Vendido")
        .select("*");
      if (error) throw error;
      for (const row of data ?? []) {
        const salvo = normalizarRowBanco(row as Record<string, unknown>);
        alterados.set(salvo.id, salvo);
      }
    }
    estado = {
      ...estado,
      registros: estado.registros.map((r) => alterados.get(r.id) ?? r),
    };
    avisar();
    return alterados.size;
  },

  async excluir(id: string): Promise<void> {
    if (!supabaseConfigurado()) {
      estado = { ...estado, registros: estado.registros.filter((r) => r.id !== id) };
      salvarLocal();
      avisar();
      return;
    }

    const supabase = obterClienteNavegador();
    if (!supabase) throw new Error("Supabase indisponível.");
    const { error } = await supabase.from("livros").delete().eq("id", id);
    if (error) throw error;
    estado = { ...estado, registros: estado.registros.filter((r) => r.id !== id) };
    avisar();
  },
};
