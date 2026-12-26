// Diário de uma Paixão: só o livro e suas curiosidades. draw(t), 57 s; tempos casados com trilha-diario.py.
const W=1080,H=1920,cv=document.getElementById('c'),tela=cv.getContext('2d');let g=tela;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),L=(a,b,k)=>a+(b-a)*k,P=(t,a,b)=>cl((t-a)/(b-a)),io=k=>(k=cl(k),k<.5?4*k**3:1-(2-2*k)**3/2),out=k=>1-(1-cl(k))**3;
const mola=k=>{k=cl(k);return k>=1?1:1-Math.exp(-6*k)*Math.cos(9*k)};
const rnd=s=>()=>((s=(s*1664525+1013904223)>>>0)/4294967296);
const T=(fn,x=0,y=0,sx=1,sy=sx,r=0,a=1)=>{g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(r);g.scale(sx,sy);fn();g.restore()};
// recorte de colagem: papel colorido + estampa + trama do tecido + borda clara do corte + sombra
let TR=null;const EST={};
function estampas(){const mk=(n,w,h,fn)=>{const c=Object.assign(document.createElement('canvas'),{width:w,height:h});fn(c.getContext('2d'));EST[n]=g.createPattern(c,'repeat')};
  mk('xadrez',44,44,x=>{x.fillStyle='rgba(255,255,255,.34)';x.fillRect(0,0,22,44);x.fillRect(0,0,44,22)});
  mk('poa',46,46,x=>{x.fillStyle='rgba(255,255,255,.62)';[[11,11],[34,34]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,5,0,7);x.fill()})});
  mk('listra',26,26,x=>{x.fillStyle='rgba(255,255,255,.3)';x.fillRect(0,0,9,26)});
  mk('flor',84,84,x=>{[[20,22],[62,64]].forEach(([a,b],k)=>{x.fillStyle='rgba(255,255,255,.62)';for(let i=0;i<5;i++){x.beginPath();x.arc(a+Math.cos(i*1.257)*7,b+Math.sin(i*1.257)*7,5,0,7);x.fill()}x.fillStyle='#F2B441';x.beginPath();x.arc(a,b,4,0,7);x.fill()})});
  mk('escrita',520,300,x=>{const r=rnd(6);x.strokeStyle='rgba(70,60,110,.42)';x.lineWidth=2.4;x.lineCap='round';for(let l=0;l<7;l++){let a=10;while(a<500){const n=3+r()*6|0;x.beginPath();x.moveTo(a,24+l*42);for(let i=0;i<n;i++){const h=r()<.25?-22:-9;x.bezierCurveTo(a+3,24+l*42+h,a+9,24+l*42+h,a+7,24+l*42);x.lineTo(a+=11,24+l*42-2)}x.stroke();a+=16}}});
  const n=Object.assign(document.createElement('canvas'),{width:600,height:600}),x=n.getContext('2d'),r=rnd(5);x.fillStyle='#808080';x.fillRect(0,0,600,600);
  for(const [q,a] of [[26,.045],[7,.04],[2.2,.06]])for(let i=0;i<360000/(q*q)*.5;i++){const v=r()<.5?0:255,X=r()*600,Y=r()*600;x.fillStyle=`rgba(${v},${v},${v},${a*r()})`;for(const dx of [0,-600])for(const dy of [0,-600]){if(X+q<600&&dx||Y+q<600&&dy)continue;x.beginPath();x.arc(X+dx,Y+dy,q,0,7);x.fill()}}
  TR=g.createPattern(n,'repeat')}
const F=(d,c,e,o={})=>{const q=typeof d=='string'?new Path2D(d):d,k=g.getTransform(),z=Math.hypot(k.a,k.b)||1;g.save();if(!o.liso){g.shadowColor='rgba(15,10,40,.42)';g.shadowBlur=13;g.shadowOffsetY=7;g.shadowOffsetX=2}g.fillStyle=c;g.fill(q,o.regra||'nonzero');g.shadowColor='transparent';
  if(e){g.fillStyle=EST[e];g.fill(q,o.regra||'nonzero')}g.globalCompositeOperation='soft-light';g.fillStyle=TR;g.fill(q,o.regra||'nonzero');g.globalCompositeOperation='source-over';
  if(!o.liso){g.strokeStyle=o.borda||'rgba(255,250,238,.38)';g.lineWidth=Math.min(2,o.w||2)/z;g.lineJoin='round';g.stroke(q)}g.restore()};
const bola=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,7);return p},ret=(x,y,w,h)=>{const p=new Path2D();p.rect(x,y,w,h);return p};
const costura=(d,c='#FFF6E4',w=5)=>{g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.setLineDash([16,13]);g.stroke(typeof d=='string'?new Path2D(d):d);g.restore()};
// tira de papel rasgado para os textos
function tira(s,x,y,f,c,papel,a,r=-.015,e){if(a<=0)return;T(()=>{g.font=f;const w=g.measureText(s).width/2+42,h=parseFloat(f.match(/(\d+)px/)[1])*.78,j=rnd(Math.round(y+w)),d=new Path2D();for(let i=0;i<=26;i++)d.lineTo(-w+i*w/13,-h+j()*9);for(let i=0;i<=5;i++)d.lineTo(w+j()*13,-h+i*h*.4);for(let i=26;i>=0;i--)d.lineTo(-w+i*w/13,h-j()*9);for(let i=5;i>=0;i--)d.lineTo(-w-j()*13,-h+i*h*.4);d.closePath();F(d,papel,e);txt(s,0,h*.42,f,c)},x,y,a,a,r,Math.min(1,a*2))}
const som=(b,y,a=.35,c='0,0,0')=>{g.shadowColor=`rgba(${c},${a})`;g.shadowBlur=b;g.shadowOffsetY=y};
const ELE='M-30,64L-28,30Q-54,10 -50,-25Q-44,-64 0,-64Q38,-62 41,-28Q41,-20 44,-12L56,6Q56,11 46,11L48,19L43,24L45,32Q42,44 18,41L16,64Z',CORPO='M-30,54Q-84,66 -90,190H70Q62,84 16,56Z';
const CABELO_H='M-30,34Q-58,14 -54,-26Q-48,-72 4,-72Q40,-70 44,-36Q20,-24 -4,-34Q-10,-10 -18,-8Q-30,6 -30,34Z',CABELO_M='M44,-34Q36,-74 -4,-74Q-62,-70 -60,-4Q-58,60 -92,122Q-46,140 -22,84Q-20,40 -16,4Q-14,-20 6,-34Q26,-38 44,-34Z';
const onda=(y,a,p,h,f=0)=>{let d=new Path2D();d.moveTo(-300,y+h);for(let x=-300;x<=1400;x+=12)d.lineTo(x,y+Math.sin((x+f)/p*6.283)*a);d.lineTo(1400,y+h);d.closePath();return d};
const CANOA='M-300,-46Q-210,4 0,4Q210,4 300,-46Q282,66 160,80H-160Q-282,66 -300,-46Z';
const GUARDA='M-230,0Q-206,-150 0,-164Q206,-150 230,0Q192,-30 153,0Q115,-30 77,0Q38,-30 0,0Q-38,-30 -77,0Q-115,-30 -153,0Q-192,-30 -230,0Z';
const carta=(c,b,s)=>{F('M-40,-27H40V27H-40Z',c,'escrita');g.strokeStyle=b;g.lineWidth=4;g.stroke(new Path2D('M-38,-25L0,7L38,-25'));F('M0,20Q-15,8 -11,0Q-5,-6 0,2Q5,-6 11,0Q15,8 0,20Z',s)};
const cara=()=>{g.strokeStyle='#2A1712';g.lineWidth=4;g.lineCap='round';g.stroke(new Path2D('M20,-13Q27,-6 34,-13'));g.fillStyle='rgba(224,90,80,.45)';g.beginPath();g.ellipse(20,10,10,7,0,0,7);g.fill()};
const casal=(c,q)=>{ // de perfil, um de frente para o outro
  const r=Math.sin(q*1.3)*.03;
  T(()=>{T(()=>{F(ELE,c.p);cara();F(CABELO_H,c.c1)},0,0,1,1,r);F(CORPO,c.r1,c.e1)},-74,0,1.25);
  T(()=>{T(()=>{F(ELE,c.p);cara()},0,0,1,1,r);F(CORPO,c.r2,c.e2);T(()=>F(CABELO_M,c.c2),0,0,1,1,r)},74,6,-1.2,1.2);
};
const txt=(s,x,y,f,c,a=1,al='center')=>{g.save();g.globalAlpha*=a;g.font=f;g.fillStyle=c;g.textAlign=al;g.fillText(s,x,y);g.restore()};

