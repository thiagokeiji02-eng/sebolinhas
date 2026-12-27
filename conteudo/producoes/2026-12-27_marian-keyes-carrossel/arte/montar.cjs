// node montar.cjs   (gera ../laminas/lamina-01.png a 07.png e ../folha.jpg)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),R=path.join(__dirname,'../..'),ft=path.join(R,'2026-12-24_feliz-natal-livro-colorido_reels/cena/papel/fontes'),out=path.join(__dirname,'../laminas');
const b=(f,t)=>`data:${t};base64,`+fs.readFileSync(f).toString('base64');
const css=`@font-face{font-family:Fraunces;font-weight:300 700;src:url(${b(ft+'/fraunces.woff2','font/woff2')})}@font-face{font-family:"DM Sans";font-weight:400 700;src:url(${b(ft+'/dm-sans.woff2','font/woff2')})}@font-face{font-family:Logo;src:url(${b(path.join(R,'2026-12-24_natal-cacador-de-pipas-carrossel/arte/fontes/fraunces-latin-700-normal.woff2'),'font/woff2')})}`;
const logo=fs.readFileSync(path.join(R,'2026-12-24_feliz-natal-livro-colorido_reels/cena/papel/render.cjs'),'utf8').match(/const logo = `([^`]+)`/)[1];
(async()=>{const br=await chromium.launch(),p=await br.newPage();p.on('pageerror',e=>{console.log(e.message);process.exit(1)});
  await p.setContent(`<style>${css}body{margin:0;background:transparent}</style>${logo}`);await p.evaluate(()=>document.fonts.ready);const png='data:image/png;base64,'+(await p.locator('#l').screenshot({omitBackground:true})).toString('base64');
  await p.setContent(`<style>${css}</style><canvas id=c width=1080 height=1350></canvas>`);await p.evaluate(async l=>{await Promise.all(['500 40px Fraunces','600 80px Fraunces','600 40px "DM Sans"'].map(f=>document.fonts.load(f)));window.LOGO=new Image();LOGO.src=l;await LOGO.decode()},png);
  await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,'laminas.js'),'utf8')});await p.evaluate(()=>estampas());
  const n=await p.evaluate(()=>LAMINAS.length);for(let i=0;i<n;i++)fs.writeFileSync(path.join(out,`lamina-0${i+1}.png`),Buffer.from((await p.evaluate(i=>lamina(i),i)).slice(22),'base64'));await br.close();
  execFileSync('ffmpeg',['-loglevel','error','-y','-i',path.join(out,'lamina-0%d.png'),'-vf','scale=540:-1,tile=4x2:padding=10:color=white','-frames:v','1',path.join(__dirname,'../folha.jpg')])})();
