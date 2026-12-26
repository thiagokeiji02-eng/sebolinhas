// Livro × filme: Nicholas Sparks (26/12). Reaproveita as funções e peças de papel do vídeo de Natal (carregado antes deste arquivo).
// "No filme" é cinza, com tiras de película; o papel rasga e "no livro" ganha cor. 28,5 s. Tempos casados com trilha.py.
const T = { livro: 2.45, A: 4.5, corA: 8.6, B: 12.7, corB: 16.8, D: 20.9, fim: 25 };
const AZUL = '#3E6F96', NOITE = '#1F2F5C';
const onda = (y, amp, per, h, x0 = -200, x1 = 1300) => { let d = `M${x0},${y + h}V${y}`; for (let x = x0, i = 0; x < x1; x += per, i++) d += `Q${x + per / 2},${y + (i % 2 ? amp : -amp)} ${x + per},${y}`; return d + `V${y + h}Z`; };
const FAIXA = [-200, 0, 1500, 0], larga = (y, h) => [-200, y, 1500, h];
// pessoas: mesmas medidas da criança do Natal (cabeça em 0,876; tronco até 1170)
function gente(n, { pele = PELE, cab, roupa, manga, calca, longo, dx = 0, oculos }) {
  const fr = longo ? 'M-82,884Q-90,784 0,780Q90,784 82,884Q66,838 26,808Q-14,858 -82,884Z' : 'M-84,868Q-100,768 6,764Q100,770 84,868Q76,836 54,826Q0,840 -48,818Q-78,838 -84,868Z';
  const base = [[el(0, 876, 78, 80), pele], P(el(dx - 46, 906, 14, 10), '#DB7F68'), P(el(dx + 46, 906, 14, 10), '#DB7F68')], ab = [[-28, 28].flatMap(x => [olho(x + dx, 884, 9), P(el(x + dx + 3, 880, 3), '#FFFFFF')])].flat();
  const oc = oculos ? [-29, 29].map(x => L(el(x + dx, 884, 22), '#5A3A26', 5)).concat([L(`M${dx - 7},882H${dx + 7}`, '#5A3A26', 5)]) : [];
  const boca = P(`M${dx - 22},908Q${dx},936 ${dx + 22},908Q${dx},914 ${dx - 22},908Z`, '#8C2B25'), fech = [-28, 28].map(x => L(`M${x + dx - 12},886Q${x + dx},875 ${x + dx + 12},886`, '#2A1712', 6));
  const cx = [-130, 740, 260, 240];
  if (longo) PECAS[n + 'Atras'] = [[-130, 740, 260, 330], [['M-92,884Q-104,770 0,762Q104,770 92,884Q112,990 84,1040Q0,1010 -84,1040Q-112,990 -92,884Z', cab]]];
  PECAS[n + 'Aberto'] = [cx, [...base, ...ab, boca, [fr, cab], ...oc]]; PECAS[n + 'Pisca'] = [cx, [...base, ...fech, boca, [fr, cab], ...oc]];
  PECAS[n + 'Chora'] = [cx, [...base, ...ab, L(`M-44,862L-18,850`, cab, 6), L(`M44,862L18,850`, cab, 6), L('M-20,926Q-10,914 0,922Q10,930 20,918', '#8C2B25', 6), [fr, cab]]];
  PECAS[n + 'Susto'] = [cx, [...base, ...ab, P(el(0, 922, 10, 12), '#8C2B25'), [fr, cab]]];
  PECAS[n + 'Tronco'] = [[-120, 910, 240, 280], [[re(-24, 926, 48, 50), '#BF8456'], ['M-88,1170L-76,1012Q-66,950 0,950Q66,950 76,1012L88,1170Z', roupa]]];
  PECAS[n + 'Pernas'] = [[-200, 1110, 400, 180], [['M-176,1206Q-150,1124 0,1140Q150,1124 176,1206Q160,1262 0,1250Q-160,1262 -176,1206Z', calca], [el(-96, 1240, 50, 23), '#F3E3C2'], [el(96, 1240, 50, 23), '#F3E3C2']]];
  [-1, 1].forEach(s => { PECAS[n + 'B' + s] = [[s < 0 ? -200 : 20, 970, 180, 220], [[`M${s * 74},998Q${s * 140},1050 ${s * 158},1128L${s * 122},1140Q${s * 104},1086 ${s * 56},1052Z`, manga], [el(s * 142, 1140, 20), pele]]]; });
}
gente('ela', { cab: '#5A2E1C', roupa: '#3E7F8C', manga: '#33707C', calca: '#7E1C27', longo: 1 });
gente('allie', { cab: '#A8502B', roupa: '#F1E2C0', manga: '#E4D0A4', calca: '#F1E2C0', longo: 1, dx: -13 });
gente('noah', { cab: '#6B4226', roupa: AZUL, manga: '#335E80', calca: '#5B3A26', dx: 13 });
gente('jamie', { cab: '#6A3D22', roupa: '#C2566A', manga: '#AC485C', calca: '#7C5A8C', longo: 1, dx: -10 });
gente('landon', { cab: '#33211A', roupa: '#A8322F', manga: '#912925', calca: '#2F5E8C', dx: 10 });
gente('velho', { cab: '#E4DFD4', roupa: '#A97A35', manga: '#946A2C', calca: '#4B4038', oculos: 1 });
const usadas = ['chao', 'vidro', 'grade', 'aberto', 'e0'];
Object.keys(PECAS).forEach(n => { if (!usadas.includes(n) && !/^(ela|allie|noah|jamie|landon|velho)[A-Z]/.test(n)) delete PECAS[n]; });
const capaLivro = (c, arte) => [[-160, -230, 320, 460], [[re(-128, -190, 268, 390), '#FBF0D2'], [re(-136, -200, 268, 390), c], ...arte, P(re(-136, -200, 16, 390), '#00000033')]];
Object.assign(PECAS, {
  // sala
  papelSala: [[-80, -80, 1240, 1400], [[re(-80, -80, 1240, 1400), '#8E3344', { fundo: 1 }], ...[...Array(11)].map((_, i) => [re(-60 + i * 112, -80, 40, 1400), '#9B3E4E', { fundo: 1 }])]],
  tapeteSala: [[40, 1190, 1060, 340], [[el(570, 1350, 480, 130), '#D9A441'], [el(570, 1350, 420, 106), '#F0DDB4'], [el(570, 1350, 392, 94), '#D9A441']]],
  sofa: [[90, 820, 960, 480], [['M190,1230V950Q190,870 270,870H870Q950,870 950,950V1230Z', '#5C7F4E'], [re(230, 1140, 680, 100), '#6D9160'], ['M130,1262V1050Q130,1000 185,1000Q240,1000 240,1050V1262Z', '#4F7043'], ['M900,1262V1050Q900,1000 955,1000Q1010,1000 1010,1050V1262Z', '#4F7043']]],
  luminaria: [[80, 520, 240, 740], [[re(191, 660, 12, 570), '#5B3220'], [el(197, 1234, 52, 14), '#5B3220'], ['M150,560H244L292,690H102Z', '#F2C24C']]],
  tv: [[-240, -150, 480, 330], [L('M-30,-40L-100,-130', '#2B2320', 8), L('M30,-40L100,-130', '#2B2320', 8), ['M-190,-50H190Q214,-50 214,-26V140Q214,164 190,164H-190Q-214,164 -214,140V-26Q-214,-50 -190,-50Z', '#4A3730'], [re(-120, 0, 240, 110), '#3A2A25'], ...[0, 1, 2, 3].map(i => P(re(-90, 18 + i * 22, 180, 8), '#241916'))]],
  balde: [[-110, 1030, 220, 200], [...[[-52, 1062], [-20, 1050], [14, 1054], [48, 1062], [-36, 1072], [30, 1072]].map(([x, y]) => [el(x, y, 24, 20), '#FFF0C4']), ['M-80,1070H80L60,1200H-60Z', '#F9ECCB'], ...[-1, 0, 1].map(i => P(`M${i * 46 - 12},1070h24l${-i * 6 - 2},130h-20Z`, VERM))]],
  lagrima: [[-20, -30, 40, 60], [['M0,-20Q14,2 12,10A12,12 0 0 1 -12,10Q-14,2 0,-20Z', '#7FC0EA']]],
  coracao: [[-50, -50, 100, 100], [['M0,34Q-46,2 -36,-20Q-20,-40 0,-14Q20,-40 36,-20Q46,2 0,34Z', VERM]]],
  // livros
  livroA: capaLivro('#2E7C92', [P(el(0, 40, 74), '#F4B860'), P('M-120,70Q-60,54 0,70T132,70V190H-120Z', '#1F5C70'), P('M-74,78Q0,112 74,78Q62,112 34,114H-34Q-62,112 -74,78Z', '#7A4326'), P(el(-18, 62, 11), '#F9ECCB'), P(el(18, 62, 11), '#F9ECCB')]),
  livroB: capaLivro(NOITE, [P(el(-60, 36, 5), OURO), P(el(72, 20, 5), OURO), P(el(48, 74, 4), OURO), P(est(4, 46, 36), OURO), P('M-120,130Q0,84 132,126V190H-120Z', '#2F6B4B'), P(el(-14, 112, 10), '#F9ECCB'), P(el(12, 112, 10), '#F9ECCB')]),
  // lago
  ceuA: [[-80, -80, 1240, 1200], [[re(-80, -80, 1240, 1200), '#A84258', { fundo: 1 }]]],
  solA: [[-60, 330, 1260, 900], [[el(570, 850, 600, 500), '#C4574F'], [el(570, 850, 455, 385), '#DB7A4C'], [el(570, 850, 310, 285), '#EE9E52']]],
  sol: [[350, 620, 440, 440], [[el(570, 840, 200), '#F9CC70']]],
  morrosA: [larga(850, 300), [[onda(960, 70, 300, 180), '#6A3658'], [onda(1010, 44, 210, 130), '#4C2D52']]],
  agua1: [larga(1020, 330), [[onda(1062, 14, 90, 280), '#3E8C9C']]], agua2: [larga(1130, 330), [[onda(1165, 18, 110, 290), '#2F7488']]], agua3: [larga(1210, 760), [[onda(1240, 20, 130, 730), '#225C70']]],
  canoa: [[-380, -80, 760, 220], [['M-350,-52Q-240,6 0,6Q240,6 350,-52Q330,76 190,94H-190Q-330,76 -350,-52Z', '#8A4B2A'], ['M-338,-20Q-230,34 0,34Q230,34 338,-20L334,4Q220,56 0,56Q-220,56 -334,4Z', '#B06A3C']]],
  guarda: [[-300, -230, 600, 520], [[re(-6, -20, 12, 270), '#5B3220'], ['M-270,0Q-246,-184 0,-196Q246,-184 270,0Q225,-38 180,0Q135,-38 90,0Q45,-38 0,0Q-45,-38 -90,0Q-135,-38 -180,0Q-225,-38 -270,0Z', '#B5273A'], ['M-90,0Q-80,-150 0,-196Q80,-150 90,0Q45,-38 0,0Q-45,-38 -90,0Z', '#D24A55']]],
  cisne: [[-150, -170, 300, 230], [['M-66,8Q-108,-44 -76,-88Q-60,-114 -84,-122L-92,-146Q-40,-150 -44,-104Q-46,-78 -62,-62Q-66,-40 -40,-30Z', '#FBF8F0'], ['M-86,2Q-84,-36 -34,-38Q24,-44 62,-22Q92,-40 104,-66Q106,14 48,34H-42Q-78,30 -86,2Z', '#FBF8F0'], ['M-30,-6Q20,-34 84,-26Q50,18 0,18Q-24,14 -30,-6Z', '#E6E6EA'], [el(-82, -130, 21, 18), '#FBF8F0'], P('M-98,-138L-134,-122L-96,-118Z', '#E58A35'), P(el(-86, -134, 4), '#2A1712')]],
  gota: [[-15, -30, 30, 60], [['M0,-20Q9,0 8,8A8,8 0 0 1 -8,8Q-9,0 0,-20Z', '#A9CBE6']]],
  carta: [[-60, -45, 120, 90], [[re(-44, -30, 88, 60), '#FFF3D6'], L('M-42,-28L0,6L42,-28', '#D6B983', 4), P('M0,16Q-16,4 -12,-4Q-6,-10 0,-2Q6,-10 12,-4Q16,4 0,16Z', VERM)]],
  vidro: [[660, 490, 330, 350], [[re(690, 520, 270, 300), '#F3E3C2'], [re(710, 540, 230, 260), '#27457F'], [el(880, 600, 30), '#FFF1C9'], ['M710,800V745Q770,700 830,740Q880,712 940,745V800Z', '#2F6B4B']]],
  agua4: [larga(1410, 560), [[onda(1440, 22, 150, 520), '#1B4C60']]], agua5: [larga(1610, 400), [[onda(1640, 24, 170, 340), '#143C4F']]],
  flor0: [[-40, -60, 80, 110], [L('M0,0V44', '#24583A', 6), ...[0, 1, 2, 3, 4].map(i => [el(Math.cos(i * 1.257) * 15, Math.sin(i * 1.257) * 15 - 6, 11), '#F9ECCB']), P(el(0, -6, 8), OURO)]],
  flor1: [[-40, -60, 80, 110], [L('M0,0V44', '#24583A', 6), ...[0, 1, 2, 3, 4].map(i => [el(Math.cos(i * 1.257) * 15, Math.sin(i * 1.257) * 15 - 6, 11), '#D24A55']), P(el(0, -6, 8), OURO)]],
  // colina
  ceuB: [[-80, -80, 1240, 1400], [[re(-80, -80, 1240, 1400), NOITE, { fundo: 1 }]]],
  halo: [[-80, 200, 1240, 1000], [[el(570, 900, 620, 430), '#29407A'], [el(570, 940, 470, 320), '#36558F']]],
  lua: [[760, 500, 220, 220], [[el(870, 610, 74), '#FFEFC4'], P(el(846, 590, 14), '#F0D898'), P(el(892, 634, 10), '#F0D898')]],
  morrosB: [larga(900, 400), [[onda(1000, 90, 380, 280), '#2B5A5C'], [onda(1080, 50, 270, 200), '#2C6B50']]],
  igreja: [[-110, -290, 220, 310], [[re(-60, -110, 120, 120), '#F6EEDC'], ['M-76,-104L0,-168L76,-104Z', '#A63A3A'], [re(-20, -196, 40, 60), '#F6EEDC'], ['M-28,-192L0,-262L28,-192Z', '#A63A3A'], P('M-16,10V-40Q0,-62 16,-40V10Z', '#7A4326'), P('M-44,-40V-66Q-36,-78 -28,-66V-40Z', OURO), P('M28,-40V-66Q36,-78 44,-66V-40Z', OURO)]],
  colina: [larga(1090, 900), [['M-200,1190Q360,1090 1300,1200V1990H-200Z', '#3C8255'], ['M-200,1420Q500,1360 1300,1440V1990H-200Z', '#2F6B45']]],
  manta: [[90, 1170, 620, 110], [[el(395, 1226, 290, 40), '#D24A55'], [el(395, 1226, 258, 28), '#F0DDB4']]],
  luneta: [[-150, -190, 320, 330], [L('M0,-20L-54,120', '#5B3220', 9), L('M0,-20L54,120', '#5B3220', 9), L('M0,-20V124', '#5B3220', 9), ['M-104,18L84,-114L112,-74L-80,54Z', '#C98B3A'], ['M78,-128L122,-68L142,-84L98,-144Z', '#E9B860']]],
  banco: [[-200, 1020, 400, 260], [[re(-150, 1050, 300, 34), '#8A4B2A'], [re(-150, 1098, 300, 34), '#8A4B2A'], [re(-140, 1040, 18, 210), '#6B3A20'], [re(122, 1040, 18, 210), '#6B3A20']]],
});
// Mesma aparência do Natal, mas a textura entra no canvas (e não dentro de cada SVG): gasta muito menos memória.
async function preparar() {
  const f = ([d, c, o = {}]) => o.linha ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${o.linha}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${d}" fill="${c}" ${o.mini || o.fundo ? '' : `stroke="${claro(c)}" stroke-width="2.5" filter="url(#s)"`}/>`;
  for (const [n, [[x, y, w, h], s]] of Object.entries(PECAS)) {
    const im = new Image(), k = w > 1200 ? 1 : 1.5, cw = Math.ceil(w * k), ch = Math.ceil(h * k), novo = () => Object.assign(document.createElement('canvas'), { width: cw, height: ch });
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}" viewBox="${x} ${y} ${w} ${h}"><defs><filter id="s" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="3" dy="7" stdDeviation="5" flood-opacity=".42"/></filter></defs>${s.map(f).join('')}</svg>`);
    await im.decode(); const c = novo(), g = c.getContext('2d'), m = novo(), mg = m.getContext('2d'); g.drawImage(im, 0, 0, cw, ch);
    for (let a = 0; a < cw; a += 1080 * k) for (let b = 0; b < ch; b += 1350 * k) mg.drawImage(TEC, a, b, 1080 * k, 1350 * k);
    mg.globalCompositeOperation = 'destination-in'; mg.drawImage(c, 0, 0); g.globalCompositeOperation = 'soft-light'; g.drawImage(m, 0, 0); m.width = 0; IMG[n] = [c, x, y, w, h];
  }
}
// texto das capas, escrito no canvas (a fonte não entra no SVG)
function capaTexto(g, n) { p(g, n); g.save(); g.textAlign = 'center'; g.fillStyle = '#F9ECCB'; g.font = '600 ' + (n === 'livroA' ? 40 : 34) + 'px Fraunces'; (n === 'livroA' ? ['Diário de', 'uma Paixão'] : ['Um Amor para', 'Recordar']).forEach((l, i) => g.fillText(l, 6, -138 + i * 42)); g.font = '600 21px "DM Sans"'; g.fillText('Nicholas Sparks', 6, 172); g.restore(); }
function pessoa(g, n, q, { x, y = 1240, s = 1, rosto, f = 0, incl = 0, pernas = 1, frente, bracos = 1, r = 0 } = {}) {
  const resp = Math.sin(q * 2.2 + f) * 3, gi = incl + Math.sin(q * 1.4 + f) * .03, face = rosto || ((q + f) % 3.1 < .17 ? 'Pisca' : 'Aberto'), cab = k => em(g, () => p(g, n + k), { y: resp, py: 956, r: gi });
  em(g, () => { if (PECAS[n + 'Atras']) cab('Atras'); if (pernas) p(g, n + 'Pernas'); p(g, n + 'Tronco'); cab(face); if (frente) frente(resp, gi); if (bracos) [-1, 1].forEach(k => p(g, n + 'B' + k)); }, { x, y: y - 1240 * s + 0, sx: s, sy: s, r });
}
const lagrimas = (g, q, a) => [-1, 1].forEach((s, i) => { const k = (q * .8 + i * .5) % 1; em(g, () => p(g, 'lagrima'), { x: s * (34 + k * 12), y: 902 + k * 66, s: .75, a: a * Math.min(1, k * 6) * (1 - prog(k, .75, 1)) }); });