const TT={livro:4.5,A:8.6,real:45.5,D:49.6,fim:53.7};
const K={choc:'#4E3029',marrom:'#8F6B55',petro:'#24424D',petro2:'#3F6472',azul:'#8FB3D1',azulc:'#BFD4E4',oliva:'#DAD69B',cinza:'#CFD2DA',marfim:'#F8F3E7',pele:'#E9BE9D',ruivo:'#8A4B31'};
const CA={p:K.pele,r1:K.marfim,r2:'#A9C8E0',c1:'#6A4632',c2:K.ruivo,e1:0,e2:'flor'},CB={p:K.pele,r1:K.marrom,r2:K.oliva,c1:'#33241F',c2:'#5B3A2B',e1:0,e2:'flor'};
const palco=fn=>T(()=>T(fn,-540,-1104),540,1000,.86);
const Kf=(t,f)=>t0=>mola(P(t,t0,t0+1.1))*(1-io(P(t,f,f+.35)));
const dobra=(y,k,fn,chao=true)=>{if(k<=.01)return;if(chao){g.save();g.globalAlpha*=.07;g.fillStyle='#14262D';g.beginPath();g.ellipse(540,y+6,380,13*k,0,0,7);g.fill();g.restore()}T(fn,0,y,1,k)};
const CORACAO='M0,34Q-46,2 -36,-20Q-20,-40 0,-14Q20,-40 36,-20Q46,2 0,34Z',GOTA='M0,-26Q17,0 15,12A15,15 0 0 1 -15,12Q-17,0 0,-26Z';
const EST5=(()=>{let d='M';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?12:27;d+=(i?'L':'')+(Math.cos(a)*r).toFixed(1)+','+(Math.sin(a)*r).toFixed(1)}return d+'Z'})();
const envelope=()=>{F('M-42,-28H42V28H-42Z',K.choc);F('M-42,-28H42L0,10Z','#6B463A');F(CORACAO,K.oliva,0,{w:1});};
const mini=()=>T(()=>F(CORACAO,K.oliva),0,2,.28);
const cartinha=i=>{if(i%2){F('M-42,-28H42V28H-42Z',K.choc);F('M-42,-28H42L0,12Z','#6B463A');mini()}else{F('M-42,-28H42V28H-42Z',K.marfim,0);F('M-42,-28H42L0,12Z',K.azulc);T(()=>F(CORACAO,K.marrom),0,2,.28)}};
const faixa=(y,k,c,e,f,a=16,h=74)=>dobra(y,k,()=>{const m=Math.max(0,(y-1104)/320*74);g.save();g.beginPath();g.rect(140-m,-h-30,800+2*m,h+34);g.clip();F(onda(-h+30,a,150,h,f),c,e);g.restore()},false);
const pinheiro=(x,y,s,k,c)=>dobra(y,k,()=>T(()=>{F('M-8,0V-90H8V0Z',K.marrom);[[-70,62],[-120,50],[-165,36]].forEach(([a,w],i)=>F(`M${-w},${a}L0,${a-86}L${w},${a}Z`,c,i?0:0))},x,0,s));
// ---- o beijo na chuva (as bocas se encontram em 0,0; pés em y 470)
function beijo(q){
  const b=Math.sin(q*1.6)*.012,ch=Math.sin(q*2.1)*.05;
  T(()=>{F('M-112,455H-54Q-46,478 -60,480H-124Z',K.choc);F('M-62,455H-14Q2,478 -8,480H-66Z',K.choc);F('M-122,250H-12L-16,466H-60L-68,330L-78,466H-120Z',K.marrom,0);
    F('M40,360H64L58,462H38Z',K.pele);F('M34,456H62Q66,478 54,480H20Z',K.choc);T(()=>{F('M-12,-4L14,-10L30,54L76,64L72,86L12,76Z',K.pele);F('M66,58L92,50L100,92L74,92Z',K.choc)},92,362,1,1,ch);
    F('M-86,-6L-34,16L-24,84H-96Z',K.pele,0,{w:.1});F('M34,24H78L82,84H34Z',K.pele,0,{w:.1});
    F('M-94,52Q-130,66 -134,150L-124,264H-10L-2,120Q-4,72 -26,50Q-60,66 -94,52Z',K.marfim,0);
    T(()=>F('M44,48Q92,46 104,96Q108,150 88,196Q136,300 146,374Q70,398 -4,374Q4,280 18,196Q2,120 14,78Z','#8FB6D8','flor'),0,0,1,1,ch*.25);
    F('M14,186Q52,200 90,186L92,204Q52,218 14,204Z',K.petro,0,{w:1.5});
    T(()=>{F(ELE,K.pele);cara();T(()=>F('M44,-34Q36,-74 -4,-74Q-62,-70 -60,-4Q-62,50 -78,100Q-86,132 -64,150Q-44,140 -34,112Q-20,70 -20,40Q-18,20 -16,4Q-14,-20 6,-34Q26,-38 44,-34Z',K.ruivo),0,0,1,1,ch*.4)},52,-9,-1,1,.25);
    T(()=>{F(ELE,K.pele);cara();F(CABELO_H,'#6A4632')},-40,-34,1,1,.28);
    F('M80,104Q0,118 -92,84Q-114,70 -102,54Q-84,50 -66,60Q0,86 72,70Z',K.pele);F('M98,108Q70,120 46,100Q42,72 62,58Q92,54 104,82Z','#A9CBE6','flor');
    F('M-108,84Q-94,170 -20,190Q40,202 96,184Q108,170 94,156Q40,166 -6,152Q-50,138 -56,74Q-84,56 -108,84Z',K.marfim,0);F(bola(100,169,14),K.pele);
  },0,0,1,1,b);
}
const chuvaCor=(q,a,x0,x1,y0,y1,n,s=.55)=>{if(a<=0)return;const r=rnd(8);for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),h=y1-y0,y=y0+((r()*h+q*560)%h),f=Math.min(1,(y1-y)/60,(y-y0)/40);T(()=>F(GOTA,i%3?'#5E8DB4':K.marfim,0,{w:2}),x,y,s*.75,s*1.25,.16,a*f)}};
// ---- cenário 1: o beijo na chuva, num deque do lago
function fundoA(){F('M138,0H942V-584H138Z',K.marfim,0);g.save();g.beginPath();g.rect(138,-584,804,584);g.clip();F(bola(540,-150,410),K.azulc,0);F(bola(540,-150,320),K.azul,0);F(bola(540,-150,228),K.oliva,0);g.restore()}
function popA(q,k){
  dobra(1130,k(0),()=>{F('M160,0V-120Q260,-230 370,-130Q470,-250 590,-120Q720,-220 920,-110V0Z','#7F9CA8',0);F('M160,0V-60Q330,-130 500,-60Q700,-140 920,-50V0Z',K.petro2,0)});
  pinheiro(205,1140,1.05,k(.15),K.petro);pinheiro(880,1142,.95,k(.25),K.petro);faixa(1190,k(.3),K.azulc,0,q*60);
  dobra(1262,k(.4),()=>T(()=>{F(CANOA,K.marrom);F('M-292,-24Q-200,26 0,26Q200,26 292,-24L288,-4Q200,46 0,46Q-200,46 -288,-4Z',K.marfim,0)},262,-34,.44,.44,Math.sin(q*1.7)*.05));
  T(()=>[0,1,2].forEach(i=>{const a=i*50,b=a+46;F(`M${-120-a*.42},${a}H${120+a*.42}L${120+b*.42},${b}H${-120-b*.42}Z`,i%2?K.marrom:'#7C5A47',0,{w:2})}),560,1256,1,Math.max(.01,k(.35)));
  dobra(1318,k(.5),()=>T(()=>beijo(q),560,-352,.74));
  faixa(1330,k(.7),K.azul,0,-q*70);faixa(1400,k(.85),K.petro,0,q*50,18);
}
// a canoa com guarda-chuva passa na televisão da abertura
function canoa(q){T(()=>{F(ret(-5,0,10,240),K.choc);F(GUARDA,K.oliva,0);F('M-77,0Q-60,-140 0,-164Q60,-140 77,0Q38,-30 0,0Q-38,-30 -77,0Z','#EDEAC4',0)},0,-330,1.15);T(()=>casal(CA,q),0,-190,1);F(CANOA,K.marrom);F('M-292,-24Q-200,26 0,26Q200,26 292,-24L288,-4Q200,46 0,46Q-200,46 -288,-4Z',K.marfim,0)}
function chove(q){const r=rnd(8);g.strokeStyle=K.marfim;g.lineWidth=5;g.lineCap='round';for(let i=0;i<34;i++){const x=150+r()*790,y=560+((r()*680+q*620)%680);g.beginPath();g.moveTo(x,y);g.lineTo(x-7,y+30);g.stroke()}}
// ---- cenário 2: colina à noite, com Landon 40 anos depois
function fundoB(){F('M138,0H942V-584H138Z',K.petro,0);g.save();g.beginPath();g.rect(138,-584,804,584);g.clip();F(bola(540,-60,430),'#35596A',0);F(bola(540,-60,310),'#5D8298');g.restore();F(bola(800,-450,62),K.marfim,0)}
function popB(q,k,velho){
  const r=rnd(23);for(let i=0;i<9;i++){const x=185+i*88,y=600+r()*170,s=.6+r()*.6,e=k(.1+i*.05);if((x>720&&x<880)||e<=.01)continue;const Y=520+(y-520)*e;T(()=>F(EST5,K.oliva),x,Y,s*Math.min(1,e),s*Math.min(1,e),Math.sin(q*1.5+i)*.25)}
  dobra(1130,k(0),()=>F('M150,0V-90Q300,-220 470,-110Q640,-230 930,-100V0Z',K.petro2,0));
  dobra(1165,k(.25),()=>T(()=>{F(ret(-62,-118,124,118),K.marfim,0);F('M-80,-112L0,-180L80,-112Z',K.marrom);F(ret(-21,-214,42,66),K.marfim);F('M-31,-208L0,-286L31,-208Z',K.marrom);F('M-17,0V-50Q0,-74 17,-50V0Z',K.choc);[-40,40].forEach(x=>F(`M${x-9},-50V-78Q${x},-92 ${x+9},-78V-50Z`,K.oliva,0,{w:2}))},602,0,1.05));
  pinheiro(200,1160,1,k(.3),'#1C343D');faixa(1215,k(.4),'#7F9CA8',0,40,12,86);
  dobra(1350,k(.55),()=>T(()=>casal(CB,q),338,-262,.94));
  if(velho>.01)dobra(1350,velho,()=>T(()=>{F(ret(-112,96,214,24),K.choc);F(ret(-112,142,214,24),K.choc);velhinho(q)},770,-232,-1.22,1.22));
  faixa(1400,k(.75),'#4F7480',0,0,14,104);
}
// ---- quarto com poemas escondidos (livro A, 2ª página)
const parede=(c,fn)=>{F('M138,0H942V-584H138Z',c);g.save();g.beginPath();g.rect(138,-584,804,584);g.clip();fn();g.restore()};
const papelzinho=(x,y,r,s=1)=>T(()=>{F('M-34,-44H34V44H-34Z',K.marfim);g.strokeStyle='rgba(78,48,41,.55)';g.lineWidth=4;g.lineCap='round';[-24,-8,8].forEach((a,i)=>{g.beginPath();g.moveTo(-20,a);g.lineTo(i==2?4:20,a);g.stroke()});T(()=>F(CORACAO,K.marrom,0,{liso:1}),14,27,.26)},x,y,s,s,r);
function fundoQ(){parede(K.azulc,()=>{F(ret(390,-520,300,300),K.marfim);F(ret(406,-504,268,268),K.petro);F(bola(590,-420,44),K.marfim);[[450,-450],[500,-330],[640,-300]].forEach(([x,y])=>T(()=>F(EST5,K.oliva),x,y,.6));F(ret(533,-504,14,268),K.marfim);F(ret(406,-376,268,14),K.marfim);F(ret(370,-226,340,20),K.marrom)})}
function popQ(q,k){
  dobra(1180,k(0),()=>{F(ret(212,-430,12,430),K.choc);F('M176,0L218,-26L260,0Z',K.choc);F('M190,-404Q164,-398 158,-360L142,-190H172L190,-330Z','#7C5A47');F('M246,-404Q272,-398 278,-360L294,-190H264L246,-330Z','#7C5A47');F('M190,-408Q218,-424 246,-408L270,-130H166Z',K.marrom);F('M196,-410L218,-350L240,-410Q218,-422 196,-410Z',K.marfim);papelzinho(232,-222,.12+Math.sin(q*2)*.03,.62);F('M206,-206H268V-156H206Z','#7C5A47')});
  dobra(1210,k(.25),()=>{F('M330,0V-190Q330,-250 400,-250H800Q870,-250 870,-190V0Z',K.choc);F('M356,0V-176Q356,-222 410,-222H790Q844,-222 844,-176V0Z',K.marrom)});
  dobra(1300,k(.45),()=>{F('M340,0V-150H880V0Z',K.marfim);papelzinho(505,-214,-.35+Math.sin(q*1.7)*.05,.9);papelzinho(608,-222,.1+Math.sin(q*1.9+1)*.05,.9);papelzinho(706,-212,.4+Math.sin(q*1.6+2)*.05,.9);F('M430,-120Q412,-206 450,-204Q610,-226 770,-204Q808,-206 790,-120Q610,-100 430,-120Z','#FFFDF6')});
  dobra(1392,k(.65),()=>{F('M290,0L322,-176Q610,-214 898,-176L926,0Z',K.azul,'flor');F('M322,-176Q610,-214 898,-176L904,-136Q610,-176 315,-136Z',K.marfim)});
}
// ---- véspera de Natal (livro B, 2ª página)
function fundoN(){parede(K.petro,()=>{F(bola(690,-150,350),'#35596A');F(bola(690,-150,230),'#5D8298')})}
function popN(q,k){
  dobra(1240,k(0),()=>T(()=>{F(ret(-20,-60,40,60),K.choc);[[-50,190],[-160,150],[-270,108]].forEach(([y,w],i)=>F(`M${-w},${y}Q0,${y+34} ${w},${y}L0,${y-190}Z`,['#2F5A54','#3A6B62','#477C70'][i]));
    [[-110,-70],[-30,-92],[60,-78],[120,-62],[-70,-180],[10,-196],[74,-178],[-36,-286],[34,-292]].forEach(([x,y],i)=>F(bola(x,y,13),[K.oliva,K.azulc,K.marfim][i%3],0,{w:1}));T(()=>F(EST5,K.oliva),0,-468,1.7+.12*Math.sin(q*4))},690,0,1.1));
  dobra(1290,k(.35),()=>[[560,96,80,K.azul,K.marfim],[668,120,66,K.oliva,K.marrom],[806,84,92,K.marrom,K.oliva]].forEach(([x,w,h,c,f])=>{F(ret(x,-h,w,h),c);F(ret(x+w/2-7,-h,14,h),f,0,{w:1})}));
  dobra(1362,k(.5),()=>T(()=>casal(CB,q),338,-258,.98));
  faixa(1400,k(.7),K.marfim,0,0,8,58);
}
const neve=(q,a)=>{if(a<=0)return;const r=rnd(12);g.save();g.globalAlpha*=a;g.fillStyle=K.marfim;for(let i=0;i<26;i++){const x=160+r()*760,y=530+((r()*560+q*70)%560),s=4+r()*5;g.beginPath();g.arc(x+Math.sin(q+i)*14,y,s,0,7);g.fill()}g.restore()};
// ---- Landon, 40 anos depois
function velhinho(q){const o=Math.sin(q*1.2)*.03;T(()=>{F(ELE,K.pele);g.strokeStyle='#2A1712';g.lineWidth=4;g.lineCap='round';g.stroke(new Path2D('M20,-13Q27,-6 34,-13'));F(CABELO_H,'#EFEDE8');g.strokeStyle=K.choc;g.lineWidth=4;g.beginPath();g.arc(28,-10,13,0,7);g.moveTo(15,-11);g.lineTo(-18,-14);g.stroke()},0,0,1,1,o+.1);F(CORPO,K.azul);T(()=>{F('M-66,-34L0,-22L66,-34L72,14L0,30L-72,14Z',K.choc);F('M0,-24Q-30,-44 -62,-34L-66,8Q-30,0 0,20Q30,0 66,8L62,-34Q30,-44 0,-24Z',K.marfim)},64,150,.82)}
function popV(q,k){pinheiro(215,1170,1.2,k(0),'#1C343D');pinheiro(880,1170,1,k(.1),'#1C343D');dobra(1170,k(.1),()=>F('M150,0V-70Q300,-170 470,-90Q640,-180 930,-80V0Z',K.petro2));dobra(1372,k(.3),()=>T(()=>velhinho(q),520,-372,1.95));faixa(1400,k(.6),'#4F7480',0,0,14,90)}
function salta(t,q,a,b,est){const r=rnd(est?15:4);for(let i=0;i<14;i++){const t0=a+i*.1,k=P(t,t0,t0+2),x=est?(i%2?1:-1)*(210+r()*150):(r()-.5)*900,y=r()*400,w=r();if(k<=0||t>b+.35)continue;const e=out(k),s=Math.min(1,k*6)*(1-P(t,b,b+.35));T(()=>est?F(EST5,K.oliva):papelzinho(0,0,0,.72),540+x*e+Math.sin(q*2+i)*14,1090-(150+y)*e,s*.95,s*.95*(est?1:.62+.38*Math.cos(q*3.4+i)),(w-.5)*1.3+Math.sin(q*2+i)*.3)}}
const janela=(x,y,w,h,ceu)=>{F(ret(x-16,y-16,w+32,h+32),K.marfim);F(ret(x,y,w,h),ceu);F(ret(x+w/2-6,y,12,h),K.marfim,0,{w:.1});F(ret(x,y+h/2-6,w,12),K.marfim,0,{w:.1});F(ret(x-34,y+h+16,w+68,18),K.marrom)};
// ---- Noah aos 80, lendo para alguém numa manhã de inverno
function fundoL(){parede('#D9C7AE',()=>{janela(400,-500,280,270,K.azulc);F(ret(196,-440,120,150),K.marfim);F(ret(212,-424,88,118),K.oliva);F(ret(764,-440,120,150),K.marfim);T(()=>F(CORACAO,K.marrom),824,-362,1)})}
function popL(q,k){
  const polt=(x,c)=>{const p=new Path2D();p.roundRect(x-135,-400,270,400,[90,90,20,20]);F(p,c)};
  dobra(1300,k(0),()=>{polt(300,K.petro2);polt(790,K.marrom)});
  dobra(1372,k(.3),()=>{T(()=>velhinho(q),318,-300,1.55);T(()=>{T(()=>{F(ELE,K.pele);cara();F(CABELO_M,'#E4E0D8')},0,0,1,1,Math.sin(q*1.1)*.03);F(CORPO,K.oliva,'flor')},778,-300,-1.55,1.55)});
  faixa(1400,k(.6),K.marfim,0,0,6,46);
}
// ---- a casa reformada e a notícia no jornal
function fundoH(){parede(K.azulc,()=>{F(bola(700,-330,150),K.oliva);F(bola(270,-430,40),K.marfim);F(bola(320,-446,54),K.marfim);F(bola(376,-430,40),K.marfim)})}
function popH(q,k,t){
  dobra(1150,k(0),()=>F('M150,0V-90Q300,-210 470,-120Q640,-220 930,-110V0Z','#7F9CA8'));pinheiro(212,1190,1.15,k(.1),K.petro);
  dobra(1290,k(.2),()=>{F(ret(330,-300,440,300),K.marfim);F('M296,-292L550,-470L804,-292Z',K.petro);F(ret(660,-450,46,100),K.marrom);F(ret(510,-150,80,150),K.marrom);F(bola(576,-74,6),K.oliva,0,{w:1});[[376,-240],[640,-240]].forEach(([x,y])=>{F(ret(x,y,86,92),K.azul);F(ret(x+39,y,8,92),K.marfim,0,{w:.1})});
    F('M306,-160H794L812,-130H288Z',K.petro2);[318,438,646,766].forEach(x=>F(ret(x,-130,16,130),'#FFFDF6'));F(ret(292,-16,516,16),K.marrom)});
  faixa(1330,k(.45),'#7C9C86',0,0,10,60);
  dobra(1396,mola(P(t,21.1,22))*(k(0)>.9?1:k(0)),()=>T(()=>{F(ret(-150,-210,300,210),K.marfim);F(ret(-132,-192,264,22),K.choc,0,{w:1});F(ret(-132,-156,120,90),K.azul);F('M-112,-76V-110L-72,-142L-32,-110V-76Z',K.marfim);[-150,-128,-106,-84,-50,-28].forEach((y,i)=>F(ret(i<4?6:-132,y,i<4?126:264,8),'#B9AFA6',0,{liso:1}))},700,0,1,1,.05+Math.sin(q*2)*.01));
}
// ---- a três semanas do casamento
function fundoW(){parede('#E6DCCB',()=>{janela(610,-500,250,250,K.azul);F(ret(190,-500,240,250),K.marfim);F(ret(190,-500,240,54),K.marrom);for(let l=0;l<3;l++)for(let c=0;c<7;c++)F(ret(204+c*31,-430+l*54,25,40),l<2?K.azulc:K.oliva,0,{w:1})})}
function popW(q,k){
  dobra(1300,k(0),()=>T(()=>{F(ret(-7,-140,14,140),K.choc);F('M-60,0L0,-26L60,0Z',K.choc);F(ret(-8,-452,16,40),K.choc);F('M-54,-412Q-30,-388 0,-380Q30,-388 54,-412L62,-330Q40,-280 46,-254Q110,-140 150,-34Q0,6 -150,-34Q-110,-140 -46,-254Q-40,-280 -62,-330Z','#FFFDF6');F('M-47,-262Q0,-248 47,-262L49,-242Q0,-228 -49,-242Z',K.azul,0,{w:1});F('M20,-440Q130,-380 176,-60Q110,-30 80,-52Q96,-260 10,-420Z','rgba(255,253,246,.72)');[0,1,2].forEach(i=>F(bola(-8+i*18,-446+i*3,11),i%2?K.oliva:K.azulc,0,{w:1}))},470,0,1.12,1.12,Math.sin(q*1.5)*.012));
  dobra(1380,k(.35),()=>T(()=>{const m=new Path2D();m.roundRect(-130,-170,260,170,22);F('M-44,-168Q-44,-214 0,-214Q44,-214 44,-168H26Q26,-196 0,-196Q-26,-196 -26,-168Z',K.choc);F(m,K.marrom);F(ret(-90,-170,22,170),K.choc,0,{w:1});F(ret(68,-170,22,170),K.choc,0,{w:1});T(()=>F(CORACAO,K.oliva),0,-84,.8)},770,0));
  faixa(1402,k(.6),K.azulc,0,0,6,40);
}
// ---- a tempestade na canoa (no livro, a chuva pega os dois no passeio)
const pessoa=(lado,c,q)=>T(()=>{const r=Math.sin(q*1.3+lado)*.03;if(lado>0){T(()=>{F(ELE,K.pele);cara();F(CABELO_H,'#6A4632')},0,0,1,1,r);F(CORPO,K.marfim)}else{T(()=>{F(ELE,K.pele);cara()},0,0,1,1,r);F(CORPO,'#A9C8E0','flor');T(()=>F(CABELO_M,K.ruivo),0,0,1,1,r)}},c,0,lado*1.05,1.05);
function fundoT(){parede('#35596A',()=>{F(bola(540,-150,330),'#456B7C');[[250,-470,1],[540,-510,1.25],[830,-460,1]].forEach(([x,y,s])=>T(()=>{[[-70,10,46],[-20,-10,62],[45,-4,54],[95,14,40]].forEach(([a,b,r])=>F(bola(a,b,r),'#9FB4C2'))},x,y,s))})}
function popT(q,k){
  dobra(1130,k(0),()=>{F('M160,0V-110Q260,-210 370,-120Q470,-230 590,-110Q720,-200 920,-100V0Z',K.petro)});pinheiro(205,1145,1,k(.1),'#1C343D');pinheiro(880,1147,.9,k(.2),'#1C343D');
  faixa(1200,k(.25),K.petro2,0,q*60);
  dobra(1300,k(.4),()=>T(()=>{pessoa(1,-135,q);pessoa(-1,135,q);T(()=>{F(ret(-7,-150,14,300),K.oliva);F('M-24,140H24L18,230Q0,246 -18,230Z',K.oliva)},-215,20,1,1,.5+Math.sin(q*2.4)*.16);T(()=>{F(CANOA,K.marrom);F('M-292,-24Q-200,26 0,26Q200,26 292,-24L288,-4Q200,46 0,46Q-200,46 -288,-4Z',K.marfim)},0,190)},540,-262,1,1,Math.sin(q*1.9)*.035));
  faixa(1345,k(.6),K.azul,0,-q*80,20);faixa(1402,k(.75),K.azulc,0,q*60,18);
}
// ---- o beijo em frente à lareira
function fundoR(){parede('#D9C7AE',()=>{janela(210,-490,210,220,K.petro)})}
function popR(q,k){
  dobra(1240,k(0),()=>{F(ret(560,-470,330,470),K.marfim);F(ret(530,-490,390,36),K.marrom);const b=new Path2D();b.roundRect(610,-290,230,290,[110,110,0,0]);F(b,K.choc);
    const ch=(s,c,f)=>T(()=>F('M0,0Q-70,-20 -52,-86Q-40,-70 -28,-84Q-34,-140 6,-176Q4,-128 34,-104Q44,-116 40,-130Q78,-70 52,-22Q36,0 0,0Z',c),725,-14,s,s*(1+Math.sin(q*9+f)*.09),Math.sin(q*6+f)*.05);ch(1.15,'#C98A5A',0);ch(.8,K.oliva,2);ch(.45,K.marfim,4);
    F('M640,-22H810V0H640Z',K.marrom);F(ret(600,-556,54,66),K.azul);T(()=>F(CORACAO,K.marrom),800,-520,.8)});
  dobra(1385,k(.35),()=>{F('M170,0Q400,-60 660,0Z',K.azulc);T(()=>casal(CA,q),390,-262,1);F('M212,-10Q196,-150 300,-168Q390,-120 484,-168Q584,-150 568,-10Z',K.petro2);F('M300,-168Q390,-120 484,-168L478,-140Q390,-92 306,-140Z',K.oliva)});
  const h=k(.9);if(h>0)T(()=>F(CORACAO,K.marrom),390,940+Math.sin(q*2.5)*6,.75*h);
}
const chao=(t,a,b)=>P(t,a,a+.5)*(1-P(t,b-.4,b));
// páginas: [início, fundo, cena que se levanta, cor do chão, extra por cima]
const LIVROS=[{fim:TT.real,p:[[8.6,fundoL,popL,'#EADFD0',(t,q)=>{for(let i=0;i<9;i++){const k=P(t,12.9+i*.32,15.1+i*.32),f=1-P(t,16.2,16.5);if(k>0&&k<1)T(()=>F(CORACAO,[K.marrom,K.azul,K.oliva][i%3]),L(440,560,k)+Math.sin(q*2+i*2)*45,L(1190,640,k),(.5+i%3*.18)*Math.min(1,k*6),(.5+i%3*.18)*Math.min(1,k*6),Math.sin(q*2+i)*.2,Math.min(1,(1-k)*4)*f)}}],[16.8,fundoH,popH,'#DCE5D6',()=>{}],[25,fundoW,popW,'#DDE6EC',()=>{}],
  [29.1,fundoT,popT,'#9DB9C9',(t,q)=>chuvaCor(q,chao(t,29.45,33.1),150,930,530,1290,44)],[33.2,fundoR,popR,'#EADFD0',()=>{}],[37.3,fundoL,popL,'#EADFD0',()=>{}],[41.4,fundoQ,popQ,'#EADFD0',(t,q)=>salta(t,q,42.7,44.8,0)]]}];
