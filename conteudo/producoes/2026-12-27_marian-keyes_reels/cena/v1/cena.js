// Reel Marian Keyes: bonecos de tecido, legenda que segue a fala e trechos dos livros em destaque. draw(t); tempos vêm de voz.json.
const W=1080,H=1920,g=document.getElementById('c').getContext('2d');
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),L=(a,b,k)=>a+(b-a)*k,P=(t,a,b)=>cl((t-a)/(b-a)),io=k=>(k=cl(k),k<.5?4*k**3:1-(2-2*k)**3/2),out=k=>1-(1-cl(k))**3,inn=k=>cl(k)**2.4;
const mola=(t,a,d=.7)=>{const k=(t-a)/d;return k<=0?0:k>=1.6?1:1-Math.exp(-5*k)*Math.cos(10*k)};   // entra passando do ponto e volta
const treme=(t,a,f=1,d=.45)=>{const k=(t-a)/d;return k<0||k>1?[0,0]:[Math.sin(t*91)*18*f*(1-k),Math.cos(t*77)*14*f*(1-k)]};
const T=(fn,x=0,y=0,sx=1,sy=sx,r=0,a=1)=>{if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(x,y);if(r)g.rotate(r*Math.PI/180);g.scale(sx||.0001,sy||.0001);fn();g.restore()};
const pc=(n,x=0,y=0,sx=1,sy=sx,r=0,a=1)=>T(()=>{const m=IM[n];g.drawImage(m.o,m.x,m.y)},x,y,sx,sy,r,a);
const F=Object.fromEntries(VOZ.falas.map(f=>[f.id,f])),w=(id,n)=>F[id].palavras[n][1],ini=id=>F[id].t0,fim=id=>F[id].t0+F[id].dur;
const falando=(t,...ids)=>{for(const id of ids)for(const[,a,b]of F[id].palavras)if(t>=a-.02&&t<=b)return .35+.65*Math.abs(Math.sin((t-a)*19));return 0};
const K={creme:'#FFF7E8',tinta:'#3A2140',sol:'#F5C84C',tomate:'#E2574C',vinho:'#7E2A3E',escuro:'#2A1712'};
const pano=(n,x=0,y=0)=>g.drawImage(IM['pano_'+n].o,x,y);
const risco=(d,c,e)=>{g.strokeStyle=c;g.lineWidth=e;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const txt=(s,x,y,f,c,al='left')=>{g.font=f;g.fillStyle=c;g.textAlign=al;g.strokeStyle=c;g.lineWidth=1.2;g.fillText(s,x,y);g.strokeText(s,x,y)};
// ---- boneco: âncora no centro da base. o: cabeça, olhos, boca, braços e acessórios
function boneco(n,x,y,s,o={}){
  const [ex,ey]=o.olhar||[0,0],ab=o.ab??1,q=o.t??0,pisca=o.pisca!==false&&((q*1.0+x*.01)%2.7)<.11?.08:1;
  T(()=>{T(()=>{const cb=fn=>T(()=>T(fn,-351,-345),351+(o.cx||0),345+(o.cy||0),1,1,o.cab||0);
    if(IM[n+'_tras'])cb(()=>pc(n+'_tras'));
    if(o.atras)o.atras();
    pc(n+'_corpo');if(o.corpo)o.corpo();
    if(o.aL!=null&&!o.bFrente)pc(n+'_braco',232,452,1,1,o.aL);if(o.aR!=null&&!o.bFrente)pc(n+'_braco',470,452,1,1,-o.aR);
    cb(()=>{pc(n+'_cabeca');rosto(o,ex,ey,ab*pisca);if(o.toalha)pc('toalha');if(o.curativo)pc('curativo',420,160,o.curativo,o.curativo,-24);
      if(o.oculos)T(()=>pc(o.oculos,-351,-250),351,250+(o.oculosY||0),1,1,o.oculosR||0);
      if(o.pepino!=null)[308,396].forEach((a,i)=>pc('pepino',a+o.pepino*(i?90:-70),250+o.pepino**2*620,1,1,o.pepino*300))});
    if(o.bFrente){if(o.aL!=null)pc(n+'_braco',232,452,1,1,o.aL);if(o.aR!=null)pc(n+'_braco',470,452,1,1,-o.aR)}
    if(o.frente)o.frente();
  },-351,-760)},x,y,s*(o.sx||1),s*(o.sy||1),o.rot||0)}
function rosto(o,ex,ey,ab){
  const ol=o.olhos||'normal',cab=o.corS||'#3B2016';
  for(const[a,i]of[[308,-1],[396,1]]){
    if(ol==='riso')risco(`M${a-18},256Q${a},230 ${a+18},256`,K.escuro,8);
    else if(ab<.2)risco(`M${a-17},252Q${a},262 ${a+17},252`,K.escuro,7);
    else{g.fillStyle='#FFF9EC';g.beginPath();g.ellipse(a,250,17*Math.sqrt(ab)*1.05,19*ab,0,0,7);g.fill();g.fillStyle=K.escuro;g.beginPath();g.arc(a+ex*8,252+ey*8,ab>1.25?7.5:10,0,7);g.fill()}
    const b=o.sob??0,al=o.sobY||0;risco(`M${a-20},${214-al-b*i*-8*-1}Q${a},${204-al} ${a+20},${214-al-b*i*8}`,cab,8);
  }
  const m=o.boca||'triste',f=o.fala||0,v='#7A2A1E';
  if(f>.05||m==='aberta'){const h=m==='aberta'?26*(o.bocaA??1):6+22*f;g.fillStyle='#6E1F22';g.beginPath();g.ellipse(351,314,(m==='aberta'?20:22),h,0,0,7);g.fill();g.fillStyle='#E2766B';g.beginPath();g.ellipse(351,314+h*.55,13,h*.35,0,0,7);g.fill()}
  else if(m==='gargalha'){g.fillStyle='#6E1F22';g.beginPath();g.moveTo(312,298);g.lineTo(390,298);g.quadraticCurveTo(386,344,351,344);g.quadraticCurveTo(316,344,312,298);g.fill();g.fillStyle=K.creme;g.fillRect(318,298,66,10);g.fillStyle='#E2766B';g.beginPath();g.ellipse(351,334,18,8,0,0,7);g.fill()}
  else risco(m==='riso'?'M322,306Q351,336 380,306':m==='reta'?'M328,316H374':m==='torta'?'M326,318Q340,306 352,316T378,310':'M328,322Q351,302 374,322',v,7)}
function bebe(x,y,s,r=0,o={}){T(()=>{pc('bebe');for(const a of[-17,17])if(o.olho){g.fillStyle='#FFF9EC';g.beginPath();g.arc(a,-34,11,0,7);g.fill();g.fillStyle=K.escuro;g.beginPath();g.arc(a+(o.ex||0)*5,-33+(o.ey||0)*5,6,0,7);g.fill()}else risco(`M${a-9},-32Q${a},-24 ${a+9},-32`,K.escuro,5);
  if(o.boca){g.fillStyle='#6E1F22';g.beginPath();g.ellipse(0,-6,8,9*o.boca,0,0,7);g.fill()}else risco('M-8,-8Q0,-1 8,-8','#7A2A1E',4)},x,y,s,s,r)}
// nuvem e sol com cara
const nuvem=(x,y,s,t,o={})=>{if(o.chuva!==0)for(let i=0;i<9;i++){const k=((t*1.7+i*.37)%1),a=[-90,30,-40,80,-10,60,-70,100,10][i];pc('gota',x+a*s-k*14,y+(60+k*(o.queda||190))*s,.62*s,.62*s*(1+k*.3),6,Math.min(1,(1-k)*5,k*8)*(o.chuva??1))}
  T(()=>{pc('nuvem');if(o.cara!==0){for(const a of[-34,34]){g.fillStyle=K.escuro;g.beginPath();g.arc(a+(o.ex||0)*5,2,7,0,7);g.fill();risco(a<0?'M-52,-18L-22,-9':'M52,-18L22,-9',K.tinta,7)}if(o.boca==='o'){g.fillStyle=K.tinta;g.beginPath();g.ellipse(0,32,10,13,0,0,7);g.fill()}else risco('M-15,36Q0,22 15,36',K.tinta,6)}},x,y,s*(o.sx||1),s*(o.sy||1),Math.sin(t*3)*2)};
const solR=(x,y,s,t,o={})=>{pc('sol',x,y,s,s,t*22);T(()=>{for(const a of[-34,34])o.ri?risco(`M${a-15},-6Q${a},-28 ${a+15},-6`,K.vinho,8):(g.fillStyle=K.vinho,g.beginPath(),g.arc(a,-10,9,0,7),g.fill());if(o.ri){g.fillStyle=K.vinho;g.beginPath();g.moveTo(-36,20);g.lineTo(36,20);g.quadraticCurveTo(28,58,0,58);g.quadraticCurveTo(-28,58,-36,20);g.fill()}else risco('M-24,22Q0,44 24,22',K.vinho,7)},x,y,s,s,Math.sin(t*5)*5)};
const fumaca=(x,y,t,a,s=1)=>{const k=(t-a)/.55;if(k<0||k>1)return;for(let i=0;i<6;i++){const r=i*1.05+.3;pc('fumaca',x+Math.cos(r)*150*out(k)*s,y+Math.sin(r)*90*out(k)*s,s*(.5+k*.7),s*(.5+k*.7),i*40,1-inn(k))}};
const cor=(x,y,s,q,t,cura)=>{const v=q*26;pc('meio1',x-v,y+q*8,s,s,-q*16);pc('meio2',x+v,y+q*8,s,s,q*16);if(cura>0)pc('curativo',x,y+2,s*cura*1.15,s*cura*1.15,18)};
const raios=(x,y,t,n1,n2,a=1)=>{g.save();g.globalAlpha*=a;pano(n1);g.beginPath();for(let i=0;i<12;i++){const r=i*Math.PI/6+t*.35;g.moveTo(x,y);g.lineTo(x+Math.cos(r)*2200,y+Math.sin(r)*2200);g.lineTo(x+Math.cos(r+Math.PI/12)*2200,y+Math.sin(r+Math.PI/12)*2200)}g.clip();pano(n2);g.restore()};
// praia em camadas: céu, mar e areia do fundo; a duna da frente vem depois dos bonecos
const fundo=(ceu,t,x=0)=>{T(()=>pano(ceu,-540,-960),540,700,1.5);T(()=>pano('areia',-540,0),540,1050,1.5);pc(IM['mar1_'+ceu]?'mar1_'+ceu:'mar1',Math.sin(t*.9)*14-90+x*.1,850,1.17,1);pc(IM['mar_2_'+ceu]?'mar_2_'+ceu:'mar_2',Math.sin(t*1.2+1)*26-90+x*.15,915+Math.sin(t*1.6)*7,1.17,1);pc('areia1',x*.15-90,985,1.17,1)};
const duna=(y=1230,x=0)=>pc('duna',x*.2-90,y,1.17,1.3);
// primeiro plano fixo: toalha, chinelos, conchas e o livro da história
const praia=(t,a,n,livro)=>{const k=mola(t,a+.15,.7),q=mola(t,a+.4,.6);pc('toalha_'+n,500,1668+(1-k)*500,.92,.92,-3);pc('chinelo',838,1650+(1-k)*500,1,1,14);pc('chinelo',930,1690+(1-k)*500,-1,1,28);pc('estrela',110,1540,.8,.8,18);pc('concha',985,1500,.9,.9,-14);if(livro)pc('livro_'+livro,380,1650+(1-q)*600,.88,.88,-13+(1-q)*60);else pc('oculos_t',420-351,1650-250+(1-k)*500)};
const sombraP=(x,y,s,a=.16)=>{g.save();g.globalAlpha*=a;g.fillStyle=K.escuro;g.beginPath();g.ellipse(x,y,s,s*.13,0,0,7);g.fill();g.restore()};
const cam=(fn,z=1,cx=540,cy=900,dx=0,dy=0,r=0)=>T(()=>T(fn,-cx,-cy),cx+dx,cy+dy,z,z,r);
// ---- legenda da narração: poucas palavras por vez, a que está sendo dita acende
const MOSTRA={'Férias,':'Férias!','Aí,':'Aí?'};
const LEG=[],FRACA=/^(a|o|e|é|de|do|da|dos|das|em|no|um|uma|que|pra|com|por|para|este|cada|na|quase|não|você|faz)$/;VOZ.falas.filter(f=>f.voz==='narra').forEach(f=>{const p=f.palavras.map(([s,a,z])=>[(MOSTRA[s]||s).toLowerCase(),a,z]),n=p.length,c=[0],d=[0];
  for(let j=1;j<=n;j++){c[j]=1e9;for(let i=0;i<j;i++){const b=p.slice(i,j),m=b.map(q=>q[0]).join(' ').length;if(m>26)continue;let v=c[i]+(m-19)**2/6+6;if(b.length===1&&n>2)v+=60;if(j<n&&FRACA.test(p[j-1][0].replace(/,$/,'')))v+=70;if(j<n&&!/[,.!?]$/.test(p[j-1][0]))v+=12;if(b.slice(0,-1).some(q=>/[.!?]$/.test(q[0])&&q[0]!=='férias!'))v+=80;if(v<c[j]){c[j]=v;d[j]=i}}}
  const bl=[];for(let j=n;j>0;j=d[j])bl.unshift(p.slice(d[j],j));LEG.push(...bl)});
LEG.forEach((b,i)=>{b.ini=b[0][1]-.05;b.fim=Math.min(b.at(-1)[2]+.28,LEG[i+1]?LEG[i+1][0][1]-.05:VOZ.total-1.85,...VOZ.falas.filter(f=>f.voz==='livro'&&f.t0>b[0][1]).slice(0,1).map(f=>f.t0-.2))});
function recorte(x,y,w,h,n,r,s=7){g.save();g.translate(x,y);g.rotate(r*Math.PI/180);const j=i=>Math.sin(i*s*12.9)*4;const d=new Path2D(`M${-w/2+j(1)},${-h/2+j(2)}L${w/2+j(3)},${-h/2+j(4)}L${w/2+j(5)},${h/2+j(6)}L${-w/2+j(7)},${h/2+j(8)}Z`);g.shadowColor='rgba(20,8,20,.45)';g.shadowBlur=18;g.shadowOffsetY=9;g.fillStyle=K.tinta;g.fill(d);g.shadowColor='transparent';g.clip(d);g.drawImage(IM['pano_'+n].o,-540,-900);g.restore()}
function legenda(t){const b=LEG.find(b=>t>=b.ini&&t<b.fim);if(!b)return;const f='74px Titulo';g.font=f;const s=b.map(p=>p[0]),es=17,la=s.map(p=>g.measureText(p).width),tot=la.reduce((a,c)=>a+c,0)+es*(s.length-1),k=.86+.14*mola(t,b.ini,.3);
  T(()=>{recorte(0,0,tot+76,116,'tinta',0,b[0][1]);let x=-tot/2;b.forEach((p,i)=>{const on=t>=p[1]-.03&&t<(b[i+1]?.[1]??1e9)-.03;txt(p[0],x,20,f,on?K.sol:K.creme);x+=la[i]+es})},520,1345,k,k,Math.sin(b[0][1]*9)*1.2)}
// ---- trecho do livro, grande: cada palavra entra quando é dita
function trecho(t,ids,n,credito,tam=90){const a=ini(ids[0])-.2,z=fim(ids.at(-1))+.42;if(t<a||t>z)return;const f=tam+'px Titulo';g.font=f;const ps=ids.flatMap((id,q)=>F[id].palavras.map((p,i)=>[p[0],p[1],q,i]));
  ps[0][0]='“'+ps[0][0];if(ids.length>1){const i=ps.findIndex(p=>p[2]===1);ps[i][0]='‘'+ps[i][0];ps.at(-1)[0]+='’';ps[i].quebra=1}ps.at(-1)[0]+='”';
  const linhas=[[]];let x=0;for(const p of ps){const l=g.measureText(p[0]).width;if(x&&(x+l>800||p.quebra)){linhas.push([]);x=0}linhas.at(-1).push([p[0],x,p[1]]);x+=l+tam*.23}
  const al=tam*.95,h=linhas.length*al+136,y0=1428-h,k=mola(t,a,.5),s=io(P(t,z-.3,z));
  T(()=>{recorte(0,h/2,910,h,n,0,3);linhas.forEach((ln,i)=>ln.forEach(([p,x,q])=>{const v=mola(t,q-.05,.28);if(v>0){const at=t<q+.3;T(()=>txt(p,0,0,f,at?'#FFDF7E':K.creme),-405+x,58+tam*.52+i*al,1,1,0,cl(v*2));}}));
    txt(credito,-402,h-34,'700 45px Mao',K.creme)},512,y0+(1-k)*900+s*1100,1,1,-1.1+(1-k)*6)}
const troca=(t,a,n)=>{const k=P(t,a-.2,a+.22);if(k<=0||k>=1)return;const x=k<.5?L(1300,-60,out(k*2)):L(-60,-1420,inn((k-.5)*2));g.save();g.shadowColor='rgba(20,8,20,.5)';g.shadowBlur=30;T(()=>{pano(n,0,-40);g.shadowColor='transparent';pano(n,0,60)},x,0,1.12,1.04,-2);g.restore()};
const sobe=(t,id)=>io(P(t,ini(id)-.4,ini(id)+.05));   // na hora do trecho, a cena sobe para dar lugar ao texto
// ================= CENAS =================
const A=ini('autora')-.12,M=ini('m1')-.13,R=ini('f1')-.15,N=ini('a1')-.15,S=ini('s1')-.15,Z=ini('fim1')-.12;
function gancho(t){const h2=ini('h2')-.04,h3=ini('h3')-.04;
  if(t<h2){const foge=w('h1',2)+.05,k=P(t,foge,foge+.42),b=P(t,-.32,.42),[tx,ty]=treme(t,.42,1);
    cam(()=>{raios(540,760,t,'sol','areia_');
      const hx=L(905,1500,inn(k)),pulo=k>0?0:Math.abs(Math.sin(t*15))*26;
      boneco('marido',hx,1330-pulo,1.18,{t,olhar:[k>0?1:-1,.1],boca:'torta',sob:-1,sobY:6,aR:14,rot:k>0?16:-5,pisca:false,frente:()=>pc('mala',500,690,.62,.62,k>0?-14:4)});
      if(k>0)pc('chapeu',905+Math.sin(t*20)*3,620+inn(P(t,foge+.12,foge+.5))*700,1,1,P(t,foge+.12,foge+.5)*70);else pc('chapeu',893,592-pulo,1,1,-6);
      fumaca(980,1050,t,foge+.02,1.7);
      const aberto=1.35+.15*Math.sin(t*30);
      boneco('claire',430,1830,1.86,{t,pisca:false,ab:aberto,sobY:16,sob:1,olhar:b<1?[.2,L(-1,1,b)]:[1,-.05],boca:'aberta',bocaA:b<1?1:.8+.3*Math.sin(t*26),cab:b<1?0:mola(t,.46,.5)*7,bFrente:1,aL:b<1?-14:-40,aR:b<1?-14:-40,frente:()=>{if(b>=1)bebe(351,572+(1-mola(t,.42,.4))*30,1.02,Math.sin(t*9)*4,{olho:1,ex:1,boca:.9})}});
      if(b<1)bebe(L(700,430,b),L(1220,1420,b)-Math.sin(b*Math.PI)*900,1.7,b*420-160,{olho:1,boca:1.1});
      for(let i=0;i<3;i++)pc('suor',620+i*52,560-out((t*1.6+i*.3)%1)*150,.9,.9,30+i*15,1-(t*1.6+i*.3)%1);
    },L(1,1.09,io(P(t,0,h2))),430,900,tx,ty)}
  else if(t<h3){const cai=w('h2',5)+.12,e=mola(t,h2,.5),q=mola(t,cai+.08,.5),[tx,ty]=treme(t,cai+.06,1.3);
    cam(()=>{fundo('ceu',t);
      T(()=>{pc('poste',0,0,1.4,2);pc('clinica',0,0,1.2,1.2,Math.sin(t*4));const c=P(t,cai,cai+.5);pc('spa',c*50,inn(c)*1300,1.22*mola(t,h2+.1,.5),1.22*mola(t,h2+.1,.5),c*74+Math.sin(t*4))},716,330);
      solR(150,L(-200,300,mola(t,h2+.25,.5)),.72,t*2,{ri:1});const v=t>cai+.05;boneco('rachel',318,1600+(1-e)*-900,1.45,{t,pisca:false,sx:1+(1-e)*.1,sy:e>1?e:1,toalha:1,oculos:'oculos',oculosY:v?q*36:0,oculosR:v?q*7:0,ab:1.5,olhar:[.6,-.9],sobY:v?26:0,sob:1,boca:v?'aberta':'riso',bocaA:.7*q,cab:v?q*6:Math.sin(t*8)*5,aL:v?20:-10,aR:v?30:142,bFrente:1});
      if(!v)pc('copo',690+Math.sin(t*8)*8,890,1.05,1.05,Math.sin(t*8)*6);else pc('copo',690+P(t,cai,cai+.5)*100,890+inn(P(t,cai,cai+.5))*900,1.05,1.05,P(t,cai,cai+.5)*200);
      duna(1330);praia(t,h2-1,2)},L(1,1.05,P(t,h2+.2,cai))+(t>cai?.05*mola(t,cai+.06,.4):0),560,760,tx,ty)}
  else{const ri=w('h3',4)-.05,r=t>ri,k=mola(t,ri,.5),[tx,ty]=treme(t,ri,1.4,.5),pu=i=>r?Math.abs(Math.sin((t-ri)*11+i))*34:0;
    cam(()=>{raios(540,820,t*2,r?'sol':'lilas',r?'areia_':'ceu');
      const q=(n,x,y,s,i,o)=>{const e=mola(t,h3+i*.07,.45);boneco(n,x,y+(1-e)*900-pu(i),s,{t,pisca:false,boca:r?'gargalha':'triste',olhos:r?'riso':'normal',sob:1,sobY:r?8:0,olhar:[0,-1],cab:r?Math.sin((t-ri)*16+i)*8:(i-1)*4,...o})};
      q('claire',215,1330,1.02,0,{bFrente:1,aL:-40,aR:-40,frente:()=>bebe(351,572,.92,0,{olho:1,boca:r?1:0})});q('anna',862,1330,1.02,2,{curativo:1,corpo:()=>{pc('colar');pc('tipoia')}});q('rachel',540,1390,1.16,1,{toalha:1,oculos:r?0:'oculos',aL:r?150:10,aR:r?150:10});
      [[215,440],[540,350],[862,440]].forEach(([x,y],i)=>nuvem(x,y-(r?k*900:0),.92,t+i,{chuva:r?0:1,queda:330}));
      if(r)solR(540,400,1.05*k,t,{ri:1});duna(1262);CAPA_||praia(t,h3-2,1)},1+(r?.06*k:0),540,860,tx,ty)}}
function autora(t){const pior=w('autora',7),mul=w('autora',13),faz=w('autora',18),a=mola(t,A+.05,.6),ri=t>faz,k=mola(t,faz,.55),[tx,ty]=treme(t,faz+.05,1);
  cam(()=>{fundo('ceu',t);pano_faixa(t);
    const nx=ri?L(330,-500,inn(P(t,faz+.02,faz+.5))):330;
    const e=mola(t,mul-.5,.5),pul=ri?Math.abs(Math.sin((t-faz)*10))*40:0;
    boneco('claire',540,1130+(1-e)*760-pul,.98,{t,ab:1,olhar:ri?[0,0]:[-.4,-1],olhos:ri?'riso':'normal',boca:ri?'gargalha':'triste',sob:1,cab:ri?Math.sin(t*15)*8:-4,aL:ri?150:12,aR:ri?150:12});
    // livro aberto de páginas rasgadas: abre como uma caixa surpresa
    T(()=>{g.save();g.shadowColor='rgba(20,8,20,.4)';g.shadowBlur=24;g.shadowOffsetY=12;g.fillStyle=K.vinho;g.fillRect(-440,0,880,300);g.restore();g.save();g.beginPath();g.rect(-440,0,880,300);g.clip();pano('vinho',-540,-400);g.restore();
      for(const s of[-1,1]){const m=IM[s<0?'pagina_a':'pagina_b'].o;T(()=>g.drawImage(m,0,0,430,330),s<0?-425:-5,-30,1,1,0)}g.fillStyle='rgba(42,23,18,.25)';g.fillRect(-9,-14,18,300)},540,960+(1-a)*900,a,a,Math.sin(t*2)*1);
    if(t>A+.3)nuvem(nx,560+(1-mola(t,pior-.35,.55))*560,1.45*mola(t,pior-.35,.5),t,{queda:240,ex:ri?1:.4,boca:ri?'o':0,sx:ri?1-.25*Math.sin(cl((t-faz)*6)*3.1):1});
    if(ri)solR(L(1300,862,k),455,1.02,t,{ri:1});duna(1236);praia(t,A-.1,1)},1.1+.05*P(t,A,M)+(ri?.03*k:0),540,1290,tx,ty)}
const pano_faixa=()=>{};
function casa(x,y,s,t,a){T(()=>{pc('casa');g.save();g.beginPath();g.rect(-250,-150,180,196);g.rect(70,-150,180,196);g.clip();const e=mola(t,a,.6),q=mola(t,a+.14,.6);boneco('pai',-160,190+(1-e)*240,.44,{t,olhar:[.8,.3],ab:1.2,sobY:12,boca:'aberta',bocaA:.5});boneco('mae',160,190+(1-q)*240,.44,{t:t+.8,olhar:[-.8,.3],ab:1.2,sobY:12,boca:'aberta',bocaA:.5});g.restore();pc('parapeito')},x,y,s)}
function melancia(t){const fi=w('m1',8),ma=w('m2',2),em=w('m2',6),vo=ini('m3'),pa=w('m3',5),co=w('m3',13),pt=w('m3',14),q0=ini('q1'),s1=w('q1',1),s2=w('q1',4),pes=w('q1',18),qk=sobe(t,'q1');
  const an=t<vo-.1?0:io(P(t,vo-.1,pa-.1)),foi=P(t,em,em+.5),[tx,ty]=treme(t,em+.05,.9),fl=falando(t,'q1'),quote=t>q0-.35;
  const chia=t>pes&&t<fim('q1')+.3;let z=1;if(quote)z=1+.12*(t>s1?mola(t,s1,.25):0)+.14*(t>s2?mola(t,s2,.25):0)-.26*io(P(t,w('q1',5),w('q1',6)+.2));
  cam(()=>{fundo('f_mel',t,-an*500);
    if(!quote||qk<1){const r=mola(t,w('m1',1),.8);pc('melancia',L(-300,835,out(P(t,w('m1',1)-.1,w('m1',3)))) -an*1300,560,1.05,1.05,L(-400,-12,out(P(t,w('m1',1)-.1,w('m1',3))))+Math.sin(t*3)*2)}
    if(an>0)casa(L(1500,680,an)+qk*1300,880,.98,t,pa-.05);
    if(t>ma-.15&&foi<1){const e=mola(t,ma-.12,.45),av=t>w('m2',3)&&!foi;boneco('marido',L(830,1500,inn(foi)),1290+(1-e)*820-(foi?0:Math.abs(Math.sin(t*9))*10),1.05,{t,olhar:[foi?1:-1,0],sob:-1,sobY:5,boca:'torta',fala:av?falando(t,'m2'):0,aL:av?118+Math.sin(t*16)*16:8,aR:10,rot:foi?18:0,frente:()=>pc('mala',500,690,.6,.6,foi?-16:3)})}
    if(t>ma-.15&&t<em+1){const c=P(t,em+.16,em+.62),e=mola(t,ma-.12,.45);pc('chapeu',830+(foi?Math.sin(t*22)*3*(1-c):0),632+(1-e)*820-(foi?0:Math.abs(Math.sin(t*9))*10)+inn(c)*760,.9,.9,foi?c*80:-5)}
    fumaca(900,1060,t,em+.02,1.5);
    const an2=t>vo&&t<pa+.3,x=L(400,400,an)+0,nb=mola(t,fi-.08,.5);
    const base=1290-qk*0,at=t>em;
    boneco('claire',L(x,540,qk),base-(an2?Math.abs(Math.sin(t*11))*22:0),L(1.15,1.12,qk),{t,ab:at&&!quote?1.25:quote&&(t>s1&&t<s1+.4||t>s2&&t<s2+.5)?1.45:1,rot:an2?Math.sin(t*11)*3:0,olhar:quote?[Math.sin(t*2)*.4,-.2]:t<ma?[0,.9]:t<vo?[1,-.1]:[.3,t>co?-1:.1],sob:t<ma?0:quote&&t<w('q1',5)?-1.2:1,sobY:at?10:0,boca:t<ma?'riso':t<em?'reta':t<vo?'aberta':'triste',bocaA:1.1,fala:fl,cab:quote?(t>s2?7:-5)*(t<w('q1',5)?1:0)+Math.sin(t*4)*3:0,bFrente:1,aL:t>fi-.2?-40:20,aR:t>fi-.2?-40:20,
      frente:()=>{if(nb>0)bebe(351,572+(1-nb)*190,.96*nb,Math.sin(t*6)*4,{olho:t>ma||quote,ex:t<vo?1:0,ey:quote?-1:0,boca:quote&&t>s2&&t<s2+.6?1:0})}});
    if(t>vo&&!quote){const e=mola(t,co-.1,.45),q=mola(t,pt,.35);if(e>0)cor(x+240,470,1.25*e,q,t,mola(t,pt+.32,.35));}
    if(t>em+.45&&!quote||quote&&qk<.6)nuvem(x,L(-200,430,out(P(t,em+.45,em+.9)))-qk*500,1.05,t,{queda:120});
    if(!quote||qk<.5)duna(1232,-an*260);
  },z*L(1.1,.9,qk),540,L(1290,820,qk),tx,ty-qk*375);
  praia(t,M,'mel','melancia');
  if(quote){const e=mola(t,q0-.34,.55),sai=io(P(t,fim('q1')+.1,fim('q1')+.4)),j=chia?Math.sin(t*63)*14:0;
    if(chia){g.save();for(let i=0;i<9;i++){g.globalAlpha=.55;g.fillStyle=i%2?K.creme:K.tinta;const y=262+((i*83+t*900)%450);g.fillRect(150,y,780,6+i%3*7)}g.restore()}
    T(()=>pc('tv',0,0,1.06,.8,chia?Math.sin(t*40)*2:0),540+j,492+(1-e)*-1100-sai*1400)}
  trecho(t,['q1'],'q_mel','melancia, de Marian Keyes')}
function ferias(t){const e=w('f1',9),n=w('f1',11),d=w('f1',16),v=w('f1',19),it=w('f2',2),f3=ini('f3'),sp=w('f3',6),q=ini('q2'),rea=w('q2',9),oti=w('q2',15),qk=sobe(t,'q2'),quote=t>q-.35,spa=t>f3-.02;
  const emp=io(P(t,it-.25,fim('f2')+.1)),x=L(400,900,emp),[tx,ty]=treme(t,rea+.25,1),cai=rea+.12,q3=mola(t,cai+.12,.5),susto=t>cai+.12;
  const esc=.4*P(t,w('f1',13),d)*(1-P(t,v,v+.2));
  cam(()=>{fundo('f_fer',t,spa?0:-emp*300);if(esc>0){g.save();g.globalAlpha=esc;g.fillStyle=K.tinta;g.fillRect(-200,-600,1500,2800);g.restore()}
    if(!spa){
      const c1=P(t,e,e+.6);if(t<e+.7)pc('pasta',L(790,900,c1),650+(1-mola(t,R+.7,.5))*-700+inn(c1)*900,1.25,1.25,c1*160+Math.sin(t*4)*4);
      if(t>e+.15&&t<n+1){const u=mola(t,e+.2,.45),c2=P(t,n+.1,n+.6);boneco('namorado',860+c2*80,1290+(1-u)*800-inn(c2)*1700,1,{t,olhar:[-1,0],boca:c2?'aberta':'riso',ab:c2?1.4:1,sobY:c2?16:0,aL:c2?150:20,aR:c2?150:20,rot:c2*-14,frente:()=>{if(c2>0)pc('gancho',232,306,1.5,1.4)}})}
      if(t>w('f1',12)&&t<it+.1){const h=mola(t,w('f1',12),.4),lu=t>w('f1',14)&&t<v?(Math.sin(t*34)>.1?1:.25):1,b=mola(t,v-.05,.45);T(()=>{pc('coracao',0,0,1.5,1.5,0,t<v?lu:1);if(t>v-.05)pc('boia',0,0,1.35*b,1.35*b,(1-b)*180)},800,L(560,660,P(t,w('f1',14),v))-(t>v?b*70:0),h*(t>v?1+.08*Math.sin(t*14):1))}
      boneco('rachel0',x,1290,1.18,{t,olhar:t<it?[.9,t>d?-.3:0]:[1,0],ab:t>e&&t<it?1.25:1,sob:1,sobY:t>e?9:0,boca:t<e?'riso':emp?'aberta':'triste',rot:emp?9+Math.sin(t*20)*2:0,cab:emp?-10:0,aL:12,aR:emp?70:12});
      if(emp>0||t>it-.4){const m=out(P(t,it-.4,it-.05));[['mao',820,0],['mao2',960,1],['mao',1090,2]].forEach(([p,y,i])=>pc(p,x-220+(1-m)*-700+Math.sin(t*22+i)*7,y,1,1,(i-1)*7))}
      fumaca(560,900,t,f3-.3,2.4)}
    else{T(()=>{pc('poste',0,0,1.4,1.5);pc('clinica',0,0,1.1,1.1,Math.sin(t*3));const c=P(t,cai,cai+.6),u=mola(t,sp-.12,.45);pc('spa',c*60,inn(c)*1500-(1-cl(u*3))*0,1.12*u,1.12*u,c*80+Math.sin(t*3)*2)},735,quote?L(395,470,qk):395,mola(t,f3+.1,.5));
      fumaca(560,900,t,f3-.3,2.4);
      const bb=quote?Math.sin(t*3)*4:Math.sin(t*7)*6,pep=t>oti+.35?P(t,oti+.35,oti+.95):0;
      boneco('rachel',L(300,290,qk),1290,1.22,{t,pisca:!susto,toalha:1,ab:susto?1.45:1,olhar:susto?(t>oti?[0,0]:[1,-.8]):[0,0],sobY:susto?22:0,sob:1,oculos:'oculos',oculosY:susto?q3*36:0,oculosR:susto?q3*8:0,boca:susto?'reta':'riso',fala:falando(t,'q2'),cab:bb,bFrente:1,aL:12,aR:susto&&t<oti?60:140+Math.sin(t*3)*4,frente:()=>{if(t>oti)[0,1,2].forEach(i=>{const u=(t*1.1+i*.33)%1;pc('suor',240-i*6+(i==1?236:0),150+u*130,.8,.8,0,1-u)})}});
      const cp=quote&&t>cai+.1&&t<oti?0:1;if(cp)pc('copo',L(618,608,qk)+Math.sin(t*3)*4,712,1.05,1.05,Math.sin(t*3)*5);
      if(!quote||qk<.7)pc('mala',860,1130,.95,.95,4);if(!quote||t<cai)solR(985,L(640,690,qk),.6,t,{ri:0});if(t>cai+.3)nuvem(290,L(-100,352,out(P(t,cai+.4,cai+.9))),.82,t,{queda:80});
    }
    if(!quote||qk<.5)duna(1232);
  },L(1.1,.9,qk)+(t>oti?.07*mola(t,oti,.4):0),L(540,460,qk),L(1290,820,qk),tx,ty-qk*330);
  praia(t,R,'fer','ferias');trecho(t,['q2'],'q_fer','férias!, de Marian Keyes',98)}
function anna(t){const a0=w('a1',5),ac=w('a1',10),pa=w('a1',16),to=w('a1',17),qb=w('a1',18),a2=ini('a2'),am=w('a2',4),nao=w('a2',6),q=ini('q3a'),mae=w('q3a',3),q2=ini('q3b'),la=w('q3b',6),sai=w('q3b',13),qk=sobe(t,'q3a'),quote=t>q-.35;
  const ps=[ac,ac+.35,to,qb],ca=mola(t,a0-.25,.6),[tx,ty]=treme(t,a0-.02,.8),fone=t>a2-.15&&!quote,desl=io(P(t,a2-.2,a2+.2));
  cam(()=>{fundo('f_alg',t);
    if(!quote||qk<1)casa(L(L(1600,760,out(P(t,pa-.45,pa))),1700,desl),800,.86,t,pa-.05);
    const x=L(L(440,330,desl),300,qk),s=1.02,ba=(1-ca)*-1500,am2=Math.max(0,1-Math.abs(t-a0)/.18);
    T(()=>{pc('poltrona',x,1130+am2*24,1.05,1.05*(1-am2*.08));
      const nb=ps.map(p=>mola(t,p,.35)),siri=t>nao+.2&&!quote?P(t,nao+.1,q-.1):0,mfala=t>=q2-.05;
      const po=ps.reduce((m,p)=>Math.max(m,t>p&&t<p+.25?1-(t-p)/.25:0),0);
      boneco('anna',x,1290+ba+am2*20,s,{t,sx:1+po*.06,sy:1-po*.07-am2*.12,cab:po*10+(quote?(mfala?-5:5):0)+Math.sin(t*3)*2,ab:po>0?1.35:1,olhar:quote?[mfala?1:.4,mfala?-.1:-.3]:siri?[L(1,-1,siri),.7]:fone?[1,.1]:[0,0],sob:1,sobY:po*10+(mfala?8:0),boca:quote?(t>q2+.2?(t>sai?'torta':'reta'):'riso'):t<ac?'riso':fone&&siri?'reta':'triste',fala:falando(t,'q3a'),curativo:nb[0],
        corpo:()=>{if(nb[1]>0)T(()=>pc('colar',-351,-380),351,380,nb[1])},aR:quote?-150:fone?64:14,aL:nb[2]>0?null:12,bFrente:0,frente:()=>{if(nb[2]>0)T(()=>pc('tipoia',-351,-540),351,540,nb[2]);if(nb[3]>0)pc('curativo',282,300,nb[3]*.8,nb[3]*.8,30);if(quote)pc('celular',468,268,.9,.9,10)}});
      pc('bracos_p',x,1130+am2*24,1.05,1.05)},0,0);
    ps.forEach((p,i)=>fumaca(x+[70,0,-40,-60][i],[660,900,1030,780][i],t,p,.7));
    if(fone||t>a2-.15&&qk<1){const u=mola(t,a2-.15,.5),mg=[w('a2',1),w('a2',2),w('a2',3),am,w('a2',5)],ds=t>nao;
      T(()=>{pc('fone',0,0,1.42,1.42);g.save();g.beginPath();g.rect(-152,-272,304,530);g.clip();mg.forEach((m,i)=>{const v=mola(t,m,.3);if(v>0)i===3?pc('beijo',52,-215+i*78,v*.72,v*.72,-10):pc('balao',38,-215+i*78,v*1.02,v*1.02)});if(ds)for(let i=0;i<3;i++){g.fillStyle='#8C93AE';g.beginPath();g.arc(-110+i*34,205-Math.max(0,Math.sin(t*9-i*.9))*16,11,0,7);g.fill()}g.restore()},790+(1-u)*700+qk*900,800,1,1,6+(t>nao?0:Math.sin(t*30)*1.4))}
    if(t>nao+.05&&!quote){const k=P(t,nao+.05,q-.1);pc('siri',L(1180,-120,k),1222-Math.abs(Math.sin(t*20))*12,.95,.95,Math.sin(t*20)*5)}
    if(quote){const e=mola(t,mae-.15,.5),fa=falando(t,'q3b'),gs=t>w('q3b',1)&&t<w('q3b',4),l2=t>la-.1&&t<w('q3b',8);
      if(e>0)boneco('mae',800,1290+(1-e)*900,1.06,{t:t+1,corS:'#8E8694',olhar:[t>q2?-1:-.3,l2?1:0],ab:t>q2?1.12:1,sob:t>q2?-.9:0,sobY:gs?14:3,boca:t<q2?'riso':'reta',fala:fa,cab:t>q2?Math.sin(t*9)*6*(fa?1:.2)-4:3,aL:gs?100+Math.sin(t*14)*6:l2?-52:t>w('q3b',8)?78:14,aR:t<q2?14:gs?100+Math.sin(t*14)*6:l2?-52:t>w('q3b',8)?96:14,bFrente:1,oculos:0,frente:()=>{if(t<q2-.1)pc('flores',250,560,1.15*mola(t,w('q3a',5),.4),1.15*mola(t,w('q3a',5),.4),-12)}});
      if(t>sai-.05){const k=P(t,sai-.05,sai+.75);bebe(L(800,560,k),L(1000,1100,k)-Math.sin(k*Math.PI)*760,1.05,k*-500,{olho:1,boca:1})}}
    if((!quote&&t>ac)||quote&&qk<.7)nuvem(x,L(-150,400,out(P(t,ac,ac+.4)))-qk*400,.9,t,{queda:100});
    if(!quote||qk<.5)duna(1232);
  },L(1.1,.9,qk),540,L(1290,820,qk),tx,ty-qk*330);
  praia(t,N,'alg','alguem');trecho(t,['q3a','q3b'],'q_alg','tem alguém aí?, de Marian Keyes (tradução nossa)',84)}
function sushi(t){const tres=w('s1',8),conta=w('s1',11),pf=w('s2',0),fo=w('s2',1),cada=w('s3',2),de=w('s3',5),q=ini('q4'),qk=sobe(t,'q4'),quote=t>q-.35,conv=w('q4',18),[tx,ty]=treme(t,de+.1,1.1,.6);
  cam(()=>{fundo('f_sus',t);
    const cols=['f_topp','f_mola','f_topl'],X=[262,540,818],Y=[800,1052,800],E=[1.32,1.6,1.32];
    if(quote&&t>conv-.45){const u=mola(t,conv-.4,.6);pc('sombrinha',540,L(-300,640,u),1.62,1.25,Math.sin(t*2)*2)}
    pc('bandeja',540,925,1,1.1);
    [0,2,1].forEach(i=>{const x0=X[i],Y0=Y[i];if(i===1)pc('bandeja',540,1206,1.05,1.2);const e=out(P(t,S+.05+i*.14,S+.75+i*.14)),kd=[cada,w('s3',3),de][i],c=mola(t,kd,.55),cai=t>kd,junto=quote?io(P(t,conv-.3,conv+.35)):0,x=L(L(-500-i*300,x0,e),L(x0,540+(i-1)*225,junto),1*(quote?1:0)),pu=!cai&&t>tres-.2&&!quote?Math.abs(Math.sin(t*8+i))*24:0,s=E[i];
      const amassa=cai?c*.24:0,tr=!cai&&t>fo+.35?Math.sin(t*50+i)*5:0;
      if(!cai&&t>tres&&!quote)[0,1,2].forEach(j=>{const h=((t*1.15+j/3+i*.2)%1),ob=['celular','pasta','bebe','copo','mala','coracao','flores','fone','pasta'][i*3+j],r=[.75,.5,.55,.55,.34,.6,.6,.28,.5][i*3+j],yy=-(i===1?130:175)-Math.sin(h*Math.PI)*(i===1?120:270);pc(ob,x+tr+L(-118,118,h),Y0+yy,r,r,h*360,cl(mola(t,tres+.05*j,.4)))});
      T(()=>{T(()=>{pc('arroz');for(const a of[-68,68]){const ol=cai?(quote&&t>conv?'riso':'normal'):t>fo&&t<fo+.4&&a>0?'pisca':'normal';if(ol==='riso')risco(`M${a-14},22Q${a},2 ${a+14},22`,K.escuro,7);else if(ol==='pisca')risco(`M${a-14},16Q${a},26 ${a+14},16`,K.escuro,7);else{g.fillStyle='#FFFDF6';g.strokeStyle=K.escuro;g.beginPath();g.arc(a,16,cai?17:11,0,7);g.fillStyle=cai?'#fff':K.escuro;g.fill();if(cai){g.lineWidth=5;g.stroke();g.fillStyle=K.escuro;g.beginPath();g.arc(a+(quote?0:Math.cos(t*13+i)*7),16+(quote?5:Math.sin(t*13+i)*7),6,0,7);g.fill()}}}
          },0,0,1+amassa*.6,1-amassa);
        pc('alga',cai&&!quote?c*26:0,cai?18*c:0,1,1-amassa*.6,cai?c*(i-1||1)*9:0);
        const m=!cai?'M-15,54Q0,72 15,54':quote&&t>conv?'M-13,58Q0,70 13,58':'M-15,66Q0,50 15,66';risco(m,K.creme,6);
        const esc=quote?1-io(P(t,q,q+.7)):1;pc(cols[i],cai?c*([-120,96,130][i])*esc:0,cai?(c*74)*esc+amassa*70*(1-esc):0,1,1,cai?c*([-34,20,38][i])*esc:0);
        if(quote&&t>q+.7)pc('curativo',i===1?-86:92,-52+amassa*60,mola(t,q+.7+i*.25,.35)*.95,mola(t,q+.7+i*.25,.35)*.95,i===1?-24:22)
      },x+tr,Y0-pu,s,s,cai?c*([-5,3,7][i])*(1-junto)+junto*[7,0,-7][i]:Math.sin(t*8+i)*3);
      if(cai&&t<kd+1)for(let j=0;j<12;j++){const k=P(t,kd,kd+.9),r=j*2.4+i;pc('grao',x+Math.cos(r)*260*out(k),Y0-40-Math.abs(Math.sin(r*1.7))*300*Math.sin(k*3.1)+k*230,1,1,k*500+j*30,1-inn(k))}
      const nv=cai?mola(t,kd+.1,.5):0;if(nv>0&&junto<1&&!(quote&&t>conv))nuvem(i===1?540:x,L(-100,i===1?430:520,nv),.86,t+i,{queda:i===1?330:110,chuva:1-junto})});
    if(quote&&t>conv-.45)nuvem(540,300,1.1,t,{queda:40});
    if(t>fo&&t<cada&&!quote)[[130,640],[950,600],[770,980]].forEach(([x,y],i)=>T(()=>{g.fillStyle=K.creme;g.fill(new Path2D('M0,-46L10,-10L46,0L10,10L0,46L-10,10L-46,0L-10,-10Z'))},x,y,mola(t,fo+i*.08,.3)*(.7+.3*Math.sin(t*12+i))));
    if(!quote||qk<.5)duna(1232);
  },L(1,.78,qk)*(1+(t>fo&&t<cada?.05*mola(t,fo,.3):0)),540,900,tx,ty-qk*372);
  praia(t,S,'sus','sushi');trecho(t,['q4'],'q_sus','sushi, de Marian Keyes (tradução nossa)',86)}
function final(t){const ca=w('fim1',3),ri=w('fim1',8)-.05,gu=ini('fim2'),r=t>ri,k=mola(t,ri,.5),fz=fim('fim2')+.02,ff=io(P(t,fz,fz+.45)),[tx,ty]=treme(t,ca,1.1,.7),[ux,uy]=treme(t,ri,1.2);
  cam(()=>{if(r)raios(540,800,t*1.5,'sol','areia_');else fundo('ceu',t);
    const pu=i=>r?Math.abs(Math.sin((t-ri)*9.5+i*.9))*30:Math.abs(Math.sin(t*13+i))*10;
    if(!r)[['mala',.6,0],['melancia',.5,.22],['pasta',.8,.4],['copo',.8,.55],['chapeu',.9,.7],['spa',.5,.85],['pepino',1.2,.95]].forEach(([n,s,f],i)=>{const h=((t-Z)*.75+f)%1;pc(n,i%2?L(-250,1330,h):L(1330,-250,h),560+Math.sin(i*2.1)*150-Math.sin(h*3.14)*190,s,s,h*420*(i%2?1:-1))});
    const o=i=>({t,pisca:!r,boca:r?'gargalha':'aberta',bocaA:.7,olhos:r?'riso':'normal',ab:1.25,sobY:12,sob:1,olhar:[Math.sin(t*9+i),-.6],cab:Math.sin(t*(r?14:11)+i)*7});
    if(r)solR(540,L(-300,430,k),1.15,t,{ri:1});else[[230,410],[850,410]].forEach(([x,y],i)=>nuvem(x,y,.95,t+i,{queda:240}));
    boneco('mae',330,1180-pu(3),.8,{...o(3),corS:'#8E8694',aL:r?150:70});boneco('pai',760,1180-pu(4),.8,{...o(4),corS:'#D9D4DA',aR:r?150:70});
    boneco('claire',205,1330-pu(0),1,{...o(0),bFrente:1,aL:-40,aR:-40,frente:()=>bebe(351,572,.92,0,{olho:1,boca:1})});
    boneco('anna',872,1330-pu(2),1,{...o(2),curativo:1,corpo:()=>{pc('colar');pc('tipoia')}});
    boneco('rachel',540,1390-pu(1),1.12,{...o(1),toalha:1,aL:r?150:140,aR:r?150:140});
    if(t>gu){const u=mola(t,gu+.05,.55);pc('fita',920,L(-300,560,u)+Math.sin(t*6)*8,1.15,1.15,Math.sin(t*5)*5)}
    duna(1262);praia(t,Z-2,2)},1+(r?.05*k:0),540,860,tx+ux,ty+uy);
  if(ff>0){T(()=>{recorte(0,0,820,300,'creme',0,5);const m=IM.logo.o,q=690/m.width;g.drawImage(m,-345,-m.height*q/2-22,690,m.height*q);txt('@sebolinhas_',0,118,'700 58px Mao',K.vinho,'center')},540,L(2150,1330,mola(t,fz,.6)),1,1,-2+Math.sin(t*2))}}
IM.pano_areia_=IM.pano_pessego;
// capa: draw(-1)
let CAPA_=false;function capa(){CAPA_=true;gancho(ini('h3')+.75);CAPA_=false;[['a vida delas desabou.',1290,'tinta',K.creme,-1.6],['e você vai rir.',1432,'tomate',K.creme,1.4]].forEach(([s,y,n,c,r],i)=>T(()=>{g.font='116px Titulo';const l=g.measureText(s).width;recorte(0,0,l+84,158,n,0,i+2);txt(s,0,34,'116px Titulo',c,'center')},540,y,1,1,r));T(()=>{recorte(0,0,560,92,'sol',0,9);txt('4 livros da Marian Keyes',0,18,'700 58px Mao',K.tinta,'center')},540,1562,1,1,-1)}
function draw(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;if(t<0)return capa();g.fillStyle='#F6E3BF';g.fillRect(0,0,W,H);
  if(t<A)gancho(t);else if(t<M)autora(t);else if(t<R)melancia(t);else if(t<N)ferias(t);else if(t<S)anna(t);else if(t<Z)sushi(t);else final(t);
  troca(t,M,'f_mel');troca(t,R,'f_fer');troca(t,N,'f_alg');troca(t,S,'f_sus');troca(t,Z,'sol');legenda(t)}
