// Reel Marian Keyes (2ª versão): bonecos de tecido, legenda que segue a fala e trechos dos livros em destaque. draw(t); tempos vêm de voz.json.
const W=1080,H=1920,g=document.getElementById('c').getContext('2d');
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),L=(a,b,k)=>a+(b-a)*k,P=(t,a,b)=>cl((t-a)/(b-a)),io=k=>(k=cl(k),k<.5?4*k**3:1-(2-2*k)**3/2),out=k=>1-(1-cl(k))**3,inn=k=>cl(k)**2.4;
const mola=(t,a,d=.7)=>{const k=(t-a)/d;return k<=0?0:k>=1.6?1:1-Math.exp(-5*k)*Math.cos(10*k)};   // entra passando do ponto e volta
const treme=(t,a,f=1,d=.45)=>{const k=(t-a)/d;return k<0||k>1?[0,0]:[Math.sin(t*91)*18*f*(1-k),Math.cos(t*77)*14*f*(1-k)]};
const T=(fn,x=0,y=0,sx=1,sy=sx,r=0,a=1)=>{if(a<=0)return;g.save();g.globalAlpha*=a;g.translate(x,y);if(r)g.rotate(r*Math.PI/180);g.scale(sx||.0001,sy||.0001);fn();g.restore()};
const pc=(n,x=0,y=0,sx=1,sy=sx,r=0,a=1)=>T(()=>{const m=IM[n];g.drawImage(m.o,m.x,m.y,m.w,m.h)},x,y,sx,sy,r,a);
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
const praia=(t,a,n,livro,pousa)=>{const k=mola(t,a+.05,.7);pc('toalha_'+n,500,1668+(1-k)*500,.92,.92,-3);pc('chinelo',838,1650+(1-k)*500,1,1,14);pc('chinelo',930,1690+(1-k)*500,-1,1,28);pc('estrela',62,1590,.8,.8,18);pc('concha',985,1500,.9,.9,-14);
  if(!livro)return pc('oculos_t',420-351,1650-250+(1-k)*500);const e=mola(t,a-.1,.6),q=io(P(t,pousa-.42,pousa+.1)),s=L(2.15*Math.max(.01,e),.88,q);pc('livro_'+livro,L(552,380,q),L(800,1650,q)-Math.sin(q*Math.PI)*120,s,s,L(-4+Math.sin(t*3)*1.5,-13,q)+(1-e)*-40)};
// letreiro de abertura: cada letra é um retalho de tecido
const RET=[['tomate',K.creme],['sol',K.tinta],['creme',K.vinho],['mar',K.creme],['roxo',K.creme]],FRIO=[['tinta',K.creme],['roxo',K.creme],['lilas',K.tinta],['vinho',K.creme]];
function letras(t,s,y,tam,a,o={}){const ls=[...s].reduce((r,c)=>(/[.,!]/.test(c)&&r.length?r[r.length-1]+=c:r.push(c),r),[]),cs=o.cores||RET;g.font=tam+'px Logo';let la=ls.map(c=>c===' '?tam*.28:g.measureText(c).width+tam*.2),tot=la.reduce((p,c)=>p+c,0);const z=Math.min(1,(o.max||1000)/tot);let x=540-tot*z/2;
  ls.forEach((c,i)=>{const e=mola(t,a+i*.045,.5),cx=x+la[i]*z/2,[n,cor]=cs[i%cs.length];x+=la[i]*z;if(e<=0||c===' ')return;const f=o.cai!=null?inn(P(t,o.cai+i*.03,o.cai+.5+i*.03)):0;T(()=>{recorte(0,0,la[i]*.99,tam*1.24,n,0,i*3+s.length);txt(c,0,tam*.345,tam+'px Logo',cor,'center')},cx,y+((i*37)%5-2)*tam*.03+f*1700,z*e,z*e,((i*53)%7-3)*1.7+(o.vivo?Math.sin(t*9+i)*2.5:0)+f*(i%2?90:-70))})}
const faixa=(t,ps,y,tam,n,cor,r=-1)=>{g.font=tam+'px Titulo';const e=tam*.22,la=ps.map(p=>g.measureText(p[0]).width),tot=la.reduce((a,c)=>a+c,0)+e*(ps.length-1),k=mola(t,ps[0][1]-.12,.4);if(k<=0)return;T(()=>{recorte(0,0,tot+80,tam*1.32,n,0,tam);let x=-tot/2;ps.forEach((p,i)=>{const v=mola(t,p[1]-.06,.28);if(v>0)T(()=>txt(p[0],0,0,tam+'px Titulo',cor,'center'),x+la[i]/2,tam*.3,v,v);x+=la[i]+e})},540,y,k,k,r)};
const sombraP=(x,y,s,a=.16)=>{g.save();g.globalAlpha*=a;g.fillStyle=K.escuro;g.beginPath();g.ellipse(x,y,s,s*.13,0,0,7);g.fill();g.restore()};
const cam=(fn,z=1,cx=540,cy=900,dx=0,dy=0,r=0)=>T(()=>T(fn,-cx,-cy),cx+dx,cy+dy,z,z,r);
// ---- legenda da narração: poucas palavras por vez, a que está sendo dita acende
const LEG=[],FRACA=/^(a|o|e|é|de|do|da|dos|das|em|no|um|uma|que|pra|com|por|para|este|cada|na|quase|não|você|faz)$/i;VOZ.falas.filter(f=>f.voz==='narra'&&f.id[0]!=='h').forEach(f=>{const p=f.palavras.map(([s,a,z])=>[s,a,z]),n=p.length,c=[0],d=[0];
  for(let j=1;j<=n;j++){c[j]=1e9;for(let i=0;i<j;i++){const b=p.slice(i,j),m=b.map(q=>q[0]).join(' ').length;if(m>26)continue;let v=c[i]+(m-19)**2/6+6;if(b.length===1&&n>2)v+=60;if(j<n&&FRACA.test(p[j-1][0].replace(/,$/,'')))v+=70;if(j<n&&!/[,.!?]$/.test(p[j-1][0]))v+=12;if(b.slice(0,-1).some(q=>/[.!?]$/.test(q[0])))v+=80;if(v<c[j]){c[j]=v;d[j]=i}}}
  const bl=[];for(let j=n;j>0;j=d[j])bl.unshift(p.slice(d[j],j));LEG.push(...bl)});