function livro(t,q){for(const {fim,p} of LIVROS){const ini=p[0][0];if(t<ini-.35||t>=fim)continue;
  const ab=out(P(t,ini-.35,ini+.4)),desce=io(P(t,fim-.45,fim));let i=0,v=0;p.forEach((x,j)=>{if(j&&t>x[0]-.2){v=io(P(t,x[0]-.2,x[0]+.5));i=v>=.5?j:j-1;if(v>=1)v=0}});
  const at=p[i],ant=p[i-1],prox=p[i+1],virando=v>0;
  T(()=>palco(()=>{
    F('M40,1440L120,1100H960L1040,1440Z',K.choc);T(()=>{F('M120,0H960V-600H120Z',K.choc);(virando&&v>=.5?ant:at)[1]()},0,1104,1,ab);
    F('M66,1424L140,1104H940L1014,1424Z',virando&&v<.5?prox[3]:at[3]);
    if(virando&&v<.5)T(()=>F('M66,320L140,0H940L1014,320Z',at[3]),0,1104,1,1-v*2);
    if(virando&&v>=.5)T(at[1],0,1104,1,Math.max(.01,v*2-1));
    at[2](q,x=>Kf(t,prox?prox[0]-.25:fim-.55)(at[0]+.2+x*.75),t);at[4](t,q);
  }),0,desce*1500)}}
