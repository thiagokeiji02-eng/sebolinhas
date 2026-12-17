// Monta as 7 lâminas (1080×1350) e as 5 capas com texto a partir das ilustrações em ./ilustracoes.
// Uso (na pasta do projeto): node conteudo/producoes/2026-12-19_presentes-natal-carrossel/arte/montar.mjs
// Para trocar preços: edite PRECOS abaixo e rode de novo.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const SAIDA = join(AQUI, "..", "laminas");
const CAPAS = join(AQUI, "..", "capas");
const TEMP = join(AQUI, "_html");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";

// Preencha quando definir (ex.: "R$ 24,90"). Enquanto vazio, aparece [R$ XX,XX].
const PRECOS = { L048: "", L049: "", L018: "", L052: "", MUL: "" };

const LIVROS = [
  { id: "L048", n: "01", titulo: "Extraordinário", autor: "R. J. Palacio", ilu: "extraordinario.png",
    capaFundo: "#EEF1EE", capaTinta: "#1C2B22",
    ideal: "crianças a partir de 10 anos e famílias que gostam de ler juntas",
    frase: "Uma história sobre gentileza e coragem que a família inteira vai querer comentar no jantar.",
    estado: "Estado: Bom" },
  { id: "L049", n: "02", titulo: "A Menina que Roubava Livros", autor: "Markus Zusak", ilu: "menina.png",
    capaFundo: "#1C2B22", capaTinta: "#EEF1EE",
    ideal: "quem ama histórias que emocionam e ficam na memória",
    frase: "Narrado pela própria Morte, é o presente certo para quem acredita que as palavras salvam.",
    estado: "Estado: Bom" },
  { id: "L018", n: "03", titulo: "As Crônicas de Nárnia", autor: "C. S. Lewis", ilu: "narnia.png",
    capaFundo: "#DDEBD8", capaTinta: "#1C2B22",
    ideal: "leitores de 8 a 80 anos que ainda procuram portas secretas",
    frase: "Um guarda-roupa, um inverno sem fim e um mundo inteiro para atravessar nas férias.",
    estado: "Estado: Bom" },
  { id: "L052", n: "04", titulo: "A Invenção de Hugo Cabret", autor: "Brian Selznick", ilu: "hugo.png",
    capaFundo: "#2E4744", capaTinta: "#EEF1EE",
    ideal: "crianças curiosas e adultos apaixonados por cinema",
    frase: "Contado em palavras e em centenas de desenhos, é um mistério em Paris para ler como quem assiste a um filme.",
    estado: "Estado: Bom" },
  { id: "MUL", n: "05", titulo: "Mulherzinhas", autor: "Louisa May Alcott", ilu: "mulherzinhas.png",
    capaFundo: "#F6E8DC", capaTinta: "#8E4F26",
    ideal: "irmãs, mães, filhas e amigas que são família",
    frase: "Quatro irmãs, um inverno apertado e um clássico que começa no Natal e atravessa gerações.",
    estado: "Estado: A confirmar" },
];

const preco = (id) => PRECOS[id]?.trim() || "[R$ XX,XX]";
const ilu = (l) => pathToFileURL(join(AQUI, "ilustracoes", l.ilu)).href;

const FONTES = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&family=Fraunces:opsz,wght,SOFT@9..144,500,100&display=block" rel="stylesheet">`;

