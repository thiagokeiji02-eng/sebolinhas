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
function cabecaCao(pai,x,y,z,o){const cb=G(pai,x,y,z,o.inc||0);
 L(cb,elip(1.2,1.12,0,.12),SO,-.02,.09);
 [-1,1].forEach(k=>{const m=lado(cb,k);
  // orelha lisa e comprida, na altura do bigode
  L(m,F(s=>{s.moveTo(.5,1.1);s.bezierCurveTo(1.2,1.15,1.48,.5,1.5,-.84);barra(s,1.5,.72,-.84,4,.15,-1);s.bezierCurveTo(.8,-.3,.8,.5,.5,1.1)}),PO,.06,.05);
  L(m,F(s=>{s.moveTo(.45,1.16);s.bezierCurveTo(1.1,1.2,1.4,.55,1.42,-.68);barra(s,1.42,.8,-.68,3,.16,-1);s.bezierCurveTo(.92,-.2,.9,.55,.45,1.16)}),CR,.13,.05);
  // sombreado acinzentado do olho, descendo ao lado do focinho
  L(m,fecha(['M',.16,.42],['C',.3,.62,.72,.6,.86,.3],['C',.98,.0,1.0,-.35,.9,-.6],['C',.7,-.5,.4,-.1,.2,.12],['C',.12,.2,.1,.32,.16,.42]),'#DCCFBD',.12,.03);
  L(m,elip(.255,.24,.5,.31),'#A8937F',.17,.012)});
 // olhos: pequenos e escuros
 [-1,1].forEach(k=>{if(o.olho=='fechado'){const m=lado(cb,k);L(m,fecha(['M',.29,.3],['Q',.5,.12,.73,.27],['L',.72,.34],['Q',.5,.2,.3,.37]),PR,.21,.02);return}
  const e=G(cb,k*.5,.29,.2);P(e,circ(.2),PR,0,.02,0,0,0,0);if(o.py>.3)P(e,fecha(['M',-.14,-.07],['Q',0,-.19,.14,-.07],['Q',0,-.12,-.14,-.07]),BR,.035,.01,0,0,0,0);const q=G(e,(o.px||0)*.05,(o.py||0)*.04,.035);P(q,fecha(['M',-.12,-.03],['C',-.1,-.17,.1,-.17,.12,-.03],['Q',0,-.11,-.12,-.03]),'#6B4234',0,.008,0,0,0,0);P(q,circ(.055),BR,.012,.01,-.055,.06,0,0);P(q,circ(.022),BR,.012,.01,.06,-.02,0,0)});
 // testa lisa, que encosta macia no alto dos olhos
 L(cb,F(s=>{s.moveTo(0,1.24);[1,-1].forEach(k=>{if(k>0){s.bezierCurveTo(.75,1.26,1.1,.85,1.04,.2);s.bezierCurveTo(1.0,.06,.88,.06,.82,.2);s.bezierCurveTo(.76,.56,.34,.62,.22,.42);s.bezierCurveTo(.15,.34,.08,.32,0,.32)}else{s.bezierCurveTo(-.08,.32,-.15,.34,-.22,.42);s.bezierCurveTo(-.34,.62,-.76,.56,-.82,.2);s.bezierCurveTo(-.88,.06,-1.0,.06,-1.04,.2);s.bezierCurveTo(-1.1,.85,-.75,1.26,0,1.24)}})}),BR,.25,.04);
 // queixo e boca
 L(cb,F(s=>{s.moveTo(-.5,-.6);s.lineTo(.5,-.6);s.bezierCurveTo(.6,-.9,.5,-1.12,.42,-1.2);barra(s,.42,-.42,-1.2,3,.12,-1);s.bezierCurveTo(-.5,-1.12,-.6,-.9,-.5,-.6)}),CR,.17,.05);
 if(o.lingua!==false){L(cb,fecha(['M',-.27,-.72],['L',.27,-.72],['C',.28,-1.08,.13,-1.16,0,-1.16],['C',-.13,-1.16,-.28,-1.08,-.27,-.72]),PR,.24,.02);L(cb,fecha(['M',-.17,-.82],['C',-.1,-.88,.1,-.88,.17,-.82],['C',.17,-1.03,.09,-1.09,0,-1.09],['C',-.09,-1.09,-.17,-1.03,-.17,-.82]),'#D98A86',.27,.02)}
 // focinho largo: o pelo sobe entre os olhos e o bigode cai arredondado
 [-1,1].forEach(k=>{const m=lado(cb,k);
  L(m,F(s=>{s.moveTo(-.02,.37);s.bezierCurveTo(.16,.37,.24,.16,.38,.03);s.bezierCurveTo(.7,-.1,1.02,-.5,1.04,-1.0);barra(s,1.04,.24,-1.0,3,.13,-1);s.bezierCurveTo(.28,-.84,.14,-.76,-.02,-.72)}),CR,.31,.05);
  L(m,F(s=>{s.moveTo(-.02,.24);s.bezierCurveTo(.12,.24,.18,.06,.31,-.05);s.bezierCurveTo(.58,-.14,.84,-.44,.87,-.86);barra(s,.87,.2,-.86,3,.12,-1);s.bezierCurveTo(.2,-.76,.1,-.7,-.02,-.68)}),BR,.38,.05)});
 // nariz grande
 L(cb,fecha(['M',0,-.18],['C',.2,-.17,.29,-.26,.28,-.38],['C',.27,-.52,.12,-.58,.07,-.64],['Q',0,-.68,-.07,-.64],['C',-.12,-.58,-.27,-.52,-.28,-.38],['C',-.29,-.26,-.2,-.17,0,-.18]),PR,.48,.09);
 [-1,1].forEach(k=>P(cb,elip(.05,.035,k*.12,-.43),'#0f0808',.585,.008,0,0,0,0));P(cb,elip(.09,.026,-.05,-.255),'#75645f',.585,.01,0,0,0,0);
 // cabelo solto, repartido no meio e caindo para as orelhas, sem lacinho
 [-1,1].forEach(k=>{const m=lado(cb,k);
  L(m,F(s=>{s.moveTo(0,1.26);s.bezierCurveTo(.75,1.42,1.38,1.0,1.44,-.2);barra(s,1.44,1.0,-.2,2,.18,-1);s.bezierCurveTo(1.08,.45,.75,.98,0,1.26)}),CR,.31,.04);
  L(m,F(s=>{s.moveTo(.04,1.27);s.bezierCurveTo(.7,1.36,1.22,1.0,1.28,.16);s.bezierCurveTo(1.25,.06,1.19,.04,1.14,.0);s.bezierCurveTo(1.12,.6,.75,1.05,.04,1.27)}),BR,.37,.04)});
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
  L(g,manto(.72,.98,2.5,1.45,5,.17),BR,.24,.05);
  return{g,rabo,cb:cabecaCao(g,0,2.95,.36,o)}}
 // deitada de barriga no chao, de frente
 const rabo=raboCao(g,.85,1.35,-.35,-.2);
 L(g,manto(1.05,1.62,1.95,.1,8,.1),SO,-.12,.08);
 [-1,1].forEach(k=>{const m=lado(g,k);L(m,F(q=>{q.moveTo(.8,.9);q.quadraticCurveTo(1.15,1.05,1.45,.88);q.bezierCurveTo(1.58,.7,1.58,.45,1.54,.22);q.lineTo(.8,.22);q.bezierCurveTo(.76,.5,.76,.7,.8,.9)}),CR,.1,.07);pataCao(m,1.18,.24,.24,1.08)});
 return{g,rabo,cb:cabecaCao(g,0,1.6,.34,o)}}