// "no filme": película em tons de marrom. "na vida real": fotografia colorida de álbum
const PH=Object.assign(document.createElement('canvas'),{width:804,height:620}),pg=PH.getContext('2d');
const F0=()=>{F(ret(138,560,804,700),'#7391A3');F(bola(548,860,318),'#A5BFCF');F('M100,1130Q330,960 520,1060Q720,960 980,1070V1300H100Z',K.petro2);T(()=>beijo(QF),548,860,1.62);chove(QF)};let QF=0;
const F1=()=>{T(fundoB,0,1104);F(ret(138,1104,804,300),K.petro2);popB(QF,()=>1,0)};
const vovos={p:K.pele,r1:K.marrom,r2:K.azul,c1:'#EFEDE8',c2:'#DEDAD2',e1:0,e2:'flor'},noivos={p:K.pele,r1:K.petro,r2:'#FFFDF6',c1:'#6A4632',c2:'#5B3A2B',e1:0,e2:0};
const R0=()=>{const q=QF;F(ret(138,560,804,700),'#D9C7AE');F(ret(610,610,170,200),K.marfim);F(ret(626,626,138,168),K.azul);T(()=>F(CORACAO,K.marfim),695,706,1.1);F(ret(330,630,120,150),K.marfim);F(ret(344,644,92,122),K.oliva);
  const s=new Path2D();s.roundRect(150,900,400,330,60);F(s,K.petro2);T(()=>casal(vovos,q),348,936,.98);
  T(()=>{casal(noivos,q);F('M58,-78Q150,-104 178,10Q196,130 214,260H128Q136,90 104,-10Q92,-50 58,-78Z','#FFFDF6');[0,1,2,3].forEach(i=>F(bola(66+i*19,-80+i*i*4,10),i%2?K.oliva:K.azulc,0,{w:1}));F(bola(-50,118,12),K.oliva);const c=mola(P(q,46.4,47.2));if(c>0)T(()=>F(CORACAO,K.oliva),0,-120,c*(.8+.07*Math.sin(q*4)))},738,930,1.02)};
