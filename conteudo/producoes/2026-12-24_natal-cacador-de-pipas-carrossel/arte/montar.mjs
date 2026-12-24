// Desenha as 8 lâminas (1080×1350) em SVG e exporta em PNG. Uso: node arte/montar.mjs
// Precisa do Playwright com Chromium. Textos no topo do arquivo; <b> dá destaque.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SAIDA = path.join(AQUI, "..", "laminas");

const TEXTOS = [
  "O Natal é uma época mágica. E eu descobri isso <b>num livro.</b>",
  "No Natal, eu sempre ganhava livros. Quem me dava presente sabia <b>o quanto eu amava ler.</b>",
  "Num deles, ganhei <b>O Caçador de Pipas</b> de uma prima que eu sempre admirei muito.",
  "Eu tinha 11 anos. Era cedo para aquela história. Foi uma leitura difícil, que <b>me mudou completamente.</b>",
  "Ali eu senti uma dor que a minha realidade <b>nunca tinha me mostrado.</b>",
  "Outro lugar, outra cultura, outra família. Descobri que o mundo <b>pode se expandir.</b>",
  "Também descobri que as pessoas mudam, amadurecem, se arrependem. E que o amor, às vezes, <b>transcende.</b>",
  "Natal, para mim, é isso: compartilhar lembranças. <b>E ganhar livros.</b>",
];
const COR = { tinta: "#1C2B22", noite: "#14201A", gelo: "#EEF1EE", verde: "#2F6B2B", marca: "#3D8B37", broto: "#7DBA5E", suave: "#DDEBD8", cobre: "#C2783F", creme: "#F6E8DC" };