// ---------- cenas ----------
function sala(g, t, q, final, [xa, xb, yl] = [232, 862, 690]) {
  p(g, 'papelSala');
  const cor = final || t > T.livro; if (cor) raios(g, BX, 1120, final ? .55 : .7 * ease(prog(t, T.livro, 3.2)), t);
  if (!final) { p(g, 'vidro'); g.save(); g.beginPath(); g.rect(710, 540, 230, 260); g.clip(); const r = rnd(9); for (let i = 0; i < 26; i++) { const v = 300 + r() * 120; em(g, () => p(g, 'gota'), { x: 710 + r() * 230, y: 520 + (r() * 300 + q * v) % 300, s: .6 }); } g.restore(); p(g, 'grade'); p(g, 'luminaria'); }
  p(g, 'chao'); p(g, 'tapeteSala'); p(g, 'sofa');
  if (cor) coracoes(g, t, q, final ? T.D + .4 : T.livro + .3, final ? 16 : 14);
  const cai = prog(t, 2.0, T.livro + .1), susto = !final && t > 1.95 && t < 3.1, chora = !final && t <= 1.95;
  pessoa(g, 'ela', q, { x: BX, incl: chora ? .06 * Math.sin(q * 2) : .02, rosto: chora ? (q % 1.9 < .17 ? 'Pisca' : 'Chora') : susto ? 'Susto' : undefined, bracos: 0, frente: (dy, gi) => {
    if (chora || final) em(g, () => lagrimas(g, q, final ? .9 : 1), { y: dy, py: 956, r: gi });
    if (!final && t < 2.75) { const v = prog(t, 2.05, 2.75); em(g, () => p(g, 'balde'), { x: -520 * v, y: -430 * v + 760 * v * v, r: -v * 2.6, py: 1130, a: 1 - prog(v, .8, 1) }); }
    if (final || cai > 0) { const a = final ? 1 : io(prog(t, T.livro, T.livro + .45)), y = final ? 0 : lerp(-1300, 0, cai * cai) + Math.sin(prog(t, 2.55, 2.95) * Math.PI) * 22 * (t > 2.55 ? 1 : 0); em(g, () => a < .5 ? em(g, () => capaTexto(g, 'livroA'), { y: 1080, sx: .62 * (1 - a * 1.7), sy: .62, r: (1 - cai) * 1.2 }) : em(g, () => p(g, 'aberto'), { py: 1160, sx: .3 + .7 * (a * 2 - 1), sy: 1 }), { y: y + Math.sin(q * 2) * 3 }); }
    [-1, 1].forEach(k => p(g, 'elaB' + k));
  } });
  if (!final) { // televisão vista por trás, com a luz do filme
    const some = io(prog(t, T.livro, 3.1)), z = .55 + .2 * Math.sin(q * 11) + .15 * Math.sin(q * 5.3);
    if (some < 1) { const l = g.createRadialGradient(BX, 1330, 60, BX, 1330, 640); l.addColorStop(0, `rgba(235,243,255,${.75 * z * (1 - some)})`); l.addColorStop(1, 'rgba(235,243,255,0)'); g.fillStyle = l; g.fillRect(0, 600, W, 900); em(g, () => p(g, 'tv'), { x: BX, y: 1420 + some * 700, s: 1.05 }); }
  } else {
    [['livroA', xa, -.09, .35], ['livroB', xb, .09, .6]].forEach(([n, x, r, d], i) => { const k = prog(t, T.D + d, T.D + d + .7); if (k > 0) em(g, () => capaTexto(g, n), { x, y: lerp(200, yl, salto(k)) + Math.sin(q * 1.7 + i * 2) * 9 * k, r: r + Math.sin(q * 1.3 + i) * .025, s: .86, a: clamp(k * 5) }); });
  }
}
function coracoes(g, t, q, t0, n) {
  const r = rnd(41); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.1, d = 330 + r() * 360, s = .4 + r() * .5, k = prog(t, t0 + i * .13, t0 + i * .13 + 2.2); if (k > 0 && k < 1) em(g, () => p(g, i % 3 ? 'coracao' : 'e0'), { x: BX + Math.cos(a) * d * ease(k), y: 1080 + Math.sin(a) * d * ease(k), r: Math.sin(q * 2 + i) * .3, s: s * Math.min(1, k * 5), a: 1 - prog(k, .7, 1) }); }
}
function lago(g, t, q) {
  const cor = t >= T.corA; p(g, 'ceuA'); em(g, () => p(g, 'solA'), { px: 570, py: 850, s: 1 + Math.sin(q) * .008 }); p(g, 'sol'); em(g, () => p(g, 'morrosA'), { x: -t * 3 + 24 });
  em(g, () => p(g, 'agua1'), { x: Math.sin(q * .8) * 34, y: Math.sin(q * 1.3) * 5 });
  const cai = (frente) => { const r = rnd(frente ? 5 : 3), n = cor ? 13 : 46; for (let i = 0; i < n; i++) { const x = r() * 1160 - 40, v = cor ? 120 + r() * 80 : 780 + r() * 260, y0 = r(), per = 1500, y = (y0 * per + q * v) % per - 60, s = cor ? .62 + r() * .5 : .8 + r() * .7; if (y > 1230) continue; if (frente && x > 250 && x < 880 && y > 660) continue;
    em(g, () => p(g, cor ? 'carta' : 'gota'), { x: x + (cor ? Math.sin(q * 1.6 + i) * 34 : 0), y, r: cor ? Math.sin(q * 1.9 + i * 2) * .5 : 0, s, a: Math.min(1, (1230 - y) / 80) * (cor && x > 40 && x < 1040 ? prog(y, 480, 540) : 1) }); } };
  cai(false);
  const b = Math.sin(q * 1.5) * .025, by = Math.sin(q * 1.9) * 7;
  em(g, () => p(g, 'cisne'), { x: 905 - t * 4 + 30, y: 1120 + Math.sin(q * 1.6) * 5, s: .72, r: Math.sin(q * 1.6) * .03 });
  em(g, () => { em(g, () => p(g, 'guarda'), { y: -272, s: 1.06 }); const j = { pernas: 0, s: .8, y: 90 }, bj = io(prog(t, 5.7, 6.4)) * (1 - .55 * io(prog(t, 8.7, 9.6))), fecha = bj > .6 ? { rosto: 'Pisca' } : {}; pessoa(g, 'noah', q, { ...j, ...fecha, x: -112 + 34 * bj, incl: .1 + .13 * bj, f: 1 }); pessoa(g, 'allie', q, { ...j, ...fecha, x: 112 - 34 * bj, incl: -.1 - .13 * bj, f: 2.2 }); [0, .5, 1].forEach((d, i) => { const k = prog(t, 6.4 + d, 8.2 + d); if (k > 0 && k < 1) em(g, () => p(g, 'coracao'), { x: (i - 1) * 30 + Math.sin(k * 6 + i) * 14, y: -270 - 150 * k, s: .35 + .35 * k, a: 1 - prog(k, .7, 1) }); }); p(g, 'canoa'); }, { x: BX, y: 1112 + by, r: b });
  em(g, () => p(g, 'agua2'), { x: Math.sin(q * .9 + 1) * 44, y: 12 + Math.sin(q * 1.5 + 1) * 6 });
  em(g, () => p(g, 'cisne'), { x: 150 + t * 5 - 40, y: 1222 + Math.sin(q * 1.8 + 1) * 5, sx: -.82, sy: .82, r: Math.sin(q * 1.8) * .03 });
  em(g, () => p(g, 'agua3'), { x: Math.sin(q + 2) * 54, y: Math.sin(q * 1.6 + 2) * 6 }); em(g, () => p(g, 'agua4'), { x: Math.sin(q * .8 + 3) * 60 }); em(g, () => p(g, 'agua5'), { x: Math.sin(q * .7 + 4) * 66 }); cai(true);
}
function colina(g, t, q) {
  const cor = prog(t, T.corB, T.corB + 1.4); p(g, 'ceuB'); p(g, 'halo'); p(g, 'lua');
  const r = rnd(18); for (let i = 0; i < 15; i++) { const x = 60 + i * 69 + (r() - .5) * 30, y = 540 + r() * 270, s = .5 + r() * .75; if (x > 760 && x < 985 && y < 740) continue; const yy = y + Math.sin(q * 1.2 + i) * 6; g.strokeStyle = 'rgba(255,240,205,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, -20); g.lineTo(x, yy - 20 * s); g.stroke(); em(g, () => p(g, 'e0'), { x, y: yy, s: s * (1 + .5 * cor * (.6 + .4 * Math.sin(q * 3 + i * 1.7))), r: Math.sin(q * 1.4 + i) * .25 }); }
  em(g, () => p(g, 'morrosB'), { x: -t * 3 + 40 }); em(g, () => p(g, 'igreja'), { x: 705, y: 1085, s: .8 });
  p(g, 'colina'); em(g, () => p(g, 'manta'), { x: 14 }); [[90, 1330], [210, 1480], [420, 1560], [640, 1500], [800, 1620], [930, 1450], [120, 1660], [330, 1740], [560, 1700], [1000, 1730]].forEach(([x, y], i) => em(g, () => p(g, 'flor' + i % 2), { x, y, s: .8 + i % 3 * .15, r: Math.sin(q * 1.3 + i) * .12 })); em(g, () => p(g, 'luneta'), { x: 152, y: 1120, sx: -.9, sy: .9 });
  pessoa(g, 'landon', q, { x: 322, s: .8, y: 1236, incl: .08, f: .6 }); pessoa(g, 'jamie', q, { x: 492, s: .8, y: 1240, incl: -.14, f: 2 });
  const v = prog(t, T.corB + .7, T.corB + 1.4); // Landon, 40 anos depois
  if (v > 0) em(g, () => { p(g, 'banco'); pessoa(g, 'velho', q, { x: 0, y: 1240, f: 1.3, incl: -.06, frente: () => em(g, () => p(g, 'aberto'), { py: 1160, s: .8, y: 2 }) }); }, { x: 846, y: lerp(1500, 1262, salto(v)) - 1250 * .84 , s: .84 });
}

// ---------- montagem ----------
const cinza = (c) => { c.save(); c.filter = 'grayscale(1) brightness(.8) contrast(.98)'; c.drawImage(off, 0, 0); c.restore(); };
function pelicula(c, q) { [0, W - 58].forEach(x => { c.fillStyle = '#17120F'; c.fillRect(x, 0, 58, H); c.fillStyle = '#E9DEC6'; for (let i = -1; i < 22; i++) { c.beginPath(); c.roundRect(x + 14, i * 92 + (q * 184) % 92, 30, 46, 8); c.fill(); } }); }
const cinema = (c, t, q) => { cinza(c); pelicula(c, q); };
function comRasgo(fn, R) { if (R <= 0) return; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 24; ctx.fillStyle = '#F5EAD0'; rasgo(ctx, R, 18); ctx.fill(); ctx.restore(); ctx.save(); rasgo(ctx, R); ctx.clip(); fn(); ctx.restore(); }
function pinta(cena, t, q, z) { oc.clearRect(0, 0, W, H); camera(oc, z, 1, () => cena(oc, t, q)); }
// folha nova que entra rasgada, da direita para a esquerda
function vira(k, fn) {
  if (k <= 0) return; if (k >= 1) return fn(); const x = lerp(W + 80, -80, io(k)), borda = d => { ctx.beginPath(); ctx.moveTo(W + 200, -40); for (let i = 0; i <= 110; i++) ctx.lineTo(x + d + (dentes[i] - .5) * 26 + Math.sin(i * .4) * 14, -40 + i * 18.4); ctx.lineTo(W + 200, H + 60); ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 30; ctx.fillStyle = '#F5EAD0'; borda(0); ctx.fill(); ctx.restore(); ctx.save(); borda(24); ctx.clip(); fn(); ctx.restore();
}
function bilhete(txt, ouro, y, a, sy = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.rotate(-.025); ctx.scale(1, sy); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; ctx.fillStyle = ouro ? OURO : '#E9E4D8'; ctx.beginPath(); ctx.roundRect(-158, -37, 316, 74, 10); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.fillStyle = '#3A1218'; ctx.textAlign = 'center'; ctx.font = '700 42px "DM Sans"'; ctx.fillText(txt, 0, 15); ctx.restore(); }
function legenda(txt, t, a, b) { // tira de papel na faixa de legenda (y 1270 a 1420)
  const e = ease(prog(t, a, a + .4)), s = 1 - prog(t, b - .15, b); if (e <= 0 || s <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, e * 1.5) * s; ctx.translate(W / 2 - 10, (txt.length > 1 ? 1356 : 1345) + (1 - e) * 50); ctx.rotate(.008); ctx.font = '600 56px Fraunces'; const w = Math.max(...txt.map(l => ctx.measureText(l).width)) / 2 + 44, h = txt.length > 1 ? 78 : 50;
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = '#FBF0D2'; ctx.beginPath(); for (let i = 0; i <= 30; i++) ctx.lineTo(-w + i * w / 15, -h + dentes[i] * 8); for (let i = 0; i <= 5; i++) ctx.lineTo(w + dentes[i + 40] * 12, -h + i * h * .4); for (let i = 30; i >= 0; i--) ctx.lineTo(-w + i * w / 15, h - dentes[i + 60] * 8); for (let i = 5; i >= 0; i--) ctx.lineTo(-w - dentes[i + 100] * 12, -h + i * h * .4); ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#4A0E1A'; ctx.textAlign = 'center'; txt.forEach((l, i) => ctx.fillText(l, 0, (i - (txt.length - 1) / 2) * 66 + 18)); ctx.restore();
}
function bloco(cena, t, q, ini, corte, fim) {
  const z = lerp(1.0, 1.05, prog(t, ini, fim)); pinta(cena, t, q, z);
  const R = io(prog(t, corte - .05, corte + 1.1)) * 1700; if (R < 1650) cinema(ctx, t, q); if (R >= 1650) ctx.drawImage(off, 0, 0); else comRasgo(() => ctx.drawImage(off, 0, 0), R);
}
function textos(t, ini, corte, fim, nome, filme, livro) {
  const a = prog(t, ini + .45, ini + .8) * (1 - prog(t, fim - .15, fim + .05)); titulo2(nome, a);
  const g = prog(t, corte, corte + .4), livroJa = g > .5; bilhete(livroJa ? 'NO LIVRO' : 'NO FILME', livroJa, 432, a, Math.max(.05, Math.abs(1 - 2 * g)));
  legenda(filme, t, ini + .7, corte + .05); legenda(livro, t, corte + .45, fim + .02);
}
function titulo2(l, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.font = '600 82px Fraunces'; ctx.fillStyle = '#F9ECCB'; ctx.shadowColor = 'rgba(20,4,8,.65)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4; ctx.fillText(l, W / 2, 352 + (1 - ease(a)) * 24); ctx.restore(); }

function draw(t) {
  const q = Math.floor(t * 12 + 1e-6) / 12; ctx.globalAlpha = 1;
  const V = .55, a1 = prog(t, T.A - V / 2, T.A + V / 2), b1 = prog(t, T.B - V / 2, T.B + V / 2), d1 = prog(t, T.D - V / 2, T.D + V / 2);
  if (a1 < 1) { pinta((g, a, b) => sala(g, a, b, false), t, q, lerp(1.08, 1.02, prog(t, 0, T.A))); const R = io(prog(t, T.livro, T.livro + 1)) * 1700; if (R < 1650) cinza(ctx); if (R >= 1650) ctx.drawImage(off, 0, 0); else comRasgo(() => ctx.drawImage(off, 0, 0), R); titulo(ctx, ['O filme te fez', 'chorar?'], Math.min(1, .6 + t * 2) * (1 - prog(t, 2.25, 2.45)), 350); titulo(ctx, ['O livro faz pior.'], prog(t, 2.6, 2.9), 390); }
  if (a1 > 0 && b1 < 1) vira(a1, () => { bloco(lago, t, q, T.A, T.corA, T.B); textos(t, T.A, T.corA, T.B, 'Diário de uma Paixão', ['Você vê o beijo na chuva.'], ['Você sente quase', '14 anos de espera.']); });
  if (b1 > 0 && d1 < 1) vira(b1, () => { bloco(colina, t, q, T.B, T.corB, T.D); textos(t, T.B, T.corB, T.D, 'Um Amor para Recordar', ['Você vê o amor acontecer.'], ['Landon ainda sente tudo,', '40 anos depois.']); });
  if (d1 > 0) vira(d1, () => { pinta((g, a, b) => sala(g, a, b, true), t, q, lerp(1, 1.04, prog(t, T.D, T.fim))); ctx.drawImage(off, 0, 0); titulo(ctx, ['Qual te fez', 'chorar mais?'], prog(t, T.D + .4, T.D + .8), 330); });
  const vg = ctx.createRadialGradient(W / 2, 900, 700, W / 2, 900, 1350); vg.addColorStop(0, 'rgba(20,4,6,0)'); vg.addColorStop(1, 'rgba(20,4,6,.4)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (t >= T.fim) final(t, q);
}
function final(t, q) {
  const k = io(prog(t, T.fim, T.fim + .7)), y = lerp(H + 80, -80, k); ctx.save();
  const borda = d => { ctx.beginPath(); ctx.moveTo(-40, H + 200); for (let i = 0; i <= 90; i++) ctx.lineTo(-40 + i * 13, y + d + (dentes[i] - .5) * 26 + Math.sin(i * .4) * 12); ctx.lineTo(W + 100, H + 200); ctx.closePath(); };
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.fillStyle = '#F5EAD0'; borda(0); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#4A0E1A'; borda(24); ctx.fill(); ctx.clip();
  ctx.globalCompositeOperation = 'soft-light'; ctx.drawImage(TEC, 0, 0, W, 1350); ctx.drawImage(TEC, 0, 1350, W, 1350); ctx.globalCompositeOperation = 'source-over';
  const a = s => ease(prog(t, T.fim + .4 + s, T.fim + .9 + s)), sobe = (n, fn) => { ctx.save(); ctx.globalAlpha = a(n); ctx.translate(0, (1 - a(n)) * 40); fn(); ctx.restore(); }; ctx.textAlign = 'center';
  sobe(0, () => { em(ctx, () => p(ctx, 'coracao'), { x: W / 2, y: 540, s: 1.7 + .12 * Math.sin(q * 6), r: Math.sin(q * 2) * .08 }); ctx.fillStyle = '#F9ECCB'; ctx.font = '600 112px Fraunces'; ctx.fillText('O livro é melhor', W / 2, 740); ctx.fillText('que o filme?', W / 2, 866); });
  sobe(.25, () => { ctx.fillStyle = OURO; ctx.font = '600 64px Fraunces'; ctx.fillText('Comenta aqui.', W / 2, 976); });
  sobe(.45, () => { ctx.drawImage(LOGO, W / 2 - 340, 1062, 680, 144.5); ctx.fillStyle = '#EAC35F'; ctx.font = '600 44px "DM Sans"'; ctx.fillText('@sebolinhas_', W / 2, 1272); });
  ctx.restore();
}
// Capa do Reel (1080×1920): o que importa fica entre y 240 e 1680, a área 3:4 da grade do perfil.
function capa() {
  const D = 150, t = 23.4, q = 23.4, d = (c, fn) => { c.save(); c.translate(0, D); fn(); c.restore(); };
  p(oc, 'papelSala'); d(oc, () => sala(oc, t, q, true, [262, 848, 790]));
  ctx.save(); ctx.filter = 'grayscale(1) brightness(.62) contrast(.95)'; ctx.drawImage(off, 0, 0); ctx.restore(); pelicula(ctx, .3);
  ctx.save(); ctx.translate(0, D + 10); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 28; ctx.fillStyle = '#F5EAD0'; rasgo(ctx, 700, 18); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(0, D + 10); rasgo(ctx, 700); ctx.translate(0, -D - 10); ctx.clip(); ctx.drawImage(off, 0, 0); ctx.restore();
  ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; ctx.font = '600 128px Fraunces'; ctx.fillStyle = '#F9ECCB'; ctx.fillText('Livro ou filme:', W / 2, 372);
  const ps = [['qual ', '#F9ECCB'], ['dói', OURO], [' mais?', '#F9ECCB']], l = ps.map(([x]) => ctx.measureText(x).width); let x = (W - l[0] - l[1] - l[2]) / 2; ctx.textAlign = 'left'; ps.forEach(([s, c], i) => { ctx.fillStyle = c; ctx.fillText(s, x, 508); x += l[i]; });
  ctx.textAlign = 'center'; ctx.font = '600 44px "DM Sans"'; ctx.fillStyle = '#F9ECCB'; ctx.fillText('@sebolinhas_', W / 2, 1672); ctx.shadowColor = 'transparent';
}