LEG.forEach((b,i)=>{b.ini=b[0][1]-.05;b.fim=Math.min(b.at(-1)[2]+.28,LEG[i+1]?LEG[i+1][0][1]-.05:VOZ.total-2.2,...VOZ.falas.filter(f=>f.voz==='livro'&&f.t0>b[0][1]).slice(0,1).map(f=>f.t0-.2))});
function recorte(x,y,w,h,n,r,s=7){g.save();g.translate(x,y);g.rotate(r*Math.PI/180);const j=i=>Math.sin(i*s*12.9)*4;const d=new Path2D(`M${-w/2+j(1)},${-h/2+j(2)}L${w/2+j(3)},${-h/2+j(4)}L${w/2+j(5)},${h/2+j(6)}L${-w/2+j(7)},${h/2+j(8)}Z`);g.shadowColor='rgba(20,8,20,.45)';g.shadowBlur=18;g.shadowOffsetY=9;g.fillStyle=K.tinta;g.fill(d);g.shadowColor='transparent';g.clip(d);g.drawImage(IM['pano_'+n].o,-540,-900);g.restore()}
function legenda(t){const b=LEG.find(b=>t>=b.ini&&t<b.fim);if(!b)return;const f='74px Titulo';g.font=f;const s=b.map(p=>p[0]),es=17,la=s.map(p=>g.measureText(p).width),tot=la.reduce((a,c)=>a+c,0)+es*(s.length-1),k=.86+.14*mola(t,b.ini,.3);
  T(()=>{recorte(0,0,tot+76,116,'tinta',0,b[0][1]);let x=-tot/2;b.forEach((p,i)=>{const on=t>=p[1]-.03&&t<(b[i+1]?.[1]??1e9)-.03;txt(p[0],x,20,f,on?K.sol:K.creme);x+=la[i]+es})},520,1345,k,k,Math.sin(b[0][1]*9)*1.2)}
// ---- trecho do livro, grande: cada palavra entra quando é dita
function trecho(t,ids,n,credito,tam=90){const a=ini(ids[0])-.25,z=fim(ids.at(-1))+.5;if(t<a||t>z)return;const f=tam+'px Titulo';g.font=f;const ps=ids.flatMap((id,q)=>F[id].palavras.map((p,i)=>[p[0],p[1],q,i]));
  ps[0][0]='“'+ps[0][0];if(ids.length>1){const i=ps.findIndex(p=>p[2]===1);ps[i][0]='‘'+ps[i][0];ps.at(-1)[0]+='’';ps[i].quebra=1}ps.at(-1)[0]+='”';
  const linhas=[[]];let x=0;for(const p of ps){const l=g.measureText(p[0]).width;if(x&&(x+l>800||p.quebra)){linhas.push([]);x=0}linhas.at(-1).push([p[0],x,p[1]]);x+=l+tam*.23}
  const al=tam*.95,h=linhas.length*al+136,y0=1428-h,k=mola(t,a,.5),s=io(P(t,z-.3,z));
  T(()=>{recorte(0,h/2,910,h,n,0,3);linhas.forEach((ln,i)=>ln.forEach(([p,x,q])=>{const v=mola(t,q-.05,.28);if(v>0){const at=t<q+.3;T(()=>txt(p,0,0,f,at?'#FFDF7E':K.creme),-405+x,58+tam*.52+i*al,1,1,0,cl(v*2));}}));
    txt(credito,-402,h-34,'700 45px Mao',K.creme)},512,y0+(1-k)*900+s*1100,1,1,-1.1+(1-k)*6)}
const troca=(t,a,n)=>{const k=P(t,a-.2,a+.22);if(k<=0||k>=1)return;const x=k<.5?L(1300,-60,out(k*2)):L(-60,-1420,inn((k-.5)*2));g.save();g.shadowColor='rgba(20,8,20,.5)';g.shadowBlur=30;T(()=>{pano(n,0,-40);g.shadowColor='transparent';pano(n,0,60)},x,0,1.12,1.04,-2);g.restore()};
const sobe=(t,id)=>io(P(t,ini(id)-.4,ini(id)+.05));   // na hora do trecho, a cena sobe para dar lugar ao texto
// ================= CENAS: cada elemento tem sua coluna; nada cobre o rosto nem o corpo de ninguém
const I=ini('i1')-.35,M=ini('m1')-.3,R=ini('f1')-.3,N=ini('a1')-.3,S=ini('s1')-.3,Z=ini('z1')-.35;
const TR=[-1,0,1],pulo=(t,v,h)=>Math.abs(Math.sin(t*v))*h,chapeuY=(base,s)=>base-627*s;
const pan=(t,k,fn)=>{const d=k*1240;if(Math.abs(d)<1200)T(fn,d,0)};   // tomadas lado a lado; a câmera corre de uma para a outra
const confete=(t,a)=>{for(let i=0;i<34;i++){const k=(t-a)/(1.6+i%5*.2);if(k<0||k>1)continue;pc('conf'+i%5,(i*191)%1080,620-Math.sin(Math.min(1,k*3)*1.57)*330+k*k*1250+(i*67)%200,1.2,1.2*Math.cos(t*9+i),t*200+i*40,1-inn(k))}};
function gancho(t){const h2=ini('h2')-.12,h3=ini('h3')-.15,h4=ini('h4')-.06,B=1600;
  if(t<h2){const fo=w('h1',3),k=P(t,fo,fo+.5),b=P(t,-.3,.4),[tx,ty]=treme(t,.4,.8),c=P(t,fo+.2,fo+.7),pu=k>0?0:pulo(t,13,16);
    raios(540,1000,t,'sol','areia_');cam(()=>{
      boneco('marido',L(790,1500,inn(k)),B-pu,1.12,{t,pisca:false,olhar:[k>0?1:-1,.1],boca:'torta',sob:-1,sobY:6,aR:16,aL:10,rot:k>0?14:-3,frente:()=>pc('mala',508,672,.44,.44,k>0?-14:4)});
      pc('chapeu',790+(c>0?0:Math.sin(t*20)*(k>0?3:0)),chapeuY(B,1.12)-pu+inn(c)*790,1.02,1.02,k>0?c*60:-3);fumaca(860,1300,t,fo+.02,1.3);
      boneco('claire',290,B,1.2,{t,pisca:false,ab:1.35+.12*Math.sin(t*26),sobY:16,sob:1,olhar:b<1?[.8,L(-.6,1,b)]:[1,-.05],boca:'aberta',bocaA:b<1?.9:.8+.25*Math.sin(t*24),bFrente:1,aL:b<1?-14:-40,aR:b<1?-14:-40,cab:b<1?0:mola(t,.42,.5)*5,frente:()=>{if(b>=1)bebe(351,572+(1-mola(t,.4,.4))*30,1.02,Math.sin(t*8)*3,{olho:1,ex:1,boca:.8})}});
      if(b<1)bebe(L(640,290,b),L(980,B-226,b)-Math.sin(b*Math.PI)*200,1.2,b*360-120,{olho:1,boca:1});
    },L(1,1.03,P(t,0,h2)),540,1300,tx,ty);duna(1500);letras(t,'LARGADA',385,236,-.34);faixa(t,F.h1.palavras.slice(1),575,118,'tinta',K.creme)}
  else if(t<h3){const cai=w('h2',5)+.28,q=mola(t,cai+.1,.5),v=t>cai+.08,e=mola(t,h2,.55),c=P(t,cai,cai+.55),[tx,ty]=treme(t,cai+.08,1);
    fundo('ceu',t);cam(()=>{T(()=>{pc('poste',0,0,1.3,1.35);pc('clinica',0,0,.8,.8,Math.sin(t*4));pc('spa',c*20,inn(c)*900,.8,.8,c*60+Math.sin(t*4))},846,800+(1-e)*-900);
      boneco('rachel',268,B+(1-e)*900,1.2,{t,pisca:false,toalha:1,oculos:'oculos',oculosY:v?-q*80:0,oculosR:v?-q*4:0,ab:1.45,olhar:[.8,-.7],sobY:v?24:0,sob:1,boca:v?'reta':'riso',cab:v?q*4:Math.sin(t*6)*4,aL:10,aR:125,bFrente:1});
      pc('copo',268+300*1.2,B-452*1.2+(1-e)*900,.9,.9,Math.sin(t*6)*5)},1+.03*P(t,h2,h3),540,1200,tx,ty);duna(1500);letras(t,'INTERNADA,',385,236,h2+.02);faixa(t,F.h2.palavras.slice(1),575,104,'tinta',K.creme)}
  else{const r=t>h4,k=mola(t,h4,.5),[tx,ty]=treme(t,h4+.05,1.2,.5);raios(540,1000,t*1.6,r?'sol':'lilas',r?'areia_':'ceu');
    cam(()=>{['claire','rachel','anna'].forEach((n,i)=>{const x=190+i*350,e=mola(t,h3+i*.08,.45),b=1560+(1-e)*900-(r?pulo(t-h4+i*.1,9,34):0),o={t,pisca:false,boca:r?'gargalha':'triste',olhos:r?'riso':'normal',sob:1,sobY:r?8:0,olhar:[0,-1],cab:r?Math.sin(t*13+i)*6:(i-1)*4};
        boneco(n,x,b,.88,{...o,...(i===0?{bFrente:1,aL:-40,aR:-40,frente:()=>bebe(351,572,1.02,0,{olho:1,boca:r?1:0})}:i===1?{toalha:1,oculos:r?0:'oculos',aL:r?168:10,aR:r?168:10}:{curativo:1,corpo:()=>{pc('colar');pc('tipoia')}})});
        nuvem(x,L(728,-300,r?inn(P(t,h4,h4+.4)):0)-(1-e)*500,.76,t+i,{chuva:r?0:1,queda:70})})},1,540,1200,tx,ty);duna(1440);
    if(r){confete(t,h4);faixa(t,[['É',w('h4',0)]],330,150,'tinta',K.creme,-3);letras(t,'COMÉDIA.',540,220,w('h4',1)-.16,{vivo:1})}
    else{faixa(t,[['Parece',w('h3',0)]],330,128,'tinta',K.creme,-2);letras(t,'DRAMA.',530,220,w('h3',1)-.14,{cores:FRIO,max:860})}}
  praia(t,-1,r2(t,h2,h3))}
