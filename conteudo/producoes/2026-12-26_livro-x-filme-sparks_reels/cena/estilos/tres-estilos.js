const W=1080,H=1920,cv=document.getElementById('c'),g=cv.getContext('2d');
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),L=(a,b,k)=>a+(b-a)*k,P=(t,a,b)=>cl((t-a)/(b-a)),io=k=>(k=cl(k),k<.5?4*k**3:1-(2-2*k)**3/2),out=k=>1-(1-cl(k))**3;
const mola=k=>{k=cl(k);return k>=1?1:1-Math.exp(-6*k)*Math.cos(9*k)};
const rnd=s=>()=>((s=(s*1664525+1013904223)>>>0)/4294967296);
const T=(fn,x=0,y=0,sx=1,sy=sx,r=0,a=1)=>{g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(r);g.scale(sx,sy);fn();g.restore()};
const F=(d,c)=>{g.fillStyle=c;g.fill(typeof d=='string'?new Path2D(d):d)};
const som=(b,y,a=.35,c='0,0,0')=>{g.shadowColor=`rgba(${c},${a})`;g.shadowBlur=b;g.shadowOffsetY=y};
const ELE='M-30,64L-28,30Q-54,10 -50,-25Q-44,-64 0,-64Q38,-62 41,-28Q41,-20 44,-12L56,6Q56,11 46,11L48,19L43,24L45,32Q42,44 18,41L16,64Z',CORPO='M-30,54Q-84,66 -90,190H70Q62,84 16,56Z';
const CABELO_H='M-30,34Q-58,14 -54,-26Q-48,-72 4,-72Q40,-70 44,-36Q20,-24 -4,-34Q-10,-10 -18,-8Q-30,6 -30,34Z',CABELO_M='M44,-34Q36,-74 -4,-74Q-62,-70 -60,-4Q-58,60 -92,122Q-46,140 -22,84Q-20,40 -16,4Q-14,-20 6,-34Q26,-38 44,-34Z';
const onda=(y,a,p,h,f=0)=>{let d=new Path2D();d.moveTo(-300,y+h);for(let x=-300;x<=1400;x+=12)d.lineTo(x,y+Math.sin((x+f)/p*6.283)*a);d.lineTo(1400,y+h);d.closePath();return d};
const CANOA='M-300,-46Q-210,4 0,4Q210,4 300,-46Q282,66 160,80H-160Q-282,66 -300,-46Z';
const GUARDA='M-230,0Q-206,-150 0,-164Q206,-150 230,0Q192,-30 153,0Q115,-30 77,0Q38,-30 0,0Q-38,-30 -77,0Q-115,-30 -153,0Q-192,-30 -230,0Z';
const carta=(c,b,s)=>{F('M-40,-27H40V27H-40Z',c);g.strokeStyle=b;g.lineWidth=4;g.stroke(new Path2D('M-38,-25L0,7L38,-25'));F('M0,20Q-15,8 -11,0Q-5,-6 0,2Q5,-6 11,0Q15,8 0,20Z',s)};
const casal=(c,q)=>{ // de perfil, um de frente para o outro
  const r=Math.sin(q*1.3)*.03;
  T(()=>{F(CORPO,c.r1);T(()=>{F(ELE,c.p);F(CABELO_H,c.c1)},0,0,1,1,r)},-74,0,1.25);
  T(()=>{F(CORPO,c.r2);T(()=>{F(ELE,c.p);F(CABELO_M,c.c2)},0,0,1,1,r)},74,6,-1.2,1.2);
};
const txt=(s,x,y,f,c,a=1,al='center')=>{g.save();g.globalAlpha*=a;g.font=f;g.fillStyle=c;g.textAlign=al;g.fillText(s,x,y);g.restore()};

