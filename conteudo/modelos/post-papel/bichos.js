// Os dois bichos oficiais do Seboreando, em recortes de papel (Regra 10 do AGENTS.md).
// Uso:  import {criaBichos} from './bichos.js';
//       const {gata,cachorra}=criaBichos({THREE,peca,F,circ,ret,galho});
//       gata(cena,x,y,z,tamanho,{pose:'sentada'|'dormindo'|'cabeca',olho:'aberto'|'fechado',px,py,inc});
//       cachorra(cena,x,y,z,tamanho,{pose:'sentada'|'deitada'|'cabeca',olho,lingua,px,py,inc});
// x,y = onde o bicho apoia no chao (em 'cabeca', o centro da cabeca). Devolvem {g,cb,rabo} para animar.
export function criaBichos({THREE,peca,F,circ,ret,galho}){
const BR='#FFFDF6',LA='#DE9148',PR='#2A1D1B',TI='#CC7A34',RO='#DDA494',VE='#B4BC68',CR='#F8F2E7',SO='#EBE1D1',PO='#CBBBA5',ES='#3A2320';
const G=(pai,x=0,y=0,z=0,r=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=r;pai.add(g);return g};
// curva sai redonda mesmo em peca pequena
const liso=forma=>new THREE.Shape(forma.getPoints(forma.curves.length<3?48:18));
const P=(pai,forma,cor,z=0,e=.05,x=0,y=0,r=0,irr=.003)=>{const lisa=e<=.03&&forma.curves.some(c=>!c.isLineCurve),g=peca(lisa?liso(forma):forma,cor,{z,e,irr,reto:lisa});g.position.x=x;g.position.y=y;g.rotation.z=r;pai.add(g);return g};
const elip=(rx,ry,x=0,y=0)=>circ(rx,x,y,ry);
const fecha=(...c)=>F(s=>{c.forEach(([o,...a])=>s[{M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo'}[o]](...a));s.closePath()});
const curva=(pts)=>new THREE.Shape(new THREE.CatmullRomCurve3(pts.map(([x,y])=>new THREE.Vector3(x,y,0)),true,'catmullrom',.5).getPoints(pts.length*8).map(p=>new THREE.Vector2(p.x,p.y)));
// mancha que acompanha a borda de outra peca: pontos da borda que passam no teste + pontos de dentro
const naBorda=(forma,teste,dentro)=>{const q=forma.getSpacedPoints(160),mx=q.reduce((a,p)=>a+p.x,0)/q.length,my=q.reduce((a,p)=>a+p.y,0)/q.length;const b=q.filter(p=>teste(p.x,p.y)).map(p=>{const d=Math.hypot(p.x-mx,p.y-my)||1;return[p.x+(p.x-mx)/d*.014,p.y+(p.y-my)/d*.014]});return new THREE.Shape(b.concat(new THREE.CatmullRomCurve3(dentro.map(([x,y])=>new THREE.Vector3(x,y,0))).getPoints(24).map(p=>[p.x,p.y])).map(([x,y])=>new THREE.Vector2(x,y)))};
const membro=(L,w0,w1)=>F(s=>{s.absarc(0,0,w0,Math.PI/2,Math.PI*1.5);s.lineTo(L,-w1);s.absarc(L,0,w1,-Math.PI/2,Math.PI/2);s.closePath()});
const olhoFechado=(pai,x,y,z,w=.24)=>P(pai,fecha(['M',-w,.05],['Q',0,-.2,w,.05],['L',w-.02,.12],['Q',0,-.09,-w+.02,.12]),ES,z,.02,x,y,0,0);

// ---------------- gata tricolor ----------------
function cabecaGata(pai,x,y,z,o){const cb=G(pai,x,y,z,o.inc||0);
 [-1,1].forEach(k=>{P(cb,fecha(['M',k*1.08,.25],['Q',k*1.28,1.0,k*1.1,1.6],['Q',k*.62,1.38,k*.2,.85]),k<0?TI:PR,-.1,.08);P(cb,fecha(['M',k*.98,.5],['Q',k*1.1,1.0,k*1.01,1.35],['Q',k*.72,1.2,k*.46,.86]),RO,0,.03)});
 const cab=elip(1.22,1.0);P(cb,cab,LA,.03,.09);
 // lado esquerdo rajado, lado direito preto por cima do olho
 P(cb,naBorda(cab,(a,b)=>a<.02&&b>-.12,[[-1.05,-.22],[-.72,-.12],[-.42,-.2],[-.1,.1],[0,.6]]),TI,.13,.03);
 P(cb,naBorda(cab,(a,b)=>a>.02&&a<.98&&b>0,[[0,.7],[.12,.3],[.16,-.12],[.3,-.2],[.4,.02],[.72,.12],[.9,.36]]),PR,.13,.03);
 [[-.3,.88,-.34,.48],[-.58,.76,-.56,.44],[-.84,.5,-.74,.3]].forEach(([a,b,c,d])=>P(cb,galho([[a,b],[(a+c)/2-.03,(b+d)/2],[c,d]],.065,.03),PR,.17,.02));
 // faixa branca, focinho e queixo
 P(cb,fecha(['M',-.1,.97],['C',-.06,.5,-.18,.2,-.24,-.05],['C',-.62,-.12,-.86,-.36,-.8,-.72],['C',-.5,-1.08,.5,-1.08,.8,-.72],['C',.86,-.36,.6,-.16,.22,-.08],['C',.14,.3,.1,.6,.12,.97]),BR,.18,.04);
 if(o.olho=='fechado')[-1,1].forEach(k=>olhoFechado(cb,k*.52,-.02,.2));
 else[-1,1].forEach(k=>{const e=G(cb,k*.52,.08,.2,k*.12);P(e,elip(.29,.26),PR,0,.02);P(e,elip(.245,.22),VE,.03,.02);const p=G(e,(o.px||0)*.1,(o.py||0)*.08,.06);P(p,elip(.1,.175),PR,0,.012,0,0,0,0);P(p,circ(.045),BR,.025,.01,-.05,.08,0,0)});
 // a marca dela: focinho rosado com a mancha preta
 P(cb,curva([[-.43,-.42],[-.28,-.24],[-.02,-.2],[.17,-.24],[.23,-.4],[.1,-.54],[-.12,-.65],[-.36,-.6]]),PR,.24,.03);
 P(cb,fecha(['M',-.14,-.12],['Q',0,-.07,.14,-.12],['Q',.12,-.26,0,-.32],['Q',-.12,-.26,-.14,-.12]),RO,.29,.03);
 P(cb,galho([[-.22,-.76],[-.08,-.82],[.04,-.74],[.16,-.82],[.3,-.75]],.025,.025),ES,.24,.015);
 [-1,1].forEach(k=>[[-.38,-.2],[-.52,-.5]].forEach(([a,b])=>P(cb,galho([[k*.62,a],[k*1.15,(a+b)/2+.04],[k*1.62,b+.06]],.018,.008),BR,.26,.01,0,0,0,0)));
 return cb}
const pataGata=(pai,x,y,z,s=1)=>{const p=G(pai,x,y,z);p.scale.set(s,s,1);P(p,elip(.42,.27),BR);[-.13,.13].forEach(a=>P(p,galho([[a,-.02],[a*1.05,-.21]],.018,.014),SO,.06,.012,0,0,0,0));return p};
function gata(pai,x,y,z,s=1,o={}){const g=G(pai,x,y,z);g.scale.set(s,s,1);const pose=o.pose||'sentada';
 if(pose=='cabeca')return{g,cb:cabecaGata(g,0,0,0,o)};
 if(pose=='sentada'){
  const rabo=G(g,1.05,.32,-.25);P(rabo,galho([[0,0],[.95,-.08],[1.5,.55],[1.32,1.35],[1.62,1.95]],.27,.2),PR);[[[1.42,.4],[1.5,.72]],[[1.36,1.1],[1.36,1.4]]].forEach(q=>P(rabo,galho([q[0],[(q[0][0]+q[1][0])/2+.01,(q[0][1]+q[1][1])/2],q[1]],.235,.22),TI,.09,.02));
  P(g,elip(.85,.98,1.02,.92),LA,-.1);P(g,elip(.85,.98,-1.02,.92),BR,-.1);
  const cp=fecha(['M',-.72,3.3],['C',-1.2,2.4,-1.45,1.2,-1.12,.05],['L',1.12,.05],['C',1.45,1.2,1.2,2.4,.72,3.3]);P(g,cp,BR,0,.09);
  P(g,naBorda(cp,(a,b)=>a<-.6&&b>1.35&&b<2.6,[[-1.18,1.35],[-.82,1.5],[-.68,2.0],[-1.0,2.6]]),LA,.1,.03);
  P(g,naBorda(cp,(a,b)=>a>.6&&b>1.9&&b<2.9,[[.92,2.9],[.6,2.55],[.72,2.05],[1.18,1.9]]),PR,.1,.03);
  P(g,curva([[1.3,1.65],[1.72,1.3],[1.82,.75],[1.5,.55],[1.25,.95]]),PR,.02,.03);
  [-1,1].forEach(k=>{const a=G(g,k*.42,.2,.2);P(a,ret(.68,1.95,.3,0,.9),BR);if(k>0){P(a,ret(.7,.34,.03,0,1.28),LA,.065,.02);P(a,fecha(['M',-.35,.55],['Q',-.05,.42,.35,.62],['L',.35,1.18],['Q',0,1.05,-.35,1.2]),PR,.09,.02)}pataGata(a,0,.02,.12)});
  return{g,rabo,cb:cabecaGata(g,0,3.72,.34,o)}}
 // dormindo de lado, com a barriga para a frente
 const rabo=G(g,3.15,.35,-.12);P(rabo,galho([[0,0],[.75,-.1],[1.0,.35],[.55,.72]],.25,.17),PR);P(rabo,galho([[.88,.02],[.98,.2],[.94,.42]],.215,.19),TI,.08,.02);
 const cp=fecha(['M',-1.25,.35],['C',-1.2,1.55,-.2,1.85,.9,1.78],['C',2.2,1.95,3.45,1.75,3.45,.65],['C',3.45,.1,3.0,.02,2.4,.02],['L',-.7,.02],['C',-1.05,.02,-1.25,.1,-1.25,.35]);P(g,cp,BR,0,.1);
 P(g,naBorda(cp,(a,b)=>a>.05&&a<1.5&&b>1,[[1.5,1.8],[1.25,1.4],[.75,1.28],[.3,1.45],[.02,1.76]]),PR,.11,.03);
 P(g,naBorda(cp,(a,b)=>a>1.95&&b>.75,[[3.42,.76],[2.95,.8],[2.45,.72],[2.08,1.0],[1.97,1.45],[1.95,1.82]]),LA,.11,.03);P(g,naBorda(cp,(a,b)=>a>2.75&&b>.95,[[3.42,.95],[3.12,1.05],[2.9,1.35],[2.72,1.72]]),PR,.15,.03);
 P(g,elip(.6,.3,.95,.7),'#F4DDD2',.11,.015);
 // patas de tras
 [[2.5,.5,3.28,.1],[2.75,.28,3.12,.24]].forEach(([a,b,r,q],i)=>{const m=G(g,a,b,q+.06,r);P(m,membro(1.25,.36,.23),i?BR:LA);P(m,elip(.4,.26,1.45,0),BR,.07)});
 // patas da frente: uma com a faixa preta e laranja
 {const m=G(g,-.15,.42,.2,3.18);P(m,membro(1.0,.3,.24),BR);P(m,elip(.38,.25,1.2,0),BR,.07)}
 {const m=G(g,-.25,.8,.34,3.62);P(m,membro(1.35,.32,.24),BR);P(m,ret(.26,.55,.04,.42,0),LA,.065,.02);P(m,fecha(['M',.52,-.27],['L',1.05,-.24],['Q',1.16,0,1.05,.24],['L',.52,.27],['Q',.66,0,.52,-.27]),PR,.09,.02);P(m,elip(.4,.26,1.55,0),BR,.08)}
 return{g,rabo,cb:cabecaGata(g,-1.75,1.12,.24,{olho:'fechado',inc:.3,...o})}}

// ---------------- cachorra Lhasa Apso ----------------
// folha lisa, sem picote: a curva sai inteira
const L=(pai,forma,cor,z=0,e=.05,x=0,y=0,r=0)=>{const g=peca(liso(forma),cor,{z,e,irr:0,reto:true});g.position.x=x;g.position.y=y;g.rotation.z=r;pai.add(g);return g};
// barra de pelo liso: mechas largas e macias, todas penteadas para o mesmo lado (k)
const barra=(s,x0,x1,y,n,d,k=1)=>{const w=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+w*i,b=a+w,m=k*w*.22,h=d*(.75+.5*Math.abs(Math.sin(i*1.9+n)));s.bezierCurveTo(a+w*.12,y-h*.75,a+w*.3+m,y-h,a+w*.5+m,y-h);s.bezierCurveTo(b-w*.12+m*.4,y-h*.9,b-w*.02,y-h*.45,b,y)}};
// k=-1 espelha: desenha sempre o lado direito de quem ve
const lado=(pai,k)=>{const g=new THREE.Group();g.scale.x=k;pai.add(g);return g};
// mecha: folha comprida que afina nas duas pontas
const mecha=(p,w)=>{const c=new THREE.CubicBezierCurve(...p.map(q=>new THREE.Vector2(...q))),E=[],D=[],n=60;for(let i=0;i<=n;i++){const u=i/n,q=c.getPoint(u),t=c.getTangent(u),h=w*Math.pow(Math.sin(Math.PI*Math.pow(u,1.35)),.75);E.push(new THREE.Vector2(q.x-t.y*h,q.y+t.x*h));D.push(new THREE.Vector2(q.x+t.y*h,q.y-t.x*h))}return new THREE.Shape(E.concat(D.reverse().slice(1,-1)))};
const M=(pai,p,w,cor,z,e=.05)=>{const g=peca(mecha(p,w),cor,{z,e,irr:0,reto:true});pai.add(g);return g};
// olho: redondo e escuro; olhando para cima (py>0) aparece um fio branco embaixo
const olhoCao=(pai,x,y,z,r,px,py)=>{const e=G(pai,x,y,z),d=-px*r*.25;P(e,circ(r),PR,0,.025,0,0,0,0);
 if(py>0)P(e,fecha(['M',-r*.72+d,-r*.56],['Q',d,-r*1.28,r*.72+d,-r*.56],['Q',d,-r*.98,-r*.72+d,-r*.56]),BR,.035,.01,0,0,0,0);
 else P(e,fecha(['M',-r*.6,-r*.2],['Q',0,-r*.9,r*.6,-r*.2],['Q',0,-r*.5,-r*.6,-r*.2]),'#6B4234',.035,.008,0,0,0,0);
 P(e,circ(r*.3),BR,.04,.01,-r*.28+px*r*.3,r*(.3+py*.05),0,0)};
// o.chao: focinho apoiado no chao (pose deitada)
function cabecaCao(pai,x,y,z,o){const cb=G(pai,x,y,z,o.inc||0),px=o.px||0,py=o.py===undefined?1:o.py,ch=o.chao;
 [-1,1].forEach(k=>{const m=lado(cb,k);(ch?[[1.5,1.0,1.9,.2,1.78,-.68,.3,SO],[1.35,1.0,1.65,.2,1.42,-.72,.28,CR]]:[[1.3,1.15,1.75,.2,1.42,-1.02,.3,SO],[1.15,1.12,1.5,.2,1.14,-1.1,.27,CR]]).forEach(([a,b,d,e,f,h,w,cor],i)=>M(m,[[.25,1.23],[a,b],[d,e],[f,h]],w,cor,-.02+i*.06))});
 L(cb,ch?elip(1.2,1.0,0,.3):elip(1.16,1.08,0,.24),CR,.1,.09);
 [-1,1].forEach(k=>L(cb,elip(.28,.3,k*.53,.42),'#D3C4B1',.2,.015));
 [-1,1].forEach(k=>{if(o.olho=='fechado')L(lado(cb,k),fecha(['M',.35,.45],['Q',.52,.27,.71,.43],['L',.7,.5],['Q',.52,.36,.36,.52]),PR,.23,.02);else olhoCao(cb,k*.52,.48,.23,.175,px,py)});
 // testa lisa, em arco redondo sobre os olhos
 L(cb,F(s=>{s.moveTo(0,1.36);s.bezierCurveTo(.85,1.4,1.25,.95,1.18,.26);s.bezierCurveTo(1.1,.11,.96,.18,.87,.38);s.bezierCurveTo(.78,.72,.56,.79,.42,.75);s.bezierCurveTo(.22,.7,.2,.38,0,.38);s.bezierCurveTo(-.2,.38,-.22,.7,-.42,.75);s.bezierCurveTo(-.56,.79,-.78,.72,-.87,.38);s.bezierCurveTo(-.96,.18,-1.1,.11,-1.18,.26);s.bezierCurveTo(-1.25,.95,-.85,1.4,0,1.36)}),BR,.27,.05);
 // queixo; a lingua so entra se pedir (lingua:true)
 if(!ch){L(cb,elip(o.lingua?.44:.34,o.lingua?.36:.24,0,-.82),CR,.27,.05);if(o.lingua){L(cb,elip(.25,.27,0,-.79),PR,.325,.015);L(cb,elip(.16,.17,0,-.87),'#D98A86',.345,.015)}}
 // focinho redondo, em duas folhas
 [-1,1].forEach(k=>{const m=lado(cb,k),f=o.lingua&&!ch?.04:0;
  L(m,ch?fecha(['M',-.02,.44],['C',.3,.42,1.15,.13,1.22,-.35],['C',1.24,-.72,.5,-.74,.2,-.62],['C',.1,-.58,.02,-.56,-.02,-.56]):fecha(['M',-.02,.44],['C',.3,.42,1.05,.05,1.08,-.5],['C',1.08,-.98,.46,-1.0,.18,-.8],['C',.1,-.75,.02,-.73,-.02,-.73]),CR,.34+f,.06);
  L(m,ch?fecha(['M',-.02,.3],['C',.25,.28,.88,.04,.92,-.34],['C',.92,-.62,.4,-.62,.14,-.52],['L',-.02,-.5]):fecha(['M',-.02,.28],['C',.25,.26,.8,-.02,.82,-.45],['C',.82,-.82,.36,-.84,.12,-.68],['L',-.02,-.65]),BR,.42+f,.06);
  // cabelo repartido no meio
  M(m,ch?[[.02,1.34],[.9,1.35],[1.4,.8],[1.32,.0]]:[[.02,1.34],[.9,1.38],[1.38,.8],[1.2,-.28]],.2,BR,.37,.045)});
 // nariz grande
 const n=G(cb,0,ch?-.2:-.24,.52);n.scale.set(1.12,1.12,1);L(n,fecha(['M',0,.2],['C',.2,.2,.27,.1,.26,0],['C',.25,-.12,.12,-.17,.06,-.22],['Q',0,-.26,-.06,-.22],['C',-.12,-.17,-.25,-.12,-.26,0],['C',-.27,.1,-.2,.2,0,.2]),PR,0,.09);P(n,elip(.08,.025,-.05,.13),'#75645f',.105,.01,0,0,0,0);[-1,1].forEach(k=>P(n,elip(.045,.03,k*.11,-.05),'#0f0808',.105,.008,0,0,0,0));
 return cb}
const pataCao=(pai,x,y,z,s=1)=>{const p=G(pai,x,y,z);p.scale.set(s,s,1);L(p,elip(.42,.26),BR,0,.07);[-.13,.13].forEach(a=>P(p,galho([[a,-.02],[a*1.06,-.2]],.017,.013),PO,.09,.01,0,0,0,0));return p};
// rabo em pluma, enrolado
const raboCao=(pai,x,y,z,r=0)=>{const q=G(pai,x,y,z,r);[[-.16,SO,0,1.02],[.02,CR,.06,.9],[.18,BR,.12,.74]].forEach(([a,c,zz,k])=>{const m=G(q,0,0,zz,a);m.scale.set(k,k,1);L(m,fecha(['M',-.12,0],['C',-.5,.55,-.42,1.25,.12,1.5],['C',.24,1.56,.36,1.5,.34,1.4],['C',.4,1.42,.48,1.32,.42,1.22],['C',.3,.9,.36,.4,.14,0]),c)});return q};
// folha do corpo: ombros estreitos, barra fofa
const manto=(a,b,topo,base,n,d)=>F(s=>{s.moveTo(-a,topo);s.quadraticCurveTo(0,topo+.15,a,topo);s.bezierCurveTo(a+(b-a)*.6,topo-(topo-base)*.3,b+.04,base+(topo-base)*.35,b,base);const w=2*b/n;barra(s,b,-b,base,n,d,-1);s.bezierCurveTo(-b-.04,base+(topo-base)*.35,-a-(b-a)*.6,topo-(topo-base)*.3,-a,topo)});
function cachorra(pai,x,y,z,s=1,o={}){const g=G(pai,x,y,z);g.scale.set(s,s,1);const pose=o.pose||'sentada';
 if(pose=='cabeca')return{g,cb:cabecaCao(g,0,0,0,o)};
 if(pose=='sentada'){const rabo=raboCao(g,1.0,.55,-.3,-.45);
  [-1,1].forEach(k=>L(g,elip(.72,.82,k*.84,.8),CR,-.12,.08));L(g,manto(.74,1.05,2.6,.12,6,.1),SO,0,.07);
  [-1,1].forEach(k=>{const m=lado(g,k);L(m,F(q=>{q.moveTo(.16,1.7);q.quadraticCurveTo(.45,1.85,.74,1.7);q.bezierCurveTo(.8,1.2,.78,.7,.76,.22);q.lineTo(.14,.22);q.bezierCurveTo(.12,.7,.13,1.2,.16,1.7)}),BR,.12,.07);pataCao(m,.46,.2,.12)});
  L(g,manto(.72,.98,2.5,1.4,5,.16),BR,.24,.05);
  return{g,rabo,cb:cabecaCao(g,0,2.95,.36,o)}}
 // deitada: focinho apoiado no chao, corpo redondo atras
 const rabo=raboCao(g,1.5,1.3,-.4,-.75);rabo.scale.set(.8,.8,1);
 L(g,fecha(['M',-1.3,0],['C',-1.45,1.56,-.7,2.38,.35,2.36],['C',1.5,2.34,2.05,1.36,1.98,0],['L',-1.3,0]),CR,-.3,.09);
 return{g,rabo,cb:cabecaCao(g,0,.7,0,{...o,chao:1})}}
return{gata,cachorra}}