// ================= variacoes (estudo) =================
const olhoP=(pai,x,y,z,r,o={})=>{const e=G(pai,x,y,z);P(e,circ(r),PR,0,.025,0,0,0,0);if(o.branco)P(e,fecha(['M',-r*.72,-r*.56],['Q',0,-r*1.28,r*.72,-r*.56],['Q',0,-r*.98,-r*.72,-r*.56]),BR,.035,.01,0,0,0,0);
 else P(e,fecha(['M',-r*.6,-r*.2],['Q',0,-r*.9,r*.6,-r*.2],['Q',0,-r*.5,-r*.6,-r*.2]),'#6B4234',.035,.008,0,0,0,0);P(e,circ(r*.3),BR,.04,.01,-r*.28,r*(o.branco?.35:.3),0,0);return e};
const narizP=(pai,x,y,z,s=1)=>{const g=G(pai,x,y,z);g.scale.set(s,s,1);L(g,fecha(['M',0,.2],['C',.2,.2,.27,.1,.26,0],['C',.25,-.12,.12,-.17,.06,-.22],['Q',0,-.26,-.06,-.22],['C',-.12,-.17,-.25,-.12,-.26,0],['C',-.27,.1,-.2,.2,0,.2]),PR,0,.09);P(g,elip(.08,.025,-.05,.13),'#75645f',.105,.01,0,0,0,0);[-1,1].forEach(k=>P(g,elip(.045,.03,k*.11,-.05),'#0f0808',.105,.008,0,0,0,0));return g};
const sorriso=(pai,x,y,z,s=1)=>{const g=G(pai,x,y,z);g.scale.set(s,s,1);L(g,fecha(['M',-.34,.06],['Q',0,-.06,.34,.06],['C',.32,-.3,.16,-.42,0,-.42],['C',-.16,-.42,-.32,-.3,-.34,.06]),PR,0,.02);L(g,fecha(['M',-.2,-.12],['Q',0,-.2,.2,-.12],['C',.18,-.3,.1,-.36,0,-.36],['C',-.1,-.36,-.18,-.3,-.2,-.12]),'#D98A86',.03,.02);return g};
// mecha: folha comprida que afina nas duas pontas
const mecha=(p,w,a=.35)=>{const c=new THREE.CubicBezierCurve(...p.map(q=>new THREE.Vector2(...q))),E=[],D=[],n=30;for(let i=0;i<=n;i++){const u=i/n,q=c.getPoint(u),t=c.getTangent(u),h=w*Math.pow(Math.sin(Math.PI*Math.pow(u,1+a)),.75);E.push(new THREE.Vector2(q.x-t.y*h,q.y+t.x*h));D.push(new THREE.Vector2(q.x+t.y*h,q.y-t.x*h))}return new THREE.Shape(E.concat(D.reverse().slice(1,-1)))};
const M=(pai,p,w,cor,z,e=.035)=>{const g=peca(mecha(p,w),cor,{z,e,irr:0,reto:true});pai.add(g);return g};
const peito=(g)=>{L(g,manto(.8,1.32,-.5,-2.9,6,.1),CR,-.25,.09);L(g,manto(.75,.98,-.5,-1.7,5,.16),BR,-.14,.06)};
const V={};
// 1: poucas pecas, tudo liso
V[1]=g=>{const c=G(g,0,0,0);L(c,elip(1.12,1.08,0,.2),CR,0,.1);
 [-1,1].forEach(k=>{const m=lado(c,k);
  L(m,elip(.27,.28,.51,.34),'#DCCFBD',.12,.02);
  L(m,fecha(['M',0,.26],['C',.3,.24,.98,-.1,.98,-.62],['C',.98,-.98,.42,-1.02,.16,-.78],['C',.1,-.72,.05,-.7,0,-.7]),BR,.24,.07);
  L(m,fecha(['M',.05,1.3],['C',.8,1.42,1.5,1.0,1.5,-.45],['C',1.5,-.95,1.02,-.98,.98,-.5],['C',.95,.1,.85,.75,.05,1.3]),BR,.3,.08)});
 [-1,1].forEach(k=>olhoP(c,k*.49,.4,.16,.16));sorriso(c,0,-.72,.17,.9);narizP(c,0,-.38,.33,1.05)};
