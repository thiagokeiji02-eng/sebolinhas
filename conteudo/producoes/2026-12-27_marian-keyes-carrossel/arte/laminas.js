// Carrossel Marian Keyes: colagem de papel em código, 7 lâminas 1080x1350. Render: node montar.cjs
const W=1080,H=1350,cv=document.getElementById('c'),tela=cv.getContext('2d');let g=tela;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),L=(a,b,k)=>a+(b-a)*k,P=(t,a,b)=>cl((t-a)/(b-a)),io=k=>(k=cl(k),k<.5?4*k**3:1-(2-2*k)**3/2),out=k=>1-(1-cl(k))**3;
const mola=k=>{k=cl(k);return k>=1?1:1-Math.exp(-6*k)*Math.cos(9*k)};
const rnd=s=>()=>((s=(s*1664525+1013904223)>>>0)/4294967296);
const T=(fn,x=0,y=0,sx=1,sy=sx,r=0,a=1)=>{g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(r);g.scale(sx,sy);fn();g.restore()};
// recorte de colagem: papel colorido + estampa + trama do tecido + borda clara do corte + sombra
let TR=null;const EST={};
function estampas(){const mk=(n,w,h,fn)=>{const c=Object.assign(document.createElement('canvas'),{width:w,height:h});fn(c.getContext('2d'));EST[n]=g.createPattern(c,'repeat')};
  mk('poa',46,46,x=>{x.fillStyle='rgba(255,255,255,.62)';[[11,11],[34,34]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,5,0,7);x.fill()})});
  mk('flor',84,84,x=>{[[20,22],[62,64]].forEach(([a,b],k)=>{x.fillStyle='rgba(255,255,255,.62)';for(let i=0;i<5;i++){x.beginPath();x.arc(a+Math.cos(i*1.257)*7,b+Math.sin(i*1.257)*7,5,0,7);x.fill()}x.fillStyle='#F2B441';x.beginPath();x.arc(a,b,4,0,7);x.fill()})});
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
const txt=(s,x,y,f,c,a=1,al='center')=>{g.save();g.globalAlpha*=a;g.font=f;g.fillStyle=c;g.textAlign=al;g.fillText(s,x,y);g.restore()};