const r2=(t,a,b)=>t<a?1:t<b?2:1;
function autora(t){const mk=ini('i2')-.1,p=w('i3',3)-.3,en=w('i3',9),gr=w('i3',11),a=mola(t,I+.05,.6),tr=mola(t,I+.45,.6)*(1-io(P(t,p-.35,p+.05))),nu=mola(t,p,.6),ab=io(P(t,en,gr+.1)),r=t>gr;
  fundo('ceu',t);cam(()=>{if(tr>0){T(()=>{pc('trevo');for(const x of[-34,34])risco(`M${x-15},-6Q${x},-26 ${x+15},-6`,K.escuro,8);risco('M-26,22Q0,48 26,22',K.escuro,7)},540,640+(1-tr)*420,1.25*tr,1.25*tr,Math.sin(t*5)*7);if(t>mk)for(let i=0;i<6;i++){const q=mola(t,mk+i*.05,.4),u=i*1.047;T(()=>{g.fillStyle=K.creme;g.fill(new Path2D('M0,-30L7,-7L30,0L7,7L0,30L-7,7L-30,0L-7,-7Z'))},540+Math.cos(u)*330*q,620+Math.sin(u)*230*q,q*tr,q*tr,t*60)}}
    if(ab>0)solR(540,610,1.2*mola(t,en+.05,.6),t,{ri:r});if(nu>0)nuvem(L(540,215,ab),L(1000,600,nu)-ab*150,L(1.7,.95,ab)*nu,t,{queda:120,boca:r?'o':0,ex:r?1:0,chuva:1-ab});
    T(()=>{g.save();g.shadowColor='rgba(20,8,20,.4)';g.shadowBlur=24;g.shadowOffsetY=12;g.fillStyle=K.vinho;g.fillRect(-440,0,880,300);g.restore();g.save();g.beginPath();g.rect(-440,0,880,300);g.clip();pano('vinho',-540,-400);g.restore();
      for(const s of[-1,1]){const m=IM[s<0?'pagina_a':'pagina_b'].o;g.drawImage(m,s<0?-425:-5,-30,430,330)}g.fillStyle='rgba(42,23,18,.25)';g.fillRect(-9,-14,18,300)},540,930+(1-a)*900,a,a,Math.sin(t*2))},1+.03*P(t,I,M),540,900);duna(1236);praia(t,-1,1)}