const costas=(roupa,cab,rabo,q)=>{F('M-78,20Q-84,-122 0,-134Q84,-122 78,20Z',roupa);F(ret(-14,-156,28,34),K.pele);F(bola(0,-196,54),cab);if(rabo)T(()=>F('M-14,0Q-30,60 0,104Q30,60 14,0Z',cab),0,-200,1.15,1.15,Math.sin(q*2)*.08)};
const R1=()=>{const q=QF;F(ret(138,560,804,700),K.azulc);F(bola(540,880,230),K.oliva);F(onda(930,10,220,400,q*30),K.azul);F(onda(990,10,260,300,-q*30),K.petro2);F('M100,1120Q540,1040 980,1120V1300H100Z',K.marrom);
  T(()=>costas(K.petro,'#6A4632',0,q),450,1130,1.25);T(()=>costas(K.marfim,K.ruivo,1,q),640,1150,1.05);F('M430,1000Q560,960 690,1040Q706,1060 690,1074Q560,1010 440,1056Z',K.petro);F(bola(692,1058,17),K.pele)};
// o autor escrevendo à noite; depois os livros se empilham
const R2=()=>{const q=QF,k=i=>mola(P(q,39.7+i*.18,40.5+i*.18));F(ret(138,560,804,700),'#35596A');janela(200,620,190,190,K.petro);F(bola(330,680,26),K.marfim);
  F(bola(700,880,190),'#5D8298');T(()=>{T(()=>{F(ELE,K.pele);cara();F(CABELO_H,'#6A4632')},0,0,1,1,.12+Math.sin(q*1.2)*.02);F(CORPO,K.marfim)},400,900,1.5);
  F('M690,716L640,800H770L720,716Z',K.oliva);F(ret(698,800,14,254),K.choc);F('M660,1054Q705,1026 750,1054Z',K.choc);
  F(ret(470,990,150,70),K.petro);F(ret(494,930,102,64),K.marfim);[944,958,972].forEach((y,i)=>F(ret(506,y,i==2?44:78,5),'#B9AFA6',0,{liso:1}));F(ret(100,1056,880,220),K.marrom);
  F('M430,1010Q470,1040 540,1030Q552,1050 530,1056Q450,1066 410,1040Z',K.marfim);F(bola(544,1041,15),K.pele);
  [K.azul,K.oliva,K.azul,K.marfim,K.azul].forEach((c,i)=>{const e=k(i);if(e>0)T(()=>{F(ret(-74,-30,148,30),c);F(ret(-74,-30,18,30),K.petro2,0,{w:1})},806+(i%2?8:-6),1056-i*31-(1-Math.min(1,e))*260,1,1,0,Math.min(1,e*3))})};
