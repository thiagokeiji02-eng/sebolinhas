// Monta as 9 lâminas (1080×1350) em colagem e exporta em PNG.
// Uso: node arte/montar.mjs [folha-de-contato.png]   (precisa do Playwright com Chromium)
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SAIDA = path.join(AQUI, "..", "laminas");

const C = { vinho: "#4A0E1A", bordo: "#7E1C27", musgo: "#3B4524", mostarda: "#DDA636", creme: "#F5E3BB", pinho: "#1F4A33", azul: "#2C5AA0", vermelho: "#C8242F" };

// Peças. t = texto solto; cartao = bloco de cor com texto; img = foto ou recorte.
const caixa = (x, y, w, h) => `left:${x}px;top:${y}px;${w ? `width:${w}px;` : ""}${h ? `height:${h}px;` : ""}`;
const t = (x, y, tam, cor, txt, extra = "") => `<div class="t" style="${caixa(x, y)}font-size:${tam}px;color:${cor};${extra}">${txt}</div>`;
const cartao = (x, y, w, h, fundo, cor, tam, txt, extra = "") => `<div class="cartao pano" style="${caixa(x, y, w, h)}--f:${fundo};color:${cor};font-size:${tam}px;${extra}"><span>${txt}</span></div>`;
const recorte = (x, y, w, arq, extra = "") => `<img src="imagens/${arq}" style="${caixa(x, y, w)}${extra}">`;
const faixa = (x, y, w, h, f) => `<div class="pano" style="${caixa(x, y, w, h)}--f:${f}"></div>`;
const arroba = (cor, lado = "left:64px") => `<div class="arroba" style="${lado};color:${cor}">@sebolinhas_</div>`;
// Livro deitado, de papel recortado: capa, miolo e lombada.
const livro = (x, y, w, h, f, giro = 0) => `<div class="livro" style="${caixa(x, y, w, h)}transform:rotate(${giro}deg)"><div class="pano" style="inset:0;--f:${f}"></div><i></i><b style="left:${w * 0.1}px"></b><b style="left:${w * 0.1 + 14}px"></b></div>`;
const capa = (x, y, w, giro) => `<div class="exemplar" style="${caixa(x, y, w, w * 1.484)}transform:rotate(${giro}deg)"></div>`;

// Papel recortado: formas lisas com textura de papel e sombra leve.
const forma = (x, y, w, h, cor, corte, giro = 0) => `<div style="${caixa(x, y, w, h)}filter:drop-shadow(2px 5px 3px #0004);transform:rotate(${giro}deg)"><div class="pano" style="position:absolute;inset:0;--f:${cor};clip-path:${corte}"></div></div>`;
const circulo = (x, y, d, cor) => forma(x, y, d, d, cor, "ellipse(49% 47% at 50% 50%)", 12);
const tracejado = (x, y, d, cor) => `<svg style="${caixa(x, y, d, d)}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="none" stroke="${cor}" stroke-width="${330 / d}" stroke-dasharray="${1100 / d} ${900 / d}"/></svg>`;
const fio = (d, cor = C.creme) => `<svg style="left:0;top:0" width="1080" height="1350"><path d="${d}" fill="none" stroke="${cor}" stroke-width="4"/></svg>`;
// Árvore de três recortes, estrela riscada e bolinhas de papel. Largura w; altura = 1,3 w.
function arvore(x, y, w) {
  const u = w / 400, f = (a, b, c, d, corte, g) => forma(x + a * u, y + b * u, c * u, d * u, C.pinho, corte, g);
  const pontos = [[196, 118, C.vermelho], [232, 172, C.mostarda], [160, 190, C.azul], [208, 236, C.creme], [262, 232, "#4FA54A"], [140, 250, C.mostarda],
    [176, 312, C.vermelho], [240, 322, C.azul], [118, 334, C.creme], [290, 336, C.mostarda],
    [92, 432, C.mostarda], [160, 412, "#4FA54A"], [218, 440, C.vermelho], [282, 418, C.creme], [326, 446, C.azul]];
  const raios = [0, 60, 120].map((g) => `<line x1="0" y1="-27" x2="0" y2="27" transform="rotate(${g})"/>`).join("");
  return `<div style="${caixa(x + 168 * u, y + 455 * u, 66 * u, 75 * u)}background:url(imagens/pagina-b.png) center/${330 * u}px;filter:drop-shadow(2px 4px 3px #0004)"></div>`
    + f(10, 345, 380, 125, "polygon(18% 0,83% 2%,100% 98%,0 100%)", -1) + f(48, 235, 304, 130, "polygon(22% 0,80% 0,100% 97%,0 100%)", 1.2) + f(92, 50, 216, 220, "polygon(50% 0,100% 98%,0 100%)", -0.6)
    + pontos.map(([a, b, c]) => `<div style="${caixa(x + (a - 9) * u, y + (b - 9) * u, 19 * u, 19 * u)}border-radius:50%;background:${c}"></div>`).join("")
    + `<svg style="${caixa(x + 165 * u, y + 14 * u, 70 * u, 70 * u)}" viewBox="-35 -35 70 70"><g stroke="${C.vermelho}" stroke-width="8">${raios}</g></svg>`;
}