const casa=(x,y,s,t,a)=>T(()=>{pc('casa');g.save();g.beginPath();g.rect(-250,-150,180,196);g.rect(70,-150,180,196);g.clip();const e=mola(t,a,.6),q=mola(t,a+.18,.6);boneco('pai',-160,190+(1-e)*240,.44,{t,olhar:[-.8,.3],ab:1.2,sobY:12,boca:'aberta',bocaA:.5});boneco('mae',160,190+(1-q)*240,.44,{t:t+.8,olhar:[-.8,.3],ab:1.2,sobY:12,boca:'aberta',bocaA:.5});g.restore();pc('parapeito')},x,y,s);
const colo=(o={})=>({bFrente:1,aL:-40,aR:-40,frente:()=>bebe(351,572+(o.y||0),(o.s??1)*1.02,o.r||0,o)});
const telinha=(x,y,s,sy,fn,j=0)=>T(()=>{g.save();g.beginPath();g.rect(-306,-300,612,610);g.clip();fn();g.restore();pc('tv')},x+j,y,s,sy);
function melancia(t){const c0=ini('m2')-.2,fi=w('m3',4),ma=w('m4',4)-.25,av=w('m4',5),em=w('m4',8),vo=ini('m5')-.25,ca=w('m5',4),nv=ini('m6')-.3,pa=w('m6',11)-.35,q=ini('q1'),pes=w('q1',18),quote=t>q-.32;
  fundo('f_mel',t);
  if(!quote){const pk=t<vo-.3?0:t<nv-.3?io(P(t,vo-.3,vo+.25)):t<pa-.25?1+io(P(t,nv-.25,nv+.3)):2+io(P(t,pa-.2,pa+.3)),k=P(t,em,em+.6),[tx,ty]=treme(t,em+.05,.6);
    cam(()=>{
      pan(t,-pk,()=>{const x=L(540,285,io(P(t,ma-.25,ma+.15))),e=mola(t,c0,.6),nb=mola(t,fi-.1,.5);
        boneco('claire',x,1290+(1-e)*900,L(1.35,1.1,io(P(t,ma-.25,ma+.15))),{t,ab:t>em?1.3:1,olhar:t<ma?[0,t>fi-.1?.9:0]:[1,-.05],sob:t<ma?0:1,sobY:t>em?12:0,boca:t<ma?'riso':t<em?'reta':'aberta',bocaA:1,bFrente:1,aL:t>fi-.2?-40:14,aR:t>fi-.2?-40:t<fi-.4?120+Math.sin(t*12)*14:14,frente:()=>{if(nb>0)bebe(351,572+(1-nb)*150,1.02*nb,Math.sin(t*5)*3,{olho:t>ma,ex:1,boca:t>em?.7:0})}});
        if(t>ma&&k<1){const u=mola(t,ma,.5),pu=k?0:pulo(t,8,8);boneco('marido',L(790,1500,inn(k)),1290+(1-u)*900-pu,1.02,{t,olhar:[k?1:-1,0],sob:-1,sobY:5,boca:'torta',fala:t>av&&!k?falando(t,'m4'):0,aL:10,aR:14,rot:k?16:0,frente:()=>pc('mala',508,672,.46,.46,k?-14:3)})}
        if(t>ma&&t<em+1.4){const c=P(t,em+.25,em+.8),u=mola(t,ma,.5),pu=k?0:pulo(t,8,8);pc('chapeu',790+(k?Math.sin(t*20)*3*(1-c):0),chapeuY(1290,1.02)+(1-u)*900-pu+inn(c)*560,.93,.93,k?c*50:-3)}fumaca(850,1040,t,em+.02,1.2)});
      pan(t,1-pk,()=>{casa(770,990,.7,t,ca-.1);const an=t<ca+.3;boneco('claire',215,1290-(an?pulo(t,10,18):0),.92,{t,rot:an?Math.sin(t*10)*2.5:0,olhar:[1,-.3],sob:1,boca:'triste',...colo({olho:1,ex:1})});nuvem(215,450,.8,t,{queda:70})});
      pan(t,2-pk,()=>{pc('mesa',245,1100,.95,.95);telinha(245,945,.46,.4,()=>{pano('lilas',-540,-960);cor(0,-20+Math.sin(t*4)*8,2.6,.5+.5*Math.sin(t*3),t,0)});
        pc('poltrona',775,1130,.92,.92);boneco('mae',775,1290,.94,{t,corS:'#8E8694',ab:1.45,pisca:false,olhar:[-1,.4],sobY:14,boca:'aberta',bocaA:.55+.15*Math.sin(t*5),cab:-5+Math.sin(t*2)*2,aL:12,aR:14,frente:()=>pc('controle',500,660,1.2,1.2,-14)});pc('bracos_p',775,1130,.92,.92);
        for(let i=0;i<4;i++){const u=(t*.5+i*.25)%1;pc('coracao',540+Math.sin(i*2+t)*26,820-u*400,.24+.1*u,.24+.1*u,Math.sin(t*3+i)*14,Math.sin(u*3.14))}});
      pan(t,3-pk,()=>{const tr=Math.sin(t*52)*5;boneco('claire',250,1290,1,{t,olhar:[1,0],sob:1,sobY:8,boca:'reta',...colo({olho:1,boca:.6+.5*Math.abs(Math.sin(t*9)),r:Math.sin(t*14)*5})});
        boneco('pai',790+tr,1290,1.08,{t,corS:'#B9B3BE',pisca:false,ab:1.5,olhar:[Math.sin(t*17),Math.cos(t*13)],sobY:18+Math.sin(t*30)*4,sob:1,boca:'reta',aL:168,aR:168,cab:Math.sin(t*44)*3});
        for(let i=0;i<6;i++){const u=(t*1.3+i/6)%1,l=i%2?1:-1;pc('fumaca',790+l*(170+u*80),640-u*150,.34+.3*u,.34+.3*u,i*60,1-u)}})
    },1,540,900,tx,ty)}
  else{const e=mola(t,q-.32,.55),sai=io(P(t,fim('q1')+.25,fim('q1')+.6)),ch=t>pes&&t<fim('q1')+.4,fl=falando(t,'q1'),s2=w('q1',4);
    telinha(540,392+(1-e)*-900-sai*1100,.95,.7,()=>{T(()=>raios(540,960,t,'lilas','rosa'),-540,-960*1.35,1,1.35);T(()=>{const z=t<w('q1',5)?1+.1*mola(t,s2,.3):1;boneco('claire',0,600,1.02*z,{t,pisca:false,ab:t>s2&&t<s2+.8?1.5:1.1,olhar:[Math.sin(t*1.7)*.6,-.4],sob:t<w('q1',5)?-1:1,sobY:8,fala:fl,boca:'triste',cab:Math.sin(t*3)*6,aL:t>s2?60:12,aR:12})},0,0,1,1.357);
      if(ch){g.globalAlpha=.6;for(let i=0;i<9;i++){g.fillStyle=i%2?K.creme:K.tinta;g.fillRect(-306,-300+((i*83+t*900)%600),612,9+i%3*10)}g.globalAlpha=1}},ch?Math.sin(t*63)*10:0)}
  duna(1232);praia(t,M,'mel','melancia',c0+.1);trecho(t,['q1'],'q_mel','Melancia, de Marian Keyes')}
