"use client";

import { useMemo, useSyncExternalStore } from "react";
import { HOJE, type Livro as LivroPainel } from "@/data/dashboard";
import { type Livro as LivroSite } from "@/data/livros";
import { obterClienteNavegador } from "@/lib/supabase/cliente";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { autorConhecido } from "@/lib/autor";
import {
  bancoParaLivroPainel,
  bancoParaLivroSite,
  categoriaParaGenero,
  conservacaoDeEstado,
  pedidoDoLivro,
  registrosExemploBanco,
  type RegistroLivroBanco,
} from "./adaptador";
import { comLimite, comStatus, foiRecusado } from "./limite";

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

/** Campos do formulário que a edição pode mudar (gênero e conservação acompanham categoria e estado). */
export type CampoLivro = Exclude<keyof DadosFormularioLivro, "id" | "genero">;
export type MudancasLivro = Partial<Pick<RegistroLivroBanco, CampoLivro>>;

/** Outra pessoa mudou os mesmos campos desde que o livro foi aberto. Nada foi gravado. */
export class ConflitoLivro extends Error {
  constructor(
    readonly atual: RegistroLivroBanco,
    readonly campos: CampoLivro[],
  ) {
    super("O livro mudou durante a edição.");
  }
}

/** O livro está num pedido do site: preço, situação e exclusão ficam travados. */
export class LivroDePedido extends Error {
  constructor(readonly codigo: string) {
    super(`Livro do pedido ${codigo}.`);
  }
}

/** O livro foi excluído por outra pessoa durante a edição. */
export class LivroExcluido extends Error {
  constructor() {
    super("O livro foi excluído.");
  }
}

/** Todos os campos do formulário. */
export const CAMPOS_LIVRO: CampoLivro[] = [
  "titulo",
  "autor",
  "editora",
  "ano",
  "categoria",
  "idade",
  "estado",
  "preco",
  "situacao",
  "entrada",
  "tem_foto",
  "capa_url",
  "reserva_ate",
  "reservado_para",
  "observacoes",
];

const CAMPOS_TRAVADOS: CampoLivro[] = ["preco", "situacao", "reserva_ate", "reservado_para"];

function traduzirErro(erro: { message?: string }, status: number): unknown {
  const codigo = /livro_de_pedido:(SB-\d+)/.exec(erro.message ?? "")?.[1];
  return codigo ? new LivroDePedido(codigo) : comStatus(erro, status);
}

/** O mesmo valor num campo do livro. Autor vazio, "A definir" e o antigo "A confirmar" são a mesma coisa. */
function mesmoValor(c: CampoLivro, a: MudancasLivro, b: MudancasLivro): boolean {
  return c === "autor" ? autorConhecido(a.autor) === autorConhecido(b.autor) : a[c] === b[c];
}

/** Junta o que a pessoa mudou com o que está no banco agora e devolve só o que falta gravar. */
function conciliar(
  base: RegistroLivroBanco,
  atual: RegistroLivroBanco,
  mudancas: MudancasLivro,
): Partial<RegistroLivroBanco> {
  const campos = (Object.keys(mudancas) as CampoLivro[]).filter((c) => !mesmoValor(c, mudancas, atual));
  const codigo = pedidoDoLivro(atual.reservado_para);
  if (codigo && campos.some((c) => CAMPOS_TRAVADOS.includes(c))) throw new LivroDePedido(codigo);

  const conflitos = campos.filter((c) => !mesmoValor(c, atual, base));
  // Mudou os dados de uma reserva que não existe mais: a divergência é a situação.
  const mexeuNaReserva = campos.includes("reserva_ate") || campos.includes("reservado_para");
  if (mexeuNaReserva && !("situacao" in mudancas) && atual.situacao !== "Reservado") {
    throw new ConflitoLivro(atual, ["situacao", ...conflitos.filter((c) => !c.startsWith("reserva"))]);
  }
  if (conflitos.length > 0) throw new ConflitoLivro(atual, conflitos);

  const patch: Partial<RegistroLivroBanco> = {};
  for (const c of campos) Object.assign(patch, { [c]: mudancas[c] });
  if (patch.categoria) patch.genero = categoriaParaGenero(patch.categoria);
  if (patch.estado) patch.conservacao = conservacaoDeEstado(patch.estado);
  if (patch.situacao && patch.situacao !== "Reservado") {
    patch.reserva_ate = null;
    patch.reservado_para = null;
  }
  return patch;
}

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
let jaConectou = false;
const ouvintes = new Set<() => void>();

