#!/usr/bin/env node
/**
 * Importador idempotente para o sebolinhas (Acervo + Conteúdo -> Supabase).
 *
 * Uso:
 *   node scripts/importar-registro.mjs --livros dados/acervo.json
 *   node scripts/importar-registro.mjs --conteudo dados/cronograma.json
 *   node scripts/importar-registro.mjs --arquivo dados/registro-completo.json
 *   node scripts/importar-registro.mjs --arquivo dados/registro-completo.json --dry-run
 *
 * Lê automaticamente `.env.local` na raiz do projeto.
 * Exige `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`.
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const RAIZ = process.cwd();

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
    if ((valor.startsWith('"') && valor.endsWith('"')) || (valor.startsWith("'") && valor.endsWith("'"))) {
      valor = valor.slice(1, -1);
    }
    if (!process.env[chave]) process.env[chave] = valor;
  }
}

function normalizar(s) {
  return String(s ?? "")
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function slugDe(texto, fallback = "item") {
  const s = normalizar(texto)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return s || fallback;
}

const GENERO_POR_TEXTO = {
  romance: "romance",
  classicos: "classicos",
  "classicos brasileiros": "classicos",
  fantasia: "fantasia",
  "fantasia e ficcao cientifica": "fantasia",
  suspense: "suspense",
  "suspense e policial": "suspense",
  poesia: "poesia",
  biografias: "biografias",
  historia: "historia",
  "nao ficcao": "nao-ficcao",
  "nao ficcao e ensaios": "nao-ficcao",
  autoajuda: "autoajuda",
  "autoajuda e bem-estar": "autoajuda",
  religiao: "religiao",
  "religiao e espiritualidade": "religiao",
  hq: "hq",
  "hq e manga": "hq",
  didaticos: "didaticos",
  "didaticos e vestibular": "didaticos",
  culinaria: "culinaria",
  arte: "arte",
  "arte e fotografia": "arte",
  infantil: "fantasia",
  juvenil: "romance",
};

function parseCsvLinha(linha, separador) {
  const celulas = [];
  let atual = "";
  let entreAspas = false;
  for (let i = 0; i < linha.length; i += 1) {
    const ch = linha[i];
    if (ch === '"') {
      if (entreAspas && linha[i + 1] === '"') {
        atual += '"';
        i += 1;
      } else {
        entreAspas = !entreAspas;
      }
    } else if (ch === separador && !entreAspas) {
      celulas.push(atual.trim());
      atual = "";
    } else {
      atual += ch;
    }
  }
  celulas.push(atual.trim());
  return celulas;
}

function lerArquivoEstruturado(caminho) {
  const absoluto = path.isAbsolute(caminho) ? caminho : path.join(RAIZ, caminho);
  const bruto = fs.readFileSync(absoluto, "utf8").replace(/^\uFEFF/, "");
  if (absoluto.toLowerCase().endsWith(".json")) {
    return JSON.parse(bruto);
  }
  const linhas = bruto.split(/\r?\n/).filter((l) => l.trim());
  if (linhas.length < 2) return [];
  const separador = linhas[0].includes(";") ? ";" : ",";
  const cabecalhos = parseCsvLinha(linhas[0], separador).map((h) => normalizar(h));
  return linhas.slice(1).map((l) => {
    const vals = parseCsvLinha(l, separador);
    const obj = {};
    cabecalhos.forEach((h, i) => {
      obj[h] = vals[i] ?? "";
    });
    return obj;
  });
}

function mapearLivro(item, indice) {
  const titulo = String(item.titulo ?? item.nome ?? "").trim();
  const autor = String(item.autor ?? "Autor não informado").trim();
  const id = String(item.id || `${slugDe(titulo)}-${indice + 1}`).slice(0, 64);
  const categoria = String(item.categoria ?? "Romance").trim();
  const genero = String(item.genero || GENERO_POR_TEXTO[normalizar(categoria)] || "romance");
  const idade = String(item.idade || (normalizar(categoria) === "infantil" ? "infantil" : "adulto"));
  const estado = String(item.estado ?? "Bom").trim();
  const estNorm = normalizar(estado);
  const conservacao = estNorm.startsWith("regular") ? "regular" : estNorm.startsWith("bom") ? "bom" : "otimo";
  const precoBruto = String(item.preco ?? "0").replace("R$", "").replace(",", ".").trim();
  const preco = Math.max(0, Number(precoBruto) || 0);
  const sitNorm = normalizar(item.situacao ?? "disponivel");
  const situacao = sitNorm.includes("vend") ? "Vendido" : sitNorm.includes("reserv") ? "Reservado" : "Disponível";
  const entrada = String(item.entrada ?? item.chegouEm ?? new Date().toISOString().slice(0, 10)).slice(0, 10);
  const temFoto = item.tem_foto ?? item.foto;
  const fotoBool = temFoto === undefined ? true : Boolean(temFoto === true || String(temFoto).toLowerCase() === "true" || String(temFoto) === "1" || normalizar(temFoto) === "sim");

  return {
    id,
    titulo,
    autor,
    editora: String(item.editora ?? "").trim(),
    ano: item.ano ? Number(item.ano) || null : null,
    categoria,
    genero,
    idade,
    estado,
    conservacao,
    preco,
    situacao,
    entrada,
    capa_url: item.capa_url || item.capa || `/livros/exemplo-${String((indice % 10) + 1).padStart(2, "0")}/capa.webp`,
    paginas: Array.isArray(item.paginas) ? item.paginas : [],
    tem_foto: fotoBool,
    altura: Number(item.altura) || 0.92,
    reserva_ate: item.reserva_ate || item.reservaAte || null,
    reservado_para: item.reservado_para || item.reservadoPara || null,
    observacoes: item.observacoes || null,
  };
}

function mapearPostagem(item, indice) {
  const titulo = String(item.titulo ?? "").trim();
  const id = String(item.id || `p-${slugDe(titulo, "postagem")}-${indice + 1}`).slice(0, 64);
  const redesBrutas = Array.isArray(item.redes)
    ? item.redes
    : String(item.redes ?? "ig-reels")
        .split(/[,;|]/)
        .map((s) => s.trim())
        .filter(Boolean);
  const hashtagsBrutas = Array.isArray(item.hashtags)
    ? item.hashtags
    : String(item.hashtags ?? "")
        .split(/[\s,;]+/)
        .map((s) => s.replace(/^#/, "").trim())
        .filter(Boolean);
  const livrosBrutos = Array.isArray(item.livros)
    ? item.livros
    : String(item.livros ?? "")
        .split(/[,;|]/)
        .map((s) => s.trim())
        .filter(Boolean);

  return {
    id,
    titulo,
    redes: redesBrutas.length ? redesBrutas : ["ig-reels"],
    formato: String(item.formato ?? "Vídeo 9:16 · até 60 s"),
    publicacao: String(item.publicacao ?? `${new Date().toISOString().slice(0, 10)}T18:00`),
    prazos: typeof item.prazos === "object" && item.prazos ? item.prazos : {},
    etapa: String(item.etapa ?? "ideia"),
    status: String(item.status ?? "em-dia"),
    responsavel: item.responsavel ? String(item.responsavel).trim() : null,
    livros: livrosBrutos,
    legenda: String(item.legenda ?? ""),
    hashtags: hashtagsBrutas,
    blocos: Array.isArray(item.blocos)
      ? item.blocos
      : [{ id: `${id}-b1`, tipo: "texto", texto: String(item.roteiro ?? item.notas ?? "") }],
    checklist: Array.isArray(item.checklist) ? item.checklist : [],
    google_event_id: item.googleEventId || item.google_event_id || null,
  };
}

function lerArgs() {
  const args = process.argv.slice(2);
  const res = { dryRun: false, arquivo: null, livros: null, conteudo: null };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--dry-run") res.dryRun = true;
    else if (args[i] === "--arquivo") res.arquivo = args[++i];
    else if (args[i] === "--livros") res.livros = args[++i];
    else if (args[i] === "--conteudo") res.conteudo = args[++i];
  }
  return res;
}

async function principal() {
  carregarEnvLocal();
  const opts = lerArgs();

  if (!opts.arquivo && !opts.livros && !opts.conteudo) {
    console.log("Uso: node scripts/importar-registro.mjs [--arquivo <json>] [--livros <json|csv>] [--conteudo <json|csv>] [--dry-run]");
    process.exit(1);
  }

  let listaLivros = [];
  let listaPostagens = [];

  if (opts.arquivo) {
    const dados = lerArquivoEstruturado(opts.arquivo);
    if (Array.isArray(dados.livros)) listaLivros = dados.livros;
    if (Array.isArray(dados.acervo)) listaLivros = dados.acervo;
    if (Array.isArray(dados.postagens)) listaPostagens = dados.postagens;
    if (Array.isArray(dados.conteudo)) listaPostagens = dados.conteudo;
  }
  if (opts.livros) {
    const dados = lerArquivoEstruturado(opts.livros);
    listaLivros = Array.isArray(dados) ? dados : dados.livros ?? dados.acervo ?? [];
  }
  if (opts.conteudo) {
    const dados = lerArquivoEstruturado(opts.conteudo);
    listaPostagens = Array.isArray(dados) ? dados : dados.postagens ?? dados.conteudo ?? [];
  }

  const livrosMapeados = listaLivros.map(mapearLivro).filter((l) => l.titulo);
  const postagensMapeadas = listaPostagens.map(mapearPostagem);

  console.log(`Preparado: ${livrosMapeados.length} livro(s) e ${postagensMapeadas.length} postagem(ns).`);
  if (opts.dryRun) {
    console.log("Modo --dry-run: nenhuma alteração enviada ao banco.");
    return;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("Erro: defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local.");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

  if (livrosMapeados.length > 0) {
    const { error } = await supabase.from("livros").upsert(livrosMapeados, { onConflict: "id" });
    if (error) throw error;
    console.log(`Livros sincronizados: ${livrosMapeados.length}.`);
  }

  if (postagensMapeadas.length > 0) {
    const { error } = await supabase.from("postagens").upsert(postagensMapeadas, { onConflict: "id" });
    if (error) throw error;
    console.log(`Postagens sincronizadas: ${postagensMapeadas.length}.`);
  }
}

principal().catch((err) => {
  console.error("Falha ao importar:", err.message || err);
  process.exit(1);
});
