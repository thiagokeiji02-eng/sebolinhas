// Funções comuns do fluxo de posts do Instagram (docs/proposta-fluxo-instagram.md).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const CONTEUDO = path.join(RAIZ, "conteudo");
export const PRODUCOES = path.join(CONTEUDO, "producoes");
export const CAPAS = path.join(CONTEUDO, "biblioteca", "capas");
export const MODELO_CARROSSEL = path.join(CONTEUDO, "modelos", "carrossel");
export const FLUXO = "instagram-v1";
export const LIMITE_PALAVRAS = 25;
export const TOTAL_HASHTAGS = 5;

// Etapas do Dashboard (src/data/conteudo.ts) e o que cada uma pede neste fluxo.
export const ETAPAS = {
  ideia: { quem: "Thiago ou esposa", tarefa: "Escolher livros e data no Dashboard e rodar `npm run post:novo -- <idPostagem>`." },
  roteiro: { quem: "Claude Code", tarefa: "Escrever 01-copy.md, laminas.json e 02-prompts-gemini.md seguindo conteudo/papeis/claude.md.", arquivo: "01-copy.md" },
  captacao: { quem: "Thiago (Gemini)", tarefa: "Gerar no Gemini as imagens de 02-prompts-gemini.md e salvar em imagens/ com o nome pedido (conteudo/papeis/gemini.md).", arquivo: "02-prompts-gemini.md" },
  edicao: { quem: "Antigravity", tarefa: "Rodar `npm run post:montar -- <pasta>`, conferir as lâminas e ajustar o layout se preciso (conteudo/papeis/antigravity.md).", arquivo: "laminas.json" },
  revisao: { quem: "Thiago", tarefa: "Revisar lâminas e legenda (conteudo/papeis/thiago.md). Aprovou: `npm run post:conferir -- <pasta> --aprovado`.", arquivo: "laminas/" },
  agendado: { quem: "Thiago ou esposa", tarefa: "Agendar no Instagram com a legenda de 01-copy.md. Depois que sair: `npm run post:conferir -- <pasta> --publicado`.", arquivo: "01-copy.md" },
  publicado: { quem: "—", tarefa: "Post no ar. Nada a fazer." },
};
export const ORDEM = ["ideia", "roteiro", "captacao", "edicao", "revisao", "agendado", "publicado"];

export const lerJson = (arq) => JSON.parse(fs.readFileSync(arq, "utf8").replace(/^\uFEFF/, ""));
export const gravarJson = (arq, obj) => fs.writeFileSync(arq, JSON.stringify(obj, null, 2) + "\n", "utf8");

export const semAcento = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export const slug = (t) => semAcento(String(t)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const hoje = () => new Date().toLocaleDateString("pt-BR");
export const contarPalavras = (t) => (String(t ?? "").replace(/<[^>]+>/g, " ").match(/[\p{L}\p{N}][\p{L}\p{N}'’,.-]*/gu) || []).length;

// Acervo: junta o espelho do Dashboard (mais completo) com disponiveis.json (situação e link).
export function lerAcervo() {
  const mapa = new Map();
  const vivo = path.join(CONTEUDO, "acervo", "dashboard-ao-vivo.json");
  const disp = path.join(CONTEUDO, "acervo", "disponiveis.json");
  if (fs.existsSync(vivo)) for (const l of lerJson(vivo).livros || []) mapa.set(l.id, { ...l });
  if (fs.existsSync(disp)) {
    const d = lerJson(disp);
    for (const grupo of ["disponiveis", "reservados", "vendidos"])
      for (const l of d[grupo] || []) mapa.set(l.id, { ...(mapa.get(l.id) || {}), ...l });
  }
  return mapa;
}

export function sincronizadoEm() {
  const vivo = path.join(CONTEUDO, "acervo", "dashboard-ao-vivo.json");
  return fs.existsSync(vivo) ? lerJson(vivo).sincronizadoEmBr || lerJson(vivo).sincronizadoEm : "nunca";
}

export function lerPostagens() {
  const vivo = path.join(CONTEUDO, "acervo", "dashboard-ao-vivo.json");
  return fs.existsSync(vivo) ? lerJson(vivo).postagens || [] : [];
}

// Capa na biblioteca: prefere a foto real do exemplar (-foto) à capa de divulgação.
export function acharCapa(id, titulo) {
  if (!fs.existsSync(CAPAS)) return null;
  const arquivos = fs.readdirSync(CAPAS).filter((a) => /\.(jpe?g|png|webp)$/i.test(a));
  const s = slug(titulo || "");
  const candidatos = arquivos.filter((a) => (id && a.startsWith(`${id}-`)) || (s && a.startsWith(`SEM-ID-${s}`)));
  const foto = candidatos.find((a) => /-foto\.\w+$/i.test(a));
  const escolhida = foto || candidatos[0];
  return escolhida ? `conteudo/biblioteca/capas/${escolhida}` : null;
}

export function resolverPasta(arg) {
  if (!arg) throw new Error("Informe a pasta da produção. Ex.: npm run post:conferir -- 2026-12-19_presentes-natal-carrossel");
  const candidatos = [arg, path.join(PRODUCOES, arg), path.join(RAIZ, arg)];
  const achada = candidatos.find((c) => fs.existsSync(path.join(c, "ficha.json")));
  if (!achada) throw new Error(`Não achei ficha.json em "${arg}".`);
  return path.resolve(achada);
}

export function listarProducoes() {
  return fs.readdirSync(PRODUCOES, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_") && fs.existsSync(path.join(PRODUCOES, d.name, "ficha.json")))
    .map((d) => ({ nome: d.name, pasta: path.join(PRODUCOES, d.name), ficha: lerJson(path.join(PRODUCOES, d.name, "ficha.json")) }));
}

export function proximoDe(etapa, pasta) {
  const e = ETAPAS[etapa] || { quem: "?", tarefa: `Etapa desconhecida: ${etapa}` };
  return { quem: e.quem, tarefa: e.tarefa.replace("<pasta>", path.basename(pasta)), arquivo: e.arquivo || null };
}

// Lê largura e altura de PNG e JPEG sem dependências.
export function tamanhoImagem(arq) {
  const b = fs.readFileSync(arq);
  if (b[0] === 0x89 && b.toString("ascii", 1, 4) === "PNG") return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const tipo = b.toString("ascii", 12, 16);
    if (tipo === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (tipo === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (tipo === "VP8L") { const v = b.readUInt32LE(21); return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
  }
  return null;
}

// Blocos de 02-prompts-gemini.md: cada um declara "**Arquivo:** `imagens/...`".
export function lerPedidosGemini(pasta) {
  const arq = path.join(pasta, "02-prompts-gemini.md");
  if (!fs.existsSync(arq)) return [];
  return [...fs.readFileSync(arq, "utf8").matchAll(/\*\*Arquivo:\*\*\s*`([^`]+)`/g)].map((m) => m[1].trim());
}

// Legenda: o primeiro bloco ```text depois do título "## Legenda".
export function lerLegenda(pasta) {
  const arq = path.join(pasta, "01-copy.md");
  if (!fs.existsSync(arq)) return null;
  const md = fs.readFileSync(arq, "utf8");
  const m = md.match(/##\s*Legenda[^\n]*\n[\s\S]*?```text\n([\s\S]*?)```/i);
  return m ? m[1] : null;
}

export function precoTexto(livro) {
  const p = livro?.preco;
  if (p === null || p === undefined || p === "" || p === 0) return null;
  if (typeof p === "number") return `R$ ${p.toFixed(2).replace(".", ",")}`;
  return String(p);
}
