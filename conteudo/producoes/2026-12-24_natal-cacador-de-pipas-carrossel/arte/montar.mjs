// Monta as 8 lâminas (1080×1350) em colagem e exporta em PNG.
// Uso: node arte/montar.mjs [folha-de-contato.png]   (precisa do Playwright com Chromium)
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SAIDA = path.join(AQUI, "..", "laminas");

const C = { vinho: "#4A0E1A", bordo: "#7E1C27", musgo: "#3B4524", mostarda: "#DDA636", creme: "#F5E3BB" };

// Peças. t = texto solto; cartao = bloco de cor com texto; img = foto ou recorte.
const caixa = (x, y, w, h) => `left:${x}px;top:${y}px;${w ? `width:${w}px;` : ""}${h ? `height:${h}px;` : ""}`;
const t = (x, y, tam, cor, txt, extra = "") => `<div class="t" style="${caixa(x, y)}font-size:${tam}px;color:${cor};${extra}">${txt}</div>`;
const cartao = (x, y, w, h, fundo, cor, tam, txt, extra = "") => `<div class="cartao pano" style="${caixa(x, y, w, h)}--f:${fundo};color:${cor};font-size:${tam}px;${extra}"><span>${txt}</span></div>`;
const foto = (x, y, w, h, arq, pos = "center", extra = "") => `<div class="foto" style="${caixa(x, y, w, h)}background-image:url(imagens/${arq});background-position:${pos};${extra}"></div>`;
const recorte = (x, y, w, arq, extra = "") => `<img src="imagens/${arq}" style="${caixa(x, y, w)}${extra}">`;
const faixa = (x, y, w, h, f) => `<div class="pano" style="${caixa(x, y, w, h)}--f:${f}"></div>`;
const silhueta = (x, y, w, arq, forca, giro = 0) => `<img src="imagens/${arq}" style="${caixa(x, y, w)}filter:brightness(0);opacity:${forca};transform:rotate(${giro}deg)">`;
const arroba = (cor, lado = "left:64px") => `<div class="arroba" style="${lado};color:${cor}">@sebolinhas_</div>`;
// Livro deitado, de papel recortado: capa, miolo e lombada.
const livro = (x, y, w, h, f, giro = 0) => `<div class="livro" style="${caixa(x, y, w, h)}transform:rotate(${giro}deg)"><div class="pano" style="inset:0;--f:${f}"></div><i></i><b style="left:${w * 0.1}px"></b><b style="left:${w * 0.1 + 14}px"></b></div>`;
const capa = (x, y, w, giro) => `<div class="exemplar" style="${caixa(x, y, w, w * 1.484)}transform:rotate(${giro}deg)"></div>`;

