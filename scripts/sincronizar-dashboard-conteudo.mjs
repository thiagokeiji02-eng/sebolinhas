#!/usr/bin/env node
// Sincroniza diretamente o Dashboard (Supabase: public.postagens e public.livros)
// para os documentos de trabalho da equipe e dos agentes em conteudo/.
//
// Modos de uso:
//   npm run conteudo:sincronizar                    -> puxa uma vez do Supabase (.env.local)
//   npm run conteudo:vigiar                         -> sincroniza e fica ouvindo alterações em tempo real
//   node scripts/sincronizar-dashboard-conteudo.mjs --entrada arquivo.json
//                                                   -> aplica a partir de JSON exportado (ex.: via supabase_mcp)

import fs from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, "..");

const MARCADOR_INICIO = "<!-- BEGIN:DASHBOARD_POSTAGENS -->";
const MARCADOR_FIM = "<!-- END:DASHBOARD_POSTAGENS -->";

const DIAS_SEMANA_CURTO = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

const REDES_CURTO = {
  "ig-reels": "Reels",
  "ig-feed": "Feed",
  "ig-stories": "Stories",
  tiktok: "TikTok",
  "yt-shorts": "Shorts",
  facebook: "Facebook",
};

function carregarEnvLocal() {
  const envPath = path.join(RAIZ, ".env.local");
  if (!fs.existsSync(envPath)) return;
  const conteudo = fs.readFileSync(envPath, "utf8");
  for (const linha of conteudo.split(/\r?\n/)) {
    const limpa = linha.trim();
    if (!limpa || limpa.startsWith("#")) continue;
    const eq = limpa.indexOf("=");
    if (eq <= 0) continue;
    const chave = limpa.slice(0, eq).trim();
    let valor = limpa.slice(eq + 1).trim();
    if (
      (valor.startsWith('"') && valor.endsWith('"')) ||
      (valor.startsWith("'") && valor.endsWith("'"))
    ) {
      valor = valor.slice(1, -1);
    }
    if (!process.env[chave]) process.env[chave] = valor;
  }
}

function escaparCelula(valor) {
  return String(valor ?? "—")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ")
    .trim();
}

function tabelaMarkdown(cabecalhos, linhas) {
  if (linhas.length === 0) {
    return "_Nenhum item encontrado._\n";
  }
  const topo = `| ${cabecalhos.join(" | ")} |`;
  const sep = `| ${cabecalhos.map(() => "---").join(" | ")} |`;
  const corpo = linhas.map(
    (linha) => `| ${linha.map((celula) => escaparCelula(celula)).join(" | ")} |`,
  );
  return `${topo}\n${sep}\n${corpo.join("\n")}\n`;
}

function formatarReais(valor) {
  if (typeof valor !== "number" || Number.isNaN(valor) || valor <= 0) return "A definir";
  return `R$ ${valor.toFixed(2).replace(".", ",")}`;
}

function formatarDataHoraBr(isoLocal) {
  if (!isoLocal || typeof isoLocal !== "string") return "—";
  const dataPart = isoLocal.slice(0, 10);
  const horaPart = isoLocal.slice(11, 16);
  const partes = dataPart.split("-");
  if (partes.length !== 3) return isoLocal;
  const [ano, mes, dia] = partes;
  const dt = new Date(`${dataPart}T12:00:00Z`);
  const diaSemana = Number.isNaN(dt.getTime()) ? "" : DIAS_SEMANA_CURTO[dt.getUTCDay()];
  const hora = horaPart ? ` ${horaPart.replace(":00", "h")}` : "";
  return diaSemana ? `${dia}/${mes}/${ano}${hora} (${diaSemana})` : `${dia}/${mes}/${ano}${hora}`;
}

function formatarDataBrCurta(dataIso) {
  if (!dataIso || typeof dataIso !== "string") return "—";
  const d = dataIso.slice(0, 10);
  const [ano, mes, dia] = d.split("-");
  if (!ano || !mes || !dia) return dataIso;
  const hora = dataIso.length >= 16 ? ` ${dataIso.slice(11, 16)}` : "";
  return `${dia}/${mes}/${ano}${hora}`;
}

function formatarAgoraBr(date = new Date()) {
  const f = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
  return f.format(date);
}