const bolhas=(x,y,t)=>{[[0,0,.55],[46,-38,.8]].forEach(([a,b,s],i)=>pc('pensa_p',x+a,y+b+Math.sin(t*3+i)*5,s,s))};
function ferias(t){const c0=ini('f2')-.2,p1=ini('f4')-.2,e=w('f4',2)+.1,n=w('f4',4),d=w('f4',9),v=w('f4',12),cl=w('f5',5)-.15,f6=ini('f6')-.3,hi=w('f6',6)-.2,fa=w('f6',8)-.15,q=ini('q2'),f7=ini('f7')-.3,la=w('f7',1),es=w('f7',4)-.1,quote=t>q-.32&&t<f7;
  fundo('f_fer',t);
  if(!quote&&t<f7){const esc=.45*P(t,w('f4',6),d)*(1-P(t,v,v+.25)),pk=io(P(t,f6-.25,f6+.3)),[tx,ty]=treme(t,cl+.15,.7);if(esc>0){g.save();g.globalAlpha=esc;g.fillStyle=K.tinta;g.fillRect(0,0,W,H);g.restore()}
    cam(()=>{pan(t,-pk,()=>{const x=L(540,280,io(P(t,p1-.1,p1+.35))),en=mola(t,c0,.6),em=t>cl-.5&&t<cl+.3;
        if(t>cl-.55){const m=out(P(t,cl-.55,cl-.25))*(1-io(P(t,cl+.3,cl+.6)));['mao','mao2'].forEach((p,i)=>pc(p,-90+m*112,880+i*150,.95,.95,i?4:-4))}
        boneco('rachel0',x+(em?14:0),1290+(1-en)*900,L(1.35,1.1,io(P(t,p1-.1,p1+.35))),{t,olhar:t<p1?[0,0]:[1,t>d&&t<v?-.2:0],ab:t>e&&t<v?1.2:1,sob:1,sobY:t>e?9:0,boca:t<e?'riso':em?'aberta':'triste',rot:em?4:0,aL:12,aR:t<p1?120+Math.sin(t*12)*14:12});
        const c1=P(t,e,e+.6);if(t>p1&&t<e+.65)pc('pasta',800+c1*90,L(-200,820,mola(t,p1,.6))+inn(c1)*900,1.35,1.35,c1*150+Math.sin(t*4)*4);
        if(t>e+.35&&t<n+1.2){const u=mola(t,e+.35,.45),c2=P(t,n+.4,n+.95);boneco('namorado',800,1290+(1-u)*900-inn(c2)*1700,1,{t,olhar:[-1,0],boca:c2?'aberta':'riso',ab:c2?1.4:1,sobY:c2?16:0,aL:c2?160:14,aR:c2?160:14,frente:()=>{const g2=io(P(t,n+.1,n+.38));if(g2>0)pc('gancho',232,306-(1-g2)*700,1.5,1.4)}})}
        if(t>w('f4',6)&&t<cl-.1){const h=mola(t,w('f4',6),.4),lu=t>w('f4',7)&&t<v?(Math.sin(t*30)>.1?1:.25):1,b=mola(t,v,.45),bb=io(P(t,cl-.4,cl-.12));T(()=>{pc('coracao',0,0,1.7,1.7,0,lu);if(t>v)pc('boia',0,0,1.55*b,1.55*b,(1-b)*180)},800,790-bb*900,h*(t>v?1+.06*Math.sin(t*12):1))}
        if(t>cl-.1){const u=mola(t,cl-.1,.5);T(()=>{pc('poste',0,0,1.3,1);pc('clinica',0,0,.92,.92,Math.sin(t*5)*(2-u))},800,L(-900,690,u))}});
      pan(t,1-pk,()=>{boneco('rachel',285,1290,1.1,{t,toalha:1,oculos:'oculos',boca:'riso',cab:Math.sin(t*4)*4,aL:12,aR:12});pc('mala',800,1108,.8,.8,Math.sin(t*9)*1.5);
        const a=mola(t,w('f6',4)+.1,.5);if(a>0){bolhas(512,742,t);T(()=>pc('pensa'),800,650,1.06*a,1.06*a,Math.sin(t*2)*2);const h=mola(t,hi,.5)*(1-io(P(t,fa-.2,fa))),f=mola(t,fa,.5);if(h>0)pc('banheira',800,665+Math.sin(t*8)*3,.95*h,.95*h);if(f>0)pc('famosa',800,650,.98*f,.98*f,Math.sin(t*6)*8)}})
    },1,540,900,tx,ty)}
  else if(quote){const en=mola(t,q-.32,.5),sai=io(P(t,f7-.35,f7)),oti=w('q2',15);T(()=>{T(()=>{pc('poste',0,0,1.2,1);pc('spa',0,0,.76,.76,Math.sin(t*3)*2)},842,400);
      boneco('rachel',285,910,.9,{t,toalha:1,oculos:'oculos',oculosY:t>oti-.2?-mola(t,oti-.2,.4)*80:0,ab:1.1,olhar:[0,0],boca:'riso',fala:falando(t,'q2'),cab:Math.sin(t*3)*5,aL:12,aR:125,bFrente:1});pc('copo',285+300*.9,910-452*.9,.72,.72,Math.sin(t*3)*5)},0,(1-en)*900-sai*1300)}
  else{const e2=mola(t,f7,.5),c=P(t,la,la+.6),q3=mola(t,la+.25,.5),m=mola(t,es,.5),su=t>la+.2,[tx,ty]=treme(t,la+.45,.8);
    cam(()=>{T(()=>{pc('poste',0,0,1.2,1.1);pc('clinica',0,0,.9,.9,Math.sin(t*3));if(c<1)pc('spa',c*30,inn(c)*1100,.9,.9,c*70+Math.sin(t*3)*2)},810,L(-700,640,e2));
      boneco('rachel',270,1290+(1-e2)*900,1.08,{t,toalha:1,oculos:'oculos',oculosY:su?-q3*80:0,oculosR:su?-q3*4:0,ab:su?1.45:1,olhar:t>es?[1,.6]:[1,-.7],sobY:su?20:0,sob:1,boca:su?'reta':'riso',pisca:!su,aL:12,aR:m>0?60:12,bFrente:1});
      if(m>0){pc('esfregao',270+315*1.08,970+(1-m)*-700,.9,.9,3+Math.sin(t*3)*2);pc('balde',930,1130+(1-m)*-800,1,1,Math.sin(t*3)*2)}},1,540,900,tx,ty)}
  duna(1232);praia(t,R,'fer','ferias',c0+.1);trecho(t,['q2'],'q_fer','Férias!, de Marian Keyes',98)}
