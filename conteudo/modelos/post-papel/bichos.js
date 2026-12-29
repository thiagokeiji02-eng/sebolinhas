// Os dois bichos oficiais do Seboreando, em recortes de papel (Regra 10 do AGENTS.md).
// Uso:  import {criaBichos} from './bichos.js';
//       const {gata,cachorra}=criaBichos({THREE,peca,F,circ,ret,galho});
//       gata(cena,x,y,z,tamanho,{pose:'sentada'|'dormindo'|'cabeca',olho:'aberto'|'fechado',px,py,inc});
//       cachorra(cena,x,y,z,tamanho,{pose:'sentada'|'deitada'|'cabeca',olho,lingua,px,py,inc});
// x,y = onde o bicho apoia no chao (em 'cabeca', o centro da cabeca). Devolvem {g,cb,rabo} para animar.
export function criaBichos({THREE,peca,F,circ,ret,galho}){
const BR='#FFFDF6',LA='#DE9148',PR='#2A1D1B',TI='#CC7A34',RO='#DDA494',VE='#B4BC68',CR='#F8F2E7',SO='#EBE1D1',PO='#CBBBA5',ES='#3A2320';
const G=(pai,x=0,y=0,z=0,r=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=r;pai.add(g);return g};
const P=(pai,forma,cor,z=0,e=.05,x=0,y=0,r=0,irr=.003)=>{const g=peca(forma,cor,{z,e,irr,reto:e<=.03&&forma.curves.some(c=>!c.isLineCurve)});g.position.x=x;g.position.y=y;g.rotation.z=r;pai.add(g);return g};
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
// pelo comprido: folha com a barra cortada em mechas
const pelo=(xa,xb,topo,ba,bb,base,n,amp=.18)=>F(s=>{s.moveTo(xa,topo);s.quadraticCurveTo((xa+xb)/2,topo+.12,xb,topo);s.quadraticCurveTo(bb+(bb>0?.1:-.02),(topo+base)/2,bb,base+amp);const w=(bb-ba)/n;for(let i=0;i<n;i++){const x=bb-w*i,d=amp*(.75+.35*Math.sin(i*2.4+n));s.quadraticCurveTo(x-w*.12,base+amp*.1,x-w*.45,base+amp-d-.02);s.quadraticCurveTo(x-w*.7,base+amp*.35,x-w,base+amp)}s.quadraticCurveTo(ba-(ba<0?.1:-.02),(topo+base)/2,xa,topo)});
function cabecaCao(pai,x,y,z,o){const cb=G(pai,x,y,z,o.inc||0);
 P(cb,elip(1.12,1.05,0,.05),CR,0,.09);
 // orelhas compridas, com a ponta mais escura
 [-1,1].forEach(k=>{const e=G(cb,k*1.02,.72,.08,k*.1);const f=(a,b,c,d,ba,n,am)=>k<0?pelo(-b,-a,c,-b-.26,-a+.08,ba,n,am):pelo(a,b,c,a-.08,b+.26,ba,n,am);P(e,f(-.18,.16,.04,0,-1.5,3,.14),PO,0,.05);P(e,f(-.18,.14,.1,0,-1.2,3,.12),CR,.08,.05)});
 // olhos
 if(o.olho=='fechado')[-1,1].forEach(k=>olhoFechado(cb,k*.44,.08,.13,.21));
 else[-1,1].forEach(k=>{P(cb,elip(.21,.2,k*.41,.05),PO,.1,.015);const e=G(cb,k*.43+(o.px||0)*.05,.17+(o.py||0)*.05,.13);P(e,circ(.195),PR,0,.03);P(e,circ(.05),BR,.045,.01,-.05,.05,0,0)});
 // barba, lingua, bigode e nariz
 P(cb,pelo(-.44,.44,-.45,-.42,.42,-1.18,4,.12),SO,.1,.05);
 P(cb,elip(.3,.16,0,-.68),ES,.17,.02);if(o.lingua!==false)P(cb,fecha(['M',-.15,-.66],['L',.15,-.66],['C',.19,-1.02,-.19,-1.02,-.15,-.66]),'#D98A86',.2,.03);
 [-1,1].forEach(k=>{const f=(a,b,t,ba,bb,bs,n)=>k<0?pelo(-b,-a,t,-bb,-ba,bs,n):pelo(a,b,t,ba,bb,bs,n);P(cb,f(-.04,.44,-.14,.05,.78,-.82,4,.12),BR,.24,.05)});
 P(cb,fecha(['M',-.24,-.16],['C',-.22,0,.22,0,.24,-.16],['C',.24,-.36,.08,-.4,0,-.42],['C',-.08,-.4,-.24,-.36,-.24,-.16]),PR,.36,.06);P(cb,elip(.07,.03,-.07,-.13),'#6b5a55',.44,.01);
 // testa lisa numa peca so: desce macia e encosta no alto dos olhos; entre eles, o pelo do focinho
 P(cb,fecha(['M',0,1.17],['C',.72,1.2,1.12,.72,1.03,.06],['C',.97,-.04,.86,0,.78,.14],['C',.68,.41,.29,.43,.16,.2],['C',.1,.07,-.1,.07,-.16,.2],['C',-.29,.43,-.68,.41,-.78,.14],['C',-.86,0,-.97,-.04,-1.03,.06],['C',-1.12,.72,-.72,1.2,0,1.17]),BR,.19,.03);
 // cabelo repartido, caindo para as orelhas, sem lacinho
 [-1,1].forEach(k=>{P(cb,fecha(['M',k*.02,1.2],['C',k*.75,1.42,k*1.42,.95,k*1.42,-.1],['Q',k*1.3,-.22,k*1.24,-.4],['Q',k*1.16,-.2,k*1.02,-.26],['C',k*1.08,.45,k*.72,.95,k*.02,1.2]),CR,.25,.03);P(cb,fecha(['M',k*.05,1.21],['C',k*.6,1.3,k*1.1,1.0,k*1.2,.38],['C',k*.98,.85,k*.55,1.1,k*.05,1.21]),BR,.31,.03)});
 return cb}
const pataCao=(pai,x,y,z,s=1)=>{const p=G(pai,x,y,z);p.scale.set(s,s,1);P(p,elip(.5,.3),BR);[-.16,.16].forEach(a=>P(p,galho([[a,-.02],[a*1.08,-.23]],.02,.016),PO,.06,.012,0,0,0,0));return p};
const raboCao=(pai,x,y,z,r=0)=>{const q=G(pai,x,y,z,r);[[-.2,CR,0,.85],[.12,BR,.06,.82]].forEach(([a,c,zz,k])=>{const m=G(q,0,0,zz,a);m.scale.set(k,k,1);P(m,fecha(['M',-.12,0],['C',-.5,.7,-.45,1.5,.2,2.0],['Q',.18,1.75,.4,1.72],['Q',.3,1.5,.5,1.35],['C',.5,.9,.35,.4,.14,0]),c)});return q};
function cachorra(pai,x,y,z,s=1,o={}){const g=G(pai,x,y,z);g.scale.set(s,s,1);const pose=o.pose||'sentada';
 if(pose=='cabeca')return{g,cb:cabecaCao(g,0,0,0,o)};
 if(pose=='sentada'){const rabo=raboCao(g,1.15,.75,-.3,-.55);
  P(g,elip(.72,.8,-.82,.76),CR,-.1);P(g,elip(.72,.8,.82,.76),CR,-.1);P(g,pelo(-.7,.7,2.8,-1.12,1.12,.02,7,.1),CR,.0,.08);
  [-1,1].forEach(k=>{P(g,ret(.66,1.75,.3,k*.44,1.02),BR,.1,.07);pataCao(g,k*.46,.22,.2,.88)});
  P(g,pelo(-.66,.66,2.75,-.78,.78,1.5,5,.14),BR,.2,.05);
  return{g,rabo,cb:cabecaCao(g,0,3.15,.36,o)}}
 // deitado de barriga no chao, de frente
 const rabo=raboCao(g,.75,1.45,-.35,-.25);
 P(g,pelo(-1.05,1.05,1.95,-1.62,1.62,.0,9,.1),CR,-.15,.09);P(g,pelo(-.9,.9,1.9,-1.15,1.15,.6,7,.12),BR,.0,.05);
 [-1,1].forEach(k=>{P(g,ret(.74,.85,.32,k*1.08,.5),BR,.14,.07);pataCao(g,k*1.1,.24,.25,.95)});
 return{g,rabo,cb:cabecaCao(g,0,1.72,.34,o)}}
return{gata,cachorra}}