const LAMINAS = [
  { fundo: C.mostarda, h: `
    ${livro(210, 1140, 520, 74, C.bordo, -1)}${livro(255, 1076, 430, 66, C.musgo, 1)}${livro(228, 1018, 470, 60, C.vinho, -0.6)}
    ${recorte(112, 338, 600, "arvore.png", "filter:drop-shadow(4px 8px 5px #0005)")}
    ${t(64, 56, 150, C.vinho, "o natal é")}${t(486, 172, 150, C.vinho, "uma época")}
    ${t(640, 312, 150, C.bordo, "mágica.")}
    ${t(736, 640, 104, C.vinho, "e eu<br>descobri<br>isso")}${t(560, 1188, 134, C.bordo, "num livro.")}${arroba(C.vinho)}` },
  { fundo: C.bordo, h: `${faixa(0, 0, 112, 1350, C.musgo)}
    ${foto(392, 110, 688, 930, "presentes.jpg", "60% 50%")}
    ${cartao(160, 640, 530, 470, C.musgo, C.creme, 82, "no natal, eu sempre ganhava livros. quem me dava presente")}
    ${cartao(500, 1050, 516, 200, C.mostarda, C.vinho, 82, "sabia o quanto eu amava ler.")}${arroba(C.creme, "left:160px")}` },
  { fundo: C.musgo, h: `
    ${silhueta(-120, -60, 520, "roseira.png", 0.42, -12)}${silhueta(700, -160, 560, "sorva.png", 0.42, 24)}${silhueta(-150, 760, 520, "sorva.png", 0.42, 16)}${silhueta(690, 760, 520, "roseira.png", 0.42, -8)}
    ${capa(120, 100, 520, -3)}
    ${cartao(440, 690, 580, 540, C.creme, C.bordo, 84, "num deles, ganhei <em>o caçador de pipas</em> de uma prima que eu sempre admirei muito.")}${arroba(C.creme)}` },
  { fundo: C.vinho, h: `${faixa(968, 0, 112, 1350, C.mostarda)}
    ${foto(0, 120, 900, 600, "leitora.jpg", "45% 50%")}
    ${cartao(80, 640, 660, 400, C.mostarda, C.vinho, 84, "eu tinha onze anos. era cedo para aquela história. foi uma leitura difícil,")}
    ${cartao(396, 1000, 540, 210, C.musgo, C.creme, 84, "que me mudou completamente.")}${arroba(C.creme, "left:80px")}` },
  { fundo: C.bordo, h: `
    ${silhueta(560, -130, 640, "roseira.png", 0.42, 14)}${silhueta(-200, 640, 600, "roseira.png", 0.42, -20)}
    ${recorte(110, 312, 652, "menino.png", "filter:drop-shadow(5px 9px 7px #0007)")}
    ${t(64, 62, 124, C.mostarda, "ali eu senti")}${t(470, 176, 124, C.mostarda, "uma dor")}
    ${t(700, 420, 100, C.creme, "que a<br>minha<br>realidade")}
    <div class="pano" style="${caixa(0, 1130, 1080, 220)}--f:${C.vinho}"></div>
    ${t(64, 1150, 104, C.mostarda, "nunca tinha me mostrado.")}${arroba(C.creme)}` },
  { fundo: C.mostarda, h: `${faixa(0, 0, 1080, 210, C.musgo)}
    ${foto(90, 100, 640, 960, "bazar.jpg", "50% 40%")}
    ${cartao(470, 610, 550, 480, C.bordo, C.creme, 88, "outro lugar, outra cultura, outra família. descobri que o mundo")}
    ${cartao(240, 1070, 640, 144, C.vinho, C.mostarda, 88, "pode se expandir.")}
    <svg style="left:690px;top:40px" width="390" height="520" viewBox="0 0 390 520"><path d="M196,250 C150,360 60,330 20,500" fill="none" stroke="${C.vinho}" stroke-width="4"/><g filter="drop-shadow(4px 7px 4px #0006)"><path d="M250,60 L330,170 L196,250 L140,130 Z" fill="${C.bordo}"/><path d="M250,60 L140,130 L228,158 Z" fill="${C.creme}"/><path d="M196,250 L330,170 L228,158 Z" fill="${C.vinho}"/></g></svg>${arroba(C.vinho)}` },
  { fundo: C.musgo, h: `
    ${recorte(376, 388, 780, "maos.png", "filter:drop-shadow(5px 9px 7px #0007)")}
    ${recorte(-70, 560, 470, "roseira.png", "transform:rotate(-14deg);filter:drop-shadow(4px 7px 5px #0006)")}
    ${t(64, 62, 104, C.creme, "também descobri que<br>as pessoas mudam,")}
    ${t(64, 290, 104, C.mostarda, "amadurecem,")}${t(64, 392, 104, C.mostarda, "se arrependem.")}
    ${cartao(340, 920, 700, 340, C.bordo, C.creme, 100, "e que o amor,<br>às vezes, <em>transcende.</em>")}${arroba(C.creme)}` },
  { fundo: C.vinho, h: `
    ${recorte(-120, -110, 620, "pinheiro.png", "transform:rotate(-24deg);filter:drop-shadow(4px 7px 5px #0007)")}
    ${recorte(640, 560, 560, "sorva.png", "transform:rotate(28deg);filter:drop-shadow(4px 7px 5px #0007)")}
    ${capa(560, 90, 400, 4)}
    ${cartao(84, 560, 620, 490, C.creme, C.vinho, 92, "natal, para mim,<br>é isso: compartilhar lembranças.<br><em>e ganhar livros.</em>")}
    ${cartao(330, 1050, 660, 190, C.mostarda, C.vinho, 76, "e você, qual livro marcou um natal seu?")}${arroba(C.creme, "left:84px")}` },
];