const K={tomate:'#E2574C',vinho:'#7E2A3E',tinta:'#3A2140',mar:'#2E8F92',marc:'#A9D8D2',sol:'#F5C84C',areia:'#F6E3BF',creme:'#FFF7E8',nuvem:'#8C93AE',pele:['#EDB893','#D99A72','#F2C7A6','#8F5A3E'],folha:'#4E8B4A'};
const GOTA='M0,-26Q17,0 15,12A15,15 0 0 1 -15,12Q-17,0 0,-26Z';
const linhas=(s,f,larg)=>{g.font=f;const r=[];let l='';for(const p of s.split(' ')){const n=l?l+' '+p:p;if(g.measureText(n).width>larg&&l){r.push(l);l=p}else l=n}return r.concat(l)};
// texto corrido, alinhado à esquerda; devolve o y final
const par=(s,x,y,tam,c,larg,alt=1.24,peso=500)=>{const f=`${peso} ${tam}px Fraunces`;linhas(s,f,larg).forEach((l,i)=>txt(l,x,y+i*tam*alt,f,c,1,'left'));return y+linhas(s,f,larg).length*tam*alt};
const rasgado=(x,y,w,h,s)=>{const j=rnd(s),d=new Path2D();for(let i=0;i<=30;i++)d.lineTo(x+i*w/30,y+j()*12);for(let i=1;i<12;i++)d.lineTo(x+w-j()*9,y+i*h/12);for(let i=30;i>=0;i--)d.lineTo(x+i*w/30,y+h-j()*12);for(let i=11;i>0;i--)d.lineTo(x+j()*9,y+i*h/12);d.closePath();return d};
const nuvem=(x,y,s,n=7,c=K.nuvem)=>T(()=>{const r=rnd(4);for(let i=0;i<n;i++)T(()=>F(GOTA,'#5F87B5',0,{w:2}),-105+i*210/(n-1),78+r()*74,.62,.95,.12);const p=new Path2D();[[-92,14,50],[-34,-24,66],[42,-12,58],[100,18,42]].forEach(([a,b,r])=>{p.moveTo(a+r,b);p.arc(a,b,r,0,7)});p.roundRect(-140,8,280,54,27);F(p,c,0,{borda:'rgba(0,0,0,0)'})},x,y,s);
const sol=(x,y,r)=>{for(let i=0;i<14;i++)T(()=>F('M-15,0L0,-46L15,0Z',K.sol),x+Math.cos(i*.4488)*(r+12),y+Math.sin(i*.4488)*(r+12),1,1,i*.4488+Math.PI/2);F(bola(x,y,r),K.sol)};
const praia=(y,ceu=K.marc)=>{F(ret(0,0,W,H),ceu,0,{liso:1});const m=(yy,a,p,c,f)=>{const d=new Path2D();d.moveTo(-20,H);for(let x=-20;x<=W+20;x+=12)d.lineTo(x,yy+Math.sin((x+f)/p*6.283)*a);d.lineTo(W+20,H);d.closePath();F(d,c)};m(y-120,0,200,K.mar,0);m(y-52,9,220,'#5DB3AE',40);m(y,14,760,K.areia,80)};
// mulher de frente, da cintura para cima; origem no queixo
function mulher({pele,cab,corte,roupa,est,oculos,boca='torta',toalha}){
  if(corte==='longo')F('M-92,-90Q-104,-196 0,-200Q104,-196 92,-90Q90,20 122,92Q60,112 0,80Q-60,112 -122,92Q-90,20 -92,-90Z',cab);
  if(corte==='curto')F('M-96,-80Q-110,-194 0,-198Q110,-194 96,-80Q104,-22 82,10H-82Q-104,-22 -96,-80Z',cab);
  if(corte==='coque')F(bola(0,-212,42),cab);
  F('M-27,-26H27V44H-27Z',pele);F('M-28,28Q-122,40 -146,120L-164,290H164L146,120Q122,40 28,28Q0,66 -28,28Z',roupa,est);
  F('M-72,-112Q-74,-180 0,-180Q74,-180 72,-112Q70,-36 38,-10Q0,14 -38,-10Q-70,-36 -72,-112Z',pele);
  if(toalha){F('M-86,-126Q-96,-214 -20,-226Q70,-240 88,-130Q0,-164 -86,-126Z',K.creme);F('M-20,-226Q40,-262 64,-214Q30,-196 -10,-206Z',K.creme)}
  else F(corte==='longo'?'M-78,-96Q-84,-192 0,-192Q84,-192 78,-96Q58,-142 12,-154Q-40,-146 -78,-96Z':'M-78,-104Q-84,-192 0,-192Q84,-192 78,-104Q40,-128 -4,-128Q-46,-128 -78,-104Z',cab);
  g.fillStyle='rgba(222,84,76,.36)';for(const x of[-42,42]){g.beginPath();g.ellipse(x,-56,15,10,0,0,7);g.fill()}
  if(oculos){F('M-62,-104H-8Q-6,-64 -34,-62Q-62,-64 -62,-104Z',oculos);F('M62,-104H8Q6,-64 34,-62Q62,-64 62,-104Z',oculos);F('M-12,-102H12V-94H-12Z',oculos,0,{w:.5})}
  else{g.fillStyle='#2A1712';for(const x of[-31,31]){g.beginPath();g.arc(x,-86,7,0,7);g.fill()}g.strokeStyle='#2A1712';g.lineWidth=5;g.lineCap='round';g.stroke(new Path2D('M-48,-104Q-36,-114 -20,-116M48,-104Q36,-114 20,-116'))}
  g.strokeStyle='#8A2C33';g.lineWidth=6;g.lineCap='round';g.stroke(new Path2D(boca==='torta'?'M-18,-30Q-4,-38 18,-26':boca==='riso'?'M-22,-38Q0,-12 22,-38':'M-16,-26Q0,-40 16,-26'));
}
const fatia=(x,y,s,r=0)=>T(()=>{F('M-200,0A200,200 0 0 0 200,0Z',K.folha);F('M-180,0A180,180 0 0 0 180,0Z',K.creme,0,{w:1});F('M-162,0A162,162 0 0 0 162,0Z',K.tomate,0,{w:1});[[-96,36],[-40,82],[30,40],[84,72],[-8,128],[110,26]].forEach(([a,b])=>T(()=>F(GOTA,K.tinta,0,{w:1}),a,b,.5,.62,a*.004))},x,y,s,s,r);
const assina=(c=K.creme)=>txt('@sebolinhas_',540,1312,'600 32px "DM Sans"',c);
// lâmina de livro: cena em cima, papel com a história, tira com a graça
function ficha(titulo,quem,texto,graca,papel,cT,cred='trecho do livro, por Marian Keyes',tam=43){F(rasgado(56,640,968,436,titulo.length+7),K.creme);txt(quem,104,712,'600 34px "DM Sans"',papel,1,'left');g.font='600 86px Fraunces';txt(titulo,100,802,'600 86px Fraunces',K.tinta,1,'left');par(texto,104,872,43,K.tinta,868);
  const f=`600 ${tam}px Fraunces`,e=tam*1.235,l=('“'+graca+'”').split('|').flatMap(x=>linhas(x,f,830)),h=l.length*e+88;T(()=>{F(rasgado(-462,0,924,h,31),papel);l.forEach((s,i)=>txt(s,0,62+i*e,f,cT));txt(cred,0,h-26,'600 27px "DM Sans"',cT,.92)},540,l.length>3?994:1010,1,1,-.008);assina(K.tinta)}