// Presente de papel recortado: caixa com bolinhas, tampa, fita e laço.
function presente(x, y, w) {
  const u = w / 400, f = (a, b, c, d, cor, corte = "none", g = 0) => forma(x + a * u, y + b * u, c * u, d * u, cor, corte, g);
  const bolas = [[70, 250], [130, 300], [66, 360], [128, 410], [70, 462], [270, 256], [334, 300], [274, 356], [332, 408], [272, 462]];
  return f(22, 200, 356, 320, C.vermelho, "polygon(0 0,100% 0,98% 100%,1.5% 99%)")
    + bolas.map(([a, b]) => `<div style="${caixa(x + (a - 11) * u, y + (b - 11) * u, 23 * u, 23 * u)}border-radius:50%;background:${C.creme}"></div>`).join("")
    + f(172, 200, 58, 320, C.mostarda) + f(0, 140, 400, 84, "#A81C27", "polygon(0 3%,100% 0,99.5% 97%,.5% 100%)", -0.5) + f(172, 139, 58, 86, C.mostarda)
    + f(52, 30, 156, 122, C.mostarda, "polygon(100% 88%,62% 100%,10% 84%,0 40%,16% 6%,46% 0,78% 34%)") + f(192, 30, 156, 122, C.mostarda, "polygon(0 88%,38% 100%,90% 84%,100% 40%,84% 6%,54% 0,22% 34%)")
    + f(92, 66, 78, 54, C.bordo, "polygon(100% 78%,40% 96%,4% 66%,10% 20%,46% 4%)") + f(230, 66, 78, 54, C.bordo, "polygon(0 78%,60% 96%,96% 66%,90% 20%,54% 4%)")
    + f(172, 94, 58, 58, C.creme, "polygon(8% 4%,94% 0,100% 94%,2% 100%)", 3);
}

// Livro aberto de papel recortado: capa, folhas e páginas impressas. Largura w; altura = 0,62 w.
function livroAberto(x, y, w, cor) {
  const u = w / 600, f = (a, b, c, d, k, corte) => forma(x + a * u, y + b * u, c * u, d * u, k, corte);
  const E = "polygon(3% 9%,22% 1%,48% 0,74% 4%,100% 15%,100% 100%,74% 90%,48% 87%,22% 89%,0 97%)", D = "polygon(0 15%,26% 4%,52% 0,78% 1%,97% 9%,100% 97%,78% 89%,52% 87%,26% 90%,0 100%)";
  const pagina = (a, corte, dx) => `<div style="${caixa(x + a * u, y + 14 * u, 272 * u, 326 * u)}filter:drop-shadow(1px 3px 2px #0003)"><div style="position:absolute;inset:0;clip-path:${corte};background:linear-gradient(${dx > 0 ? 90 : 270}deg,#0000 78%,#5a3a1a55),url(imagens/folha-livro.jpg) center/cover"></div></div>`;
  return f(0, 34, 600, 330, cor, "polygon(1% 5%,49% 12%,51% 12%,99% 5%,100% 96%,52% 100%,48% 100%,0 96%)")
    + f(18, 26, 282, 326, "#D9C08C", E) + f(300, 26, 282, 326, "#D9C08C", D) + pagina(28, E, 1) + pagina(300, D, -1);
}
// Logo provisório da marca (mesmo desenho de src/components/Logo.tsx, versão para fundo claro): o símbolo no lugar do "i".
const logo = (y, tam) => `<div style="left:0;right:0;top:${y}px;text-align:center;font:700 ${tam}px/1 Logo;letter-spacing:-.01em;color:#1C2B22;white-space:nowrap">sebol<svg viewBox="-4 -6 58 113" style="display:inline-block;width:.58em;height:1.13em;vertical-align:-.07em"><g fill="none" stroke="#2F6B2B" stroke-width="8" stroke-linecap="round"><path d="M25 4 V92"/><path d="M22.5 90 C20 66 14 42 7 18"/><path d="M27.5 90 C30 66 36 42 43 18"/></g><path d="M1 88.5 Q13 87 25 95 Q37 87 49 88.5 Q50.5 88.7 50.5 90.2 V98 Q50.5 99.4 49 99.4 Q37 99 25 106 Q13 99 1 99.4 Q-0.5 99.4 -0.5 98 V90.2 Q-0.5 88.7 1 88.5 Z" fill="#1C2B22"/></svg>nhas</div>`;