const BASE = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{background:#EEF1EE;color:#1C2B22;font-family:"DM Sans",sans-serif;-webkit-font-smoothing:antialiased}
.f{font-family:"Fraunces",serif;font-weight:500;font-variation-settings:"SOFT" 100}
.topo{position:absolute;top:56px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center;font-size:26px;letter-spacing:.02em;color:rgba(28,43,34,.62)}
.marca{font-weight:600;color:#2F6B2B}
.capa{position:relative;overflow:hidden;border-radius:10px;box-shadow:0 2px 4px rgba(28,43,34,.08),0 18px 40px -12px rgba(28,43,34,.28)}
.capa img{position:absolute;left:9%;right:9%;top:25%;bottom:12%;width:82%;height:63%;object-fit:cover;border-radius:6px}
.capa .ct{position:absolute;left:8%;right:8%;top:4%;height:20%;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.04}
.capa .ca{position:absolute;left:8%;right:8%;bottom:4.5%;text-align:center;font-weight:500;letter-spacing:.1em;text-transform:uppercase}
.pilula{display:inline-flex;align-items:center;height:56px;padding:0 26px;border-radius:999px;font-size:26px;font-weight:500;white-space:nowrap}
`;

function capaHtml(l, largura) {
  const alt = Math.round(largura * 1.5);
  const tt = Math.round(largura * (l.titulo.length > 18 ? 0.105 : 0.13));
  const ta = Math.round(largura * 0.048);
  return `<div class="capa" style="width:${largura}px;height:${alt}px;background:${l.capaFundo}">
  <img src="${ilu(l)}" alt="">
  <div class="ct f" style="font-size:${tt}px;color:${l.capaTinta}">${l.titulo}</div>
  <div class="ca" style="font-size:${ta}px;color:${l.capaTinta}">${l.autor}</div>
</div>`;
}

const pagina = (css, corpo) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">${FONTES}
<style>${BASE}${css}</style></head><body>${corpo}</body></html>`;

function laminaCapa() {
  // Alternados: os de cima mostram o título; os de baixo ficam por cima e também mostram o deles.
  const pos = [
    { x: 22, y: 575, r: -3 }, { x: 214, y: 715, r: 2 }, { x: 405, y: 575, r: -1 },
    { x: 596, y: 715, r: -2 }, { x: 788, y: 575, r: 3 },
  ];
  const leque = LIVROS.map((l, i) =>
    `<div style="position:absolute;left:${pos[i].x}px;top:${pos[i].y}px;transform:rotate(${pos[i].r}deg);z-index:${i % 2 ? 6 : 2}">${capaHtml(l, 270)}</div>`).join("");
  return pagina(`
    h1{position:absolute;top:150px;left:72px;right:72px;font-size:92px;line-height:1.02;letter-spacing:-.01em}
    .sub{position:absolute;top:392px;left:72px;right:60px;font-size:34px;line-height:1.35;color:rgba(28,43,34,.75)}
    .fita{position:absolute;top:470px;left:72px;display:flex;gap:14px;align-items:center;font-size:24px;font-weight:600;color:#8E4F26;letter-spacing:.12em;text-transform:uppercase}
    .fita i{display:block;width:44px;height:3px;background:#C2783F;border-radius:999px}
    .arraste{position:absolute;bottom:64px;right:72px;font-size:28px;font-weight:500;color:#2F6B2B}
    .rod{position:absolute;bottom:64px;left:72px;font-size:26px;color:rgba(28,43,34,.62)}
  `, `<div class="topo"><span class="marca">sebolinhas</span><span>Especial de Natal</span></div>
  <h1 class="f">5 livros para dar de presente neste Natal</h1>
  <p class="sub">Histórias atemporais garimpadas no acervo da sebolinhas</p>
  <div class="fita"><i></i>Exemplares únicos</div>
  ${leque}
  <div class="rod">@sebolinhas_</div>
  <div class="arraste">Arraste para o lado →</div>`);
}

function laminaLivro(l) {
  return pagina(`
    .area{position:absolute;top:118px;left:0;right:0;display:flex;justify-content:center}
    .cartao{position:absolute;left:56px;right:56px;bottom:56px;background:#fff;border-radius:16px;padding:44px 52px 40px}
    h2{font-size:${l.titulo.length > 22 ? 58 : 66}px;line-height:1.05;letter-spacing:-.005em}
    .autor{margin-top:10px;font-size:30px;color:rgba(28,43,34,.7)}
    .ideal{margin-top:26px;display:inline-block;background:#DDEBD8;color:#24521F;border-radius:10px;padding:12px 18px;font-size:25px;line-height:1.35}
    .ideal b{font-weight:600}
    .frase{margin-top:22px;font-size:31px;line-height:1.38}
    .rod{margin-top:30px;display:flex;gap:14px;align-items:center}
    .estado{border:2px solid #DDEBD8;color:#2F6B2B}
    .preco{background:#F6E8DC;color:#8E4F26;font-weight:600}
    .unico{margin-left:auto;font-size:24px;color:#8E4F26;display:flex;align-items:center;gap:10px}
    .unico i{width:10px;height:10px;border-radius:999px;background:#C2783F}
  `, `<div class="topo"><span class="marca">sebolinhas</span><span>${l.n}/05</span></div>
  <div class="area">${capaHtml(l, 420)}</div>
  <div class="cartao">
    <h2 class="f">${l.titulo}</h2>
    <p class="autor">${l.autor}</p>
    <p class="ideal"><b>Ideal para:</b> ${l.ideal}</p>
    <p class="frase">${l.frase}</p>
    <div class="rod"><span class="pilula estado">${l.estado}</span><span class="pilula preco">${preco(l.id)}</span><span class="unico"><i></i>Exemplar único</span></div>
  </div>`);
}

function laminaFim() {
  const mini = LIVROS.map((l, i) =>
    `<div style="position:absolute;left:${120 + i * 170}px;top:200px;transform:rotate(${(i - 2) * 3}deg)">${capaHtml(l, 160)}</div>`).join("");
  return pagina(`
    .cartao{position:absolute;left:56px;right:56px;top:520px;bottom:56px;background:#fff;border-radius:16px;padding:60px 60px}
    h2{font-size:74px;line-height:1.04}
    .txt{margin-top:30px;font-size:33px;line-height:1.42;color:rgba(28,43,34,.85)}
    .cta{margin-top:40px;background:#2F6B2B;color:#fff;border-radius:16px;padding:30px 34px;font-size:32px;line-height:1.38;font-weight:500}
    .cta b{background:#F6E8DC;color:#8E4F26;border-radius:999px;padding:2px 16px;font-weight:600}
    .arroba{position:absolute;left:60px;bottom:52px;font-size:30px;font-weight:600;color:#2F6B2B}
  `, `<div class="topo"><span class="marca">sebolinhas</span><span>Especial de Natal</span></div>
  ${mini}
  <div class="cartao">
    <h2 class="f">Presente com história e exemplar único</h2>
    <p class="txt">Aqui é sebo: de cada título, existe só 1 exemplar no acervo. Quando alguém leva, ele sai da estante.</p>
    <p class="cta">Chame no WhatsApp pelo link da bio ou comente <b>NATAL</b> para reservar antes que acabe.</p>
    <div class="arroba">@sebolinhas_</div>
  </div>`);
}

function capaSozinha(l) {
  return `<!doctype html><html><head><meta charset="utf-8">${FONTES}<style>${BASE}
  html,body{width:800px;height:1200px;background:${l.capaFundo}} .capa{box-shadow:none;border-radius:0}</style></head>
  <body>${capaHtml(l, 800)}</body></html>`;
}

function fotografar(nome, html, w, h, pasta) {
  const arq = join(TEMP, `${nome}.html`);
  writeFileSync(arq, html);
  const png = join(pasta, `${nome}.png`);
  execFileSync(CHROME, [
    "--headless=new", "--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11",
    "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=8000",
    "--allow-file-access-from-files", `--window-size=${w},${h}`, `--screenshot=${png}`, pathToFileURL(arq).href,
  ], { stdio: "ignore" });
  console.log("SALVO:", png);
}

for (const p of [SAIDA, CAPAS, TEMP]) mkdirSync(p, { recursive: true });
for (const l of LIVROS) if (!existsSync(join(AQUI, "ilustracoes", l.ilu))) console.warn("FALTA ilustração:", l.ilu);

fotografar("lamina-01-capa", laminaCapa(), 1080, 1350, SAIDA);
LIVROS.forEach((l, i) => fotografar(`lamina-0${i + 2}-${l.id.toLowerCase()}`, laminaLivro(l), 1080, 1350, SAIDA));
fotografar("lamina-07-fechamento", laminaFim(), 1080, 1350, SAIDA);
LIVROS.forEach((l) => fotografar(`capa-${l.id.toLowerCase()}`, capaSozinha(l), 800, 1200, CAPAS));
