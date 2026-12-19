#!/usr/bin/env node
// Monta as lâminas (1080×1350) e, se pedida, a capa do Reels (1080×1920) a partir de laminas.json.
// Uso: npm run post:montar -- <pasta>
// Modelos: capa-lista, livro, fechamento, texto (+ capaReels opcional). Layouts com as cores e fontes da marca.
// Render: Chrome sem janela, com GPU (d3d11). As fontes vêm do Google Fonts: precisa de internet.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { resolverPasta, lerJson, RAIZ, precoTexto } from "./comum.mjs";

const CHROMES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
];
const CHROME = process.env.CHROME_PATH || CHROMES.find((c) => fs.existsSync(c));
if (!CHROME) { console.error("Não achei o Chrome. Defina CHROME_PATH."); process.exit(1); }

const pasta = resolverPasta(process.argv[2]);
const ficha = lerJson(path.join(pasta, "ficha.json"));
const plano = lerJson(path.join(pasta, "laminas.json"));
const SAIDA = path.join(pasta, "laminas");
const TEMP = path.join(pasta, "laminas", "_html");
const rascunho = [];

// Tudo que vem de laminas.json, da ficha ou do Dashboard é texto: escapa antes de entrar no HTML.
// Só <b> e </b> puros (sem atributos) são aceitos de volta, nos campos que usam destaque (cta, texto).
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const escComNegrito = (v) => esc(v).replace(/&lt;(\/?)b&gt;/g, "<$1b>");
// Número que vai para o CSS: só aceita número finito, senão usa o padrão.
const num = (v, padrao) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : padrao);
// file:// com aspas codificadas, para não quebrar url('...') nem o atributo.
const url = (arq) => pathToFileURL(arq).href.replace(/'/g, "%27").replace(/"/g, "%22");
const livroPor = (ref) => (ficha.livros || []).find((l) => l.chave === ref || l.idDashboard === ref);
const fundoUrl = (lam) => {
  if (!lam.fundo) return null;
  const arq = path.join(pasta, lam.fundo);
  if (fs.existsSync(arq)) return url(arq);
  rascunho.push(`Imagem ainda não gerada: ${lam.fundo} (usei fundo liso).`);
  return null;
};
const preco = (l) => {
  const p = precoTexto(l);
  if (!p) rascunho.push(`Sem preço: ${l.titulo}.`);
  return p || "[R$ XX,XX]";
};

const FONTES = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&family=Fraunces:opsz,wght,SOFT@9..144,500,100&display=block" rel="stylesheet">`;

const BASE = (w, h) => `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{background:#EEF1EE;color:#1C2B22;font-family:"DM Sans",sans-serif;-webkit-font-smoothing:antialiased;position:relative}
.fundo{position:absolute;inset:0;background-size:cover;background-position:center}
.f{font-family:"Fraunces",serif;font-weight:500;font-variation-settings:"SOFT" 100}
.topo{position:absolute;top:56px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center;font-size:26px;letter-spacing:.02em;color:rgba(28,43,34,.62)}
.marca{font-weight:600;color:#2F6B2B}
.capa-livro{display:block;border-radius:6px;box-shadow:0 2px 4px rgba(28,43,34,.10),0 22px 44px -14px rgba(28,43,34,.38);background:#fff}
.capa-vazia{display:flex;align-items:center;justify-content:center;text-align:center;padding:18px;border-radius:6px;background:#DDEBD8;color:#1C2B22;font-family:"Fraunces",serif;font-weight:500}
.pilula{display:inline-block;border-radius:999px;padding:10px 22px;font-size:24px;font-weight:500}
`;

function capa(l, altura) {
  const cheia = altura === "cheia";
  if (l?.capa && fs.existsSync(path.join(RAIZ, l.capa)))
    return `<img class="capa-livro" src="${esc(url(path.join(RAIZ, l.capa)))}" style="height:${cheia ? "100%" : `${altura}px`};width:auto" alt="">`;
  if (cheia) altura = 560;
  rascunho.push(`Sem capa: ${l?.titulo ?? "livro desconhecido"}.`);
  return `<div class="capa-vazia" style="height:${altura}px;width:${Math.round(altura * 0.66)}px;font-size:${Math.round(altura / 11)}px">${esc(l?.titulo ?? "?")}</div>`;
}

// CSP: nenhuma página gerada roda script; só imagens locais, estilos inline e as fontes do Google.
const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; img-src file: data:; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com">`;
const pagina = (w, h, css, corpo, fundo) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">${CSP}${FONTES}
<style>${BASE(w, h)}${css}</style></head><body>${fundo ? `<div class="fundo" style="background-image:url('${esc(fundo)}')"></div>` : ""}${corpo}</body></html>`;

const topo = (direita) => `<div class="topo"><span class="marca">sebolinhas</span><span>${esc(direita)}</span></div>`;

// Leque de capas: alterna duas alturas e leve rotação, centrado em toda a largura.
function leque(livros, { largura, alturaCapa, y1, y2, margem = 40 }) {
  const n = livros.length;
  const larguraCapa = alturaCapa * 0.66;
  const passo = n > 1 ? (largura - 2 * margem - larguraCapa) / (n - 1) : 0;
  const rot = [-3, 2, -1, -2, 3, -2, 1, 2];
  return livros.map((l, i) => {
    const cx = n > 1 ? margem + larguraCapa / 2 + i * passo : largura / 2;
    return `<div style="position:absolute;left:${cx}px;top:${i % 2 ? y2 : y1}px;transform:translateX(-50%) rotate(${rot[i % rot.length]}deg);z-index:${i % 2 ? 6 : 2}">${capa(l, alturaCapa)}</div>`;
  }).join("");
}

const listaLivros = (lam) => (lam.livros?.length ? lam.livros : (ficha.livros || []).map((l) => l.chave)).map(livroPor).filter(Boolean);

const MODELOS = {
  "capa-lista": (lam) => {
    const livros = listaLivros(lam);
    const tam = String(lam.titulo ?? "").length > 45 ? 80 : 92;
    return pagina(1080, 1350, `
      h1{position:absolute;top:150px;left:72px;right:72px;font-size:${tam}px;line-height:1.02;letter-spacing:-.01em}
      .sub{position:absolute;top:${tam > 85 ? 392 : 360}px;left:72px;right:60px;font-size:34px;line-height:1.35;color:rgba(28,43,34,.75)}
      .fita{position:absolute;top:${tam > 85 ? 470 : 440}px;left:72px;display:flex;gap:14px;align-items:center;font-size:24px;font-weight:600;color:#8E4F26;letter-spacing:.12em;text-transform:uppercase}
      .fita i{display:block;width:44px;height:3px;background:#C2783F;border-radius:999px}
      .arraste{position:absolute;bottom:64px;right:72px;font-size:28px;font-weight:500;color:#2F6B2B}
      .rod{position:absolute;bottom:64px;left:72px;font-size:26px;color:rgba(28,43,34,.62)}
    `, `${topo(lam.topo)}
      <h1 class="f">${esc(lam.titulo)}</h1>
      ${lam.subtitulo ? `<p class="sub">${esc(lam.subtitulo)}</p>` : ""}
      ${lam.fita ? `<div class="fita"><i></i>${esc(lam.fita)}</div>` : ""}
      ${leque(livros, { largura: 1080, alturaCapa: livros.length > 5 ? 350 : 400, y1: 545, y2: 800, margem: 56 })}
      <div class="rod">@sebolinhas_</div>
      <div class="arraste">Arraste para o lado →</div>`, fundoUrl(lam));
  },

  livro: (lam, ctx) => {
    const l = livroPor(lam.livro);
    const tam = String(l.titulo ?? "").length > 22 ? 58 : 66;
    return pagina(1080, 1350, `
      .coluna{position:absolute;top:128px;left:56px;right:56px;bottom:56px;display:flex;flex-direction:column;gap:44px}
      .area{flex:1;min-height:0;display:flex;justify-content:center;align-items:center}
      .area .capa-livro{max-height:${num(lam.alturaCapa, 9999)}px}
      .cartao{background:#fff;border-radius:16px;padding:44px 52px 40px}
      h2{font-size:${tam}px;line-height:1.05;letter-spacing:-.005em}
      .autor{margin-top:10px;font-size:30px;color:rgba(28,43,34,.7)}
      .ideal{margin-top:24px;display:inline-block;background:#DDEBD8;color:#24521F;border-radius:10px;padding:12px 18px;font-size:25px;line-height:1.35}
      .ideal b{font-weight:600}
      .frase{margin-top:20px;font-size:31px;line-height:1.38}
      .rod{margin-top:28px;display:flex;gap:14px;align-items:center}
      .estado{border:2px solid #DDEBD8;color:#2F6B2B}
      .preco{background:#F6E8DC;color:#8E4F26;font-weight:600}
      .unico{margin-left:auto;font-size:24px;color:#8E4F26;display:flex;align-items:center;gap:10px}
      .unico i{width:10px;height:10px;border-radius:999px;background:#C2783F}
    `, `${topo(lam.topo ?? `${String(ctx.n).padStart(2, "0")}/${String(ctx.total).padStart(2, "0")}`)}
      <div class="coluna"><div class="area">${capa(l, "cheia")}</div>
      <div class="cartao">
        <h2 class="f">${esc(l.titulo)}</h2>
        <p class="autor">${esc(l.autor)}</p>
        ${lam.ideal ? `<p class="ideal"><b>Ideal para:</b> ${esc(lam.ideal)}</p>` : ""}
        ${lam.frase ? `<p class="frase">${esc(lam.frase)}</p>` : ""}
        <div class="rod"><span class="pilula estado">Estado: ${esc(l.estado || "a confirmar")}</span><span class="pilula preco">${esc(preco(l))}</span><span class="unico"><i></i>Exemplar único</span></div>
      </div></div>`, fundoUrl(lam));
  },

  fechamento: (lam) => {
    const livros = listaLivros(lam);
    return pagina(1080, 1350, `
      .cartao{position:absolute;left:56px;right:56px;bottom:56px;background:#fff;border-radius:16px;padding:60px}
      h2{font-size:72px;line-height:1.04}
      .txt{margin-top:28px;font-size:33px;line-height:1.42;color:rgba(28,43,34,.85)}
      .cta{margin-top:36px;background:#2F6B2B;color:#fff;border-radius:16px;padding:30px 34px;font-size:32px;line-height:1.38;font-weight:500}
      .cta b{background:#F6E8DC;color:#8E4F26;border-radius:999px;padding:2px 16px;font-weight:600}
      .arroba{margin-top:40px;font-size:30px;font-weight:600;color:#2F6B2B}
    `, `${topo(lam.topo)}
      ${leque(livros, { largura: 1080, alturaCapa: livros.length > 5 ? 300 : 340, y1: 170, y2: 290, margem: 72 })}
      <div class="cartao">
        <h2 class="f">${esc(lam.titulo)}</h2>
        ${lam.texto ? `<p class="txt">${escComNegrito(lam.texto)}</p>` : ""}
        ${lam.cta ? `<p class="cta">${escComNegrito(lam.cta)}</p>` : ""}
        <div class="arroba">@sebolinhas_</div>
      </div>`, fundoUrl(lam));
  },

  texto: (lam) => pagina(1080, 1350, `
      .cartao{position:absolute;left:56px;right:56px;bottom:56px;background:#fff;border-radius:16px;padding:60px}
      h2{font-size:76px;line-height:1.04}
      .txt{margin-top:28px;font-size:34px;line-height:1.42;color:rgba(28,43,34,.85)}
    `, `${topo(lam.topo)}
      <div class="cartao"><h2 class="f">${esc(lam.titulo)}</h2>${lam.texto ? `<p class="txt">${escComNegrito(lam.texto)}</p>` : ""}</div>`, fundoUrl(lam)),

  // Reels 9:16: nada essencial nos 250 px de cima nem nos 360 px de baixo.
  "capa-reels": (lam) => {
    const livros = listaLivros(lam);
    return pagina(1080, 1920, `
      .topo{top:270px}
      h1{position:absolute;top:340px;left:80px;right:80px;font-size:${String(lam.titulo ?? "").length > 30 ? 96 : 112}px;line-height:1.02;text-align:center}
      .sub{position:absolute;top:640px;left:90px;right:90px;text-align:center;font-size:40px;line-height:1.3;color:rgba(28,43,34,.75)}
      .rod{position:absolute;bottom:400px;left:0;right:0;text-align:center;font-size:34px;font-weight:600;color:#2F6B2B}
    `, `${topo(lam.topo)}
      <h1 class="f">${esc(lam.titulo)}</h1>
      ${lam.subtitulo ? `<p class="sub">${esc(lam.subtitulo)}</p>` : ""}
      ${leque(livros, { largura: 1080, alturaCapa: livros.length > 3 ? 400 : 480, y1: 800, y2: 880, margem: 70 })}
      <div class="rod">@sebolinhas_</div>`, fundoUrl(lam));
  },
};

function fotografar(nome, html, w, h) {
  const arq = path.join(TEMP, `${nome}.html`);
  fs.writeFileSync(arq, html);
  const png = path.join(SAIDA, `${nome}.png`);
  execFileSync(CHROME, [
    "--headless=new", "--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11", "--force_high_performance_gpu",
    "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=8000",
    `--window-size=${w},${h}`, `--screenshot=${png}`, url(arq),
  ], { stdio: "ignore" });
  console.log("SALVO:", path.relative(RAIZ, png));
}

fs.mkdirSync(TEMP, { recursive: true });
for (const a of fs.readdirSync(SAIDA)) if (/^(lamina-.*|capa-reels)\.png$/.test(a)) fs.rmSync(path.join(SAIDA, a));

const lista = plano.laminas || [];
const totalLivros = lista.filter((l) => l.modelo === "livro").length;
let nLivro = 0;
lista.forEach((lam, i) => {
  const gerar = MODELOS[lam.modelo];
  if (!gerar) { console.error(`Lâmina ${i + 1}: modelo "${lam.modelo}" não existe.`); process.exit(1); }
  if (lam.modelo === "livro" && !livroPor(lam.livro)) { console.error(`Lâmina ${i + 1}: livro "${lam.livro}" não está na ficha.`); process.exit(1); }
  if (lam.modelo === "livro") nLivro++;
  const sufixo = lam.modelo === "livro" ? `livro-${String(lam.livro).toLowerCase()}` : lam.modelo;
  fotografar(`lamina-${String(i + 1).padStart(2, "0")}-${sufixo}`, gerar(lam, { n: nLivro, total: totalLivros }), 1080, 1350);
});
if (plano.capaReels) fotografar("capa-reels", MODELOS["capa-reels"](plano.capaReels), 1080, 1920);

const marca = path.join(SAIDA, "_rascunho.txt");
const unicos = [...new Set(rascunho)];
if (unicos.length) {
  fs.writeFileSync(marca, unicos.join("\n") + "\n");
  console.log(`\nRASCUNHO — antes de publicar, resolva:\n  ${unicos.join("\n  ")}`);
} else if (fs.existsSync(marca)) fs.rmSync(marca);
console.log(`\nPronto. Agora: npm run post:conferir -- ${path.basename(pasta)}`);