function anna(t){const c0=ini('a2')-.2,ac=w('a4',3),cs=w('a4',7),to=w('a4',10),en=w('a4',11),a5=ini('a5')-.3,am=w('a5',2),nao=w('a5',6),a6=ini('a6')-.35,sp=w('a6',5),ve=w('a6',7),dg=w('a6',11),al=w('a6',14),q=ini('q3a'),q2=ini('q3b'),la=w('q3b',6),sai=w('q3b',13),quote=t>q-.32;
  fundo('f_alg',t);const faixas=(nb,cel)=>({curativo:nb[0],corpo:()=>{if(nb[1]>0)T(()=>pc('colar',-351,-380),351,380,nb[1])},frente:()=>{if(nb[2]>0)T(()=>pc('tipoia',-351,-540),351,540,nb[2]);if(nb[3]>0)pc('curativo',282,300,nb[3]*.8,nb[3]*.8,30);if(cel)pc('celular',490,262,.95,.95,8)}});
  if(!quote){const pk=t<a5+.4?io(P(t,a5-.25,a5+.3)):1+io(P(t,a6-.25,a6+.3)),[tx,ty]=treme(t,ac+.02,1.3);
    cam(()=>{pan(t,-pk,()=>{const e=mola(t,c0,.6),nb=[ac+.1,cs,to,en].map(p=>mola(t,p,.35)),x=L(540,225,io(P(t,cs-.75,cs-.25))),s=L(1.35,.94,io(P(t,cs-.75,cs-.25))),po=[ac,cs,to,en].reduce((m,p)=>Math.max(m,t>p&&t<p+.25?1-(t-p)/.25:0),0);
        casa(L(1700,775,out(P(t,cs-.6,cs-.05))),990,.7,t,cs);boneco('anna',x,1290+(1-e)*900,s,{t,sx:1+po*.05,sy:1-po*.06,ab:po>0?1.35:1,olhar:t>cs?[1,-.1]:[0,0],sob:1,sobY:po*10,boca:t<ac?'riso':'triste',aR:t<ac-.4?120+Math.sin(t*12)*14:14,aL:nb[2]>0?null:12,...faixas(nb)});
        [[ac,540,700],[cs,225,860],[to,200,960],[en,200,740]].forEach(([p,a,b],i)=>fumaca(i?a:x,b,t,p,i?.6:1.5))});
      pan(t,1-pk,()=>{const nb=[1,1,1,1],ds=t>nao,ms=[w('a5',1),w('a5',2),w('a5',3),w('a5',4),w('a5',5)];pc('poltrona',300,1130,.95,.95);boneco('anna',300,1290,.98,{t,olhar:[1,.1],sob:1,boca:ds?'reta':'triste',cab:Math.sin(t*2)*2,aR:12,aL:null,...faixas(nb)});pc('bracos_p',300,1130,.95,.95);nuvem(300,430,.8,t,{queda:50});
        T(()=>{pc('fone',0,0,1.32,1.32);g.save();g.beginPath();g.rect(-142,-254,284,494);g.clip();ms.forEach((m,i)=>{const v=mola(t,m,.3);if(v>0)i===1?pc('beijo',46,-200+i*76,v*.7,v*.7,-10):pc('balao',34,-200+i*76,v*.98,v*.98)});if(ds)for(let i=0;i<3;i++){g.fillStyle='#8C93AE';g.beginPath();g.arc(-104+i*32,196-Math.max(0,Math.sin(t*8-i*.9))*16,11,0,7);g.fill()}g.restore()},830,850,1,1,4+(ds?0:Math.sin(t*26)*1.2))});
      pan(t,2-pk,()=>{const b=mola(t,sp-.15,.5),vx=L(1500,955,out(P(t,ve-.7,ve+.1))),xi=t>al-.35;
        boneco('mae',205,1290,.94,{t:t+1,corS:'#8E8694',olhar:[1,.1],sob:-.8,sobY:6,boca:b>.2?'aberta':'reta',bocaA:.4,cab:4,aL:b>0?199:12,aR:b>0?199:12,bFrente:1,frente:()=>{if(b>0)pc('binoculos',351,250,1.3*b,1.3*b,4+Math.sin(t*3)*2)}});
        pc('portao',490,1052,.92,.92);boneco('avo',vx,1290-(t<ve+.1?pulo(t,9,10):0),.68,{t,corS:'#B9B3BE',olhar:xi?[.3,-1]:[-1,0],boca:xi?'aberta':'riso',bocaA:.35,sobY:xi?10:0,aL:8,aR:8});
        // o cachorro fica de costas para o portão
        const dx=L(1300,700,out(P(t,dg-.75,dg+.05))),an=t<dg+.05,lv=mola(t,al-.35,.4);if(t>dg-.7){g.save();g.strokeStyle=K.tomate;g.lineWidth=7;g.beginPath();g.moveTo(vx-118,1210);g.quadraticCurveTo((dx+vx)/2+30,1240,dx+42,1128);g.stroke();g.restore()}
        T(()=>{pc('pata',64,30,1,1,0);pc('cachorro');pc('pata',50,22,1,1,-lv*84)},dx,1150-(an?pulo(t,14,10):0),-.85,.85,0);
        if(xi)for(let i=0;i<6;i++){const u=(t*2+i/6)%1;pc('pingo',dx-30-u*62,1186-Math.sin(u*3.14)*26+u*24,1,1,40,cl(mola(t,al-.2,.3))*(1-u**5))}})
    },1,540,900,tx,ty)}
  else{const e=mola(t,q-.32,.5),sa=io(P(t,fim('q3b')+.3,fim('q3b')+.65)),mf=t>=q2-.05,mae=w('q3a',3),u=mola(t,mae-.25,.5),fa=falando(t,'q3b'),gs=t>w('q3b',1)&&t<w('q3b',4),l2=t>la-.1&&t<w('q3b',8);
    T(()=>{pc('poltrona',265,880-136,.85,.85);boneco('anna',265,880,.85,{t,olhar:[mf?1:.5,mf?0:-.3],sob:1,sobY:mf?8:2,ab:mf?1.15:1,boca:t>sai?'torta':mf?'reta':'riso',fala:falando(t,'q3a'),cab:Math.sin(t*3)*3,aL:null,aR:170,...faixas([1,1,1,1],1)});pc('bracos_p',265,744,.85,.85);
      if(u>0)boneco('mae',815,880+(1-u)*700,.85,{t:t+1,corS:'#8E8694',olhar:[mf?-1:0,l2?1:0],ab:mf?1.12:1,sob:mf?-.9:0,sobY:gs?14:3,boca:mf?'reta':'riso',fala:fa,cab:mf?Math.sin(t*8)*5*(fa?1:.2)-3:3,aL:gs?140+Math.sin(t*12)*8:l2?-46:14,aR:gs?140+Math.sin(t*12)*8:l2?-46:14,bFrente:1})},0,(1-e)*900-sa*1300);
    if(t>sai-.05&&t<sai+1.3){const k=P(t,sai-.05,sai+1.15);T(()=>bebe(0,0,.95,k*-420,{olho:1,boca:1}),540,L(900,900,k)-Math.sin(k*Math.PI)*560)}}
  duna(1232);praia(t,N,'alg','alguem',c0+.1);trecho(t,['q3a','q3b'],'q_alg','Tem Alguém Aí?, de Marian Keyes (tradução nossa)',84)}