// 2: a do video, de frente: cabeca cheia, tufos soltos no alto, sorriso
V[2]=g=>{const c=G(g,0,0,0);
 [-1,1].forEach(k=>{const m=lado(c,k);[[1.2,.2,1.05,-1.12,.26],[1.35,.2,1.28,-1.02,.25],[1.35,.5,1.42,-.8,.22]].forEach(([a,b,e,f,w],i)=>M(m,[[.5,1.1],[a-.1,1.1],[a+.1,b],[e,f]],w,[SO,CR,BR][i],.2-i*.08,.05))});
 L(c,elip(1.16,1.1,0,.12),CR,.12,.08);
 [-1,1].forEach(k=>{const m=lado(c,k);L(m,elip(.3,.2,.52,.26),'#CDBDAA',.23,.015);L(m,elip(.2,.36,.74,.02),'#E2D6C6',.225,.012)});
 [-1,1].forEach(k=>olhoP(c,k*.52,.33,.26,.15));
 sorriso(c,0,-.66,.28,1.05);
 [-1,1].forEach(k=>{const m=lado(c,k);[[[0,.12],[.5,.15],[1.05,-.2],[.98,-.88],.27,SO],[[0,.05],[.45,.05],[.85,-.3],[.72,-.98],.25,CR],[[0,-.05],[.35,-.05],[.6,-.35],[.42,-.95],.2,BR]].forEach(([a,b,d,e,w,cor],i)=>M(m,[a,b,d,e],w,cor,.33+i*.055,.045));
  // sobrancelha e topete
  M(m,[[.02,.42],[.3,.95],[.85,1.0],[1.14,.22]],.24,BR,.31,.04);
  M(m,[[.0,.72],[.2,1.3],[.75,1.35],[1.1,.8]],.2,CR,.27,.04);[[.95,1.5,1.15,1.18,SO],[.8,1.62,1.02,1.5,CR],[.55,1.62,.74,1.68,BR],[.3,1.5,.42,1.62,CR]].forEach(([a,b,e,f,cor],i)=>M(m,[[.42,.95],[.4,1.25],[a,b],[e,f]],.085,cor,.24+i*.03,.03))});
 L(c,fecha(['M',0,.62],['C',.2,.45,.3,.1,.34,-.25],['Q',0,-.4,-.34,-.25],['C',-.3,.1,-.2,.45,0,.62]),BR,.5,.03);narizP(c,0,-.42,.57,1)};