function foto(t,q,ini,fim,cena,real){
  const e=mola(P(t,ini+.05,ini+.95)),s=io(P(t,fim-.3,fim+.25));if(t<ini+.05||s>=1)return;QF=q;
  g=pg;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,804,620);const z=1+.05*P(t,ini,fim);T(()=>T(cena,-540,-870),402,310,z);g=tela;
  T(()=>{F(ret(-446,-378,892,756),K.marfim,0,{w:2});if(!real){F(ret(-446,-378,892,58),K.choc,0,{liso:1});F(ret(-446,320,892,58),K.choc,0,{liso:1});g.fillStyle=K.marfim;for(let i=-1;i<13;i++)[-366,332].forEach(y=>{const x=-446+((i*76+q*120)%988+988)%988-60;if(x>-440&&x<404){g.beginPath();g.roundRect(x,y,38,34,6);g.fill()}})}
    g.save();if(!real)g.filter='grayscale(1) sepia(.5) brightness(.98) contrast(1)';g.drawImage(PH,-402,-310);g.restore();
    if(real)[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>F(`M${a*456},${b*388}H${a*366}L${a*456},${b*298}Z`,K.marrom));else{g.globalAlpha*=.12+.05*Math.sin(q*31);g.fillStyle='#FFF6DD';g.fillRect(-402,-310,804,620)}},540,L(-520,888,Math.min(1.03,e))-s*1500,.96,.96,L(real?-.5:.5,real?.025:-.03,Math.min(1,e))+s*.5);
}
// livro fechado, em pé (origem na base)
function fechado(n,q){const A=n=='A';F(ret(-168,-492,350,486),K.marfim,0);F(ret(-180,-500,350,500),A?K.azul:K.petro,A?0:0);
  g.save();g.beginPath();g.rect(-150,-500,320,500);g.clip();if(A){F(bola(10,-196,128),K.oliva,0);T(()=>beijo(q),10,-222,.68);chuvaCor(q,1,-140,165,-360,-60,16,.32);F(onda(-58,9,80,90,-q*30),K.petro,0)}else{F(bola(80,-262,34),K.marfim);[[-90,-250,.8],[-30,-292,.55],[10,-232,.9]].forEach(([x,y,s])=>T(()=>F(EST5,K.oliva),x,y,s,s,Math.sin(q+x)*.2));T(()=>casal(CB,q),10,-150,.42);F('M-170,0V-70Q10,-130 190,-60V0Z','#7F9CA8',0)}g.restore();
  F(ret(-180,-500,30,500),A?K.petro2:K.choc);const c=A?K.petro:K.marfim;(A?['Diário de','uma Paixão']:['Um Amor','para Recordar']).forEach((l,i)=>txt(l,10,-434+i*48,'600 '+(A?45:40)+'px Fraunces',c));txt('Nicholas Sparks',10,-26,'600 23px "DM Sans"',A?K.marfim:K.petro)}
