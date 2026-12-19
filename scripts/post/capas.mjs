#!/usr/bin/env node
// Organiza a biblioteca de capas: move o que estiver em conteudo/biblioteca/capas/_entrada/ com o nome
// <ID>-<titulo>.jpg (ou -foto.jpg), dá ID às capas SEM-ID quando o livro entra no acervo, atualiza as
// fichas dos posts que usam a capa e refaz a tabela do README.
// Uso: npm run capas:organizar
import fs from "node:fs";
import path from "node:path";
import { CAPAS, lerAcervo, slug, tamanhoImagem, listarProducoes, gravarJson, acharCapa, RAIZ } from "./comum.mjs";

const ENTRADA = path.join(CAPAS, "_entrada");
const README = path.join(CAPAS, "README.md");
const acervo = [...lerAcervo().values()];
const ext = (a) => path.extname(a).toLowerCase().replace(".jpeg", ".jpg");
const ehImagem = (a) => /\.(jpe?g|png|webp)$/i.test(a);

function acharLivro(nomeArquivo) {
  const s = slug(path.basename(nomeArquivo, path.extname(nomeArquivo)).replace(/\b(capa|foto|real|exemplar)\b/gi, ""));
  if (!s) return { livro: null, motivo: "nome vazio" };
  const idDireto = s.match(/^l\d{3}\b/)?.[0]?.toUpperCase();
  if (idDireto) { const l = acervo.find((x) => x.id === idDireto); if (l) return { livro: l }; }
  const exatos = acervo.filter((l) => slug(l.titulo) === s);
  if (exatos.length === 1) return { livro: exatos[0] };
  if (exatos.length > 1) return { livro: null, motivo: `há ${exatos.length} livros com esse título (${exatos.map((l) => l.id).join(", ")}): renomeie começando pelo ID, ex.: ${exatos[0].id}-${s}.jpg` };
  const parciais = acervo.filter((l) => { const t = slug(l.titulo); return s.length >= 5 && (t.includes(s) || s.includes(t)); });
  if (parciais.length === 1) return { livro: parciais[0] };
  if (parciais.length > 1) return { livro: null, motivo: `parecido com ${parciais.map((l) => `${l.id} ${l.titulo}`).join(" / ")}: renomeie começando pelo ID` };
  return { livro: null, motivo: "título não encontrado no acervo (se é livro novo, sincronize o Dashboard; ou nomeie SEM-ID-titulo)" };
}

const movidas = [];
const pendentes = [];
fs.mkdirSync(ENTRADA, { recursive: true });

for (const a of fs.readdirSync(ENTRADA).filter(ehImagem)) {
  const foto = /foto|real|exemplar/i.test(a);
  const { livro, motivo } = acharLivro(a);
  if (!livro) {
    if (/^sem-id-/i.test(a)) { mover(path.join(ENTRADA, a), `SEM-ID-${slug(a.replace(/^sem-id-/i, "").replace(/\.\w+$/, ""))}${ext(a)}`); continue; }
    pendentes.push(`${a}: ${motivo}`); continue;
  }
  mover(path.join(ENTRADA, a), `${livro.id}-${slug(livro.titulo)}${foto ? "-foto" : ""}${ext(a)}`);
}

// Capas SEM-ID cujo livro já entrou no acervo.
for (const a of fs.readdirSync(CAPAS).filter((x) => /^SEM-ID-/.test(x) && ehImagem(x))) {
  const { livro } = acharLivro(a.replace(/^SEM-ID-/, ""));
  if (livro) mover(path.join(CAPAS, a), `${livro.id}-${slug(livro.titulo)}${/-foto\./.test(a) ? "-foto" : ""}${ext(a)}`);
}

function mover(de, nomeNovo) {
  const para = path.join(CAPAS, nomeNovo);
  if (fs.existsSync(para)) {
    const antigo = para.replace(/(\.\w+)$/, `-antiga-${Date.now()}$1`);
    fs.renameSync(para, antigo);
    console.log(`  (a capa anterior virou ${path.basename(antigo)})`);
  }
  fs.renameSync(de, para);
  movidas.push(`${path.basename(de)} → ${nomeNovo}`);
}

// Fichas dos posts: atualiza o caminho da capa e o ID dos livros que estavam sem.
const porTitulo = new Map(acervo.map((l) => [slug(l.titulo), l]));
for (const p of listarProducoes()) {
  let mudou = false;
  for (const l of p.ficha.livros || []) {
    if (!l.idDashboard) {
      const achado = porTitulo.get(slug(l.titulo));
      if (achado) { l.idDashboard = achado.id; l.link = achado.linkSite || `/?livro=${achado.id}`; mudou = true; }
    }
    const capa = acharCapa(l.idDashboard, l.titulo);
    if (capa && capa !== l.capa) { l.capa = capa; mudou = true; }
  }
  if (mudou) { gravarJson(path.join(p.pasta, "ficha.json"), p.ficha); console.log(`  ficha atualizada: ${p.nome}`); }
}

// Tabela do README, preservando as observações escritas à mão.
const md = fs.readFileSync(README, "utf8");
const INI = "<!-- tabela:inicio -->";
const FIM = "<!-- tabela:fim -->";
const obs = new Map();
for (const linha of (md.split(INI)[1] || "").split(FIM)[0].split("\n")) {
  const m = linha.match(/^\|\s*`([^`]+)`.*\|\s*([^|]*)\|\s*$/);
  if (m) obs.set(m[1], m[2].trim());
}
const porId = new Map(acervo.map((l) => [l.id, l]));
const linhas = fs.readdirSync(CAPAS).filter(ehImagem).sort().map((a) => {
  const id = a.match(/^(L\d+)-/)?.[1];
  const l = id && porId.get(id);
  const t = tamanhoImagem(path.join(CAPAS, a));
  const tam = t ? `${t.w}×${t.h}` : "?";
  const baixa = t && t.h < 900 ? "Resolução baixa: usar pequena. " : "";
  const tipo = /-foto\./.test(a) ? "foto real" : "divulgação";
  const bruto = a.replace(/^SEM-ID-/, "").replace(/\.\w+$/, "").replace(/-/g, " ");
  const titulo = l ? l.titulo : bruto.charAt(0).toUpperCase() + bruto.slice(1);
  const editora = l?.editora || (id ? "?" : "não cadastrado");
  return `| \`${a}\` | ${titulo} | ${tipo} | ${editora} | ${tam} | ${obs.get(a) || (baixa ? baixa.trim() : "")} |`;
});
const tabela = `${INI}\n| Arquivo | Livro | Tipo | Editora no acervo | Tamanho | Observação |\n|---|---|---|---|---|---|\n${linhas.join("\n")}\n${FIM}`;
fs.writeFileSync(README, md.includes(INI) ? md.replace(new RegExp(`${INI}[\\s\\S]*?${FIM}`), tabela) : `${md.trimEnd()}\n\n${tabela}\n`);

console.log(movidas.length ? `\nOrganizadas:\n  ${movidas.join("\n  ")}` : "\nNenhuma capa nova para organizar.");
if (pendentes.length) console.log(`\nFicaram em _entrada (resolva à mão):\n  ${pendentes.join("\n  ")}`);
console.log(`\nTabela atualizada em ${path.relative(RAIZ, README)}.`);