// 3: mechas compridas, risca no meio (a foto dela no chao)
V[3]=g=>{const c=G(g,0,0,0);L(c,elip(1.0,1.05,0,.12),CR,-.02,.08);
 [-1,1].forEach(k=>{const m=lado(c,k);L(m,elip(.27,.42,.52,.1),'#D3C4B1',.1,.015)});
 [-1,1].forEach(k=>olhoP(c,k*.5,.36,.13,.165,{branco:1}));sorriso(c,0,-.74,.16,.75);
 [-1,1].forEach(k=>{const m=lado(c,k);
  [[1.55,.9,1.62,-.4,1.38,-1.15,.24,SO],[1.45,1.0,1.5,-.2,1.15,-1.25,.22,CR],[1.3,1.1,1.35,.1,.98,-1.05,.2,BR],[1.05,1.15,1.25,.4,1.3,-.75,.17,CR],[.95,1.15,1.05,.55,1.06,-.55,.15,BR]].forEach(([a,b,d,e,f,h,w,cor],i)=>M(m,[[.02,1.25],[a,b],[d,e],[f,h]],w,cor,.18+i*.055,.045));
  M(m,[[-.04,1.24],[.3,1.05],[.32,.7],[.0,.1]],.2,BR,.24,.04);
  M(m,[[.02,1.2],[.6,1.15],[.85,.85],[.92,.3]],.15,BR,.3,.04);
  [[.35,.2,.95,-.2,1.02,-1.12,.2,SO],[.35,.1,.8,-.3,.74,-1.22,.2,CR],[.25,.0,.55,-.35,.42,-1.15,.17,BR]].forEach(([a,b,d,e,f,h,w,cor],i)=>M(m,[[.0,.12],[a,b],[d,e],[f,h]],w,cor,.36+i*.05,.04))});
 L(c,fecha(['M',0,.5],['C',.16,.35,.26,.05,.3,-.28],['Q',0,-.4,-.3,-.28],['C',-.26,.05,-.16,.35,0,.5]),BR,.5,.03);narizP(c,0,-.42,.57,1.02)};
