// Vídeo de Natal em papel recortado (24/12). draw(t) desenha qualquer instante, t em segundos.
// Cada peça é um recorte (SVG virado imagem); os bonecos são articulados no canvas, a 12 poses por segundo, como stop motion.
const W = 1080, H = 1920, BX = 570;
const el = (x, y, a, b = a) => `M${x - a},${y}A${a},${b} 0 1 1 ${x + a},${y}A${a},${b} 0 1 1 ${x - a},${y}Z`, re = (x, y, w, h) => `M${x},${y}h${w}v${h}h${-w}Z`;
const est = (x, y, R) => 'M' + [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .45 : R; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join('L') + 'Z';
const L = (d, c, w) => [d, c, { linha: w }], P = (d, c) => [d, c, { mini: 1 }], olho = (x, y, r = 8) => P(el(x, y, r, r * 1.15), '#2A1712');
const claro = c => '#' + [1, 3, 5].map(i => Math.round(255 - (255 - parseInt(c.substr(i, 2), 16)) / 1.5).toString(16).padStart(2, '0')).join('');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, prog = (t, a, b) => clamp((t - a) / (b - a));
const ease = k => 1 - Math.pow(1 - clamp(k), 3), io = k => (k = clamp(k), k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
const salto = k => { k = clamp(k); return k === 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; };
const rnd = s => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

const PELE = '#D39A6C', CAB = '#4A281B', VERDE = '#2F8A55', VERM = '#E0303C', CREME = '#FFF6E4', OURO = '#F2C24C', VINHO = '#7E1C27';
const juba = (x, y) => { let d = ''; for (let i = 0; i <= 12; i++) { const a = i * Math.PI / 6, X = x + Math.cos(a) * 84, Y = y + Math.sin(a) * 82; d += i ? `A26,26 0 0 1 ${X.toFixed(1)},${Y.toFixed(1)}` : `M${X},${Y}`; } return d + 'Z'; };
const folhas = []; for (let i = -2; i <= 38; i++) { const x = i * 30, y = 488 + Math.abs(Math.sin(i * Math.PI / 9)) * 38; folhas.push(P(`M${x - 24},${y}Q${x},${y - 20} ${x + 24},${y + (i % 2 ? 8 : -6)}Q${x},${y + 22} ${x - 24},${y}Z`, i % 2 ? '#2F8A47' : '#1F6B37')); }
const laco = (x, y, k = 1, c = VERM) => [`M${x},${y}Q${x - 46 * k},${y - 35 * k} ${x - 44 * k},${y + 4 * k}Q${x - 40 * k},${y + 30 * k} ${x},${y + 4 * k}Q${x + 40 * k},${y + 30 * k} ${x + 44 * k},${y + 4 * k}Q${x + 46 * k},${y - 35 * k} ${x},${y}Z`, c];
const BOLAS = [[110, 1150, 0], [190, 1165, 1], [270, 1150, 2], [130, 1030, 1], [215, 1025, 0], [120, 915, 2], [200, 910, 1], [170, 800, 0]];
const cabeca = rosto => [['M-80,872Q-84,790 0,786Q84,790 80,872Q52,852 36,824Q-6,860 -80,872Z', CAB], ['M-82,820Q-64,700 34,690Q126,692 146,798L112,806Q104,766 80,752L84,820Z', VERM], ['M-92,820Q-94,794 -66,796Q0,782 66,796Q94,794 92,820Q92,842 66,836Q0,822 -66,836Q-92,842 -92,820Z', CREME], [el(130, 812, 24), CREME], P(el(-46, 906, 14, 10), '#E08A72'), P(el(46, 906, 14, 10), '#E08A72'), ...rosto];
const braco = s => [[`M${s * 74},998Q${s * 140},1050 ${s * 158},1128L${s * 122},1140Q${s * 104},1086 ${s * 56},1052Z`, '#26784A'], [el(s * 142, 1140, 20), PELE]];
const bracoAlto = s => [[`M${s * 44},900Q${s * 132},810 ${s * 118},645L${s * 78},645Q${s * 80},780 ${s * 24},862Z`, '#26784A'], [el(s * 98, 634, 20), PELE]];

const PECAS = {
  parede: [[-80, -80, 1240, 1330], [[re(-80, -80, 1240, 1170), '#A32A36', { fundo: 1 }], [re(-80, 1085, 1240, 165), '#2B6E3F', { fundo: 1 }], [re(-80, 1074, 1240, 14), '#E3B34A', { fundo: 1 }]]],
  chao: [[-80, 1220, 1240, 780], [[re(-80, 1240, 1240, 760), '#6B3A26', { fundo: 1 }]]],
  vidro: [[660, 490, 330, 350], [[re(690, 520, 270, 300), '#F3E3C2'], [re(710, 540, 230, 260), '#27457F'], [el(880, 600, 30), '#FFF1C9'], ['M710,800V735Q770,690 830,735Q880,700 940,740V800Z', '#EEF4FC']]],
  grade: [[690, 520, 270, 300], [[re(819, 540, 12, 260), '#F3E3C2'], [re(710, 664, 230, 12), '#F3E3C2']]],
  guirlanda: [[-90, 440, 1260, 130], [...folhas, ...[0, 270, 540, 810, 1080].map(x => laco(x, 490))]],
  arvore: [[-60, 600, 470, 670], [[re(150, 1170, 44, 70), '#5B3220'], ...[[1190, 190, 190], [1060, 158, 180], [935, 126, 170], [820, 92, 170]].map(([b, w, h], i) => [`M172,${b - h}Q${172 + w * .4},${b - 60} ${172 + w},${b}Q172,${b + 26} ${172 - w},${b}Q${172 - w * .4},${b - 60} 172,${b - h}Z`, ['#1F6B3C', '#25794A', '#2C8850', '#349458'][i]]), ...BOLAS.map(([x, y, c]) => P(el(x, y, 15), [VERM, OURO, '#5B8FD6'][c]))]],
  tapete: [[70, 1170, 980, 270], [[el(560, 1300, 455, 105), '#C2313C'], [el(560, 1300, 400, 84), '#F0DDB4'], [el(560, 1300, 372, 74), '#C2313C']]],
  // presente e livro
  caixa: [[-150, -230, 300, 260], [[re(-112, -170, 224, 170), '#C8242F'], ...[[-78, -128], [-80, -46], [-46, -88], [76, -128], [80, -46], [46, -88]].map(([x, y]) => P(el(x, y, 8), CREME))]],
  fitaCaixa: [[-40, -190, 80, 210], [[re(-17, -170, 34, 170), '#3E9A55']]],
  tampa: [[-170, -290, 340, 160], [[re(-126, -206, 252, 44), '#A81C27']]],
  fitaTampa: [[-120, -300, 240, 160], [[re(-17, -206, 34, 44), '#3E9A55'], laco(0, -214, 1.7, '#4FAE66')]],
  fechado: [[-110, 1010, 220, 260], [[re(-80, 1034, 164, 206), '#FBF0D2'], ['M-88,1026H80V1234H-88Z', VINHO], [re(-72, 1026, 9, 208), OURO, { mini: 1 }], P(est(12, 1124, 40), OURO)]],
  aberto: [[-200, 1070, 400, 180], [['M-164,1112L0,1142L164,1112L176,1196L0,1222L-176,1196Z', VINHO], ['M0,1136Q-70,1094 -152,1108L-164,1184Q-70,1172 0,1208Q70,1172 164,1184L152,1108Q70,1094 0,1136Z', '#FBF0D2'], L('M0,1136V1206', '#C9B384', 4), ...[0, 1, 2].flatMap(i => [-1, 1].map(s => L(`M${s * 134},${1128 + i * 18}Q${s * 70},${1116 + i * 18} ${s * 22},${1144 + i * 17}`, '#C9B384', 4)))]],
  // criança
  cabelo: [[-120, 740, 240, 250], [['M-90,884Q-102,768 0,762Q102,768 90,884Q100,952 72,966H-72Q-100,952 -90,884Z', CAB]]],
  pescoco: [[-60, 900, 120, 100], [[re(-24, 926, 48, 40), '#BF8456']]],
  rostoBase: [[-100, 780, 200, 200], [[el(0, 876, 78, 80), PELE]]],
  triste: [[-130, 670, 310, 280], cabeca([L('M-40,886Q-28,896 -16,886', '#2A1712', 6), L('M16,886Q28,896 40,886', '#2A1712', 6), L('M-44,864L-20,856', CAB, 6), L('M44,864L20,856', CAB, 6), L('M-15,926Q0,913 15,926', '#8C2B25', 5)])],
  surpresa: [[-130, 670, 310, 280], cabeca([olho(-28, 884, 11), olho(28, 884, 11), P(el(-24, 879, 3.5), '#FFFFFF'), P(el(32, 879, 3.5), '#FFFFFF'), P(el(0, 922, 10, 12), '#8C2B25')])],
  feliz: [[-130, 670, 310, 280], cabeca([olho(-28, 884, 9), olho(28, 884, 9), P(el(-25, 880, 3), '#FFFFFF'), P(el(31, 880, 3), '#FFFFFF'), P('M-26,906Q0,942 26,906Q0,913 -26,906Z', '#8C2B25')])],
  pisca: [[-130, 670, 310, 280], cabeca([L('M-40,886Q-28,874 -16,886', '#2A1712', 6), L('M16,886Q28,874 40,886', '#2A1712', 6), P('M-26,906Q0,942 26,906Q0,913 -26,906Z', '#8C2B25')])],
  pernas: [[-200, 1110, 400, 180], [['M-176,1206Q-150,1124 0,1140Q150,1124 176,1206Q160,1262 0,1250Q-160,1262 -176,1206Z', '#2F5E8C'], [el(-96, 1240, 50, 23), VERM], [el(96, 1240, 50, 23), VERM]]],
  tronco: [[-120, 930, 240, 260], [['M-88,1170L-76,1012Q-66,950 0,948Q66,950 76,1012L88,1170Z', VERDE]]],
  joelhos: [[-170, 1000, 340, 290], [['M-104,1236Q-116,1050 -56,1040Q-6,1044 -4,1236Z', '#2F5E8C'], ['M104,1236Q116,1050 56,1040Q6,1044 4,1236Z', '#2F5E8C'], [el(-58, 1240, 50, 22), VERM], [el(58, 1240, 50, 22), VERM], ['M-84,1012Q-150,1060 -132,1132Q-60,1172 14,1160L12,1122Q-60,1126 -96,1096Q-92,1066 -62,1042Z', '#26784A'], ['M84,1012Q150,1060 132,1132Q60,1172 -10,1150L-4,1112Q60,1122 96,1096Q92,1066 62,1042Z', '#26784A'], [el(-14, 1132, 19), PELE]]],
  bracoE: [[-200, 970, 180, 220], braco(-1)], bracoD: [[20, 970, 180, 220], braco(1)],
  emPe: [[-130, 830, 260, 440], [['M-56,1050L-64,1216H-14L0,1096L14,1216H64L56,1050Z', '#2F5E8C'], [el(-46, 1224, 38, 19), VERM], [el(46, 1224, 38, 19), VERM], ['M-72,1084L-64,906Q-52,862 0,860Q52,862 64,906L72,1084Z', VERDE], [re(-24, 838, 48, 40), '#BF8456']]],
  altoE: [[-160, 600, 160, 320], bracoAlto(-1)], altoD: [[0, 600, 160, 320], bracoAlto(1)],
  // criaturas (origem no corpo)
  dCauda: [[-200, -170, 200, 210], [['M-56,14Q-130,16 -150,-46Q-158,-84 -138,-96Q-128,-52 -104,-34Q-84,-20 -44,-24Z', '#4FA35A'], ['M-160,-84L-142,-136L-108,-92Z', '#E3B34A']]],
  dAsa: [[-110, -190, 190, 210], [['M-4,-4L-84,-150Q-40,-138 -20,-162Q6,-130 40,-146Q52,-80 48,-4Z', '#2C7A45']]],
  dCorpo: [[-110, -210, 310, 330], [[re(-46, 48, 30, 46), '#4FA35A'], [re(26, 48, 30, 46), '#4FA35A'], ['M34,-14Q66,-70 58,-108Q66,-154 118,-150Q170,-144 176,-114Q168,-90 120,-90Q116,-36 82,18Z', '#4FA35A'], ['M-72,20Q-62,-44 0,-44Q72,-44 82,18Q72,74 0,74Q-62,74 -72,20Z', '#4FA35A'], ['M72,-142L62,-188L96,-150Z', '#E3B34A'], ['M-30,66Q10,20 64,44Q44,74 0,74Z', '#F2E2A0'], olho(116, -122, 9), L('M132,-104Q150,-98 166,-106', '#1E4A2C', 5)]],
  pCauda: [[-190, -50, 150, 130], [['M-66,-14Q-150,-30 -160,60Q-120,36 -62,20Z', '#8DB4E8']]],
  pPerna: [[-40, -20, 80, 140], [['M-13,0L-10,92H12L15,0Z', '#E9F0FA']]],
  pCorpo: [[-120, -180, 330, 260], [[el(0, 0, 90, 46), '#F6F9FE'], ['M42,-18Q66,-92 98,-116Q124,-132 144,-104L182,-68Q182,-42 152,-46L120,-56Q108,-6 74,26Z', '#F6F9FE'], ['M100,-112L104,-150L126,-116Z', '#F6F9FE'], ['M100,-124Q60,-116 46,-70Q24,-50 28,-14Q56,-24 62,-56Q90,-74 100,-124Z', '#8DB4E8'], olho(130, -90, 8), L('M154,-60Q164,-56 172,-62', '#6078A0', 4)]],
  pAsa: [[-170, -210, 230, 240], [['M-24,-16Q-54,-150 -140,-184Q-118,-144 -134,-122Q-100,-108 -106,-80Q-66,-70 38,-16Q0,14 -24,-16Z', '#C9DDF6']]],
  rCauda: [[0, -180, 170, 200], [['M34,-8Q140,-4 138,-96Q134,-142 104,-152Q104,-84 34,-52Z', '#E5762F'], ['M138,-96Q134,-142 104,-152Q104,-126 98,-108Q118,-112 138,-96Z', '#FFF3DC']]],
  rCorpo: [[-90, -160, 180, 190], [['M-54,0Q-66,-112 0,-132Q66,-112 54,0Z', '#E5762F'], ['M-28,0Q-34,-80 0,-94Q34,-80 28,0Z', '#FFF3DC']]],
  rCabeca: [[-100, -260, 200, 190], [['M-62,-156L-68,-236L-26,-204H26L68,-236L62,-156Q44,-100 0,-94Q-44,-100 -62,-156Z', '#E5762F'], ['M-60,-152Q-22,-156 0,-122Q22,-156 60,-152Q42,-100 0,-94Q-42,-100 -60,-152Z', '#FFF3DC'], olho(-24, -164), olho(24, -164), P(el(0, -108, 10, 8), '#2A1712')]],
  lCauda: [[20, -140, 140, 150], [L('M50,-20Q110,-10 104,-70', '#E9B044', 14), ['M104,-64Q78,-96 108,-116Q136,-92 104,-64Z', '#A9582A']]],
  lCorpo: [[-90, -150, 180, 180], [['M-60,0Q-70,-112 0,-128Q70,-112 60,0Z', '#E9B044']]],
  lCabeca: [[-130, -300, 260, 260], [[juba(0, -172), '#A9582A'], [el(-44, -222, 19), '#E9B044'], [el(44, -222, 19), '#E9B044'], [el(0, -172, 62, 58), '#F2C45C'], [el(0, -150, 28, 20), '#FFF0CF'], olho(-24, -184), olho(24, -184), P('M-11,-164H11L0,-150Z', '#5B2A1C'), L('M-14,-142Q0,-132 14,-142', '#5B2A1C', 5)]],
  aAsa: [[-20, -120, 200, 190], [['M0,0Q30,-96 146,-98Q128,-70 140,-50Q112,-36 118,-10Q84,0 84,26Q30,40 0,26Z', '#FFFDF6']]],
  aCorpo: [[-90, -170, 180, 310], [['M-26,-24Q0,-40 26,-24L66,104Q0,124 -66,104Z', '#F3E3C2'], [`M0,40L-22,12Q-24,-4 -10,-4Q0,-2 0,8Q0,-2 10,-4Q24,-4 22,12Z`, VERM, { mini: 1 }], [el(0, -66, 42, 42), CAB], [el(0, -58, 34, 34), PELE], P('M-34,-66Q-20,-96 0,-94Q20,-96 34,-66Q0,-84 -34,-66Z', CAB), olho(-12, -58, 4.5), olho(12, -58, 4.5), L('M-8,-44Q0,-37 8,-44', '#8C2B25', 4), L(el(0, -118, 32, 9), OURO, 7)]],
  planeta: [[-90, -70, 180, 140], [[el(0, 0, 38), '#5B8FD6'], P(el(-10, -10, 9), '#8DB4E8'), P(el(14, 10, 6), '#8DB4E8'), L('M-37,8Q-74,26 -64,30Q0,32 62,-22Q66,-32 34,-14', OURO, 8)]],
  estTopo: [[-60, -60, 120, 120], [[est(0, 0, 42), OURO]]], e0: [[-40, -40, 80, 80], [[est(0, 0, 24), OURO]]], e1: [[-40, -40, 80, 80], [[est(0, 0, 24), VERM]]], e2: [[-40, -40, 80, 80], [[est(0, 0, 24), '#5FBF72']]],
};
const IMG = {};
async function preparar(tec) {
  const f = ([d, c, o = {}]) => o.linha ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${o.linha}" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<g ${o.mini || o.fundo ? '' : 'filter="url(#s)"'}><path d="${d}" fill="${c}" ${o.mini || o.fundo ? '' : `stroke="${claro(c)}" stroke-width="2.5"`}/><path d="${d}" fill="url(#tx)" style="mix-blend-mode:soft-light"/></g>`;
  await Promise.all(Object.entries(PECAS).map(async ([n, [[x, y, w, h], s]]) => {
    const im = new Image(), k = w > 1200 ? 1 : 1.5;
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="${x} ${y} ${w} ${h}"><defs><filter id="s" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="3" dy="7" stdDeviation="5" flood-opacity=".42"/></filter><pattern id="tx" width="1080" height="1350" patternUnits="userSpaceOnUse"><image href="${tec}" width="1080" height="1350"/></pattern></defs>${s.map(f).join('')}</svg>`);
    await im.decode(); const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.getContext('2d').drawImage(im, 0, 0, w * k, h * k); IMG[n] = [c, x, y, w, h];
  }));
}
const cv = document.getElementById('c'), ctx = cv.getContext('2d'), off = Object.assign(document.createElement('canvas'), { width: W, height: H }), oc = off.getContext('2d');
const p = (g, n) => g.drawImage(...IMG[n]);
const em = (g, fn, { x = 0, y = 0, r = 0, s = 1, sx = s, sy = s, px = 0, py = 0, a = 1 } = {}) => { g.save(); g.globalAlpha *= a; g.translate(x + px, y + py); g.rotate(r); g.scale(sx, sy); g.translate(-px, -py); fn(); g.restore(); };
const camera = (g, z, prof, fn) => { const k = 1 + (z - 1) * prof; g.save(); g.translate(BX, 1010); g.scale(k, k); g.translate(-BX, -1010); fn(); g.restore(); };

// ---------- criaturas: saem do livro em arco e pousam no lugar ----------
const CRI = [
  { n: 'dragao', t: 12.6, x: 375, y: 628, s: .8 }, { n: 'pegaso', t: 14.4, x: 825, y: 695, s: .86, vira: -1 }, { n: 'raposa', t: 16.2, x: 860, y: 1246, s: 1 }, { n: 'planeta', t: 17, x: 905, y: 925, s: .9 },
  { n: 'leao', t: 18, x: 330, y: 1250, s: .84 }, { n: 'anjo', t: 19.6, x: 152, y: 596, s: .62 },
];
const corpo = {
  dragao(g, q) { const b = Math.sin(q * 9); em(g, () => p(g, 'dCauda'), { px: -50, py: 0, r: Math.sin(q * 3) * .12 }); em(g, () => p(g, 'dAsa'), { px: 0, py: -10, r: b * .22 - .1, sx: .95, sy: 1 + b * .14 }); p(g, 'dCorpo'); },
  pegaso(g, q) { const b = Math.sin(q * 8); em(g, () => p(g, 'pCauda'), { px: -66, py: 0, r: Math.sin(q * 3) * .16 }); [[-58, 0], [-30, 1.6], [40, 3], [64, 4.4]].forEach(([x, f]) => em(g, () => p(g, 'pPerna'), { x, y: 18, r: Math.sin(q * 4 + f) * .28 })); p(g, 'pCorpo'); em(g, () => p(g, 'pAsa'), { px: 0, py: -10, r: b * .22 }); },
  raposa(g, q) { em(g, () => p(g, 'rCauda'), { px: 34, py: -28, r: Math.sin(q * 5) * .16 }); p(g, 'rCorpo'); em(g, () => p(g, 'rCabeca'), { py: -100, r: Math.sin(q * 1.9) * .1 }); },
  leao(g, q) { em(g, () => p(g, 'lCauda'), { px: 50, py: -20, r: Math.sin(q * 4) * .14 }); p(g, 'lCorpo'); em(g, () => p(g, 'lCabeca'), { py: -90, r: Math.sin(q * 1.7 + 1) * .08 }); },
  anjo(g, q) { const b = Math.sin(q * 7) * .16; em(g, () => p(g, 'aAsa'), { x: 12, r: b }); em(g, () => p(g, 'aAsa'), { x: -12, sx: -1, sy: 1, r: -b }); p(g, 'aCorpo'); },
  planeta(g, q) { em(g, () => p(g, 'planeta'), { r: Math.sin(q * 1.5) * .2 }); },
};
function criaturas(g, t, q, so) {
  CRI.forEach((c, i) => {
    const chao = c.n === 'raposa' || c.n === 'leao'; if (so !== chao) return;
    const k = prog(t, c.t, c.t + 1.7); if (k <= 0) return; const e = io(k), arco = Math.sin(e * Math.PI);
    const x = lerp(BX, c.x, e) + arco * (c.x < BX ? -60 : 60), pula = chao && t > 24 ? Math.abs(Math.sin((t - 24) * 5 + i)) * 26 : 0;
    const y = lerp(1100, c.y, e) - arco * (chao ? 330 : 130) + (chao ? -pula : Math.sin(q * 1.8 + i * 2) * 12 * e);
    const s = c.s * lerp(.12, 1, salto(k * 1.05));
    em(g, () => corpo[c.n](g, q + i), { x, y, sx: s * (c.vira || 1), sy: s, r: arco * (c.x < BX ? -.35 : .35), a: clamp(k * 6) });
  });
}
function estrelas(g, t, q) {
  const r = rnd(77);
  for (let i = 0; i < 30; i++) {
    const t0 = 9.3 + i * .16 + (i > 14 ? 11 : 0), a = -Math.PI / 2 + (r() - .5) * 2.5, d = 260 + r() * 420, k = prog(t, t0, t0 + 1.5), g0 = r(), s = .45 + r() * .6;
    if (k <= 0) continue; const e = ease(k), some = i > 14 ? 1 : 1 - prog(t, t0 + 2.6, t0 + 3.6);
    if (some > 0) em(g, () => p(g, 'e' + i % 3), { x: BX + Math.cos(a) * d * e, y: 1090 + Math.sin(a) * d * e * .95 + Math.sin(q * 1.6 + i) * 10, r: q * (g0 - .5) * 1.4, s: s * e, a: some });
  }
}
// ---------- cena ----------
function raios(g, x, y, luz, t) {
  if (luz <= 0) return; g.save(); g.translate(x, y); g.globalAlpha = luz;
  for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i - 6) * .235 + Math.sin(t * .7) * .06, R = 960, q = g.createRadialGradient(0, 0, 40, 0, 0, R); q.addColorStop(0, 'rgba(255,233,174,.95)'); q.addColorStop(1, 'rgba(255,233,174,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - .058) * R, Math.sin(a - .058) * R); g.lineTo(Math.cos(a + .058) * R, Math.sin(a + .058) * R); g.fill(); }
  g.restore();
}
function crianca(g, t, q) {
  const resp = Math.sin(q * 2.4) * 3, rosto = t < 4.5 ? 'triste' : t < 8.9 ? 'surpresa' : (q % 2.7 < .17 || (t > 24.3 && t < 27.5 && Math.sin((t - 24) * 5.2) > .55) ? 'pisca' : 'feliz');
  const cab = (dy, r) => { em(g, () => { p(g, 'rostoBase'); p(g, rosto); }, { y: dy, py: 956, r }); }, atras = (dy, r) => em(g, () => p(g, 'cabelo'), { y: dy, py: 956, r });
  if (t >= 24) {
    const pulo = Math.abs(Math.sin((t - 24) * 5.2)) * 88 * ease(prog(t, 24, 24.3)), esm = 1 - .07 * Math.max(0, 1 - pulo / 22), r = Math.sin(q * 5) * .04;
    em(g, () => { atras(-90, r); em(g, () => p(g, 'aberto'), { y: 588 - 1160, py: 1160, s: .8, r: r * 1.5 }); p(g, 'emPe'); p(g, 'altoE'); p(g, 'altoD'); cab(-90, r); }, { x: BX, y: -pulo, py: 1240, sx: .86 * (2 - esm), sy: .86 * esm });
    return;
  }
  const troca = t < 4.4 ? 1 : 1 + .06 * Math.sin(prog(t, 4.4, 4.9) * Math.PI * 2) * (1 - prog(t, 4.4, 4.9));
  em(g, () => {
    if (t < 4.4) { const s = Math.sin(q * 1.2) * .02; atras(92 + resp, s); p(g, 'tronco'); p(g, 'joelhos'); cab(92 + resp, s + .05); return; }
    const olha = t < 8.9 ? .03 : Math.sin(q * 1.5) * .05, dy = resp + (t < 8.4 ? 6 : 0);
    atras(dy, olha); p(g, 'pernas'); p(g, 'pescoco'); em(g, () => p(g, 'tronco'), { py: 1170, sy: 1 + resp * .002 }); cab(dy, olha);
  }, { x: BX, py: 1240, sx: 2 - troca, sy: troca });
}
const LIVRO = t => ({ sobe: ease(prog(t, 7.0, 8.0)), abre: io(prog(t, 8.3, 8.9)) });
function livroMaos(g, t, q, filtro = 'none') {
  if (t < 4.4 || t >= 24) return;
  if (t >= 7) { const { sobe, abre } = LIVRO(t); em(g, () => { if (abre < .5) em(g, () => p(g, 'fechado'), { py: 1130, sx: .8 * (1 - abre * 1.7), sy: .8 }); else em(g, () => p(g, 'aberto'), { py: 1160, sx: .3 + .7 * (abre * 2 - 1), sy: 1 }); }, { x: BX, y: lerp(120, 0, sobe) + (abre >= 1 ? Math.sin(q * 2.2) * 3 : 0), a: clamp(sobe * 5) }); }
  g.save(); g.filter = filtro; [['bracoE', 1], ['bracoD', -1]].forEach(([n, s]) => em(g, () => p(g, n), { x: BX, px: -s * 70, py: 1010, r: t < 8 ? s * .04 * Math.sin(q * 6) * prog(t, 5.6, 6) * (1 - prog(t, 7, 7.4)) : 0 })); g.restore();
}
function presente(g, t, q, soFita) {
  if (t < 2.8 || t > 8.7) return;
  const x = lerp(1240, BX, ease(prog(t, 2.9, 4.6))), sai = io(prog(t, 7.7, 8.6)), tr = t > 5.4 && t < 6.3 ? Math.sin(q * 38) * .03 : Math.sin(prog(t, 3, 4.8) * 14) * .05 * (1 - prog(t, 3, 4.8)), v = prog(t, 6.3, 7.5);
  em(g, () => {
    if (!soFita) p(g, 'caixa'); p(g, 'fitaCaixa');
    if (v < 1) em(g, () => { if (!soFita) p(g, 'tampa'); p(g, 'fitaTampa'); }, { x: 420 * v, y: -520 * v + 420 * v * v, r: v * 2.4, py: -200, a: 1 - prog(v, .75, 1) });
  }, { x: x - sai * 60, y: 1322 + sai * 60, r: tr, s: 1 - sai * .5, a: 1 - sai });
}
function cenario(g, t, q, luz) {
  p(g, 'parede'); raios(g, BX, t >= 24 ? 620 : 1120, luz, t);
  p(g, 'vidro'); g.save(); g.beginPath(); g.rect(710, 540, 230, 260); g.clip(); const r = rnd(7); for (let i = 0; i < 46; i++) { const x = 710 + r() * 230, v = 26 + r() * 40, y = 540 + (r() * 400 + q * v) % 270, z = 2 + r() * 3.5; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x + Math.sin(q + i) * 6, y, z, 0, 7); g.fill(); } g.restore(); p(g, 'grade');
  em(g, () => p(g, 'guirlanda'), { y: Math.sin(q * 1.3) * 3 });
  p(g, 'chao');
}
function frente(g, t, q, cor) {
  em(g, () => p(g, 'arvore'), { px: 172, py: 1240, r: Math.sin(q * 1.1) * .008 });
  if (cor > 0) BOLAS.forEach(([x, y, c], i) => { const a = cor * (.35 + .35 * Math.sin(q * 3 + i * 1.9)), z = g.createRadialGradient(x, y, 2, x, y, 46), k = ['255,110,100', '255,220,120', '150,195,255'][c]; z.addColorStop(0, `rgba(${k},${a})`); z.addColorStop(1, `rgba(${k},0)`); g.fillStyle = z; g.fillRect(x - 46, y - 46, 92, 92); });
  const anj = prog(t, 20.4, 21); em(g, () => p(g, 'estTopo'), { x: 172, y: 640, r: Math.sin(q * 1.6) * .08, s: 1 + cor * .06 * Math.sin(q * 4) });
  p(g, 'tapete'); return anj;
}
function titulo(g, linhas, a, y = 334) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.font = '600 84px Fraunces'; g.fillStyle = '#F9ECCB'; g.shadowColor = 'rgba(30,5,8,.45)'; g.shadowBlur = 10; g.shadowOffsetY = 4; linhas.forEach((l, i) => g.fillText(l, W / 2, y + i * 96 + (1 - ease(a)) * 24)); g.restore();
}
// borda de papel rasgado
const dentes = (() => { const r = rnd(31); return [...Array(220)].map(() => r()); })();
const rasgo = (g, R, extra = 0) => { g.beginPath(); for (let i = 0; i <= 220; i++) { const a = i / 220 * Math.PI * 2, m = Math.min(1, R / 700), v = R + (extra * (1 + dentes[(i * 7) % 220] * .8) + (dentes[i % 220] - .5) * 30 + Math.sin(a * 9) * 22) * m; g.lineTo(BX + Math.cos(a) * v, 1110 + Math.sin(a) * v); } g.closePath(); };

function draw(t) {
  const q = Math.floor(t * 12 + 1e-6) / 12, cor = ease(prog(t, 9, 12)), luz = ease(prog(t, 8.7, 10)) * lerp(.85, .55, prog(t, 14, 18));
  const z = t < 9 ? lerp(1.13, 1.06, io(prog(t, 0, 8.5))) : lerp(1.06, 1, io(prog(t, 8.8, 12))) + .03 * io(prog(t, 24, 27.5));
  const g = oc; g.clearRect(0, 0, W, H);
  camera(g, z, .7, () => cenario(g, t, q, luz));
  camera(g, z, .9, () => { frente(g, t, q, cor); criaturas(g, t, q, false); });
  camera(g, z, 1, () => { estrelas(g, t, q); crianca(g, t, q); presente(g, t, q); livroMaos(g, t, q); criaturas(g, t, q, true); });
  // mundo cinza; a cor abre como papel rasgado a partir do livro
  const R = io(prog(t, 8.9, 12.2)) * 1700;
  if (R < 1650) { ctx.save(); ctx.filter = 'grayscale(1) brightness(.78) contrast(.95)'; ctx.drawImage(off, 0, 0); ctx.restore(); camera(ctx, z, 1, () => presente(ctx, t, q, true));
    if (t >= 7 && t < 8.9) { /* o livro já nasce com cor */ camera(ctx, z, 1, () => { livroMaos(ctx, t, q, 'grayscale(1) brightness(.78) contrast(.95)'); }); } }
  if (R > 0) { if (R < 1650) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 24; ctx.fillStyle = '#F5EAD0'; rasgo(ctx, R, 18); ctx.fill(); ctx.restore(); } ctx.save(); if (R < 1650) { rasgo(ctx, R); ctx.clip(); } ctx.drawImage(off, 0, 0); ctx.restore(); }
  const vg = ctx.createRadialGradient(W / 2, 900, 700, W / 2, 900, 1350); vg.addColorStop(0, 'rgba(20,4,6,0)'); vg.addColorStop(1, 'rgba(20,4,6,.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  titulo(ctx, ['Tem dias que o mundo', 'parece cinza.'], prog(t, .3, 1) * (1 - prog(t, 3.8, 4.4)));
  titulo(ctx, ['A melhor história é', 'a que a gente sente.'], prog(t, 24.2, 24.9) * (1 - prog(t, 27.3, 27.7)));
  if (t >= 27.5) fecho(t, q);
}
function fecho(t, q) {
  const k = io(prog(t, 27.5, 28.2)), y = lerp(H + 80, -80, k); ctx.save();
  const borda = d => { ctx.beginPath(); ctx.moveTo(-40, H + 200); for (let i = 0; i <= 90; i++) ctx.lineTo(-40 + i * 13, y + d + (dentes[i] - .5) * 26 + Math.sin(i * .4) * 12); ctx.lineTo(W + 100, H + 200); ctx.closePath(); };
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.fillStyle = '#F5EAD0'; borda(0); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#4A0E1A'; borda(24); ctx.fill(); ctx.clip();
  ctx.globalCompositeOperation = 'soft-light'; ctx.drawImage(TEC, 0, 0, W, 1350); ctx.drawImage(TEC, 0, 1350, W, 1350); ctx.globalCompositeOperation = 'source-over';
  const a = s => ease(prog(t, 27.95 + s, 28.45 + s)), sobe = (n, fn) => { ctx.save(); ctx.globalAlpha = a(n); ctx.translate(0, (1 - a(n)) * 40); fn(); ctx.restore(); };
  sobe(0, () => { em(ctx, () => p(ctx, 'estTopo'), { x: W / 2, y: 600, s: 1.5, r: Math.sin(q * 2) * .1 }); ctx.textAlign = 'center'; ctx.fillStyle = '#F9ECCB'; ctx.font = '600 176px Fraunces'; ctx.fillText('Feliz Natal', W / 2, 850); });
  sobe(.2, () => { ctx.drawImage(LOGO, W / 2 - 400, 950, 800, 170); ctx.fillStyle = '#EAC35F'; ctx.textAlign = 'center'; ctx.font = '600 46px "DM Sans"'; ctx.fillText('@sebolinhas_', W / 2, 1200); });
  ctx.restore();
}
// Capa do Reel (1080×1920): tudo que importa fica entre y 240 e 1680, a área 3:4 da grade do perfil.
function capa() {
  const D = 200, t = 21.3, q = t, g = oc, desce = (c, fn) => { c.save(); c.translate(0, D); fn(); c.restore(); };
  g.clearRect(0, 0, W, H); g.fillStyle = '#A32A36'; g.fillRect(0, 0, W, H);
  desce(g, () => {
    p(g, 'parede'); g.save(); g.beginPath(); g.rect(-80, -280, 1240, 206); g.clip(); em(g, () => p(g, 'parede'), { y: -1080 }); g.restore();
    raios(g, BX, 1120, .8, t); p(g, 'chao'); frente(g, t, q, 1);
    crianca(g, t, q); livroMaos(g, t, q);
    [['dragao', 372, 672, .84], ['pegaso', 806, 712, .86, -1], ['raposa', 872, 1262, 1.06], ['leao', 322, 1266, .92], ['planeta', 915, 930, .95]].forEach(([n, x, y, s, v = 1]) => em(g, () => corpo[n](g, q + 1), { x, y, sx: s * v, sy: s }));
    [[592, 615, 1.3, 0], [650, 535, .8, 1], [545, 530, .7, 2], [735, 960, .8, 0], [425, 850, .9, 1], [1000, 830, .7, 2]].forEach(([x, y, s, k]) => em(g, () => p(g, 'e' + k), { x, y, s, r: x }));
  });
  ctx.save(); ctx.filter = 'grayscale(1) brightness(.72) contrast(.95)'; ctx.drawImage(off, 0, 0); ctx.restore();
  desce(ctx, () => { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 28; ctx.fillStyle = '#F5EAD0'; rasgo(ctx, 680, 18); ctx.fill(); ctx.restore(); });
  ctx.save(); ctx.translate(0, D); rasgo(ctx, 680); ctx.translate(0, -D); ctx.clip(); ctx.drawImage(off, 0, 0); ctx.restore();
  ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
  ctx.font = '600 132px Fraunces'; ctx.fillStyle = '#F9ECCB'; ctx.fillText('O presente que', W / 2, 408);
  const a = 'coloriu', b = ' o mundo', la = ctx.measureText(a).width, lb = ctx.measureText(b).width, x0 = (W - la - lb) / 2; ctx.textAlign = 'left';
  ctx.fillStyle = OURO; ctx.fillText(a, x0, 552); ctx.fillStyle = '#F9ECCB'; ctx.fillText(b, x0 + la, 552);
  ctx.textAlign = 'center'; ctx.font = '600 44px "DM Sans"'; ctx.fillText('@sebolinhas_', W / 2, 1662); ctx.shadowColor = 'transparent';
}
