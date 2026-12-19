#!/usr/bin/env node
// Confere a produção na etapa atual e, se tudo passar, avança a etapa e grava o próximo passo na ficha.
// Uso: npm run post:conferir -- <pasta> [--aprovado] [--publicado] [--nao-avancar]
import fs from "node:fs";
import path from "node:path";
import {
  resolverPasta, lerJson, gravarJson, lerAcervo, lerPedidosGemini, lerLegenda, tamanhoImagem,
  contarPalavras, precoTexto, proximoDe, ORDEM, FLUXO, LIMITE_PALAVRAS, TOTAL_HASHTAGS, hoje, RAIZ,
} from "./comum.mjs";

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const pasta = resolverPasta(args.find((a) => !a.startsWith("--")));
const nome = path.basename(pasta);
const fichaArq = path.join(pasta, "ficha.json");
const ficha = lerJson(fichaArq);
const etapa = ficha.etapaDashboard || "roteiro";
const erros = [];
const avisos = [];
const MODELOS = ["capa-lista", "livro", "fechamento", "texto"];
const CAMPOS_TEXTO = ["titulo", "subtitulo", "fita", "ideal", "frase", "texto", "cta"];

if (ficha.fluxo !== FLUXO) {
  console.error(`${nome} não está no fluxo ${FLUXO} (é vídeo ou produção antiga). Nada a conferir.`);
  process.exit(1);
}

const idx = (e) => ORDEM.indexOf(e);
const chegou = (e) => idx(etapa) >= idx(e);
const acervo = lerAcervo();

// Livros: ID, estoque, capa e preço.
const semPreco = [];
for (const l of ficha.livros || []) {
  const rot = `${l.idDashboard || "sem ID"} ${l.titulo}`;
  if (!l.idDashboard) {
    (chegou("revisao") ? erros : avisos).push(`${l.titulo}: sem ID do acervo. Rode \`npm run conteudo:sincronizar\` e depois \`npm run capas:organizar\` (ele preenche o ID na ficha).`);
    if (!precoTexto(l)) semPreco.push(rot);
    continue;
  }
  const a = acervo.get(l.idDashboard);
  if (!a) avisos.push(`${rot}: não aparece no espelho do acervo; sincronize para conferir o estoque.`);
  else if (a.situacao && a.situacao !== "Disponível") erros.push(`${rot}: está "${a.situacao}" no acervo. Troque o livro ou tire do post.`);
  if (!l.capa || !fs.existsSync(path.join(RAIZ, l.capa))) {
    (chegou("edicao") ? erros : avisos).push(`${rot}: sem capa na biblioteca. Solte a imagem em conteudo/biblioteca/capas/_entrada/ e rode \`npm run capas:organizar\`.`);
  }
  if (!precoTexto(l)) semPreco.push(rot);
}
if (semPreco.length) avisos.push(`Sem preço: ${semPreco.join("; ")}. Preencha "preco" na ficha (ex.: "R$ 24,90") ou no Dashboard.`);