// 4: tres quartos, olhando para o lado
V[4]=g=>{const c=G(g,-.1,.05,0);
 M(c,[[.7,1.0],[1.35,.9],[1.4,.1],[1.12,-.6]],.24,SO,-.05,.06);L(c,elip(1.12,1.08,.02,.18),CR,0,.1);
 L(c,elip(.36,.42,.18,.12),'#D3C4B1',.12,.015);L(c,elip(.17,.26,.9,.28),'#D3C4B1',.12,.015);olhoP(c,.2,.28,.15,.165);olhoP(c,.89,.33,.15,.12);
 M(c,[[.55,-.6],[.5,-1.2],[.95,-1.3],[1.12,-.75]],.2,CR,.13,.05);{const b=sorriso(c,.78,-.6,.2,.95);b.rotation.z=.12}
 // bigode do lado de la e o de ca
 M(c,[[.75,.02],[1.25,.0],[1.5,-.35],[1.42,-.85]],.2,CR,.24,.05);
 L(c,fecha(['M',.52,.36],['C',.72,.36,.82,.12,1.02,.02],['C',1.2,-.1,1.15,-.42,.98,-.48],['C',.75,-.5,.55,-.4,.5,-.1]),BR,.3,.05);
 [[.4,.05,-.25,-.25,-.22,-1.0,.3,SO],[.4,-.05,.0,-.4,.08,-1.12,.27,CR],[.5,-.2,.3,-.45,.38,-1.05,.22,BR]].forEach(([a,b,d,e,f,h,w,cor],i)=>M(c,[[.82,-.05],[a,b],[d,e],[f,h]],w,cor,.33+i*.05,.045));
 // testa e topete
 M(c,[[.62,.45],[.75,.85],[1.0,.85],[1.12,.38]],.15,BR,.3,.04);M(c,[[.55,.42],[.45,.85],[-.1,.85],[-.22,.2]],.19,BR,.32,.04);M(c,[[.6,.55],[.5,1.25],[-.3,1.2],[-.45,.5]],.27,CR,.29,.04);M(c,[[.45,.85],[.65,1.12],[1.05,1.05],[1.2,.45]],.16,CR,.27,.04);
 // orelha de ca
 [[-1.0,1.0,-1.5,.2,-1.22,-1.05,.3,SO],[-.85,.95,-1.2,.1,-.88,-1.12,.28,CR],[-.7,.95,-.92,.2,-.55,-1.0,.22,BR]].forEach(([a,b,d,e,f,h,w,cor],i)=>M(c,[[-.2,1.2],[a,b],[d,e],[f,h]],w,cor,.36+i*.055,.05));
 narizP(c,1.02,-.24,.56,1)};
// 5: cabeca de lado, corte redondo (a foto do portao)
V[5]=g=>{const c=G(g,0,.05,0,.24);
 L(c,F(s=>{s.moveTo(0,1.32);s.bezierCurveTo(1.0,1.35,1.5,.6,1.42,-.45);s.bezierCurveTo(1.36,-1.0,.8,-1.2,0,-1.2);s.bezierCurveTo(-.8,-1.2,-1.36,-1.0,-1.42,-.45);s.bezierCurveTo(-1.5,.6,-1.0,1.35,0,1.32)}),SO,0,.1);
 [-1,1].forEach(k=>{const m=lado(c,k);L(m,elip(.25,.32,.48,.18),'#D3C4B1',.13,.015)});[-1,1].forEach(k=>olhoP(c,k*.47,.26,.16,.15));
 L(c,F(s=>{s.moveTo(0,.36);s.bezierCurveTo(.2,.34,.24,.1,.4,.0);s.bezierCurveTo(.75,-.15,.95,-.5,.9,-.98);barra(s,.9,.12,-.98,4,.12,-1);s.lineTo(0,-.8);s.lineTo(-.12,-.98);barra(s,-.12,-.9,-.98,4,.12,-1);s.bezierCurveTo(-.95,-.5,-.75,-.15,-.4,.0);s.bezierCurveTo(-.24,.1,-.2,.34,0,.36)}),BR,.22,.07);
 L(c,fecha(['M',-.16,-.68],['Q',0,-.58,.16,-.68],['Q',.1,-.82,0,-.83],['Q',-.1,-.82,-.16,-.68]),PR,.31,.015);
 [-1,1].forEach(k=>{const m=lado(c,k);
  L(m,F(s=>{s.moveTo(0,1.34);s.bezierCurveTo(1.02,1.38,1.52,.6,1.45,-.62);barra(s,1.45,.8,-.62,4,.13,-1);s.bezierCurveTo(.95,.05,.86,.4,.62,.5);s.bezierCurveTo(.4,.58,.12,.5,0,.42)}),CR,.31,.06);
  L(m,F(s=>{s.moveTo(0,1.36);s.bezierCurveTo(.9,1.38,1.34,.75,1.3,-.1);s.bezierCurveTo(1.2,-.2,1.1,-.18,1.06,-.04);s.bezierCurveTo(1.0,.5,.7,1.0,0,1.36)}),BR,.39,.05)});
 narizP(c,0,-.34,.36,.92)};