function formatarRedes(redes) {
  if (!Array.isArray(redes) || redes.length === 0) return "—";
  return redes.map((r) => REDES_CURTO[r] ?? r).join(", ");
}

function badgeEtapaLista(etapa, status) {
  let base;
  if (etapa === "publicado") base = "`[x]` publicado";
  else if (etapa === "agendado") base = "`[A]` agendado";
  else if (etapa === "ideia") base = "`[ ]` ideia";
  else base = `\`[~]\` ${etapa || "em andamento"}`;

  if (status === "alteracoes") return `${base} (alterações)`;
  if (status === "pausada") return `${base} (pausada)`;
  return base;
}

function primeiraLinha(texto, limite = 110) {
  if (!texto || typeof texto !== "string") return "—";
  const limpa = texto.split(/\r?\n/).map((l) => l.trim()).find(Boolean) ?? "";
  if (!limpa) return "—";
  return limpa.length > limite ? `${limpa.slice(0, limite - 1)}…` : limpa;
}

function resolverLivrosPostagem(idsLivros, mapaLivros) {
  if (!Array.isArray(idsLivros) || idsLivros.length === 0) return [];
  return idsLivros.map((id) => {
    const livro = mapaLivros.get(id);
    if (!livro) {
      return {
        id,
        titulo: "Livro não encontrado no cadastro",
        autor: "—",
        situacao: "Desconhecido",
        preco: 0,
        estado: "—",
        observacoes: null,
      };
    }
    return {
      id: livro.id,
      titulo: livro.titulo,
      autor: livro.autor,
      situacao: livro.situacao,
      preco: Number(livro.preco ?? 0),
      estado: livro.estado,
      observacoes: livro.observacoes ?? null,
    };
  });
}

function formatarLivrosColuna(livrosResolvidos) {
  if (!livrosResolvidos || livrosResolvidos.length === 0) return "—";
  return livrosResolvidos
    .map((l) => {
      const alerta =
        l.situacao === "Vendido"
          ? " **[VENDIDO]**"
          : l.situacao === "Reservado"
            ? " **[RESERVADO]**"
            : l.situacao === "Desconhecido"
              ? " **[NÃO ENCONTRADO]**"
              : "";
      return `\`${l.id}\` ${l.titulo}${alerta}`;
    })
    .join("; ");
}

function formatarUltimaEdicaoPainel(postagem) {
  if (!postagem.atualizado_em && !postagem.atualizado_por_nome) return "—";
  const quando = postagem.atualizado_em ? formatarDataBrCurta(postagem.atualizado_em) : "";
  const quem = postagem.atualizado_por_nome ? `por ${postagem.atualizado_por_nome}` : "";
  return [quando, quem].filter(Boolean).join(" ") || "—";
}

function substituirEntreMarcadores(conteudoOriginal, blocoNovo) {
  const idxInicio = conteudoOriginal.indexOf(MARCADOR_INICIO);
  const idxFim = conteudoOriginal.indexOf(MARCADOR_FIM);
  if (idxInicio === -1 || idxFim === -1 || idxFim < idxInicio) {
    return null;
  }
  const antes = conteudoOriginal.slice(0, idxInicio + MARCADOR_INICIO.length);
  const depois = conteudoOriginal.slice(idxFim);
  return `${antes}\n${blocoNovo.trimEnd()}\n${depois}`;
}