const pagina = (l) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Titulo;src:url(fontes/instrument-serif-latin-400-normal.woff2)}@font-face{font-family:Mao;src:url(fontes/caveat-latin-700-normal.woff2)}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Titulo;letter-spacing:-.025em}
body>*,.livro>*{position:absolute}.pano{background:url(imagens/tecido.png) 0 0/1080px 1350px,var(--f);background-blend-mode:soft-light}
.t{line-height:.86;white-space:nowrap;-webkit-text-stroke:.018em currentColor}
.cartao{display:flex;align-items:center;padding:30px 36px 38px;line-height:.94;box-shadow:3px 6px 14px #0005;-webkit-text-stroke:.008em currentColor}em{font-style:normal;color:${C.bordo}}
.foto{background-size:cover;box-shadow:3px 6px 14px #0004}.foto::after{content:"";position:absolute;inset:0;background:url(imagens/tecido.png) 0 0/1080px 1350px;mix-blend-mode:soft-light;opacity:.6}
.exemplar{background:url(imagens/capa-livro.jpg) center/cover;border-radius:3px 6px 6px 3px;box-shadow:inset 9px 0 9px -5px #0006,7px 4px 0 -1px #efe2c4,11px 7px 0 -1px #cdb98d,16px 20px 26px #0009}
.livro{filter:drop-shadow(3px 6px 4px #0005)}.livro i{right:-4px;top:9px;bottom:9px;width:34px;background:repeating-linear-gradient(${C.creme} 0 4px,#cdb98d 4px 6px);border-radius:16px 0 0 16px}.livro b{top:0;bottom:0;width:5px;background:${C.mostarda}}
.arroba{bottom:46px;font:700 42px Mao;letter-spacing:0}</style>
<body class="pano" style="--f:${l.fundo}">${l.h.replace(/<em>/g, l.fundo === C.musgo && /transcende/.test(l.h) ? `<em style="color:${C.mostarda}">` : "<em>")}`;

const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
fs.mkdirSync(SAIDA, { recursive: true });
const tmp = path.join(AQUI, "_tmp.html");
for (const [i, l] of LAMINAS.entries()) {
  fs.writeFileSync(tmp, pagina(l));
  await p.goto(pathToFileURL(tmp).href);
  await p.evaluate(() => document.fonts.ready);
  const erros = await p.evaluate(() => [
    ...[...document.querySelectorAll(".cartao")].filter((c) => c.scrollHeight > c.clientHeight + 1 || c.firstChild.offsetWidth > c.clientWidth - 70 || c.firstChild.offsetHeight > c.clientHeight - 40).map((c) => "cartão cheio: " + c.innerText.slice(0, 30)),
    ...[...document.querySelectorAll(".t")].filter((e) => { const r = e.getBoundingClientRect(); return r.right > 1040 || r.left < 40; }).map((e) => "texto na borda: " + e.innerText),
  ]);
  console.log(i + 1, erros.length ? erros : "ok");
  await p.screenshot({ path: path.join(SAIDA, `lamina-0${i + 1}.png`) });
}
fs.unlinkSync(tmp);
if (process.argv[2]) {
  await p.setViewportSize({ width: 1960, height: 1240 });
  await p.setContent(`<body style="margin:8px;background:#fff;display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${LAMINAS.map((_, i) => `<img style="width:100%" src="data:image/png;base64,${fs.readFileSync(path.join(SAIDA, `lamina-0${i + 1}.png`)).toString("base64")}">`).join("")}`);
  await p.waitForTimeout(600);
  await p.screenshot({ path: process.argv[2] });
}
await b.close();