function tv(q){[-1,1].forEach(s=>{g.strokeStyle=K.choc;g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(s*20,-500);g.lineTo(s*120,-630);g.stroke();F(bola(s*120,-634,13),K.marrom);F(`M${s*190},-30L${s*230},40H${s*200}L${s*150},-30Z`,K.choc)});
  const p=new Path2D();p.roundRect(-340,-510,680,490,46);F(p,K.marrom,0);const v=new Path2D();v.roundRect(-300,-470,470,410,40);F(v,K.cinza);g.save();g.clip(v);g.filter='grayscale(1) sepia(.35)';F(bola(-65,-250,190),'#E9E4D2');F(bola(-65,-250,130),'#F7F1DD');T(()=>canoa(q),-65,-128,.68,.68,Math.sin(q*1.8)*.04);F(onda(-112,12,120,200,q*50),K.petro2,0);g.filter='none';g.globalAlpha*=.16+.1*Math.sin(q*13);g.fillStyle='#FFFFFF';g.fillRect(-300,-470,470,410);g.restore();
  F(bola(255,-400,30),K.oliva);F(bola(255,-315,30),K.oliva);[0,1,2,3].forEach(i=>F(ret(212,-240+i*36,86,14),K.choc,0,{w:1}))}
const lencos=(q,k)=>{T(()=>{const b=Math.abs(Math.sin(q*3))*.18+.9;T(()=>{F('M-54,0Q-80,-46 -44,-66Q-52,-108 -8,-122Q14,-150 34,-112Q66,-92 46,-58Q74,-36 48,0Z',K.marfim,0)},0,-108,1,b);F(ret(-112,-116,224,116),K.oliva,0);F('M-64,-116Q0,-92 64,-116Q0,-132 -64,-116Z',K.choc,0,{w:1.5});T(()=>F(CORACAO,K.marrom),0,-52,.8)},0,0,k)};
const gotas=(t,a,b,x0,y0,n,sem)=>{const r=rnd(sem);for(let i=0;i<n;i++){const ti=a+r()*1.1,per=1.15,vx=(r()-.5)*900,s=.7+r()*.7;if(t<ti||t>b)continue;const k=((t-ti)%per)/per;T(()=>F(GOTA,i%3?K.azul:K.azulc),x0+vx*(.35+k*.8),y0-420*k+1000*k*k,s*Math.min(1,k*7),s*Math.min(1,k*7),Math.atan2(vx,-420+2000*k)*-.5,1-P(k,.85,1))}};
// textos de cada obra: nome fixo em cima, etiqueta que vira e legenda em duas tiras
const MARCAS=[[TT.A,'no livro',K.oliva,K.petro],[TT.real,'na vida real',K.marrom,K.marfim]];
const LEG=[[8.6,12.7,'Todo dia, um homem de 80 anos','se senta ao lado de uma mulher.'],[12.7,16.8,'Abre um caderno e lê para ela','uma história de amor.'],[16.8,20.9,'É sobre um rapaz que nunca','esqueceu um amor de verão.'],[20.9,25,'Quase 14 anos depois, ela vê','uma notícia dele no jornal.'],
  [25,29.1,'Só que faltam três semanas','para o casamento dela.'],[29.1,33.2,'Mesmo assim, ela vai.','E a chuva alcança os dois.'],[33.2,37.3,'Mas o beijo só acontece','depois, perto da lareira.'],[37.3,41.4,'A leitura termina. Amanhã,','ele vai começar de novo.'],[41.4,45.5,'E, enquanto ela dorme, deixa','um poema no travesseiro.'],[45.5,49.6,'A inspiração foi um casal real,','mais de 60 anos juntos.']];
function textos(t){
  [[TT.A,TT.D-.3,'Diário de uma Paixão']].forEach(([a,b,n])=>{if(t<a||t>b)return;const k=P(t,a+.4,a+.75)*(1-P(t,b-.2,b));tira(n,540,320,'600 76px Fraunces',K.marfim,K.petro,k);
    let i=0;MARCAS.forEach((m,j)=>{if(t>m[0]+.1)i=j});const m=MARCAS[i],pr=MARCAS[i+1],vira=Math.min(m[0]==a?1:P(t,m[0]+.1,m[0]+.3),pr?1-P(t,pr[0]-.1,pr[0]+.1):1);if(k>0)T(()=>tira(m[1],0,0,'700 42px "DM Sans"',m[3],m[2],1,.012),540,434,1,Math.max(.05,vira),0,k)});
  LEG.forEach(([a,b,l1,l2])=>{if(t<a||t>b)return;const s=1-P(t,b-.2,b-.03),f='600 56px Fraunces';tira(l1,540,l2?1335:1362,f,K.choc,K.marfim,out(P(t,a+.4,a+.7))*s,.008);if(l2)tira(l2,540,1420,f,K.marfim,K.marrom,out(P(t,a+.75,a+1.05))*s,-.01)});
}
function mesa(t){F(ret(0,0,W,H),K.cinza,0,{liso:1});[[41.4,TT.real,'#6F93AD'],[TT.real,TT.D,'#E3D8C4']].forEach(([a,b,c])=>{const n=io(P(t,a-.2,a+.5))*(1-io(P(t,b+(b==TT.D?-.3:.5),b+(b==TT.D?.3:.55))));if(n>0){g.save();g.globalAlpha=n;F(ret(0,0,W,H),c,0,{liso:1});g.restore()}})}