// sushi com cara. o: topo, dano (0 a 1), olhos, boca, coroa
function niguiri(x,y,s,t,o={}){const d=o.d||0,ol=o.olhos||'normal';T(()=>{T(()=>{pc('arroz');for(const a of[-70,70]){if(ol==='riso')risco(`M${a-14},22Q${a},2 ${a+14},22`,K.escuro,7);else if(ol==='pisca'&&a>0)risco(`M${a-14},16Q${a},26 ${a+14},16`,K.escuro,7);else if(o.grande||d>.3){g.fillStyle='#fff';g.strokeStyle=K.escuro;g.lineWidth=5;g.beginPath();g.arc(a,16,o.grande?21:17,0,7);g.fill();g.stroke();g.fillStyle=K.escuro;g.beginPath();g.arc(a+(o.ex||0)*7,16+(o.ey||0)*7,o.grande?5:7,0,7);g.fill()}else{g.fillStyle=K.escuro;g.beginPath();g.arc(a+(o.ex||0)*4,16+(o.ey||0)*4,11,0,7);g.fill()}}},0,0,1+d*.12,1-d*.2);
    pc('alga',0,d*16,1,1-d*.15,d*(o.lado||1)*7);const m=o.boca||'riso';risco(m==='riso'?'M-15,54Q0,72 15,54':m==='reta'?'M-14,60H14':m==='onda'?'M-18,60Q-9,50 0,60T18,60':m==='bico'?'M-6,52Q8,56 -4,60Q8,64 -6,70':'M-15,66Q0,50 15,66',K.creme,6);
    pc(o.topo||'f_topp',d*(o.lado||1)*54,d*26,1,1,d*(o.lado||1)*17);if(o.cura>0)pc('curativo',-(o.lado||1)*80,-50,o.cura*.95,o.cura*.95,-22*(o.lado||1));if(o.coroa)pc(o.coroa,0,-112,.86,.86,o.cg||0)},x,y,s*(o.sx||1),s*(o.sy||1),o.r||0)}
const TOPOS=['f_topp','f_mola','f_topl'];
function sushi(t){const c0=ini('s2')-.2,co=w('s2',4)-.2,fo=w('s3',1),p4=ini('s4')-.35,ny=w('s4',3)-.15,du=w('s4',9)-.1,p5=ini('s5')-.3,ra=w('s5',3)-.1,an=w('s5',5),p6=ini('s6')-.3,pr=w('s6',5)-.15,be=w('s6',10),sa=w('s6',12),q=ini('q4'),conv=w('q4',18),quote=t>q-.35;
  fundo('f_sus',t);
  if(!quote){const pk=t<p5-.3?io(P(t,p4-.25,p4+.3)):t<p6-.3?1+io(P(t,p5-.25,p5+.3)):2+io(P(t,p6-.25,p6+.3)),[tx,ty]=treme(t,du+.15,.7);
    cam(()=>{
      pan(t,-pk,()=>{pc('bandeja',540,1104,.98,1.2);TOPOS.forEach((tp,i)=>{const e=mola(t,c0+i*.12,.6),x=195+i*345,s=1.05;niguiri(x,1000+(1-e)*900-(t>co&&t<fo?pulo(t*1+i*.3,7,18):0),s,t,{topo:tp,olhos:t>fo&&t<fo+.55?'pisca':'normal',r:Math.sin(t*6+i)*2});
          if(t>co)[0,1,2].forEach(j=>{const h=(t*.95+j/3+i*.21)%1,k=i*3+j,ob=['celular','pasta','bebe','copo','mala','coracao','flores','fone','pasta'][k],r=[.8,.6,.62,.6,.38,.65,.7,.3,.6][k],v=cl(mola(t,co+.07*j,.4))*(1-P(t,p4-.4,p4-.2));if(ob==='bebe')T(()=>bebe(0,0,r,h*360),x+L(-105,105,h),830-Math.sin(h*Math.PI)*330,1,1,0,v);else pc(ob,x+L(-105,105,h),830-Math.sin(h*Math.PI)*330,r,r,h*360,v)})});
        if(t>fo)[[365,900],[715,900],[1040,860]].forEach(([x,y],i)=>T(()=>{g.fillStyle=K.creme;g.fill(new Path2D('M0,-46L10,-10L46,0L10,10L0,46L-10,10L-46,0L-10,-10Z'))},x,y,mola(t,fo+i*.08,.3)*(.6+.2*Math.sin(t*10+i))))});
      pan(t,1-pk,()=>{const tr=t>du,fl=P(t,du-.18,du+.18),k=mola(t,du,.5);pc('bandeja',330,1112,.54,1.2);niguiri(330,985-(tr?0:pulo(t,6,20)),1.72,t,{topo:'f_topp',ex:1,ey:tr?-.4:-.7,grande:tr,boca:tr?'triste':'riso',r:tr?-3:Math.sin(t*6)*2});
        T(()=>{pc('poste',0,0,1.3,1);const m=mola(t,ny,.5);T(()=>pc(fl<.5?'placa_ny':'placa_du'),0,0,.74*m,.74*m*Math.abs(Math.cos(fl*Math.PI)),Math.sin(t*4)*2)},850,740+(1-mola(t,ny,.5))*700);if(tr){nuvem(330,560,1.05*k,t,{queda:50});pc('trevo',850,535+(1-k)*200,.5*k,.5*k,Math.sin(t*4)*8)}});
      pan(t,2-pk,()=>{const ax=t>an-.2,j=ax?Math.sin(t*48)*8:Math.sin(t*30)*2,c=mola(t,ra,.5);pc('bandeja',540,1130,.72,1.2);niguiri(540+j,990,2,t,{topo:'f_mola',grande:1,ex:Math.sin(t*(ax?16:5)),ey:Math.cos(t*(ax?13:4)),boca:ax?'onda':'reta'});if(c>0)pc('coroa',540+j*1.5,990-214-(1-c)*500,1.75,1.75,(ax?Math.sin(t*40)*7:0)-3);
        for(let i=0;i<8;i++){const u=(t*1.4+i/8)%1,l=i%2?1:-1;if(ax)pc('suor',540+l*(300+u*130),900-Math.sin(u*2.6)*150+u*110,1,1,l*40,1-inn(u))}});
      pan(t,3-pk,()=>{const c=mola(t,pr,.5),b=t>be-.1&&t<sa+.1,jj=mola(t,be-.55,.55),ap=io(P(t,be-.1,sa))*(1-io(P(t,sa+.35,sa+.7)));pc('bandeja',305,1112,.56,1.2);niguiri(305+ap*50,985,1.6,t,{topo:'f_topl',ex:1,olhos:t>sa+.3?'riso':'normal',boca:b?'bico':'riso',r:ap*7});if(c>0)pc('tiara',305+ap*66,985-196-(1-c)*500,1.35,1.35,ap*7);
        T(()=>{pc('sapo');for(const a of[-74,74]){g.fillStyle=K.escuro;if(t>sa+.12)risco(`M${a-16},-74Q${a},-96 ${a+16},-74`,K.escuro,8);else{g.beginPath();g.arc(a-10,-76,13,0,7);g.fill()}}risco(t>sa+.12?'M-70,18Q0,66 70,18':'M-60,26Q0,44 60,26',K.escuro,8);const m=mola(t,sa+.12,.35);if(m>0)pc('beijo',-86,16,.62*m,.62*m,-14)},838,1010+(1-jj)*-1400-(t>sa+.15?pulo(t-sa,8,40):0),1.1,1.1*(1-.1*Math.sin(jj*9)*(jj<1?1:0)),0);
        if(t>sa)for(let i=0;i<5;i++){const u=P(t,sa+i*.09,sa+1.1+i*.09);if(u>0&&u<1)pc('coracao',600+Math.sin(i*2.3)*130,830-u*380,.34,.34,Math.sin(i+t*4)*14,1-u*u)}})
    },1,540,900,tx,ty)}
  else{const e=mola(t,q-.35,.6),sa2=io(P(t,fim('q4')+.25,fim('q4')+.6)),u=mola(t,conv-.45,.6),c=t>conv,cura=io(P(t,w('q4',14),w('q4',17)));T(()=>{if(u>0)pc('sombrinha',540,L(-300,452,u),1.6,.86,Math.sin(t*2)*1.5);pc('bandeja',540,676,.98,.7);
      TOPOS.forEach((tp,i)=>{const l=[-1,1,1][i];niguiri(L(195,240,u>0?cl(u):0)+i*L(345,300,cl(u)),592,.92,t+i,{topo:tp,d:.75*(1-cura*.75),lado:l,ey:1,olhos:c?'riso':'normal',boca:c?'riso':'triste',cura:mola(t,w('q4',14)+i*.25,.4),r:Math.sin(t*1.6+i)*1.5});if(u<.9)nuvem(195+i*345,345-cl(u)*300,.7,t+i,{queda:40,chuva:1-cl(u)})});
      if(u>0)nuvem(540,212,.82*cl(u),t,{queda:20,chuva:.6})},0,(1-e)*900-sa2*1200)}
  duna(1232);praia(t,S,'sus','sushi',c0+.1);trecho(t,['q4'],'q_sus','Sushi, de Marian Keyes (tradução nossa)',86)}
