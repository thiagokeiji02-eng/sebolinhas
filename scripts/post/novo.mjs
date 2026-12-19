#!/usr/bin/env node
// Cria a pasta de um post a partir da postagem do Dashboard e do acervo.
// Uso: npm run post:novo -- <idPostagem> [--livros L048,L049] [--pasta nome-da-pasta]
// Antes: npm run conteudo:sincronizar (para o espelho do Dashboard estar em dia).
import fs from "node:fs";
import path from "node:path";
import {
  lerPostagens, lerAcervo, acharCapa, slug, gravarJson, proximoDe, sincronizadoEm,
  PRODUCOES, MODELO_CARROSSEL, FLUXO, hoje,
} from "./comum.mjs";

const args = process.argv.slice(2);
const opcao = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const id = args.find((a) => !a.startsWith("--") && a !== opcao("--livros") && a !== opcao("--pasta"));
if (!id) { console.error("Uso: npm run post:novo -- <idPostagem> [--livros L048,L049] [--pasta nome]"); process.exit(1); }

const post = lerPostagens().find((p) => p.id === id);
if (!post) {
  console.error(`Postagem "${id}" não está no espelho do Dashboard (sincronizado em ${sincronizadoEm()}).`);
  console.error("Rode `npm run conteudo:sincronizar` ou confira o ID em conteudo/LISTA-CONTEUDO.md.");
  process.exit(1);
}

const ehVideo = /9:16|reels|v[ií]deo|tiktok|shorts/i.test(`${post.formato} ${(post.redes || []).join(" ")}`) && !/carrossel/i.test(post.formato);
if (ehVideo) {
  console.error(`"${post.titulo}" é vídeo (${post.formato}). Este comando cria só carrossel e post único.`);
  console.error("Para vídeo, siga conteudo/README.md (modelos roteiro-dark, voz e publicação).");
  process.exit(1);
}

const data = (post.publicacao || "").slice(0, 10) || "sem-data";
const nome = opcao("--pasta") || `${data}_${slug(post.titulo).slice(0, 48).replace(/-$/, "")}-carrossel`;
const pasta = path.join(PRODUCOES, nome);
if (fs.existsSync(pasta)) { console.error(`A pasta ${nome} já existe. Use --pasta para outro nome.`); process.exit(1); }

const acervo = lerAcervo();
const ids = opcao("--livros") ? opcao("--livros").split(",").map((s) => s.trim()).filter(Boolean) : post.livros || [];
const pendencias = [];
const livros = ids.map((lid) => {
  const a = acervo.get(lid);
  if (!a) { pendencias.push(`${lid}: não está no acervo sincronizado.`); return { chave: lid, idDashboard: lid, titulo: lid, autor: "", estado: null, preco: null, capa: null }; }
  if (a.situacao && a.situacao !== "Disponível") pendencias.push(`${lid} ${a.titulo}: está "${a.situacao}".`);
  const capa = acharCapa(lid, a.titulo);
  if (!capa) pendencias.push(`${lid} ${a.titulo}: sem capa na biblioteca.`);
  if (!a.preco) pendencias.push(`${lid} ${a.titulo}: sem preço no acervo.`);
  return {
    chave: lid, idDashboard: lid, titulo: a.titulo, autor: a.autor, editora: a.editora || null,
    estado: a.estado || null, preco: a.preco || null, tem_foto: !!a.tem_foto,
    link: a.linkSite || `/?livro=${lid}`, capa,
  };
});
if (!livros.length) pendencias.push("A postagem não tem livros no Dashboard. Escolha os livros ou use --livros.");

fs.mkdirSync(path.join(pasta, "imagens"), { recursive: true });
fs.mkdirSync(path.join(pasta, "laminas"), { recursive: true });
fs.writeFileSync(path.join(pasta, ".gitignore"), "laminas/_html/\n");

const listaLivros = livros.map((l) => `\`${l.chave}\` ${l.titulo} — ${l.autor}`).join(" · ") || "(nenhum)";
const trocas = {
  "{{TITULO}}": post.titulo, "{{ID}}": post.id, "{{DATA}}": (post.publicacao || "").replace("T", " "),
  "{{FORMATO}}": post.formato || "Carrossel", "{{LIVROS}}": listaLivros, "{{PASTA}}": nome,
  "{{HASHTAGS}}": (post.hashtags || []).map((h) => `#${h.replace(/^#/, "")}`).join(" "),
  "{{LEGENDA_DASHBOARD}}": (post.legenda || "").trim(),
};
for (const arq of fs.readdirSync(MODELO_CARROSSEL)) {
  let txt = fs.readFileSync(path.join(MODELO_CARROSSEL, arq), "utf8");
  for (const [k, v] of Object.entries(trocas)) txt = txt.split(k).join(v);
  if (arq === "laminas.json") {
    const plano = JSON.parse(txt);
    const chaves = livros.map((l) => l.chave);
    plano.laminas = [
      { ...plano.laminas[0], livros: chaves },
      ...livros.map((l) => ({ modelo: "livro", livro: l.chave, ideal: "<preencher>", frase: "<preencher>" })),
      { ...plano.laminas[plano.laminas.length - 1], livros: chaves },
    ];
    txt = JSON.stringify(plano, null, 2) + "\n";
  }
  fs.writeFileSync(path.join(pasta, arq), txt);
}

const ficha = {
  id: nome, fluxo: FLUXO, postagemDashboardId: post.id, titulo: post.titulo, tipo: "carrossel",
  redes: post.redes || ["ig-feed"], formato: post.formato, dataPublicacao: post.publicacao || null,
  etapaDashboard: "roteiro", proximo: proximoDe("roteiro", pasta), livros, pendencias,
  historico: [{ data: hoje(), de: "ideia", para: "roteiro" }],
  notas: [`Criada por post:novo a partir do Dashboard sincronizado em ${sincronizadoEm()}.`],
};
gravarJson(path.join(pasta, "ficha.json"), ficha);

console.log(`\nCriada: conteudo/producoes/${nome}/`);
console.log(`Livros: ${listaLivros}`);
for (const p of pendencias) console.log(`  ! ${p}`);
console.log(`\nPróximo: ${ficha.proximo.quem} — ${ficha.proximo.tarefa}`);
console.log("Lembre: marcar a pauta como [~] em conteudo/LISTA-CONTEUDO.md (regra 8 do AGENTS.md).\n");