// trecho do filme enviado pelo Thiago (window.QUADRO, posto pelo render): fundo desfocado e película na frente
function cinema(t){const a=1-io(P(t,TT.livro-.08,TT.livro+.3));if(a<=0)return;g.save();g.globalAlpha=a;g.filter='blur(38px) brightness(.62)';g.drawImage(QUADRO,-760,-60,2600,2040);g.restore()}
function pelicula(q){const w=1000,h=755;F(ret(-w/2,-h-150,w,h+150),K.choc,0,{liso:1});g.drawImage(QUADRO,-w/2,-h-75,w,h);g.fillStyle=K.marfim;for(let i=-1;i<15;i++)[-h-131,-56].forEach(y=>{const x=-w/2+((i*76+q*60)%1064+1064)%1064-50;if(x>-w/2+6&&x<w/2-44){g.beginPath();g.roundRect(x,y,38,36,6);g.fill()}})}
function draw(t){
  const q=t;g=tela;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';mesa(t);
  if(t<TT.A+.5){ // abertura: a televisão chora, o livro cai por cima e vira enchente
    const cai=P(t,TT.livro-.43,TT.livro),amassa=io(P(t,TT.livro-.08,TT.livro+.2)),sai=io(P(t,TT.A-.3,TT.A+.25)),treme=t>TT.livro&&t<TT.livro+.35?Math.sin(t*90)*9*(1-P(t,TT.livro,TT.livro+.35)):0;
    const filme=window.QUADRO;if(filme)cinema(t);
    T(()=>{const c=bola(540,1190,470);T(()=>F(c,K.azulc,0),0,860,1,.28,0,filme?P(t,TT.livro,TT.livro+.25):1);
      if(amassa<1&&filme)T(()=>pelicula(q),540,1450,L(1,1.035,P(t,0,TT.livro))+amassa*.2,L(1,1.035,P(t,0,TT.livro))*(1-amassa));else if(amassa<1)T(()=>tv(q),540,1190,1.02+amassa*.25,(1.02+Math.sin(t*5)*.008)*(1-amassa)*mola(P(t,-.6,.5)));
      if(t<TT.livro){if(!filme)gotas(t,-1.2,TT.livro,540,1000,14,5)}else gotas(t,TT.livro+.1,TT.A-.1,540,1040,18,9);
      if(cai>0){const am=t>TT.livro?Math.exp(-7*(t-TT.livro))*Math.cos(20*(t-TT.livro))*.16:0;T(()=>fechado('A',q),540,L(-200,1200,cai*cai),1.28*(1+am),1.28*(1-am)*(1-sai),(1-cai)*.35)}
      if(t>TT.livro){const s=out(P(t,TT.livro+.1,TT.livro+1))*(1-sai);[[1330,K.azulc,0,60,26],[1420,K.azul,0,-80,30],[1530,K.petro2,0,70,32],[1660,K.petro,0,-60,34]].forEach(([y,c,e,v,a],i)=>F(onda(L(2060,y,s)+Math.sin(t*3+i)*8,a,230,800,t*v),c,e))}},treme,treme*.6);
    tira('Você se emocionou',540,320,'600 88px Fraunces',K.marfim,K.petro,1-P(t,3.9,4.1),-.015);tira('com esse filme?',540,446,'600 88px Fraunces',K.choc,K.oliva,1-P(t,3.9,4.1),.015);
    const z=1-P(t,TT.A-.4,TT.A-.2);tira('O livro te fará sentir',540,320,'600 84px Fraunces',K.marfim,K.choc,mola(P(t,4.6,5.25))*z,-.015);tira('muito mais.',540,446,'600 96px Fraunces',K.petro,K.oliva,mola(P(t,5.2,5.85))*z,.015);
  }
  livro(t,q);foto(t,q,TT.real,TT.D,R0,1);textos(t);
  if(t>TT.D-.1&&t<TT.fim+.8){
    T(()=>F(bola(540,0,480),K.azulc,0),0,1190,1,.28);const pe=(n,x,a,r)=>{const k=mola(P(t,a,a+1));if(k>0)T(()=>fechado(n,q),x,1190,.98,.98*k,r*Math.sin(q*1.6))};pe('A',420,TT.D,.012);
    gotas(t,TT.D+.9,TT.fim,540,1090,12,3);const k=mola(P(t,TT.D+.55,TT.D+1.4));if(k>0)T(()=>lencos(q,1.25),745,1262,1,k);
    tira('Quem é ela?',540,330,'600 88px Fraunces',K.marfim,K.petro,out(P(t,TT.D+.3,TT.D+.65)),-.015);tira('O livro te conta.',540,456,'600 88px Fraunces',K.choc,K.oliva,out(P(t,TT.D+.5,TT.D+.85)),.015);
  }
  if(t>=TT.fim)final(t,q);
}
// a capa do livro se fecha sobre a tela
function final(t,q){const k=io(P(t,TT.fim-.02,TT.fim+.65));g.save();g.shadowColor='rgba(10,5,5,.6)';g.shadowBlur=60;g.fillStyle=K.choc;g.fillRect(W*(1-k),0,W*k+40,H);g.restore();T(()=>{F(ret(0,0,W,H),K.choc,0,{liso:1});F(ret(0,0,64,H),K.marrom,0)},W*(1-k),0,k,1);
  const a=s=>out(P(t,TT.fim+.45+s,TT.fim+.85+s));T(()=>{T(()=>F(CORACAO,K.azul,0),0,0,2.4+.12*Math.sin(q*6))},560,520,a(0));tira('Você já leu',560,720,'600 92px Fraunces',K.choc,K.marfim,a(.05),-.012);tira('o livro?',560,866,'600 92px Fraunces',K.petro,K.oliva,a(.2),.012);txt('Comenta aqui.',560,1010,'600 62px Fraunces',K.azulc,a(.35));
  g.save();g.globalAlpha=a(.5);g.drawImage(LOGO,560-340,1080,680,144.5);g.restore();txt('@sebolinhas_',560,1284,'600 44px "DM Sans"',K.oliva,a(.55))}
// Capa do Reel: tudo que importa entre y 240 e 1680 (recorte 3:4 da grade)
// v: 'lareira' (beijo como no livro), 'canoa' (tempestade) ou 'chuva' (beijo do filme)
function capa(v='canoa'){const q=2,[fu,po,ch]={lareira:[fundoR,popR,'#EADFD0'],canoa:[fundoT,popT,'#9DB9C9'],chuva:[fundoA,popA,'#E3EAEC']}[v];g=tela;g.setTransform(1,0,0,1,0,0);F(ret(0,0,W,H),K.cinza,0,{liso:1});
  T(()=>{F('M40,1440L120,1100H960L1040,1440Z',K.choc);T(()=>{F('M120,0H960V-600H120Z',K.choc);fu()},0,1104);F('M66,1424L140,1104H940L1014,1424Z',ch,0);po(q,()=>1);if(v!=='lareira'){chuvaCor(3.3,1,150,455,540,1290,14);chuvaCor(3.3,1,690,930,540,1290,12)}
    [[110,700],[70,930],[985,760],[1010,980],[300,560],[800,590],[930,520],[170,500]].forEach(([x,y],i)=>T(()=>cartinha(i),x,y,1.15,1.15,(i%2?1:-1)*(.15+i*.03)))},0,130);
  tira('Se o filme emociona,',540,350,'600 88px Fraunces',K.marfim,K.petro,1,-.015);tira('espere o livro.',540,498,'600 116px Fraunces',K.choc,K.oliva,1,.012);tira('@sebolinhas_',540,1638,'600 42px "DM Sans"',K.marfim,K.choc,1,0)}