const cadeira=(x,y,c)=>T(()=>{F('M-190,-330H190L214,60H-214Z',c);F('M-222,-346H222V-318H-222Z','#A9714B');F('M-240,40H240V72H-240Z','#A9714B')},x,y,1);

const LAMINAS=[
()=>{praia(1010);sol(190,560,74);txtCapa();T(()=>cadeira(0,0,K.tomate),560,1190,1.08);T(()=>mulher({pele:K.pele[0],cab:K.vinho,corte:'longo',roupa:K.sol,oculos:K.tinta}),560,1010,1.16);nuvem(560,650,1.16,8);
  T(()=>{F('M-40,-86H40L28,60H-28Z',K.creme);F('M-34,-50H34L26,52H-26Z',K.tomate,0,{w:1});F('M6,-150H16L4,-60H-4Z',K.mar)},830,1140,1.05,1.05,.08);tira('Marian Keyes para ler na praia',540,1216,'600 44px "DM Sans"',K.creme,K.tinta,1,-.008);assina(K.tinta)},
()=>{F(ret(0,0,W,H),K.mar,0,{liso:1});T(()=>{F('M-300,20Q-150,-46 0,20Q150,-46 300,20V-300Q150,-366 0,-300Q-150,-366 -300,-300Z',K.creme);F('M-6,-300H6V22H-6Z',K.areia,0,{w:.5})},540,520,1.1);nuvem(330,215,.95,6);sol(760,210,58);
  par('Marian Keyes pega o pior dia da vida de uma mulher e conta de um jeito que faz rir.',84,640,64,K.creme,912,1.18,600);T(()=>{F(rasgado(-456,0,912,190,9),K.sol);par('Não para fingir que não dói. Para mostrar que dá para atravessar.',-408,82,50,K.tinta,820,1.24,600)},540,868,1,1,-.01);txt('Comece pelas irmãs Walsh.',540,1186,'600 60px Fraunces',K.creme);assina()},
()=>{praia(560,'#F7D9C4');fatia(806,400,1.12,-.12);T(()=>mulher({pele:K.pele[2],cab:'#6B3A28',corte:'longo',roupa:K.folha,boca:'triste'}),360,430,1.16);T(()=>{F('M-70,-8Q-74,-66 0,-70Q74,-66 70,-8Q60,64 0,66Q-60,64 -70,-8Z',K.creme);F(bola(-14,-22,32),K.pele[2]);g.strokeStyle='#2A1712';g.lineWidth=4;g.lineCap='round';g.stroke(new Path2D('M-30,-24Q-24,-18 -18,-24M-8,-24Q-2,-18 4,-24'))},420,590,1.15,1.15,-.35);nuvem(360,96,.9,6);
  ficha('Melancia','Claire, uma das irmãs Walsh','No dia em que a filha nasce, o marido avisa que vai embora. Ela volta para a casa dos pais com um bebê e o coração partido.','Eu sabia, eu simplesmente sabia!|A pessoa que escrevia os diálogos|da minha vida trabalhava numa|telenovela de péssima qualidade.',K.tomate,K.creme,'trecho do livro, por Marian Keyes',38)},
()=>{praia(560);T(()=>{F('M-52,-150H52V-104H-52Z',K.tinta);F('M-34,-134H34V-104H-34Z',K.marc,0,{w:.5});const p=new Path2D();p.roundRect(-170,-108,340,250,26);F(p,K.vinho);F('M-120,-108H-92V142H-120ZM92,-108H120V142H92Z',K.sol);F(bola(0,16,36),K.creme);T(()=>F(GOTA,K.tomate),0,16,.9)},790,480,1.06,1.06,.06);T(()=>mulher({pele:K.pele[0],cab:K.tinta,corte:'curto',roupa:K.creme,oculos:K.tomate,boca:'riso',toalha:1}),350,430,1.16);nuvem(350,86,.84,6);
  ficha('Férias!','Rachel, irmã de Claire','Ela perde o emprego, o namorado e, por causa das drogas, quase a vida. A família a interna, e ela imagina um spa.','Depois de pensar bem no assunto, um centro de reabilitação me pareceu uma boa ideia. Uma ótima ideia.',K.mar,K.creme)},
()=>{praia(560,'#D8CFE6');T(()=>{F('M-250,-120Q-250,-190 -180,-190H180Q250,-190 250,-120V110H-250Z',K.sol);F('M-300,-60Q-300,-96 -262,-96Q-226,-96 -226,-60V20H226V-60Q226,-96 262,-96Q300,-96 300,-60V130H-300Z','#E0AE35')},400,540,1.12);T(()=>{mulher({pele:K.pele[1],cab:'#4A2A20',corte:'coque',roupa:K.marc,boca:'triste'});T(()=>{F('M-34,-11H34V11H-34Z',K.creme);F('M-10,-9H10V9H-10Z',K.areia,0,{w:.5})},40,-146,1,1,-.4)},400,420,1.08);T(()=>{const p=new Path2D();p.roundRect(-82,-150,164,300,26);F(p,K.tinta);const q=new Path2D();q.roundRect(-68,-126,136,240,10);F(q,K.creme,0,{w:.5});const b=new Path2D();b.roundRect(-46,-92,96,40,18);F(b,K.mar,0,{w:.5});const e=new Path2D();e.roundRect(-46,-36,96,40,18);F(e,K.mar,0,{w:.5});txt('...',-28,64,'600 54px "DM Sans"',K.nuvem)},880,440,1.06,1.06,.12);nuvem(400,68,.76,6);
  ficha('Tem Alguém Aí?','Anna, outra irmã Walsh','Um acidente a leva de volta à casa dos pais, com o corpo quebrado. E Aidan, o amor dela, não responde.','Liguei para minha mãe para agradecer|por ter me dado à luz, e ela disse:|‘Que escolha eu tinha? Você estava lá|dentro, de que outro jeito ia sair?’','#6B4A86',K.creme,'trecho do livro, por Marian Keyes (tradução nossa)',38)},
()=>{praia(560,'#F4C9BE');const s=(x,c,o,n)=>T(()=>{const a=new Path2D();a.roundRect(-128,-30,256,140,56);F(a,K.creme);const b=new Path2D();b.moveTo(-146,-6);b.quadraticCurveTo(-140,-112,0,-112);b.quadraticCurveTo(140,-112,146,-6);b.quadraticCurveTo(0,-44,-146,-6);F(b,c);F('M-26,-112H26V108H-26Z',K.tinta,0,{w:1});if(o){F('M-86,4H-30Q-30,40 -58,42Q-86,40 -86,4Z',o);F('M86,4H30Q30,40 58,42Q86,40 86,4Z',o)}else{g.fillStyle='#2A1712';for(const e of[-62,62]){g.beginPath();g.arc(e,18,8,0,7);g.fill()}}g.strokeStyle=K.creme;g.lineWidth=6;g.lineCap='round';g.stroke(new Path2D(n))},x,440,1.08,1.08,(x-540)*.0003);
  F('M40,540H1040L1000,592H80Z','#A9714B');s(212,K.tomate,K.vinho,'M-14,68Q0,58 14,70');s(540,K.sol,0,'M-14,72Q0,58 14,72');s(868,'#F08A5B',0,'M-14,62Q0,74 14,62');nuvem(212,180,.68,5);nuvem(540,150,.68,5);nuvem(868,180,.68,5);
  ficha('Sushi','Lisa, Ashling e Clodagh','Aqui não são irmãs. São três mulheres que, por fora, dão conta de tudo. Por dentro, cada uma está desabando.','Talvez a tristeza de um divórcio|não desapareça de verdade, ela percebeu.|Em vez disso, é preciso incorporá-la,|aprender a conviver com ela.',K.vinho,K.creme,'trecho do livro, por Marian Keyes (tradução nossa)',38)},
()=>{praia(930);sol(540,300,104);nuvem(916,150,.62,5,'#C3C8D8');[[250,K.pele[2],'#6B3A28','longo',K.folha],[540,K.pele[0],K.tinta,'curto',K.tomate],[830,K.pele[1],'#4A2A20','coque',K.sol]].forEach(([x,p,c,k,r],i)=>T(()=>mulher({pele:p,cab:c,corte:k,roupa:r,oculos:[K.tomate,K.sol,K.mar][i],boca:'riso'}),x,760,1.02));
  F(rasgado(56,900,968,232,17),K.creme);txt('Guarde para o dia',540,990,'600 70px Fraunces',K.tinta);txt('em que precisar rir.',540,1074,'600 70px Fraunces',K.tomate);F(rasgado(290,1140,500,112,23),K.tinta);g.drawImage(LOGO,540-190,1156,380,81);assina(K.tinta)}
];
function txtCapa(){tira('A vida delas desabou.',540,170,'600 88px Fraunces',K.creme,K.tinta,1,-.015);tira('E você vai rir.',540,318,'600 112px Fraunces',K.tinta,K.sol,1,.012)}
const lamina=i=>{g=tela;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);LAMINAS[i]();return cv.toDataURL('image/png')};
