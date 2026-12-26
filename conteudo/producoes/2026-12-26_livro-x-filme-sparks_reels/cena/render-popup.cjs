// CENA=diario.js escolhe a cena; CLIPE=<pasta de quadros 0001.jpg...> põe o trecho do filme na abertura
// node render-popup.cjs <pasta> [t1,t2,... | capa | capa:canoa | capa:chuva]   (sem tempos: 1225 quadros, 24 fps)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..'),ft=path.join(R,'2026-12-24_feliz-natal-livro-colorido_reels/cena/papel/fontes'),CAR=path.join(R,'2026-12-24_natal-cacador-de-pipas-carrossel/arte');
const b=(f,t)=>`data:${t};base64,`+fs.readFileSync(f).toString('base64'),[,,out,x]=process.argv,ts=x?.startsWith('capa')?[x]:x?x.split(',').map(Number):[...Array(+process.env.QUADROS||1225)].map((_,i)=>i/24),N=Math.min(+process.env.ABAS||4,ts.length);
const css=`@font-face{font-family:Fraunces;font-weight:300 700;src:url(${b(ft+'/fraunces.woff2','font/woff2')})}@font-face{font-family:"DM Sans";font-weight:400 700;src:url(${b(ft+'/dm-sans.woff2','font/woff2')})}@font-face{font-family:Logo;src:url(${b(CAR+'/fontes/fraunces-latin-700-normal.woff2','font/woff2')})}`;
const logo=fs.readFileSync(path.join(R,'2026-12-24_feliz-natal-livro-colorido_reels/cena/papel/render.cjs'),'utf8').match(/const logo = `([^`]+)`/)[1];
fs.mkdirSync(out,{recursive:true});
Promise.all([...Array(N)].map(async(_,k)=>{const br=await chromium.launch(),p=await br.newPage();p.on('pageerror',e=>{console.log(e.message);process.exit(1)});
  await p.setContent(`<style>${css}body{margin:0;background:transparent}</style>${logo}`);await p.evaluate(()=>document.fonts.ready);const png='data:image/png;base64,'+(await p.locator('#l').screenshot({omitBackground:true})).toString('base64');
  await p.setContent(`<style>${css}</style><canvas id=c width=1080 height=1920></canvas>`);
  await p.evaluate(async([t,l])=>{await Promise.all(['600 80px Fraunces','600 40px "DM Sans"','700 40px "DM Sans"'].map(f=>document.fonts.load(f)));for(const[n,u]of[['TEC',t],['LOGO',l]]){window[n]=new Image();window[n].src=u;await window[n].decode()}},[b(CAR+'/imagens/tecido.png','image/png'),png]);
  await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,process.env.CENA||'popup.js'),'utf8')});await p.evaluate(()=>estampas());
  for(let i=k;i<ts.length;i+=N){const cq=process.env.CLIPE&&+ts[i]<4.9&&path.join(process.env.CLIPE,String(Math.min(fs.readdirSync(process.env.CLIPE).length,Math.floor(ts[i]*24+1e-6)+1)).padStart(4,'0')+'.jpg');
    await p.evaluate(async u=>{if(!u)return window.QUADRO=null;const m=new Image();m.src=u;await m.decode();window.QUADRO=m},cq?b(cq,'image/jpeg'):null);
    const d=await p.evaluate(t=>{t.startsWith?.('capa')?capa(t.slice(5)||undefined):draw(t);return cv.toDataURL('image/jpeg',.94)},ts[i]);fs.writeFileSync(path.join(out,String(i).padStart(4,'0')+'.jpg'),Buffer.from(d.slice(23),'base64'))}await br.close()}));
