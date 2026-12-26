// Uso: node render.cjs <pasta de saída> [t1,t2,...]  (ou: node render.cjs <pasta> capa; sem tempos: 900 quadros, 30 fps, em 4 abas)
// Outro vídeo com as mesmas peças: CENA=<cena.js> SEG=<segundos> node render.cjs <pasta>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = __dirname, saida = process.argv[2], tempos = process.argv[3] === 'capa' ? ['capa'] : process.argv[3] ? process.argv[3].split(',').map(Number) : [...Array(Math.round((process.env.SEG || 30) * 30))].map((_, i) => i / 30);
const CAR = path.join(D, '../../../2026-12-24_natal-cacador-de-pipas-carrossel/arte');
const b64 = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const tec = b64(path.join(CAR, 'imagens/tecido.png'), 'image/png'), F = n => b64(path.join(D, 'fontes', n), 'font/woff2');
const css = `@font-face{font-family:Fraunces;font-weight:300 700;src:url(${F('fraunces.woff2')})}@font-face{font-family:"DM Sans";font-weight:400 700;src:url(${F('dm-sans.woff2')})}@font-face{font-family:Logo;src:url(${b64(path.join(CAR, 'fontes/fraunces-latin-700-normal.woff2'), 'font/woff2')})}`;
// logo provisório do site, versão negativa
const logo = `<div id="l" style="width:800px;height:170px;display:flex;align-items:center;justify-content:center;font:700 118px/1 Logo;letter-spacing:-.01em;color:#EEF1EE;white-space:nowrap"><span>sebol<svg viewBox="-4 -6 58 113" style="display:inline-block;width:.58em;height:1.13em;vertical-align:-.07em"><g fill="none" stroke="#7DBA5E" stroke-width="8" stroke-linecap="round"><path d="M25 4 V92"/><path d="M22.5 90 C20 66 14 42 7 18"/><path d="M27.5 90 C30 66 36 42 43 18"/></g><path d="M1 88.5 Q13 87 25 95 Q37 87 49 88.5 Q50.5 88.7 50.5 90.2 V98 Q50.5 99.4 49 99.4 Q37 99 25 106 Q13 99 1 99.4 Q-0.5 99.4 -0.5 98 V90.2 Q-0.5 88.7 1 88.5 Z" fill="#EEF1EE"/></svg>nhas</span></div>`;
(async () => {
  const N = 4; fs.mkdirSync(saida, { recursive: true });
  await Promise.all([...Array(N)].map(async (_, k) => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.log('erro', e.message); process.exit(1); });
    await p.setContent(`<style>${css}body{margin:0;background:transparent}</style>${logo}`); await p.evaluate(() => document.fonts.ready);
    const png = 'data:image/png;base64,' + (await p.locator('#l').screenshot({ omitBackground: true })).toString('base64');
    await p.setContent(`<style>${css}body{margin:0}</style><canvas id="c" width="1080" height="1920"></canvas>`);
    await p.addScriptTag({ content: fs.readFileSync(path.join(D, 'cena.js'), 'utf8') });
    if (process.env.CENA) await p.addScriptTag({ content: fs.readFileSync(process.env.CENA, 'utf8') });
    await p.evaluate(async ([tec, png]) => { await Promise.all([document.fonts.load('600 84px Fraunces'), document.fonts.load('600 46px "DM Sans"')]); const im = async s => { const i = new Image(); i.src = s; await i.decode(); return i; }; window.TEC = await im(tec); window.LOGO = await im(png); await preparar(tec); }, [tec, png]);
    for (let n = k; n < tempos.length; n += N) { const d = await p.evaluate(t => { t === 'capa' ? capa() : draw(t); return document.getElementById('c').toDataURL('image/jpeg', .95); }, tempos[n]); fs.writeFileSync(path.join(saida, String(n).padStart(4, '0') + '.jpg'), Buffer.from(d.slice(23), 'base64')); }
    await b.close();
  }));
})();