let semente = 7;
const r = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const neve = (n, ymax = 850) => Array.from({ length: n }, () => `<circle cx="${(r() * 1080).toFixed(0)}" cy="${(r() * ymax).toFixed(0)}" r="${(1.5 + r() * 4).toFixed(1)}" fill="${COR.gelo}" opacity="${(0.15 + r() * 0.5).toFixed(2)}"/>`).join("");
const luz = (x, y, raio, o = 0.5) => `<circle cx="${x}" cy="${y}" r="${raio}" fill="url(#luz)" opacity="${o}"/>`;
const g = (x, y, s, rot, corpo) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${corpo}</g>`;

// Livro aberto visto um pouco de cima, com a lombada em (0,0).
function aberto({ capa = COR.verde, linhas = true, dir = "", esq = "" } = {}) {
  const pag = "M0,-28 C80,-88 225,-92 318,-50 L352,160 C245,112 95,122 0,186 Z";
  let l = "";
  if (linhas) for (let i = 0; i < 7; i++) {
    const t = i / 7, x2 = 285 + 28 * t, y0 = -18 + t * 185, y1 = -42 + t * 172, c = -62 + t * 172;
    l += `<path d="M34,${y0 - 12} C100,${c} 200,${c - 6} ${i === 6 ? x2 * 0.6 : x2},${i === 6 ? y1 - 18 : y1}" fill="none" stroke="${COR.tinta}" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>`;
  }
  const lado = (x) => `<path d="${pag}" transform="translate(7 14)" fill="#C9CFC4"/><path d="${pag}" transform="translate(3 7)" fill="#DDE1D6"/><path d="${pag}" fill="url(#papel)"/>${x || l}`;
  return `<ellipse cx="0" cy="205" rx="400" ry="34" fill="#000" opacity=".35"/>
  <path d="M0,-6 C90,-66 240,-70 338,-32 L378,194 C260,146 100,152 0,212 C-100,152 -260,146 -378,194 L-338,-32 C-240,-70 -90,-66 0,-6 Z" fill="${capa}"/>
  <g transform="scale(-1 1)">${lado(esq)}</g>${lado(dir)}
  <path d="M0,-28 C-20,40 -20,120 0,186 C20,120 20,40 0,-28" fill="${COR.tinta}" opacity=".22"/>`;
}
const pipa = (x, y, s, rot, a = COR.cobre, b = COR.creme) => g(x, y, s, rot, `
  <path d="M0,-80 L58,-8 L0,92 L-58,-8 Z" fill="${a}"/><path d="M0,-80 L58,-8 L0,-8 Z" fill="${b}"/><path d="M0,92 L-58,-8 L0,-8 Z" fill="${b}" opacity=".75"/>
  <path d="M0,-80 V92 M-58,-8 H58" stroke="${COR.tinta}" stroke-opacity=".45" stroke-width="3"/>
  <path d="M0,92 C28,122 -26,146 4,178 C26,204 -14,222 6,246" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/>
  ${[[8, 124], [-6, 158], [10, 200]].map(([u, v]) => `<path d="M${u},${v} l-17,-9 v18 l34,-18 v18 Z" fill="${a}"/>`).join("")}`);
const fio = (d, o = 0.95) => `<path d="${d}" fill="none" stroke="${COR.creme}" stroke-width="4" stroke-linecap="round" opacity="${o}"/>`;
// Livro fechado de pé, com o corte das páginas à direita. Capa ilustrada própria (não é a capa da editora).
const fechado = (titulo) => `
  <ellipse cx="20" cy="262" rx="235" ry="24" fill="#000" opacity=".4"/>
  <path d="M170,-250 L206,-232 V240 L170,258 Z" fill="#DDE1D6"/>${[178, 186, 194, 201].map((x) => `<path d="M${x},${-246 + (x - 170) / 2} V${254 - (x - 170) / 2}" stroke="#A9B3A5" stroke-width="2"/>`).join("")}
  <rect x="-180" y="-258" width="354" height="518" rx="8" fill="${COR.verde}"/><rect x="-180" y="-258" width="30" height="518" rx="8" fill="#24521F"/>
  ${titulo ? `<text x="12" y="-178" text-anchor="middle" font-family="Fraunces" font-size="46" fill="${COR.creme}">O Caçador</text><text x="12" y="-126" text-anchor="middle" font-family="Fraunces" font-size="46" fill="${COR.creme}">de Pipas</text>
  ${pipa(22, 6, 0.8, 16)}<text x="12" y="232" text-anchor="middle" font-family="DM Sans" font-size="21" fill="${COR.suave}">Khaled Hosseini</text>` : ""}`;
const laco = `<path d="M0,0 C-30,-74 -128,-88 -122,-28 C-118,14 -44,14 0,0 C44,14 118,14 122,-28 C128,-88 30,-74 0,0 Z" fill="${COR.cobre}"/><path d="M0,0 C-28,-44 -88,-58 -88,-26 C-88,-4 -36,2 0,0 C36,2 88,-4 88,-26 C88,-58 28,-44 0,0" fill="#8E4F26"/><path d="M-6,4 C-24,44 -54,70 -76,104 L-44,100 L-32,126 C-14,86 2,46 6,8 Z M6,4 C24,44 54,70 76,104 L44,100 L32,126 C14,86 -2,46 -6,8 Z" fill="${COR.cobre}"/><rect x="-19" y="-19" width="38" height="36" rx="10" fill="#D79663"/>`;
const deitado = (y, w, h, cor, dx = 0) => `<g transform="translate(${dx} ${y})"><rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="9" fill="${cor}"/><path d="M${w / 2 - 26},9 H${w / 2 + 3} V${h - 9} H${w / 2 - 26} Q${w / 2 - 38},${h / 2} ${w / 2 - 26},9" fill="#DDE1D6"/><path d="M${w / 2 - 28},${h * 0.36} h30 M${w / 2 - 31},${h * 0.62} h33" stroke="#A9B3A5" stroke-width="2"/><rect x="${-w / 2 + 42}" y="0" width="9" height="${h}" fill="${COR.creme}" opacity=".5"/></g>`;
// Criança lendo sentada, em silhueta com contorno de luz (sem rosto).
const leitor = `<g stroke="${COR.creme}" stroke-width="3.5" stroke-linejoin="round" fill="#0E1712">
  <path d="M-44,96 C-60,40 -52,-22 -18,-40 C8,-50 30,-32 34,-6 L40,44 L20,98 Z"/>
  <path d="M-46,98 C-20,72 30,40 66,28 C82,24 92,38 84,52 L98,96 L124,98 C132,102 130,112 120,112 L-36,114 C-48,112 -52,106 -46,98 Z"/>
  <path d="M-14,-34 L-12,-58 L16,-54 L18,-34 Z"/><path d="M30,-84 C34,-74 40,-68 38,-64 C34,-62 34,-56 32,-50 C28,-42 14,-44 6,-48 C-2,-38 -20,-34 -34,-40 C-26,-50 -36,-70 -32,-92 C-26,-122 16,-126 28,-104 C32,-98 30,-92 30,-84 Z"/></g>
  <path d="M2,-22 C18,6 40,20 66,14" fill="none" stroke="#0E1712" stroke-width="17" stroke-linecap="round"/>
  <path d="M58,22 L52,-22 L88,-10 L122,-34 L120,12 L90,32 Z" fill="${COR.creme}"/><path d="M88,-10 L90,32" stroke="${COR.tinta}" stroke-width="3"/>`;

const CENAS = [
  // 1. Presente à janela
  () => `<rect x="190" y="70" width="700" height="700" rx="16" fill="#22372B"/><clipPath id="j"><rect x="190" y="70" width="700" height="700" rx="16"/></clipPath>
    <g clip-path="url(#j)"><circle cx="735" cy="210" r="62" fill="${COR.creme}" opacity=".9"/><path d="M190,640 C330,540 470,610 600,560 C740,510 820,580 890,550 V780 H190 Z" fill="#31503C"/>${neve(70, 760)}</g>
    <path d="M540,70 V770 M190,400 H890" stroke="${COR.noite}" stroke-width="16"/><rect x="190" y="70" width="700" height="700" rx="16" fill="none" stroke="#0E1712" stroke-width="18"/>
    ${luz(540, 560, 420, 0.55)}${g(530, 560, 1, 0, fechado(false) + `<rect x="-20" y="-258" width="36" height="518" fill="${COR.cobre}"/><rect x="-180" y="-52" width="354" height="36" fill="${COR.cobre}"/><g transform="translate(-2 -36) scale(1.15)">${laco}</g>`)}
    ${fio("M604,640 C700,760 850,800 1090,700")}`,
  // 2. Pilha de livros ganhos
  () => `${neve(36)}${luz(540, 480, 470, 0.5)}<ellipse cx="540" cy="822" rx="380" ry="26" fill="#000" opacity=".4"/>
    <g transform="translate(540 0)">${deitado(738, 610, 84, COR.verde)}${deitado(660, 540, 78, COR.cobre, -22)}${deitado(576, 570, 84, "#4E7A66", 20)}${deitado(506, 470, 70, COR.suave, -10)}${deitado(424, 500, 82, COR.marca, 12)}${deitado(354, 410, 70, "#8E4F26", -14)}
    <rect x="-18" y="354" width="34" height="468" fill="${COR.creme}"/><g transform="translate(0 344) scale(1.3)">${laco}</g></g>
    ${fio("M-10,700 C120,650 140,440 90,330 C60,240 190,190 255,196 M850,236 C930,340 960,460 1090,470")}
    ${pipa(255, 190, 0.62, -20, COR.broto)}${pipa(850, 230, 0.5, 18)}`,
  // 3. O livro
  () => `${neve(30)}${luz(540, 480, 500, 0.65)}
    <path d="M130,850 L330,690 L760,700 L960,850 Z" fill="${COR.cobre}" opacity=".85"/><path d="M130,850 L330,690 L420,800 Z" fill="#8E4F26"/><path d="M960,850 L760,700 L690,800 Z" fill="#8E4F26"/>
    ${g(530, 500, 1.18, -3, fechado(true))}
    ${fio("M-10,470 C90,470 120,620 210,650 C280,670 320,600 330,560 M760,640 C880,690 960,560 1090,560")}`,
  // 4. Pequeno leitor na borda de um livro enorme
  () => `${neve(40)}${luz(640, 330, 380, 0.7)}${g(540, 600, 1.38, 0, aberto())}
    ${g(560, 424, 1.35, 0, leitor)}
    ${fio("M-10,560 C60,560 70,300 220,214 M220,214 C420,150 760,120 1090,300")}${pipa(220, 210, 0.62, -14)}`,
  // 5. A dor: noite, chuva e a pipa caída
  () => `<rect width="1080" height="870" fill="#0F1A15" opacity=".55"/>${luz(540, 560, 340, 0.28)}
    ${Array.from({ length: 80 }, () => { const x = r() * 1150, y = r() * 800; return `<path d="M${x.toFixed(0)},${y.toFixed(0)} l-14,46" stroke="${COR.suave}" stroke-width="3" stroke-linecap="round" opacity="${(0.12 + r() * 0.3).toFixed(2)}"/>`; }).join("")}
    ${g(540, 600, 1.25, 0, aberto({ capa: "#24382D" }))}
    ${pipa(585, 560, 1.15, 104, "#8E4F26", "#CDBFB2")}
    ${fio("M-10,300 C160,300 210,420 300,430 C390,440 380,350 440,380 C480,400 470,470 505,540 M700,640 C850,740 930,470 1090,430", 0.6)}`,
  // 6. O mundo sai das páginas
  () => `${luz(540, 400, 540, 0.75)}${neve(24, 400)}<circle cx="780" cy="190" r="66" fill="${COR.creme}"/>
    <path d="M110,610 L270,330 L350,430 L480,210 L620,420 L720,310 L960,610 Z" fill="#2E4A3A"/><path d="M480,210 L532,290 L494,276 L470,306 L440,276 Z M270,330 L304,374 L272,366 L240,384 Z M720,310 L758,356 L722,348 L694,342 Z" fill="${COR.gelo}"/>
    <g transform="translate(0 -62)"><path d="M150,620 C300,500 420,560 540,520 C680,480 800,540 930,620 Z" fill="${COR.verde}"/>
    <g fill="${COR.creme}">${[[300, 90, 70], [380, 70, 110], [445, 95, 66], [575, 80, 92], [650, 100, 62], [742, 66, 98]].map(([x, w, h]) => `<rect x="${x}" y="${640 - h}" width="${w - 8}" height="${h + 20}" rx="3"/>`).join("")}<path d="M536,640 v-120 a26,30 0 0 1 52,0 v120 Z" fill="${COR.suave}"/></g>
    <g fill="${COR.tinta}" opacity=".75">${[[320, 590], [350, 590], [400, 555], [400, 595], [466, 595], [600, 575], [630, 575], [676, 598], [762, 565], [762, 600]].map(([x, y]) => `<rect x="${x}" y="${y}" width="13" height="19" rx="6"/>`).join("")}</g></g>
    ${g(540, 660, 1.3, 0, aberto())}
    ${fio("M-10,430 C80,400 90,250 160,200 M190,190 C330,60 420,60 560,120 M590,120 C760,60 860,330 1090,330")}${pipa(170, 180, 0.62, -18, COR.broto)}${pipa(575, 110, 0.5, 12)}${pipa(925, 230, 0.66, 22, COR.marca)}`,
  // 7. Duas pipas, um fio só, em coração
  () => `${neve(46)}${luz(540, 330, 460, 0.6)}${g(540, 640, 1.2, 0, aberto())}
    ${fio("M-10,330 C90,330 130,240 250,200 M330,170 C420,130 520,190 540,280 C560,190 660,130 750,170 M830,200 C900,260 960,380 1090,380")}
    ${fio("M290,250 C300,420 480,500 540,620 C600,500 780,420 790,250")}${pipa(290, 180, 0.85, -14)}${pipa(790, 180, 0.85, 14, COR.broto)}`,
  // 8. O livro guardado junto à árvore
  () => `${neve(40)}${luz(400, 420, 480, 0.6)}
    <g><path d="M740,110 L860,330 H800 L920,530 H850 L990,770 H490 L630,530 H560 L680,330 H620 Z" fill="#24521F"/><path d="M740,110 L860,330 H800 L920,530 H850 L990,770 H740 Z" fill="${COR.verde}"/><rect x="708" y="770" width="64" height="66" fill="#0E1712"/>
    <path d="M740,62 l13,30 32,3 -24,21 7,32 -28,-17 -28,17 7,-32 -24,-21 32,-3 Z" fill="${COR.creme}"/></g>
    ${fio("M-10,380 C200,380 300,240 640,330 C760,360 820,380 850,430 C820,500 600,470 585,560 C620,640 900,560 930,680 C860,760 700,730 560,745")}
    ${[[690, 344], [790, 372], [838, 464], [700, 494], [590, 545], [680, 610], [820, 614], [922, 668], [840, 738], [690, 742]].map(([x, y], i) => `${luz(x, y, 44, 0.8)}<circle cx="${x}" cy="${y}" r="11" fill="${[COR.creme, COR.broto, "#D79663"][i % 3]}"/>`).join("")}
    ${g(345, 588, 0.96, -4, fechado(true))}`,
];

const fonte = (n, a) => `@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${fs.readFileSync(path.join(AQUI, "fontes", a)).toString("base64")})}`;
const pagina = (i) => `<!doctype html><meta charset="utf-8"><style>${fonte("Caveat", "caveat-latin-700-normal.woff2")}${fonte("DM Sans", "dm-sans-latin-500-normal.woff2")}${fonte("Fraunces", "fraunces-latin-500-normal.woff2")}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative;background:${COR.noite}}svg{position:absolute;inset:0}
.leg{position:absolute;left:72px;right:72px;top:896px;height:350px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;text-align:center;color:${COR.gelo}}
p{font:700 ${i === 0 ? 104 : 76}px/${i === 0 ? 0.98 : 1.08} Caveat;text-wrap:balance}b{color:#A9D88C}
.perg{font:500 34px/1.3 "DM Sans";color:${COR.creme}}.pe{position:absolute;left:0;right:0;bottom:46px;text-align:center;font:500 27px "DM Sans";color:${COR.suave};opacity:.85}</style>
<svg viewBox="0 0 1080 1350" width="1080" height="1350"><defs>
<linearGradient id="ceu" x2="0" y2="1"><stop stop-color="#1B2D23"/><stop offset="1" stop-color="#2B4636"/></linearGradient>
<linearGradient id="papel" x2="1"><stop stop-color="#DDE1D6"/><stop offset=".25" stop-color="#F7F8F4"/><stop offset="1" stop-color="#EEF1EE"/></linearGradient>
<radialGradient id="luz"><stop stop-color="${COR.creme}" stop-opacity=".75"/><stop offset=".45" stop-color="${COR.creme}" stop-opacity=".22"/><stop offset="1" stop-color="${COR.creme}" stop-opacity="0"/></radialGradient></defs>
<rect width="1080" height="1350" fill="url(#ceu)"/><path d="M0,800 H1080 V1350 H0 Z" fill="${COR.noite}"/>${CENAS[i]()}</svg>
<div class="leg"><p>${TEXTOS[i]}</p>${i === 7 ? `<div class="perg">E você, qual livro marcou um Natal seu?</div>` : ""}</div><div class="pe">@sebolinhas_</div>`;

const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
fs.mkdirSync(SAIDA, { recursive: true });
const htmls = TEXTOS.map((_, i) => pagina(i));
for (const [i, h] of htmls.entries()) {
  await p.setContent(h);
  await p.evaluate(() => document.fonts.ready);
  const est = await p.evaluate(() => { const l = document.querySelector(".leg"); return [...l.children].reduce((s, e) => s + e.offsetHeight, 0) + (l.children.length - 1) * 26; });
  const palavras = TEXTOS[i].replace(/<[^>]+>/g, "").split(/\s+/).length + (i === 7 ? 8 : 0);
  console.log(i + 1, `${palavras} palavras`, `texto ${est}px${est > 350 ? " ESTOUROU" : ""}`);
  await p.screenshot({ path: path.join(SAIDA, `lamina-${String(i + 1).padStart(2, "0")}.png`) });
}
if (process.argv[2]) {
  await p.setViewportSize({ width: 1640, height: 1040 });
  await p.setContent(`<body style="margin:8px;background:#888;display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${htmls.map((_, i) => `<img style="width:100%" src="data:image/png;base64,${fs.readFileSync(path.join(SAIDA, `lamina-0${i + 1}.png`)).toString("base64")}">`).join("")}`);
  await p.waitForTimeout(500);
  await p.screenshot({ path: process.argv[2] });
}
await b.close();