function final(t){const pe=w('z1',3)-.1,z2=ini('z2')-.3,gu=ini('z2'),su=w('z2',9),fz=fim('z2')+.12,vo=t>z2,k=mola(t,z2,.6),[tx,ty]=treme(t,pe+.2,1);
  if(vo)raios(540,900,t*1.4,'sol','areia_');else fundo('ceu',t);
  cam(()=>{const X=[148,409,670,931];['claire','rachel','anna','su'].forEach((n,i)=>{const e=mola(t,Z+.1+i*.09,.5),r=(vo?1-io(P(t,z2+i*.06,z2+.4+i*.06)):io(P(t,pe+i*.06,pe+.35+i*.06)))*180,ar=Math.sin(r/180*Math.PI)*150,y=1244-(vo?pulo(t+i*.13,6.5,24):0)-ar+(1-e)*900,o={t,pisca:!vo,boca:vo?'gargalha':'aberta',bocaA:.7,olhos:vo?'riso':'normal',ab:1.3,sobY:12,sob:1,olhar:[Math.sin(t*6+i),0],cab:Math.sin(t*8+i)*5};
      T(()=>{if(n==='su')niguiri(0,130,.82,t,{topo:'f_topp',grande:!vo,olhos:vo?'riso':'normal',boca:vo?'riso':'onda',ex:Math.sin(t*6)});else boneco(n,0,258,.68,{...o,...(i===0?colo({olho:1,boca:1}):i===1?{toalha:1,aL:vo?168:150,aR:vo?168:150}:{curativo:1,corpo:()=>{pc('colar');pc('tipoia')}})})},X[i],y-258,1,1,r)});
    if(vo){solR(330,L(-300,470,k),1.1,t,{ri:1});const u=mola(t,gu+.15,.6);T(()=>{pc('fita',0,0,1.35,1.35);g.fillStyle=K.creme;g.save();g.translate(0,-40);g.scale(.62,.62);g.fill(new Path2D('M0,62C-84,6 -78,-58 -36,-58C-14,-58 -4,-42 0,-28C4,-42 14,-58 36,-58C78,-58 84,6 0,62Z'));g.restore()},770,L(-400,480,u)+Math.sin(t*5)*8,1,1,Math.sin(t*4)*4);confete(t,z2+.1)}else nuvem(540,460,1.25,t,{queda:120})},1,540,900,tx,ty);duna(1236);
  const kt=mola(t,Z+.2,.7);pc('toalha_2',540,1668+(1-kt)*500,1.02,1,-1);['melancia','ferias','alguem','sushi'].forEach((l,i)=>pc('livro_'+l,165+i*250,1660+(1-mola(t,Z+.35+i*.1,.6))*600,.66,.66,[-7,4,-4,6][i]));
  if(t>fz)T(()=>{recorte(0,0,820,300,'creme',0,5);const m=IM.logo.o,q=690/m.width;g.drawImage(m,-345,-m.height*q/2-22,690,m.height*q);txt('@sebolinhas_',0,118,'700 58px Mao',K.vinho,'center')},540,L(2150,1345,mola(t,fz,.6)),1,1,-1.5+Math.sin(t*2)*.6)}
IM.pano_areia_=IM.pano_pessego;
function capa(){const t=ini('h4')+.55;raios(540,1000,t,'sol','areia_');['claire','rachel','anna'].forEach((n,i)=>{const x=190+i*350;boneco(n,x,1660,.9,{t,pisca:false,sob:1,olhar:[0,-1],boca:'triste',...(i===0?{bFrente:1,aL:-40,aR:-40,frente:()=>bebe(351,572,1.02,0,{olho:1})}:i===1?{toalha:1,oculos:'oculos',aL:10,aR:10}:{curativo:1,corpo:()=>{pc('colar');pc('tipoia')}})});nuvem(x,868,.74,t+i,{queda:40})});duna(1560);
  faixa(1e3,[['Parece',0]],330,120,'tinta',K.creme,-2);letras(1e3,'DRAMA.',480,170,0,{cores:FRIO,max:700});letras(1e3,'É COMÉDIA.',690,210,0,{max:1000});T(()=>{recorte(0,0,620,100,'sol',0,9);txt('4 livros da Marian Keyes',0,20,'700 64px Mao',K.tinta,'center')},540,1610,1,1,-1)}
function draw(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;if(t<0)return capa();g.fillStyle='#F6E3BF';g.fillRect(0,0,W,H);
  if(t<I)gancho(t);else if(t<M)autora(t);else if(t<R)melancia(t);else if(t<N)ferias(t);else if(t<S)anna(t);else if(t<Z)sushi(t);else final(t);
  troca(t,I,'mar');troca(t,M,'f_mel');troca(t,R,'f_fer');troca(t,N,'f_alg');troca(t,S,'f_sus');troca(t,Z,'sol');legenda(t)}