// Roteiro: copy, legenda, hashtags, lâminas e pedidos ao Gemini.
let laminas = null;
if (chegou("roteiro")) {
  const copy = path.join(pasta, "01-copy.md");
  if (!fs.existsSync(copy)) erros.push("Falta 01-copy.md.");
  else {
    const md = fs.readFileSync(copy, "utf8");
    const resto = md.match(/<preencher[^>]*>|PREENCHER/gi);
    if (resto) erros.push(`01-copy.md ainda tem ${resto.length} campo(s) <preencher>.`);
    const legenda = lerLegenda(pasta);
    if (!legenda) erros.push("01-copy.md: não achei a legenda (bloco ```text logo abaixo de \"## Legenda\").");
    else {
      const tags = legenda.match(/#[\p{L}\p{N}_]+/gu) || [];
      if (tags.length !== TOTAL_HASHTAGS) erros.push(`Legenda com ${tags.length} hashtags; o combinado é exatamente ${TOTAL_HASHTAGS}.`);
      if (legenda.length > 2200) erros.push(`Legenda com ${legenda.length} caracteres; o Instagram aceita 2.200.`);
    }
  }
  const lamArq = path.join(pasta, "laminas.json");
  if (!fs.existsSync(lamArq)) erros.push("Falta laminas.json.");
  else {
    try { laminas = lerJson(lamArq); } catch (e) { erros.push(`laminas.json inválido: ${e.message}`); }
  }
  if (laminas) {
    const ids = new Set((ficha.livros || []).flatMap((l) => [l.idDashboard, l.chave].filter(Boolean)));
    const lista = laminas.laminas || [];
    if (!lista.length) erros.push("laminas.json sem lâminas.");
    if (lista.length > 20) erros.push(`${lista.length} lâminas; o Instagram aceita até 20.`);
    lista.forEach((lam, i) => {
      const n = i + 1;
      if (!MODELOS.includes(lam.modelo)) erros.push(`Lâmina ${n}: modelo "${lam.modelo}" não existe (use ${MODELOS.join(", ")}).`);
      const palavras = CAMPOS_TEXTO.reduce((s, c) => s + contarPalavras(lam[c]), 0);
      if (palavras > LIMITE_PALAVRAS) erros.push(`Lâmina ${n}: ${palavras} palavras (máximo ${LIMITE_PALAVRAS}).`);
      for (const ref of [lam.livro, ...(lam.livros || [])].filter(Boolean))
        if (!ids.has(ref)) erros.push(`Lâmina ${n}: livro "${ref}" não está em ficha.livros.`);
    });
    if (laminas.capaReels) {
      const p = contarPalavras(laminas.capaReels.titulo) + contarPalavras(laminas.capaReels.subtitulo);
      if (p > 10) avisos.push(`Capa do Reels com ${p} palavras; o ideal são 3 a 8.`);
    }
  }
  const prompts = path.join(pasta, "02-prompts-gemini.md");
  if (!fs.existsSync(prompts)) erros.push("Falta 02-prompts-gemini.md (pode ficar sem pedidos, mas o arquivo precisa existir).");
  for (const [arq, rot] of [[lamArq, "laminas.json"], [prompts, "02-prompts-gemini.md"]]) {
    const resto = fs.existsSync(arq) && fs.readFileSync(arq, "utf8").match(/<preencher[^>]*>/gi);
    if (resto) erros.push(`${rot} ainda tem ${resto.length} campo(s) <preencher>.`);
  }
}

// Captação: as imagens pedidas ao Gemini existem.
const pedidos = lerPedidosGemini(pasta);
const faltando = pedidos.filter((p) => !fs.existsSync(path.join(pasta, p)));
if (chegou("captacao") && faltando.length) erros.push(`Faltam imagens do Gemini: ${faltando.join(", ")}.`);
if (laminas) {
  for (const lam of [...(laminas.laminas || []), laminas.capaReels].filter(Boolean))
    if (lam.fundo && !pedidos.includes(lam.fundo)) erros.push(`laminas.json usa "${lam.fundo}", que não está pedido em 02-prompts-gemini.md.`);
}

// Edição: PNGs finais no tamanho certo.
if (chegou("edicao") && laminas) {
  const saida = path.join(pasta, "laminas");
  const pngs = fs.existsSync(saida) ? fs.readdirSync(saida).filter((a) => /^lamina-\d+.*\.png$/.test(a)).sort() : [];
  if (pngs.length !== laminas.laminas.length) erros.push(`laminas/ tem ${pngs.length} PNG(s); laminas.json pede ${laminas.laminas.length}. Rode \`npm run post:montar -- ${nome}\`.`);
  for (const p of pngs) {
    const t = tamanhoImagem(path.join(saida, p));
    if (!t || t.w !== 1080 || t.h !== 1350) erros.push(`${p}: ${t ? `${t.w}×${t.h}` : "ilegível"}, esperado 1080×1350.`);
  }
  if (laminas.capaReels) {
    const c = path.join(saida, "capa-reels.png");
    const t = fs.existsSync(c) && tamanhoImagem(c);
    if (!t || t.w !== 1080 || t.h !== 1920) erros.push("Falta capa-reels.png em 1080×1920.");
  }
  if (fs.existsSync(path.join(pasta, "laminas", "_rascunho.txt"))) erros.push("As lâminas foram montadas com marcações de rascunho (preço ou imagem faltando). Resolva e monte de novo.");
}

// Revisão e publicação: exigem a palavra de quem revisa.
if (etapa === "revisao") {
  if (semPreco.length) erros.push("Não dá para aprovar sem os preços.");
  if (!flag("--aprovado")) erros.push("Revisão pendente: quando o Thiago aprovar, rode com --aprovado.");
}
if (etapa === "agendado" && !flag("--publicado")) erros.push("Ainda não publicado: depois que o post sair, rode com --publicado.");

// Resultado.
console.log(`\nConferência de ${nome} — etapa atual: ${etapa}\n`);
for (const a of avisos) console.log(`  aviso  ${a}`);
for (const e of erros) console.log(`  ERRO   ${e}`);
if (!erros.length && !avisos.length) console.log("  Tudo certo.");

ficha.pendencias = [...erros, ...avisos.filter((a) => /^Sem preço|sem capa|sem ID/.test(a))];
let nova = etapa;
if (!erros.length && !flag("--nao-avancar") && etapa !== "publicado") {
  nova = ORDEM[idx(etapa) + 1];
  if (nova === "captacao" && pedidos.length === 0) nova = "edicao";
  ficha.historico = [...(ficha.historico || []), { data: hoje(), de: etapa, para: nova }];
  console.log(`\n  ✓ Avançou: ${etapa} → ${nova}.`);
  console.log(`  Atualize também a etapa no Dashboard (/dashboard/conteudo) para "${nova}".`);
}
ficha.etapaDashboard = nova;
ficha.proximo = proximoDe(nova, pasta);
ficha.conferidoEm = hoje();
gravarJson(path.join(pasta, "ficha.json"), ficha);
console.log(`\n  Próximo: ${ficha.proximo.quem} — ${ficha.proximo.tarefa}\n`);
process.exit(erros.length ? 1 : 0);