// Criança de papel recortado: gorro de Natal, livro aberto numa mão, a outra coçando a cabeça.
function crianca(x, y, w) {
  const PELE = "#C88C5E", CABELO = "#3B2016", AZUL = "#2F5E8C";
  const p = (d, cor, extra = "") => `<g filter="url(#sb)"><path d="${d}" fill="${cor}" ${extra}/><path d="${d}" fill="url(#pn)" style="mix-blend-mode:soft-light"/></g>`;
  const linha = (d, cor, e = 6) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const interroga = (a, b, tam, cor, g) => `<g transform="translate(${a} ${b}) rotate(${g})" filter="url(#sb)"><text font-family="Titulo" font-size="${tam}" fill="${cor}" stroke="${cor}" stroke-width="${tam * 0.035}" text-anchor="middle">?</text></g>`;
  return `<svg style="${caixa(x, y, w, w)}overflow:visible" viewBox="0 0 700 700"><defs><filter id="sb" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="5" stdDeviation="3" flood-opacity=".32"/></filter><pattern id="pn" width="1080" height="1350" patternUnits="userSpaceOnUse"><image href="imagens/tecido.png" width="1080" height="1350"/></pattern></defs>
  ${p("M232,184 C206,250 214,330 246,368 L462,366 C492,322 496,246 468,184 Z", CABELO)}
  ${p("M322,330 L380,330 L386,400 L316,400 Z", "#B1774B")}
  ${p("M214,700 L226,470 C232,410 278,384 318,380 C334,400 368,400 384,380 C426,384 470,408 478,468 L492,700 Z", C.pinho)}
  ${[[300, 440], [360, 452], [420, 436], [268, 500]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="9" fill="${[C.mostarda, C.creme, C.vermelho][i % 3]}"/>`).join("")}
  ${p("M244,206 C240,130 458,128 458,206 C464,292 416,350 351,350 C286,350 238,292 244,206 Z", PELE)}
  ${p("M236,216 C232,150 286,118 352,118 C420,118 470,150 466,216 C446,206 430,190 418,172 C384,198 288,204 262,186 C258,200 248,210 236,216 Z", CABELO)}
  ${p("M242,146 C262,58 338,8 420,26 C486,40 528,92 536,156 L506,164 C492,132 470,112 446,104 C456,120 460,134 462,150 Z", C.vermelho)}
  ${p("M226,150 C290,120 412,118 478,148 C486,160 484,178 474,186 C412,160 292,162 232,188 C220,180 218,162 226,150 Z", "#FBF3DF")}
  ${p("M494,170 C494,146 548,144 550,172 C552,200 496,202 494,170 Z", "#FBF3DF")}
  <circle cx="284" cy="284" r="19" fill="#D9694F" opacity=".45"/><circle cx="418" cy="284" r="19" fill="#D9694F" opacity=".45"/>
  <ellipse cx="308" cy="246" rx="17" ry="19" fill="#FFF9EC"/><ellipse cx="396" cy="246" rx="17" ry="19" fill="#FFF9EC"/><circle cx="314" cy="239" r="10" fill="#22130D"/><circle cx="402" cy="239" r="10" fill="#22130D"/>
  ${linha("M286,216 Q306,206 328,216", CABELO, 8)}${linha("M376,206 Q398,188 420,202", CABELO, 8)}${linha("M348,262 Q342,276 354,278", "#9A5F38", 5)}${linha("M330,314 Q342,302 354,311 T378,307", "#7A2A1E", 6)}
  ${p("M440,420 C486,414 520,440 540,462 L556,330 L604,338 C604,420 596,500 566,520 C532,536 470,520 446,500 Z", "#23563B")}
  ${p("M554,342 C540,312 512,292 478,270 C466,260 474,246 490,252 L520,266 C508,250 500,238 510,232 C522,226 540,250 556,266 C590,286 606,312 606,344 Z", PELE)}
  ${p("M112,470 L236,496 L236,662 L108,634 Z", AZUL)}${p("M360,468 L236,496 L236,662 L366,632 Z", "#28527B")}
  ${p("M122,458 L236,484 L236,498 L112,472 Z", "#FBF3DF")}${p("M350,456 L236,484 L236,498 L360,470 Z", "#F1E2BD")}
  <g transform="translate(300 566) rotate(12)"><path d="M0,-36 L26,-4 L0,40 L-26,-4 Z" fill="${C.mostarda}"/><path d="M0,-36 L-26,-4 L0,-4 Z" fill="${C.creme}"/><path d="M0,40 C10,54 -8,62 4,76" fill="none" stroke="${C.creme}" stroke-width="3"/></g>
  ${p("M218,470 C176,486 150,540 152,592 C176,622 214,612 226,590 C232,560 244,540 262,530 Z", "#23563B")}
  ${p("M150,584 C136,604 142,632 164,640 C190,648 222,634 224,612 C226,596 214,588 200,586 Z", PELE)}
  ${interroga(640, 220, 300, C.mostarda, 9)}
  </svg>`;
}

const LAMINAS = [
  { fundo: C.mostarda, h: `
    ${circulo(286, 430, 430, "#F0C76A")}${recorte(96, 372, 300, "pagina-a.png", "transform:rotate(-5deg);filter:drop-shadow(2px 5px 4px #0003)")}
    ${tracejado(40, 560, 440, C.bordo)}
    ${livro(180, 1140, 520, 74, C.bordo, -1)}${livro(225, 1076, 430, 66, C.musgo, 1)}${livro(198, 1018, 470, 60, C.vinho, -0.6)}
    ${arvore(170, 344, 510)}
    ${t(64, 56, 150, C.vinho, "o natal é")}${t(486, 172, 150, C.vinho, "uma época")}
    ${t(640, 312, 150, C.bordo, "mágica.")}
    ${t(736, 640, 104, C.vinho, "e eu<br>descobri<br>isso")}${t(560, 1188, 134, C.bordo, "num livro.")}${arroba(C.vinho)}` },
  { fundo: C.bordo, h: `${faixa(0, 0, 112, 1350, C.musgo)}
    ${circulo(430, 90, 590, C.vinho)}${recorte(230, 130, 330, "pagina-a.png", "transform:rotate(-7deg);filter:drop-shadow(2px 5px 4px #0005)")}
    ${presente(500, 150, 440)}
    ${cartao(160, 640, 530, 470, C.musgo, C.creme, 82, "no natal, eu sempre ganhava livros. quem me dava presente")}
    ${cartao(500, 1050, 516, 200, C.mostarda, C.vinho, 82, "sabia o quanto eu amava ler.")}${arroba(C.creme, "left:160px")}` },
  { fundo: C.musgo, h: `
    ${circulo(470, 60, 500, C.mostarda)}
    ${capa(120, 100, 520, -3)}
    ${cartao(440, 690, 580, 540, C.creme, C.bordo, 84, "num deles, ganhei o caçador de pipas de uma prima que eu sempre admirei muito.")}${arroba(C.creme)}` },
  { fundo: C.vinho, h: `${faixa(968, 0, 112, 1350, C.mostarda)}
    ${circulo(190, 50, 560, C.bordo)}
    ${crianca(150, 40, 640)}
    ${cartao(80, 640, 660, 400, C.mostarda, C.vinho, 84, "eu tinha onze anos. era cedo para aquela história. foi uma leitura difícil,")}
    ${cartao(396, 1000, 540, 210, C.musgo, C.creme, 84, "que me mudou completamente.")}${arroba(C.creme, "left:80px")}` },
  { fundo: C.mostarda, h: `
    ${circulo(70, 400, 600, C.vinho)}${livroAberto(50, 720, 610, C.bordo)}
    ${fio("M352,300 V430", C.vinho)}${forma(296, 284, 112, 36, C.bordo, "polygon(0 0,3% 25%,0 50%,3% 75%,0 100%,100% 100%,97% 75%,100% 50%,97% 25%,100% 0)", -5)}${recorte(217, 412, 270, "bola-dourada.png", "filter:drop-shadow(4px 10px 8px #0007)")}
    ${t(64, 62, 124, C.vinho, "ali eu senti")}${t(470, 176, 124, C.bordo, "uma dor")}
    ${t(706, 440, 100, C.vinho, "que a<br>minha<br>realidade")}
    <div class="pano" style="${caixa(0, 1130, 1080, 220)}--f:${C.vinho}"></div>
    ${t(64, 1150, 104, C.mostarda, "nunca tinha me mostrado.")}${arroba(C.creme)}` },
  { fundo: C.bordo, h: `${faixa(0, 0, 1080, 210, C.musgo)}
    <svg style="left:0;top:0" width="1080" height="1350"><path d="M886,290 C840,420 640,540 180,440" fill="none" stroke="${C.creme}" stroke-width="4"/><g filter="drop-shadow(4px 7px 4px #0006)"><path d="M940,100 L1020,210 L886,290 L830,170 Z" fill="${C.mostarda}"/><path d="M940,100 L830,170 L918,198 Z" fill="${C.creme}"/><path d="M886,290 L1020,210 L918,198 Z" fill="${C.vinho}"/></g></svg>
    ${recorte(60, 90, 640, "guirlanda.png", "filter:drop-shadow(4px 9px 8px #0005)")}
    ${cartao(470, 610, 550, 480, C.mostarda, C.vinho, 88, "outro lugar, outra cultura, outra família. descobri que o mundo")}
    ${cartao(240, 1070, 640, 144, C.vinho, C.mostarda, 88, "pode se expandir.")}
    ${arroba(C.creme)}` },
  { fundo: C.musgo, h: `
    ${circulo(520, 400, 520, "#2A3319")}${fio("M930,0 V330 M930,330 L716,560 M930,330 L890,470")}
    ${recorte(560, 536, 320, "bola-dourada.png", "transform:rotate(5deg);filter:drop-shadow(4px 10px 8px #0007)")}
    ${recorte(742, 446, 300, "bola-vermelha.png", "transform:rotate(-4deg);filter:drop-shadow(4px 10px 8px #0007)")}
    ${recorte(70, 620, 330, "pagina-a.png", "transform:rotate(-6deg);filter:drop-shadow(2px 5px 4px #0005)")}
    ${t(64, 62, 104, C.creme, "também descobri que<br>as pessoas mudam,")}
    ${t(64, 290, 104, C.mostarda, "amadurecem,")}${t(64, 392, 104, C.mostarda, "se arrependem.")}
    ${cartao(300, 900, 700, 330, C.bordo, C.creme, 100, "e que o amor,<br>às vezes, <em>transcende.</em>")}${arroba(C.creme)}` },
  { fundo: C.vinho, h: `
    ${circulo(420, 60, 560, C.bordo)}
    ${arvore(84, 54, 400)}${capa(560, 90, 400, 4)}
    ${cartao(84, 610, 690, 560, C.creme, C.vinho, 100, "natal, para mim,<br>é isso: compartilhar lembranças.<br><em>e ganhar livros.</em>")}${arroba(C.creme, "left:84px")}` },
  { fundo: C.mostarda, h: `
    ${circulo(210, 60, 660, C.vinho)}
    ${livroAberto(260, 372, 560, C.bordo)}${arvore(390, 70, 300)}
    ${cartao(100, 760, 880, 280, C.bordo, C.creme, 108, "e você, qual livro<br>marcou um natal seu?", "justify-content:center;text-align:center")}
    ${logo(1098, 118)}<div class="arroba" style="left:0;right:0;text-align:center;color:${C.vinho}">@sebolinhas_</div>` },
];

const pagina = (l) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Titulo;src:url(fontes/instrument-serif-latin-400-normal.woff2)}@font-face{font-family:Logo;src:url(fontes/fraunces-latin-700-normal.woff2)}@font-face{font-family:Mao;src:url(fontes/caveat-latin-700-normal.woff2)}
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
  await p.setViewportSize({ width: 1960, height: 2480 });
  await p.setContent(`<body style="margin:8px;background:#fff;display:grid;grid-template-columns:repeat(3,1fr);align-content:start;gap:8px">${LAMINAS.map((_, i) => `<img style="width:100%" src="data:image/png;base64,${fs.readFileSync(path.join(SAIDA, `lamina-0${i + 1}.png`)).toString("base64")}">`).join("")}`);
  await p.waitForTimeout(600);
  await p.screenshot({ path: process.argv[2] });
}
await b.close();