// 1. LIVRO POP-UP: claro, menta, coral e mostarda; tudo se levanta das páginas em dobras
function A(t){
  const q=t;let z=g.createLinearGradient(0,0,0,H);z.addColorStop(0,'#DDEFEA');z.addColorStop(1,'#A9D3CC');g.fillStyle=z;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<14;i++)for(let j=0;j<25;j++){g.beginPath();g.arc(40+i*80+(j%2)*40,40+j*80,5,0,7);g.fill()}
  const ab=out(P(t,.1,.9)),alt=540*ab;
  g.save();som(50,40,.28,'20,70,70');F('M40,1440L120,1100H960L1040,1440Z','#F2745F');g.restore();
  // página de trás, em pé, e página da frente, deitada
  T(()=>{g.save();som(18,8,.25,'20,70,70');F('M120,0H960V-600H120Z','#F2745F');g.restore();F('M138,0H942V-584H138Z','#FFF9EC');
    g.save();g.beginPath();g.rect(138,-584,804,584);g.clip();[['#FFE3B0',430],['#FFD07E',330],['#FBB65B',235]].forEach(([c,r])=>{g.fillStyle=c;g.beginPath();g.arc(540,-150,r,0,7);g.fill()});g.restore()},0,1104,1,ab);
  F('M66,1424L140,1104H940L1014,1424Z','#FFF9EC');F('M66,1424L140,1104H940L1014,1424Z','rgba(80,190,185,.28)');
  const dobra=(y,t0,cor,fn)=>{const k=mola(P(t,t0,t0+1.1));if(k<=0)return;T(()=>{g.globalAlpha*=.16;g.filter='blur(6px)';g.fillStyle='#0E4A4A';g.fillRect(150,0,780,34);g.filter='none'},0,y);g.save();som(14,7,.3,'10,60,60');T(fn,0,y,1,k);g.restore()};
  dobra(1130,.8,0,()=>{F('M160,0V-120Q260,-230 370,-130Q470,-250 590,-120Q720,-220 920,-110V0Z','#7CC7A6');F('M160,0V-60Q330,-130 500,-60Q700,-140 920,-50V0Z','#4FA98C')});
  [[205,1140,1.05],[880,1142,.95]].forEach(([x,y,s],i)=>dobra(y,1+i*.12,0,()=>T(()=>{F('M-8,0V-90H8V0Z','#8A5A44');[[-70,62],[-120,50],[-165,36]].forEach(([a,w])=>F(`M${-w},${a}L0,${a-86}L${w},${a}Z`,'#2F8F7E'))},x,0,s)));
  const onZ=(y,c,t0,f,a=16)=>dobra(y,t0,0,()=>{const m=(y-1104)/320*74;g.beginPath();g.rect(140-m,-90,800+2*m,90);g.save();g.clip();F(onda(-44,a,150,60,f),c);g.restore()});
  onZ(1190,'#4FC1C6',1.15,q*60);
  dobra(1268,1.4,0,()=>T(()=>{const c={p:'#F6C7A4',r1:'#27506B',r2:'#F2745F',c1:'#4A2F27',c2:'#8E3B2A'};T(()=>{g.fillStyle='#8A5A44';g.fillRect(-5,0,10,240);F(GUARDA,'#FFC23D');F('M-77,0Q-60,-140 0,-164Q60,-140 77,0Q38,-30 0,0Q-38,-30 -77,0Z','#FFDB7D')},0,-330,1.15);T(()=>casal(c,q),0,-190,1);F(CANOA,'#D9573F');F('M-292,-24Q-200,26 0,26Q200,26 292,-24L288,-4Q200,46 0,46Q-200,46 -288,-4Z','#FFF1DC')},540,-70,.98,.98,Math.sin(q*1.8)*.03));
  onZ(1330,'#2FA3AD',1.6,-q*70);onZ(1400,'#1C7F8C',1.75,q*50,18);
  const r=rnd(4);for(let i=0;i<13;i++){const t0=2.3+i*.11,k=P(t,t0,t0+2.2);const x=(r()-.5)*900,y=r()*420,v=r();if(k<=0)continue;const e=out(k);g.save();som(10,6,.25,'10,60,60');T(()=>carta('#FFFFFF','#F2A08F','#F2745F'),540+x*e+Math.sin(q*2+i)*14,1100-(420+y)*e+(k*k)*60,.9*Math.min(1,k*6),.9*Math.min(1,k*6)*(.55+.45*Math.cos(q*4+i)),(v-.5)*1.4+Math.sin(q*2+i)*.3);g.restore()}
  const a=out(P(t,.6,1.1));txt('Diário de uma Paixão',540,330-(1-a)*30,'700 82px "DM Sans"','#144B52',a);
  const b=out(P(t,2.4,2.9));T(()=>{g.save();som(12,6,.25,'10,60,60');g.fillStyle='#144B52';g.beginPath();g.roundRect(-330,-46,660,92,46);g.fill();g.restore();txt('quase 14 anos de espera',0,15,'600 46px "DM Sans"','#FFF9EC')},540,424,b,b);
}
// 2. LINHA: fundo claro, um traço de tinta que se desenha sozinho, manchas de cor chapada
const len={},trilho=(id,d)=>{if(!len[id]){const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',d);len[id]=[new Path2D(d),e.getTotalLength(),e]}return len[id]};
function risco(id,d,k,w=9,c='#1D2440'){if(k<=0)return;const [p,l]=trilho(id,d);g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.setLineDash([l*k,l*2]);g.stroke(p);g.setLineDash([])}
function B(t){
  const q=Math.floor(t*8)/8,j=rnd(Math.floor(t*8)+3),tre=()=>(j()-.5)*2.4;g.fillStyle='#F6F2FB';g.fillRect(0,0,W,H);
  const m=(x,y,r,c,t0,f)=>{const k=mola(P(t,t0,t0+1.4));if(k<=0)return;g.fillStyle=c;g.beginPath();for(let i=0;i<=80;i++){const a=i/80*6.2832,v=r*k*(1+.07*Math.sin(a*3+f+t*.7)+.05*Math.sin(a*5-f-t*.5));g.lineTo(x+Math.cos(a)*v,y+Math.sin(a)*v*.94)}g.fill()};
  g.globalCompositeOperation='multiply';m(385,800,285,'#C6B8F5',.9,1);m(705,830,275,'#FFB3A7',1.2,3);m(545,1080,190,'#FFE08A',1.7,5);g.globalCompositeOperation='source-over';
  // um traço só: entra pela esquerda, faz o rosto dele, o dela, e sai em onda
  const D='M-60,1190C60,1150 130,1230 210,1180C260,1148 262,1096 316,1052C330,1040 322,1004 306,976C258,920 244,850 262,770C284,664 372,610 452,640C520,664 536,716 530,764C528,784 536,800 546,816L566,850C570,864 560,870 546,868C552,882 550,892 538,898C546,906 548,918 538,930C524,962 480,960 452,950C450,1000 436,1050 396,1088C460,1176 640,1176 706,1088C668,1050 656,1004 660,962C632,968 598,964 586,936C578,920 582,910 588,900C576,894 574,884 580,872C564,874 556,864 562,850L586,808C594,790 592,772 594,752C600,672 660,618 744,634C842,654 880,746 862,850C852,930 890,990 928,1040C960,1090 900,1130 850,1100C800,1066 846,1010 880,1060C920,1140 990,1190 1140,1150';
  T(()=>risco('um',D,io(P(t,.2,2.9)),10),tre(),tre());
  [['ch1','M300,770C330,690 420,650 520,700M280,820C290,740 340,700 400,690',2.4],['ch2','M612,720C680,660 780,680 820,770M640,700C730,690 790,760 800,860M700,684C790,720 830,820 826,930',2.5],['ol1','M478,806Q496,820 514,808',2.7],['ol2','M606,804Q624,818 642,804',2.75],['bo','',9]].forEach(([i,d,a])=>d&&T(()=>risco(i,d,io(P(t,a,a+.7)),6),tre(),tre()));
  // chuva de traços que vira escrita
  const r=rnd(8),v=io(P(t,2.9,3.7));for(let i=0;i<26;i++){const x=60+r()*960,y0=r(),s=30+r()*30,y=560+((y0*760+t*520*(1-v*.96))%760);if(x>240&&x<900&&y>600&&y<1130)continue;g.strokeStyle='#5B6BD6';g.lineWidth=6;g.lineCap='round';g.globalAlpha=P(t,.5,1)*(1-v);g.beginPath();g.moveTo(x,y);g.lineTo(x-s*.3,y+s);g.stroke();g.globalAlpha=1}
  [[90,560],[760,540],[60,1010],[930,900],[930,690],[70,770]].forEach(([x,y],i)=>T(()=>{risco('c'+i,'M-44,-30H44V30H-44ZM-44,-30L0,8L44,-30',io(P(t,3+i*.12,3.8+i*.12)),6)},x+Math.sin(q+i)*8+tre(),y-P(t,3,5)*26+tre(),1,1,(i%2?.16:-.16)));
  const a=P(t,.5,1);txt('Diário de',90,330,'400 104px Fraunces','#1D2440',a,'left');txt('uma Paixão',90,434,'400 104px Fraunces','#1D2440',a,'left');T(()=>risco('sub','M0,0Q120,-16 250,2T500,-4',io(P(t,1,1.6)),8,'#F0705F'),94,470);
  const b=P(t,3,3.5);txt('Quase 14 anos de espera.',540,1350,'500 62px Fraunces','#1D2440',b);
}
// 3. CAIXA DE LUZ: camadas de papel azul-noite recortadas, silhuetas contra luz rosada, câmera entra pelas camadas
function C(t){
  const q=t,cam=io(P(t,0,4.6)),r=rnd(12),luz=.85+.15*Math.sin(t*2);
  let z=g.createRadialGradient(540,860,60,540,860,900);z.addColorStop(0,'#FFF0D8');z.addColorStop(.28,'#FFC3B0');z.addColorStop(.6,'#E77FA0');z.addColorStop(1,'#7C4FA0');g.fillStyle=z;g.fillRect(0,0,W,H);
  const cam2=(p,fn)=>T(fn,540,900,1+(cam*.34-.1)*p,1+(cam*.34-.1)*p);const loc=fn=>T(fn,-540,-900);
  cam2(.25,()=>loc(()=>{g.save();g.globalAlpha=luz;g.fillStyle='#FFF9EA';g.beginPath();g.arc(540,800,205,0,7);g.shadowColor='#FFF3D0';g.shadowBlur=90;g.fill();g.restore()}));
  const C1=['#C46C9C','#965A9B','#6A4C96','#443D86','#2A2C6C','#181C50'];
  const morro=(p,c,y,a,per,f)=>cam2(p,()=>loc(()=>{g.save();som(26,-8,.35,'30,10,60');F(onda(y,a,per,1400,f),c);g.restore()}));
  morro(.35,C1[0],1010,46,520,100);morro(.45,C1[1],1060,34,420,300);
  // gotas em fios, viram cartas acesas
  const v=io(P(t,2,2.8));cam2(.55,()=>loc(()=>{for(let i=0;i<34;i++){const x=120+r()*840,y0=r(),s=r(),y=330+((y0*800+t*(v>.5?60:420))%800),ca=i%3==0;if(y>1090)continue;const f=Math.min(1,(1090-y)/90)*Math.min(1,(y-330)/90);if(v<1){g.strokeStyle=`rgba(255,255,255,${.75*(1-v)*f})`;g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x,y+34);g.stroke()}if(v>0&&ca){g.save();g.shadowColor='#FFE2A8';g.shadowBlur=26;T(()=>carta('#FFF6DF','#E9A07E','#E0527A'),x+Math.sin(q*1.5+i)*20,y,.85*v,.85*v,Math.sin(q*1.4+i)*.4,f);g.restore()}}}));
  // barco em silhueta com contorno de luz
  cam2(.7,()=>loc(()=>{g.save();som(20,6,.3,'30,10,60');F(onda(1130,12,190,1400,q*50),C1[2]);g.restore();T(()=>{const N='#1B1747',rim=(fn)=>{g.save();g.shadowColor='#FFE3C0';g.shadowBlur=16;g.shadowOffsetY=-3;fn();g.restore();fn()};rim(()=>{g.fillStyle=N;g.fillRect(-4,-320,8,280);T(()=>F(GUARDA,N),0,-318,1.12);T(()=>casal({p:N,r1:N,r2:N,c1:N,c2:N},q),0,-196,1);F(CANOA,N)})},540,1140+Math.sin(q*1.7)*6,1.02,1.02,Math.sin(q*1.4)*.025)}));
  cam2(.85,()=>loc(()=>{g.save();som(24,-6,.35,'20,5,50');F(onda(1200,14,230,1400,-q*60),C1[3]);g.restore()}));
  // molduras de folhas recortadas, uma atrás da outra
  const moldura=(p,c,rx,ry,n,s,f)=>cam2(p,()=>loc(()=>{const d=new Path2D();d.rect(-700,-900,2500,3700);const m=new Path2D();for(let i=0;i<=n*2;i++){const a=i/(n*2)*6.2832+f,k=i%2?1:1-s;const x=540+Math.cos(a)*rx*k,y=850+Math.sin(a)*ry*k;if(!i)m.moveTo(x,y);else{const b=a-3.1416/(n*2),K=(i%2?1:1-s)*.5+.5*(i%2?1-s:1)+(i%2?.05:.05);m.quadraticCurveTo(540+Math.cos(b)*rx*K,850+Math.sin(b)*ry*K,x,y)}}d.addPath(m);g.save();som(44,14,.55,'10,4,40');g.fillStyle=c;g.fill(d,'evenodd');g.restore()}));
  moldura(1.0,C1[3],560,740,26,.1,.1+Math.sin(q*.5)*.01);moldura(1.3,C1[4],600,790,20,.12,.3-Math.sin(q*.5)*.012);moldura(1.7,C1[5],640,850,15,.14,.0+Math.sin(q*.4)*.014);
  const a=out(P(t,.5,1.1));g.save();som(20,4,.6,'10,4,40');txt('Diário de uma Paixão',540,330,'500 88px Fraunces','#FFF0D8',a);const b=P(t,2.3,2.9);txt('Você sente quase',540,1330,'500 60px Fraunces','#FFF0D8',b);txt('14 anos de espera.',540,1402,'500 60px Fraunces','#FFC3B0',b);g.restore();
}