// 6: deitada, cara de pidona
V[6]=g=>{const c=G(g,0,-.55,0);
 L(c,fecha(['M',-1.3,-.66],['C',-1.45,.9,-.7,1.72,.35,1.7],['C',1.5,1.68,2.05,.7,1.98,-.66],['L',-1.3,-.66]),CR,-.3,.09);
 [-1,1].forEach(k=>{const m=lado(c,k);[[1.5,1.0,1.9,.2,1.78,-.68,.3,SO],[1.35,1.0,1.65,.2,1.42,-.72,.28,CR]].forEach(([a,b,d,e,f,h,w,cor],i)=>M(m,[[.3,1.2],[a,b],[d,e],[f,h]],w,cor,-.04+i*.06,.05))});
 L(c,elip(1.2,1.0,0,.3),CR,.08,.09);
 [-1,1].forEach(k=>{const m=lado(c,k);L(m,elip(.28,.3,.53,.46),'#D3C4B1',.2,.015)});[-1,1].forEach(k=>olhoP(c,k*.52,.52,.23,.175,{branco:1}));
 L(c,F(s=>{s.moveTo(0,1.36);s.bezierCurveTo(.85,1.4,1.25,.95,1.2,.3);s.bezierCurveTo(1.1,.15,.96,.22,.87,.42);s.bezierCurveTo(.74,.74,.45,.82,.22,.78);s.bezierCurveTo(.1,.6,.08,.42,0,.42);s.bezierCurveTo(-.08,.42,-.1,.6,-.22,.78);s.bezierCurveTo(-.45,.82,-.74,.74,-.87,.42);s.bezierCurveTo(-.96,.22,-1.1,.15,-1.2,.3);s.bezierCurveTo(-1.25,.95,-.85,1.4,0,1.36)}),BR,.27,.05);
 [-1,1].forEach(k=>{const m=lado(c,k);L(m,fecha(['M',-.02,.48],['C',.3,.45,1.15,.15,1.22,-.35],['C',1.24,-.72,.5,-.74,.2,-.62],['C',.1,-.58,.02,-.56,-.02,-.56]),CR,.33,.06);L(m,fecha(['M',-.02,.32],['C',.25,.3,.88,.05,.92,-.34],['C',.92,-.62,.4,-.62,.14,-.52],['L',-.02,-.5]),BR,.41,.06);
  M(m,[[.02,1.34],[.9,1.35],[1.4,.8],[1.32,.0]],.2,BR,.35,.045)});
 narizP(c,0,-.2,.49,1.12)};