function gerarBlocoListaConteudo({ postagensResolvidas, resumo, sincronizadoEmBr, origem }) {
  const linhasTabela = postagensResolvidas.map((p) => [
    `\`${p.id}\``,
    badgeEtapaLista(p.etapa, p.status),
    formatarDataHoraBr(p.publicacao),
    p.formato || "—",
    formatarRedes(p.redes),
    p.titulo || "—",
    formatarLivrosColuna(p.livrosResolvidos),
    p.responsavel || "—",
    formatarUltimaEdicaoPainel(p),
  ]);

  const ativas = postagensResolvidas.filter((p) => p.etapa !== "publicado");
  const blocosResumo = ativas
    .map((p) => {
      const checklist = Array.isArray(p.checklist) ? p.checklist : [];
      const feitos = checklist.filter((c) => c.feito).length;
      const blocos = Array.isArray(p.blocos) ? p.blocos : [];
      const notas = blocos
        .filter((b) => b.texto && b.tipo !== "divisor")
        .slice(0, 3)
        .map((b) => (b.tipo === "tarefa" ? `${b.feito ? "[x]" : "[ ]"} ${b.texto}` : b.texto));

      const partes = [
        `- **\`${p.id}\` — ${p.titulo}** (${formatarDataHoraBr(p.publicacao)} · etapa \`${p.etapa}\`)`,
      ];
      if (p.livrosResolvidos.length > 0) {
        partes.push(
          `  - Livros selecionados no dashboard: ${p.livrosResolvidos
            .map((l) => `\`${l.id}\` ${l.titulo} (${l.situacao}, ${formatarReais(l.preco)})`)
            .join(" | ")}`,
        );
      }
      if (p.legenda) {
        partes.push(`  - Legenda: ${primeiraLinha(p.legenda, 180)}`);
      }
      if (notas.length > 0) {
        partes.push(`  - Notas/blocos: ${notas.map((n) => primeiraLinha(n, 100)).join(" / ")}`);
      }
      if (checklist.length > 0) {
        partes.push(`  - Checklist: ${feitos}/${checklist.length} itens concluídos`);
      }
      return partes.join("\n");
    })
    .join("\n");

  return [
    `> **Sincronizado com o Dashboard (Supabase):** ${sincronizadoEmBr} · ${resumo.totalPostagens} postagens (${resumo.postagensPublicadas} publicadas, ${resumo.postagensAtivas} em fila) e ${resumo.totalLivros} livros reais (${resumo.livrosDisponiveis} disponíveis). *(Origem: \`${origem}\`)*`,
    "",
    tabelaMarkdown(
      [
        "ID",
        "Status",
        "Publicação",
        "Formato",
        "Redes",
        "Título",
        "Livros (ao vivo do dashboard)",
        "Responsável",
        "Última edição no painel",
      ],
      linhasTabela,
    ).trimEnd(),
    "",
    "### Resumo de livros, legendas e notas do dashboard (postagens em fila)",
    "",
    blocosResumo || "_Nenhuma postagem em fila no momento._",
    "",
    "*(Para ler legendas completas, hashtags, todos os blocos e checklists sem truncar, abra `conteudo/acervo/dashboard-ao-vivo.json`.)*",
  ].join("\n");
}

function gerarBlocoCalendario({ postagensResolvidas, sincronizadoEmBr }) {
  const linhas = postagensResolvidas.map((p) => {
    const livrosStr =
      p.livrosResolvidos.length > 0
        ? p.livrosResolvidos.map((l) => `\`${l.id}\` ${l.titulo}`).join(", ")
        : "—";
    return [
      formatarDataHoraBr(p.publicacao),
      p.formato || "—",
      formatarRedes(p.redes),
      p.titulo || "—",
      livrosStr,
      primeiraLinha(p.legenda, 95),
      `\`${p.etapa}\``,
    ];
  });

  return [
    `> Sincronizado automaticamente com o Dashboard em **${sincronizadoEmBr}** (\`npm run conteudo:sincronizar\`).`,
    "",
    tabelaMarkdown(
      ["Publicação", "Formato", "Redes", "Título / Tema", "Livros (`L001`–`L126`)", "Gancho / Legenda", "Etapa"],
      linhas,
    ).trimEnd(),
  ].join("\n");
}

function gerarDocumentosDisponiveis({ livros, postagensResolvidas, sincronizadoEmIso, sincronizadoEmBr, origem }) {
  const postagensPorLivro = new Map();
  for (const p of postagensResolvidas) {
    for (const idLivro of p.livros ?? []) {
      const lista = postagensPorLivro.get(idLivro) ?? [];
      lista.push({ id: p.id, titulo: p.titulo, etapa: p.etapa, publicacao: p.publicacao });
      postagensPorLivro.set(idLivro, lista);
    }
  }

  const normalizarLivro = (l) => ({
    id: l.id,
    titulo: l.titulo,
    autor: l.autor,
    editora: l.editora,
    ano: l.ano,
    categoria: l.categoria,
    genero: l.genero,
    idade: l.idade,
    estado: l.estado,
    conservacao: l.conservacao,
    preco: Number(l.preco ?? 0),
    situacao: l.situacao,
    entrada: l.entrada,
    tem_foto: Boolean(l.tem_foto),
    capa_url: l.capa_url,
    observacoes: l.observacoes ?? null,
    linkSite: `/?livro=${l.id}`,
    linkAcervo: `/acervo?livro=${l.id}`,
    postagensVinculadas: postagensPorLivro.get(l.id) ?? [],
  });

  const todos = livros.map(normalizarLivro);
  const disponiveis = todos.filter((l) => l.situacao === "Disponível");
  const reservados = todos.filter((l) => l.situacao === "Reservado");
  const vendidos = todos.filter((l) => l.situacao === "Vendido");
  const comPendencia = disponiveis.filter(
    (l) =>
      String(l.autor).toLowerCase().includes("confirmar") ||
      String(l.titulo).toLowerCase().includes("confirmar") ||
      String(l.observacoes ?? "").toLowerCase().includes("conferir"),
  );

  const resumo = {
    totalLivros: todos.length,
    disponiveis: disponiveis.length,
    reservados: reservados.length,
    vendidos: vendidos.length,
    comPendenciaCadastro: comPendencia.length,
    comFotoReal: todos.filter((l) => l.tem_foto).length,
    postagensDashboard: postagensResolvidas.length,
  };

  const jsonDisponiveis = {
    geradoEm: sincronizadoEmIso,
    origem,
    resumo,
    disponiveis,
    reservados,
    vendidos,
  };

  const formatarVinculos = (l) =>
    l.postagensVinculadas.length > 0
      ? l.postagensVinculadas.map((p) => `\`${p.id}\` (${p.etapa})`).join(", ")
      : "—";

  const md = [
    "# Acervo ao vivo para conteúdo — sebolinhas",
    "",
    `Sincronizado automaticamente com o **Dashboard (Supabase)** em **${sincronizadoEmBr}** (\`${origem}\`).`,
    "Para atualizar manualmente: `npm run conteudo:sincronizar` (ou `npm run conteudo:vigiar` para tempo real).",
    "",
    `- **Resumo do estoque real:** ${resumo.totalLivros} exemplares no total · **${resumo.disponiveis} disponíveis** · ${resumo.reservados} reservados · ${resumo.vendidos} vendidos · ${resumo.comFotoReal} com foto real · ${resumo.comPendenciaCadastro} com título/autor a conferir`,
    `- **Postagens no dashboard:** ${resumo.postagensDashboard}`,
    "",
    "## 1. Reservados e Vendidos — NÃO produzir conteúdo",
    "",
    tabelaMarkdown(
      ["Situação", "ID", "Título", "Autor", "Reserva até", "Postagens vinculadas"],
      [...reservados, ...vendidos].map((l) => [
        l.situacao,
        `\`${l.id}\``,
        l.titulo,
        l.autor,
        "—",
        formatarVinculos(l),
      ]),
    ),
    "## 2. Disponíveis com conferência física pendente (título ou autor)",
    "",
    tabelaMarkdown(
      ["ID", "Título", "Autor", "Observação", "Postagens vinculadas"],
      comPendencia.map((l) => [
        `\`${l.id}\``,
        l.titulo,
        l.autor,
        l.observacoes ?? "—",
        formatarVinculos(l),
      ]),
    ),
    "## 3. Disponíveis prontos no acervo (ordem do catálogo)",
    "",
    tabelaMarkdown(
      ["ID", "Título", "Autor", "Categoria", "Estado", "Preço", "Foto real", "Link no site", "Postagens vinculadas"],
      disponiveis
        .filter((l) => !comPendencia.some((p) => p.id === l.id))
        .map((l) => [
          `\`${l.id}\``,
          l.titulo,
          l.autor,
          l.categoria,
          l.estado,
          formatarReais(l.preco),
          l.tem_foto ? "Sim" : "Não",
          l.linkSite,
          formatarVinculos(l),
        ]),
    ),
  ].join("\n");

  return { jsonDisponiveis, mdDisponiveis: md, resumo };
}

export async function aplicarSincronizacao({ postagens, livros, origem = "supabase" }) {
  const agora = new Date();
  const sincronizadoEmIso = agora.toISOString();
  const sincronizadoEmBr = formatarAgoraBr(agora);

  const postagensOrdenadas = [...postagens].sort((a, b) =>
    String(a.publicacao ?? "").localeCompare(String(b.publicacao ?? "")),
  );
  const livrosOrdenados = [...livros].sort((a, b) =>
    String(a.id ?? "").localeCompare(String(b.id ?? "")),
  );

  const mapaLivros = new Map(livrosOrdenados.map((l) => [l.id, l]));
  const postagensResolvidas = postagensOrdenadas.map((p) => ({
    ...p,
    livros: Array.isArray(p.livros) ? p.livros : [],
    redes: Array.isArray(p.redes) ? p.redes : [],
    hashtags: Array.isArray(p.hashtags) ? p.hashtags : [],
    blocos: Array.isArray(p.blocos) ? p.blocos : [],
    checklist: Array.isArray(p.checklist) ? p.checklist : [],
    livrosResolvidos: resolverLivrosPostagem(p.livros, mapaLivros),
  }));

  const { jsonDisponiveis, mdDisponiveis, resumo: resumoAcervo } = gerarDocumentosDisponiveis({
    livros: livrosOrdenados,
    postagensResolvidas,
    sincronizadoEmIso,
    sincronizadoEmBr,
    origem,
  });

  const resumo = {
    totalPostagens: postagensResolvidas.length,
    postagensPublicadas: postagensResolvidas.filter((p) => p.etapa === "publicado").length,
    postagensAtivas: postagensResolvidas.filter((p) => p.etapa !== "publicado").length,
    totalLivros: resumoAcervo.totalLivros,
    livrosDisponiveis: resumoAcervo.disponiveis,
    livrosReservados: resumoAcervo.reservados,
    livrosVendidos: resumoAcervo.vendidos,
  };

  const pastaAcervo = path.join(RAIZ, "conteudo", "acervo");
  await mkdir(pastaAcervo, { recursive: true });

  await writeFile(
    path.join(pastaAcervo, "dashboard-ao-vivo.json"),
    `${JSON.stringify(
      {
        sincronizadoEm: sincronizadoEmIso,
        sincronizadoEmBr,
        origem,
        resumo,
        postagens: postagensResolvidas,
        livros: livrosOrdenados,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  await writeFile(
    path.join(pastaAcervo, "disponiveis.json"),
    `${JSON.stringify(jsonDisponiveis, null, 2)}\n`,
    "utf8",
  );
  await writeFile(path.join(pastaAcervo, "DISPONIVEIS.md"), mdDisponiveis, "utf8");

  // Atualizar LISTA-CONTEUDO.md entre os marcadores
  const caminhoLista = path.join(RAIZ, "conteudo", "LISTA-CONTEUDO.md");
  if (fs.existsSync(caminhoLista)) {
    const listaAtual = await readFile(caminhoLista, "utf8");
    const blocoLista = gerarBlocoListaConteudo({
      postagensResolvidas,
      resumo,
      sincronizadoEmBr,
      origem,
    });
    const listaNova = substituirEntreMarcadores(listaAtual, blocoLista);
    if (listaNova !== null) {
      await writeFile(caminhoLista, listaNova, "utf8");
    } else {
      console.warn(
        "Aviso: marcadores BEGIN/END:DASHBOARD_POSTAGENS não encontrados em conteudo/LISTA-CONTEUDO.md.",
      );
    }
  }

  // Atualizar CALENDARIO.md entre os marcadores
  const caminhoCalendario = path.join(RAIZ, "conteudo", "CALENDARIO.md");
  if (fs.existsSync(caminhoCalendario)) {
    const calendarioAtual = await readFile(caminhoCalendario, "utf8");
    const blocoCal = gerarBlocoCalendario({ postagensResolvidas, sincronizadoEmBr });
    const calendarioNovo = substituirEntreMarcadores(calendarioAtual, blocoCal);
    if (calendarioNovo !== null) {
      await writeFile(caminhoCalendario, calendarioNovo, "utf8");
    }
  }

  return resumo;
}

async function criarClienteSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const email = process.env.SUPABASE_SYNC_EMAIL;
  const password = process.env.SUPABASE_SYNC_PASSWORD;

  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL não encontrado em .env.local. Configure o Supabase ou use --entrada <arquivo.json>.",
    );
  }

  if (serviceKey) {
    return {
      supabase: createClient(url, serviceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
      origem: "supabase-service",
    };
  }

  if (!publishableKey || !email || !password) {
    throw new Error(
      [
        "Falta credencial para ler o Supabase pelo terminal.",
        "Adicione no seu .env.local (somente local, nunca na Vercel):",
        "  SUPABASE_SYNC_EMAIL=<seu-email-do-dashboard>",
        "  SUPABASE_SYNC_PASSWORD=<sua-senha-do-dashboard>",
        "(ou SUPABASE_SERVICE_ROLE_KEY=<chave-service-role>)",
        "Ou então rode com JSON exportado: node scripts/sincronizar-dashboard-conteudo.mjs --entrada <arquivo.json>",
      ].join("\n"),
    );
  }

  const supabase = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    throw new Error(`Falha no login do Supabase para sincronização (${email}): ${error.message}`);
  }
  return { supabase, origem: "supabase-auth" };
}

async function buscarDadosSupabase(supabase) {
  const [resPostagens, resLivros] = await Promise.all([
    supabase.from("postagens").select("*").order("publicacao", { ascending: true }),
    supabase.from("livros").select("*").order("id", { ascending: true }),
  ]);

  if (resPostagens.error) {
    throw new Error(`Erro ao ler public.postagens: ${resPostagens.error.message}`);
  }
  if (resLivros.error) {
    throw new Error(`Erro ao ler public.livros: ${resLivros.error.message}`);
  }

  return {
    postagens: resPostagens.data ?? [],
    livros: resLivros.data ?? [],
  };
}

function lerArgs() {
  const args = process.argv.slice(2);
  let entrada = null;
  let vigiar = false;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--entrada" && args[i + 1]) {
      entrada = args[i + 1];
      i += 1;
    } else if (args[i] === "--vigiar") {
      vigiar = true;
    }
  }
  return { entrada, vigiar };
}

async function main() {
  carregarEnvLocal();
  const { entrada, vigiar } = lerArgs();

  if (entrada) {
    const caminhoEntrada = path.isAbsolute(entrada) ? entrada : path.join(RAIZ, entrada);
    const bruto = await readFile(caminhoEntrada, "utf8");
    const dados = JSON.parse(bruto.replace(/^\uFEFF/, ""));
    if (!Array.isArray(dados.postagens) || !Array.isArray(dados.livros)) {
      throw new Error("O arquivo --entrada precisa conter os arrays 'postagens' e 'livros'.");
    }
    const resumo = await aplicarSincronizacao({
      postagens: dados.postagens,
      livros: dados.livros,
      origem: "supabase-exportado",
    });
    console.log(
      `Sincronização concluída (${resumo.totalPostagens} postagens, ${resumo.totalLivros} livros reais).`,
    );
    return;
  }

  const { supabase, origem } = await criarClienteSupabase();

  const sincronizarAgora = async (motivo = "inicial") => {
    const { postagens, livros } = await buscarDadosSupabase(supabase);
    const resumo = await aplicarSincronizacao({ postagens, livros, origem });
    console.log(
      `[${formatarAgoraBr()}] Sincronizado (${motivo}): ${resumo.totalPostagens} postagens, ${resumo.livrosDisponiveis}/${resumo.totalLivros} livros disponíveis.`,
    );
  };

  await sincronizarAgora("inicial");

  if (!vigiar) return;

  console.log("Vigia ativo no Supabase Realtime (postagens e livros). Pressione Ctrl+C para encerrar.");
  let timer = null;
  const agendar = (tabela) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      sincronizarAgora(`alteração em ${tabela}`).catch((err) => {
        console.error("Erro ao sincronizar após alteração:", err.message);
      });
    }, 1200);
  };

  const canal = supabase
    .channel("sebolinhas:sync-conteudo")
    .on("postgres_changes", { event: "*", schema: "public", table: "postagens" }, () =>
      agendar("postagens"),
    )
    .on("postgres_changes", { event: "*", schema: "public", table: "livros" }, () =>
      agendar("livros"),
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
        console.log("Conectado ao tempo real do dashboard.");
      }
    });

  process.on("SIGINT", async () => {
    await supabase.removeChannel(canal);
    process.exit(0);
  });
}

main().catch((erro) => {
  console.error(erro.message ?? erro);
  process.exitCode = 1;
});