function avisar() {
  ouvintes.forEach((f) => f());
}

/** Sem internet, falha na hora em vez de deixar o botão em "Salvando..." durante as novas tentativas. */
function exigirConexao() {
  if (!navigator.onLine) throw new Error("Sem conexão.");
}

function trocarRegistro(novo: RegistroLivroBanco) {
  estado = { ...estado, registros: estado.registros.map((r) => (r.id === novo.id ? novo : r)) };
  avisar();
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
    const { data, error, status } = await supabase
      .from("livros")
      .select("*")
      .order("entrada", { ascending: false })
      .order("titulo", { ascending: true });

    if (error) throw comStatus(error, status);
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
        : foiRecusado(err)
          ? "O banco não liberou o acervo. Sua sessão pode ter terminado: recarregue a página e entre de novo se ela pedir."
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
    .subscribe((situacao: string) => {
      if (situacao !== "SUBSCRIBED") return;
      // Voltou depois de cair: o que mudou nesse meio-tempo não chega sozinho.
      if (jaConectou) void recarregarAcervo();
      jaConectou = true;
    });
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

/** O livro novo como vai para o banco. Com `dados.id`, repete o código de uma tentativa anterior. */
export function montarRegistro(dados: DadosFormularioLivro): RegistroLivroBanco {
  const id = dados.id || gerarIdLivro(dados.titulo);
  const genero = categoriaParaGenero(dados.categoria, dados.genero);
  return {
    id,
    titulo: dados.titulo.trim(),
    autor: dados.autor.trim(),
    editora: dados.editora.trim(),
    ano: dados.ano && Number.isFinite(dados.ano) && dados.ano > 0 ? Math.round(dados.ano) : null,
    categoria: dados.categoria.trim() || "Romance",
    genero,
    idade: dados.idade || "adulto",
    estado: dados.estado.trim() || "Bom",
    conservacao: conservacaoDeEstado(dados.estado),
    preco: Number(dados.preco) || 0,
    situacao: dados.situacao,
    entrada: dados.entrada || HOJE,
    capa_url: dados.capa_url?.trim() || null,
    paginas: [
      "/livros/paginas-exemplo/esquerda.webp",
      "/livros/paginas-exemplo/direita.webp",
      "/livros/paginas-exemplo/esquerda.webp",
      "/livros/paginas-exemplo/direita.webp",
    ],
    tem_foto: dados.tem_foto,
    altura: 0.92,
    reserva_ate: dados.situacao === "Reservado" ? dados.reserva_ate || null : null,
    reservado_para: dados.situacao === "Reservado" ? dados.reservado_para?.trim() || null : null,
    observacoes: dados.observacoes?.trim() || null,
  };
}

export const acoesAcervo = {
  /**
   * Grava um livro novo. `tentativas` são os envios anteriores do mesmo formulário (com o mesmo código) que
   * ficaram sem resposta: se um deles chegou ao banco, completa aquele livro em vez de criar outro.
   */
  async criar(registro: RegistroLivroBanco, tentativas: RegistroLivroBanco[] = []): Promise<RegistroLivroBanco> {
    if (!supabaseConfigurado()) {
      estado = { ...estado, registros: [registro, ...estado.registros] };
      salvarLocal();
      avisar();
      return registro;
    }

    const supabase = obterClienteNavegador();
    if (!supabase) throw new Error("Supabase indisponível.");
    exigirConexao();
    const { data, error, status } = await comLimite(async (sinal) => {
      const { data: userData } = await supabase.auth.getUser();
      return supabase
        .from("livros")
        .insert({ ...registro, atualizado_por: userData?.user?.id ?? null })
        .select("*")
        .abortSignal(sinal)
        .single();
    });

    if (error?.code === "23505" && tentativas.length > 0) {
      const lido = await comLimite(async (sinal) =>
        supabase.from("livros").select("*").eq("id", registro.id).abortSignal(sinal).maybeSingle().retry(false),
      );
      if (lido.error) throw comStatus(lido.error, lido.status);
      if (!lido.data) throw new LivroExcluido();
      const atual = normalizarRowBanco(lido.data as Record<string, unknown>);
      // O que está no banco e não veio de nenhum envio daqui foi outra pessoa que escreveu: vira conflito.
      const base = { ...atual };
      for (const c of CAMPOS_LIVRO) {
        if (!tentativas.some((t) => mesmoValor(c, t, atual))) Object.assign(base, { [c]: registro[c] });
      }
      const mudancas = Object.fromEntries(CAMPOS_LIVRO.map((c) => [c, registro[c]])) as MudancasLivro;
      if (!estado.registros.some((r) => r.id === atual.id)) estado = { ...estado, registros: [atual, ...estado.registros] };
      return acoesAcervo.atualizar(registro.id, base, mudancas);
    }
    if (error) throw comStatus(error, status);
    const salvo = normalizarRowBanco(data as Record<string, unknown>);
    estado = {
      ...estado,
      registros: [salvo, ...estado.registros.filter((r) => r.id !== salvo.id)],
    };
    avisar();
    return salvo;
  },

  /**
   * Grava só o que a pessoa mudou em relação ao livro que ela abriu (`base`). O que outra pessoa mudou
   * nesse meio-tempo fica como está; se foi o mesmo campo, nada é gravado e sai um ConflitoLivro.
   */
  async atualizar(id: string, base: RegistroLivroBanco, mudancas: MudancasLivro): Promise<RegistroLivroBanco> {
    if (!supabaseConfigurado()) {
      const atual = estado.registros.find((r) => r.id === id);
      if (!atual) throw new LivroExcluido();
      const salvo = { ...atual, ...conciliar(base, atual, mudancas) };
      trocarRegistro(salvo);
      salvarLocal();
      return salvo;
    }

    const supabase = obterClienteNavegador();
    if (!supabase) throw new Error("Supabase indisponível.");
    exigirConexao();
    return comLimite(async (sinal) => {
      const { data: userData } = await supabase.auth.getUser();
      // Se o livro mudar entre a leitura e a gravação, nada é gravado: lê e confere de novo.
      for (let tentativa = 0; tentativa < 5; tentativa += 1) {
        const lido = await supabase.from("livros").select("*").eq("id", id).abortSignal(sinal).maybeSingle().retry(false);
        if (lido.error) throw comStatus(lido.error, lido.status);
        if (!lido.data) throw new LivroExcluido();
        const atual = normalizarRowBanco(lido.data as Record<string, unknown>);
        trocarRegistro(atual);
        const patch = conciliar(base, atual, mudancas);
        if (Object.keys(patch).length === 0) return atual;

        let gravacao = supabase
          .from("livros")
          .update({ ...patch, atualizado_por: userData?.user?.id ?? null })
          .eq("id", id);
        if (atual.atualizado_em) gravacao = gravacao.eq("atualizado_em", atual.atualizado_em);
        const { data, error, status } = await gravacao.select("*").abortSignal(sinal);
        if (error) {
          // Entrou num pedido neste instante: a nova leitura diz qual e mostra a trava na tela.
          const traduzido = traduzirErro(error, status);
          if (tentativa < 4 && traduzido instanceof LivroDePedido) continue;
          throw traduzido;
        }
        if (data?.length) {
          const salvo = normalizarRowBanco(data[0] as Record<string, unknown>);
          trocarRegistro(salvo);
          return salvo;
        }
      }
      throw new Error("O livro mudou várias vezes seguidas.");
    });
  },

  /**
   * Troca o preço de vários livros de uma vez. Livros vendidos nunca mudam (o preço deles é
   * histórico de venda), nem os presos a um pedido do site. Devolve quantos mudaram e quantos presos
   * ficaram de fora.
   */
  async alterarPrecoEmMassa(ids: string[], preco: number): Promise<{ alterados: number; presos: number }> {
    const valor = Math.round(preco * 100) / 100;
    if (!Number.isFinite(valor) || valor < 0 || valor > 100000) throw new Error("Preço inválido.");
    const aVenda = estado.registros.filter((r) => ids.includes(r.id) && r.situacao !== "Vendido");
    if (aVenda.length === 0) return { alterados: 0, presos: 0 };

    if (!supabaseConfigurado()) {
      const livres = new Set(aVenda.filter((r) => !pedidoDoLivro(r.reservado_para)).map((r) => r.id));
      estado = {
        ...estado,
        registros: estado.registros.map((r) => (livres.has(r.id) ? { ...r, preco: valor } : r)),
      };
      salvarLocal();
      avisar();
      return { alterados: livres.size, presos: aVenda.length - livres.size };
    }

    const supabase = obterClienteNavegador();
    if (!supabase) throw new Error("Supabase indisponível.");
    exigirConexao();
    const { data: userData } = await supabase.auth.getUser();
    const lista = aVenda.map((r) => r.id);
    let presos = 0;
    const alterados = new Map<string, RegistroLivroBanco>();
    await comLimite(async (sinal) => {
      // Em lotes, para a URL do filtro não ficar grande demais.
      for (let i = 0; i < lista.length; i += 100) {
        const lote = lista.slice(i, i + 100);
        // Um livro pode entrar num pedido enquanto a pessoa confirma: confere antes, e de novo se o banco recusar.
        for (let tentativa = 1; ; tentativa += 1) {
          const lidos = await supabase.from("livros").select("id, reservado_para").in("id", lote).neq("situacao", "Vendido").abortSignal(sinal);
          if (lidos.error) throw comStatus(lidos.error, lidos.status);
          const linhas = (lidos.data ?? []) as { id: string; reservado_para: string | null }[];
          const livres = linhas.filter((r) => !pedidoDoLivro(r.reservado_para)).map((r) => r.id);
          const { data, error, status } = livres.length
            ? await supabase
                .from("livros")
                .update({ preco: valor, atualizado_por: userData?.user?.id ?? null })
                .in("id", livres)
                .neq("situacao", "Vendido")
                .select("*")
                .abortSignal(sinal)
            : { data: [], error: null, status: 200 };
          if (error) {
            if (tentativa < 4 && traduzirErro(error, status) instanceof LivroDePedido) continue;
            throw comStatus(error, status);
          }
          for (const row of data ?? []) {
            const salvo = normalizarRowBanco(row as Record<string, unknown>);
            alterados.set(salvo.id, salvo);
          }
          presos += linhas.length - livres.length;
          break;
        }
      }
    });
    estado = {
      ...estado,
      registros: estado.registros.map((r) => alterados.get(r.id) ?? r),
    };
    avisar();
    return { alterados: alterados.size, presos };
  },

  /**
   * Exclui o livro como a pessoa o viu (`visto`). Se ele mudou depois, nada é excluído e sai um ConflitoLivro
   * com o que está no banco agora.
   */
  async excluir(id: string, visto: RegistroLivroBanco): Promise<void> {
    if (!supabaseConfigurado()) {
      estado = { ...estado, registros: estado.registros.filter((r) => r.id !== id) };
      salvarLocal();
      avisar();
      return;
    }

    const supabase = obterClienteNavegador();
    if (!supabase) throw new Error("Supabase indisponível.");
    exigirConexao();
    await comLimite(async (sinal) => {
      let versao = visto.atualizado_em;
      for (let tentativa = 0; tentativa < 5; tentativa += 1) {
        let exclusao = supabase.from("livros").delete().eq("id", id);
        if (versao) exclusao = exclusao.eq("atualizado_em", versao);
        const { data, error, status } = await exclusao.select("id").abortSignal(sinal);
        if (error) throw traduzirErro(error, status);
        if (data?.length) return;
        const lido = await supabase.from("livros").select("*").eq("id", id).abortSignal(sinal).maybeSingle().retry(false);
        if (lido.error) throw comStatus(lido.error, lido.status);
        if (!lido.data) return;
        const atual = normalizarRowBanco(lido.data as Record<string, unknown>);
        trocarRegistro(atual);
        const codigo = pedidoDoLivro(atual.reservado_para);
        if (codigo) throw new LivroDePedido(codigo);
        const mudaram = CAMPOS_LIVRO.filter((c) => !mesmoValor(c, visto, atual));
        if (mudaram.length > 0) throw new ConflitoLivro(atual, mudaram);
        versao = atual.atualizado_em;
      }
      throw new Error("O livro mudou várias vezes seguidas.");
    });
    estado = { ...estado, registros: estado.registros.filter((r) => r.id !== id) };
    avisar();
  },
};