// 7: a 4 vista de frente
V[7]=g=>{const c=G(g,0,.05,0);
 // orelhas: tres mechas largas, da mais escura para a mais clara
 [-1,1].forEach(k=>{const m=lado(c,k);
  [[1.1,1.15,1.72,.3,1.4,-1.0,.3,SO],[.95,1.12,1.45,.25,1.12,-1.1,.28,CR]].forEach(([a,b,d,e,f,h,w,cor],i)=>M(m,[[.25,1.2],[a,b],[d,e],[f,h]],w,cor,-.02+i*.06,.05))});
 L(c,elip(1.1,1.08,0,.18),CR,.1,.08);
 M(c,[[-.42,-.72],[-.35,-1.32],[.35,-1.32],[.42,-.72]],.2,CR,.2,.05);
 [-1,1].forEach(k=>{const m=lado(c,k);L(m,elip(.32,.4,.53,.26),'#D3C4B1',.19,.015)});
 [-1,1].forEach(k=>olhoP(c,k*.51,.42,.21,.17));
 sorriso(c,0,-.66,.27,.95);
 // bigode: mesmas tres mechas da 4, dos dois lados
 [-1,1].forEach(k=>{const m=lado(c,k);
  [[[.02,.02],[.5,.04],[1.06,-.32],[.96,-1.02],.25,SO],[[.02,-.06],[.42,-.04],[.8,-.4],[.69,-1.1],.23,CR],[[.02,-.12],[.32,-.12],[.55,-.44],[.42,-1.02],.19,BR]].forEach(([a,b,d,e,w,cor],i)=>M(m,[a,b,d,e],w,cor,.33+i*.05,.045));
  // topete, sobrancelha e a mecha clara da orelha
  M(m,[[-.12,.66],[.02,1.2],[.7,1.2],[.98,.6]],.27,CR,.28,.04);
  M(m,[[-.1,.5],[.14,.98],[.74,.98],[.92,.32]],.19,BR,.33,.04);
  M(m,[[.22,1.22],[.85,1.12],[1.16,.3],[.92,-.72]],.17,BR,.36,.05)});
 L(c,fecha(['M',0,.62],['C',.17,.62,.19,.3,.25,.08],['C',.3,-.1,.36,-.2,.3,-.36],['L',-.3,-.36],['C',-.36,-.2,-.3,-.1,-.25,.08],['C',-.19,.3,-.17,.62,0,.62]),BR,.5,.03);
 narizP(c,0,-.4,.57,1.05)};
// 8: a 6 sentada, na mesma posicao das outras
V[8]=g=>{const c=G(g,0,-.05,0);
 [-1,1].forEach(k=>{const m=lado(c,k);[[1.3,1.15,1.75,.2,1.42,-1.02,.3,SO],[1.15,1.12,1.5,.2,1.14,-1.1,.27,CR]].forEach(([a,b,d,e,f,h,w,cor],i)=>M(m,[[.25,1.25],[a,b],[d,e],[f,h]],w,cor,-.02+i*.06,.05))});
 L(c,elip(1.16,1.08,0,.24),CR,.1,.09);
 [-1,1].forEach(k=>{const m=lado(c,k);L(m,elip(.28,.3,.53,.42),'#D3C4B1',.2,.015)});[-1,1].forEach(k=>olhoP(c,k*.52,.48,.23,.175,{branco:1}));
 L(c,F(s=>{s.moveTo(0,1.36);s.bezierCurveTo(.85,1.4,1.25,.95,1.18,.26);s.bezierCurveTo(1.1,.11,.96,.18,.87,.38);s.bezierCurveTo(.78,.72,.56,.79,.42,.75);s.bezierCurveTo(.22,.7,.2,.38,0,.38);s.bezierCurveTo(-.2,.38,-.22,.7,-.42,.75);s.bezierCurveTo(-.56,.79,-.78,.72,-.87,.38);s.bezierCurveTo(-.96,.18,-1.1,.11,-1.18,.26);s.bezierCurveTo(-1.25,.95,-.85,1.4,0,1.36)}),BR,.27,.05);
 L(c,elip(.34,.24,0,-.82),CR,.27,.05);
 [-1,1].forEach(k=>{const m=lado(c,k);L(m,fecha(['M',-.02,.44],['C',.3,.42,1.05,.05,1.08,-.5],['C',1.08,-.98,.46,-1.0,.18,-.8],['C',.1,-.75,.02,-.73,-.02,-.73]),CR,.33,.06);L(m,fecha(['M',-.02,.28],['C',.25,.26,.8,-.02,.82,-.45],['C',.82,-.82,.36,-.84,.12,-.68],['L',-.02,-.65]),BR,.41,.06);
  M(m,[[.02,1.34],[.9,1.38],[1.38,.8],[1.2,-.28]],.2,BR,.36,.045)});
 narizP(c,0,-.24,.49,1.12)};
const vars=(pai,n,x,y,z,s)=>{const g=G(pai,x,y,z);g.scale.set(s,s,1);if(n!=6)peito(g);V[n](g);return g};
return{gata,cachorra,vars}}
