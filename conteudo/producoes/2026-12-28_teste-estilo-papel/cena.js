// Teste de estilo: recorte de papel em camadas, com luz e sombra de verdade (Three.js), quadro a quadro.
import * as THREE from 'three';
const C={vinho:'#4C1B17',papel:'#FBFAF7',linho:'#E9E4DA',mostarda:'#E3B23C',ocre:'#8F6200',ceu:'#BFD0D3',nuvem:'#F6F3EC',tijolo:'#A8483A',salvia:'#8FA08A',musgo:'#5F7461',petroleo:'#33545C',pele:'#C98F6B',cabelo:'#2E1A17',noite:'#3A1613',asfalto:'#6E5B55'};
let sem=7;const R=()=>{sem=(sem*16807)%2147483647;return sem/2147483647},rr=(a,b)=>a+(b-a)*R();
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ea=x=>{x=cl(x);return x*x*(3-2*x)},pv=(t,a,b)=>ea((t-a)/(b-a));
const mola=(t,a,d=.9)=>{const x=(t-a)/d;return x<=0?0:x>=2.2?1:1-Math.exp(-4.2*x)*Math.cos(8*x)};

const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
ren.setSize(1080,1920);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;document.body.appendChild(ren.domElement);
const cena=new THREE.Scene();cena.background=new THREE.Color(C.ceu);
const cam=new THREE.PerspectiveCamera(20,1080/1920,1,120);cam.position.set(0,0,56.4);
const amb=new THREE.HemisphereLight('#ffffff','#f1e6d8',Math.PI*.62);cena.add(amb);
const luzes=[];[[0,0],[1.5,.5],[-1.5,-.5],[.5,-1.6],[-.5,1.6]].forEach(([a,b])=>{const l=new THREE.DirectionalLight('#fff3e0',Math.PI*.7/5);l.position.set(-9+a,15+b,24);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-9,right:9,top:12,bottom:-12,near:1,far:60});l.shadow.bias=-.0006;l.shadow.normalBias=.012;l.shadow.radius=2.4;cena.add(l);luzes.push(l)});

// textura de papel: grao bem leve, sem linhas
const tc=document.createElement('canvas');tc.width=tc.height=512;{const g=tc.getContext('2d'),d=g.createImageData(512,512);const s=[];for(let k=0;k<3;k++){const n=[16,64,256][k];s.push([n,Float32Array.from({length:n*n},R)])}
for(let y=0;y<512;y++)for(let x=0;x<512;x++){let v=0;s.forEach(([n,a],k)=>{const u=x/512*n,w=y/512*n,i=u|0,j=w|0,f=ea(u-i),h=ea(w-j),q=(p,o)=>a[(o%n)*n+p%n];v+=[.35,.3,.35][k]*((q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h)});const c=238+v*17;const p=(y*512+x)*4;d.data[p]=d.data[p+1]=d.data[p+2]=c;d.data[p+3]=255}g.putImageData(d,0,0)}
const tex=new THREE.CanvasTexture(tc);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(.3,.3);tex.colorSpace=THREE.SRGBColorSpace;
const bmp=tex.clone();bmp.colorSpace=THREE.NoColorSpace;
const mats={};const mat=c=>mats[c]??=new THREE.MeshStandardMaterial({color:c,roughness:1,map:tex,bumpMap:bmp,bumpScale:1.1});

// recorte: contorno com leve irregularidade de tesoura; rasgo = borda branca rasgada por baixo
const F=f=>{const s=new THREE.Shape();f(s);return s};
function pontos(s,passo=.1){const c=s.getSpacedPoints(Math.max(12,Math.round(s.getLength()/passo)));if(c[0].distanceTo(c[c.length-1])<1e-3)c.pop();return c}
function mexe(ps,amp){const n=ps.length,o=Array.from({length:Math.max(4,Math.round(n/5))},()=>rr(-1,1));return ps.map((p,i)=>{const a=ps[(i+n-1)%n],b=ps[(i+1)%n];let nx=b.y-a.y,ny=a.x-b.x;const l=Math.hypot(nx,ny)||1;const u=i/n*o.length,k=u|0,f=ea(u-k);const v=(o[k%o.length]*(1-f)+o[(k+1)%o.length]*f)*amp;return new THREE.Vector2(p.x+nx/l*v,p.y+ny/l*v)})}
function peca(s,cor,{z=0,e=.05,irr=.012,rasgo=0,furos=[],reto=false}={}){const g=new THREE.Group();const ps=reto?s.getPoints(10):mexe(pontos(s),irr);const sh=new THREE.Shape(ps);furos.forEach(f=>sh.holes.push(new THREE.Path(mexe(pontos(f),irr*.5))));
const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:e,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1}),mat(cor));m.castShadow=m.receiveShadow=true;g.add(m);
if(rasgo){const horario=THREE.ShapeUtils.isClockWise(ps)?-1:1;const n=ps.length;const q=pontos(new THREE.Shape(ps),.07);const N=q.length;const r=q.map((p,i)=>{const a=q[(i+N-2)%N],b=q[(i+2)%N];const nx=(b.y-a.y)*horario,ny=(a.x-b.x)*horario,l=Math.hypot(nx,ny)||1,v=rasgo*rr(.35,1.25);return new THREE.Vector2(p.x+nx/l*v,p.y+ny/l*v)});const t=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(r),{depth:e*.7,bevelEnabled:false}),mat(C.papel));t.position.z=-e*.72;t.castShadow=t.receiveShadow=true;g.add(t)}
g.position.z=z;return g}
const ret=(w,h,r=.05,x=0,y=0)=>F(s=>{const a=x-w/2,b=y-h/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);s.lineTo(a+w,b+h-r);s.quadraticCurveTo(a+w,b+h,a+w-r,b+h);s.lineTo(a+r,b+h);s.quadraticCurveTo(a,b+h,a,b+h-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b)});
const circ=(r,x=0,y=0,ry=r)=>F(s=>{s.absellipse(x,y,r,ry,0,Math.PI*2)});
const G=(pai,x=0,y=0,z=0,...fs)=>{const g=new THREE.Group();g.position.set(x,y,z);fs.forEach(f=>g.add(f));pai&&pai.add(g);return g};
const latao=new THREE.MeshStandardMaterial({color:'#C99A3B',roughness:.35,metalness:.55});
const colchete=(r=.075)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,12),latao);m.scale.z=.55;m.castShadow=true;return m};
const fioM=new THREE.MeshStandardMaterial({color:'#4a3a34',roughness:1});
const fio=(x,y,h=14)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,h,6),fioM);m.position.set(x,y+h/2,.02);return m};
function escrito(txt,w,h,fs,cor,img){const c=document.createElement('canvas');c.width=w*150;c.height=h*150;const g=c.getContext('2d');g.fillStyle=cor;g.font=`${fs*150}px Peg`;g.textAlign='center';g.textBaseline='middle';txt&&txt.forEach((l,i)=>g.fillText(l,c.width/2,c.height/2+(i-(txt.length-1)/2)*fs*150*.86));if(img)g.drawImage(img,0,0,c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:1}));m.receiveShadow=true;m.position.z=.068;return m}

export let quadro;
async function monta(logoURL){
 const logo=new Image();logo.src=logoURL;await logo.decode();
 // ---- fundo
 const plano=(w,h,cor,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat(cor));m.receiveShadow=true;m.position.z=z;cena.add(m);const uv=m.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w,uv.getY(i)*h);return m};
 plano(18,26,C.ceu,0);
 const noite=peca(F(s=>{s.moveTo(-8,-6);for(let x=-8;x<8;x+=1.6)s.quadraticCurveTo(x+.8,-6.7,x+1.6,-6);s.lineTo(8,15);s.lineTo(-8,15);s.lineTo(-8,-6)}),C.noite,{rasgo:.09,z:.22});cena.add(noite);
 const nuv=(w)=>peca(F(s=>{s.moveTo(-w,-.25*w);s.bezierCurveTo(-w*1.35,.1*w,-w*.85,.4*w,-w*.55,.25*w);s.bezierCurveTo(-w*.4,.7*w,w*.25,.72*w,w*.38,.3*w);s.bezierCurveTo(w*.75,.5*w,w*1.3,.15*w,w,-.25*w);s.lineTo(-w,-.25*w)}),C.nuvem,{rasgo:.07,irr:.03});
 const nuvens=[[-3.4,7.9,.95,.45],[.3,7.3,.6,.5],[4.1,4.0,.62,.4]].map(([x,y,w,z])=>G(cena,x,y,z,nuv(w),fio(0,w*.4)));
 const raios=F(s=>{for(let i=0;i<28;i++){const r=i%2?1.02:1.3,a=i/28*Math.PI*2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath()});
 const solDisco=G(null,0,0,0,peca(raios,C.mostarda,{irr:.006}));const sol=G(cena,3.2,7.7,.6,solDisco,peca(circ(.86),'#EFC765',{z:.12}),fio(0,1));
 const lua=G(cena,-3.1,14,.6,peca(F(s=>{s.absarc(0,0,1,.75,Math.PI*2-.75,false);s.quadraticCurveTo(-.35,0,Math.cos(.75),Math.sin(.75))}),C.papel,{rasgo:.03}),fio(-.2,.85));
 const est=F(s=>{for(let i=0;i<10;i++){const r=i%2?.1:.24,a=i/10*Math.PI*2+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath()});
 const estrelas=[[-1.2,8.3],[.7,7.3],[2.5,8.4],[4.2,7.2],[-4.5,5.9]].map(([x,y])=>{const g=G(cena,x,14,.6,peca(est,C.mostarda,{irr:.004}),fio(0,.2));g.userData.y=y;return g});
 // ---- cidade (rolagem lenta)
 const cid=G(cena,0,0,.7),janelas=[];let x=-7;const cs=['#C9BBA6','#B5786A','#A9B3AA','#D8CBB4','#9A6A5E'];
 for(let i=0;x<16;i++){const w=rr(1.5,2.3),h=rr(5.6,7.9),b=G(cid,x+w/2,-3.4,(i%2)*.16);b.add(peca(ret(w,h,.04,0,h/2),cs[i%5],{irr:.02}));if(i%3==0)b.add(peca(F(s=>{s.moveTo(-w/2-.12,h);s.lineTo(0,h+.8);s.lineTo(w/2+.12,h);s.closePath()}),C.vinho,{z:.08}));else b.add(peca(ret(w+.2,.2,.03,0,h),C.vinho,{z:.08}));
  for(let a=0;a<2;a++)for(let c=1;c<h-4.4;c++){const X=(a-.5)*w*.46,Y=h-c*.95+.15;b.add(peca(ret(.36,.5,.02,X,Y),'#5E4640',{z:.055,e:.015,irr:.005}));if(R()<.6){const l=peca(ret(.36,.5,.02,X,Y),C.mostarda,{z:.075,e:.015,irr:.005});l.userData.t=rr(6.5,8);b.add(l);janelas.push(l)}}x+=w+rr(-.05,.18)}
 // ---- arvores
 const arv=G(cena,0,0,1.25);for(let X=-7;X<26;X+=rr(2.4,3.6)){const h=rr(1.4,2.1),g=G(arv,X,-2.9,rr(0,.12));g.add(peca(ret(.2,h+.6,.04,0,h/2),'#7A4A38',{irr:.01}));const k=R()<.5;g.add(peca(k?circ(rr(.8,1),0,h+.6,rr(.9,1.1)):F(s=>{s.moveTo(-.85,h-.2);s.quadraticCurveTo(-.5,h+1.4,0,h+2.2);s.quadraticCurveTo(.5,h+1.4,.85,h-.2);s.closePath()}),k?C.salvia:C.musgo,{z:.1,irr:.035,rasgo:.045}))}
 // ---- chao
 const faixa=(y,h,cor,z,ond,amp,L=34)=>peca(F(s=>{s.moveTo(-8,y);for(let X=-8;X<L;X+=ond)s.quadraticCurveTo(X+ond/2,y+amp*rr(.7,1.3),X+ond,y);s.lineTo(L+ond,y-h);s.lineTo(-8,y-h);s.closePath()}),cor,{z,irr:.02,rasgo:.05});
 cena.add(peca(ret(16,3.2,.02,0,-4.0),C.asfalto,{z:1.5,irr:.02,rasgo:.04}));
 const tracos=G(cena,0,-3.55,1.58);for(let X=-7;X<45;X+=2)tracos.add(peca(ret(.95,.13,.02,X,0),C.linho,{e:.02}));
 const f1=faixa(-4.35,3,C.salvia,2.9,2.4,.42,46),f2=faixa(-5.35,3,C.musgo,3.2,3.1,.5,52),f3=faixa(-6.45,6,C.vinho,3.5,3.9,.55,60);[f1,f2,f3].forEach(f=>cena.add(f));
 // ---- onibus
 const bus=G(cena,-.15,0,1.75);const jan=ret(4.5,2.75,.3,-1.35,1.25),jan2=ret(1.75,2.2,.25,2.72,1.5);
 const corpo=F(s=>{s.moveTo(-4.6,-1.7);s.lineTo(-4.6,2.5);s.quadraticCurveTo(-4.6,3.3,-3.8,3.3);s.lineTo(3.2,3.3);s.quadraticCurveTo(4.25,3.25,4.4,2.2);s.lineTo(4.65,.1);s.lineTo(4.65,-1.7);s.closePath()});
 bus.add(peca(corpo,'#E8D9B8',{z:0,irr:.004}));
 // encosto do banco e leitora
 bus.add(peca(ret(.5,2.6,.2,-3.05,.7),C.petroleo,{z:.1}));bus.add(peca(ret(2.1,.5,.2,-2.2,-.35),C.petroleo,{z:.12}));
 const lei=G(bus,-2.15,.2,.2);lei.scale.set(.95,.95,1);
 const tronco=G(lei,0,0,0,peca(F(s=>{s.moveTo(-.72,-.6);s.quadraticCurveTo(-.85,.75,-.3,1.12);s.lineTo(.22,1.12);s.quadraticCurveTo(.68,.8,.62,-.6);s.closePath()}),C.tijolo,{z:.05}));
 const cab=G(tronco,-.02,1.08,.12);
 cab.add(peca(ret(.3,.5,.08,0,.05),C.pele,{z:-.06}));
 cab.add(peca(circ(.36,-.55,1.08),C.cabelo,{z:-.05}));
 cab.add(peca(F(s=>{s.moveTo(-.42,.32);s.quadraticCurveTo(-.6,1.15,.05,1.28);s.quadraticCurveTo(.56,1.22,.55,.82);s.lineTo(.74,.6);s.quadraticCurveTo(.72,.5,.55,.5);s.quadraticCurveTo(.56,.18,.2,.13);s.quadraticCurveTo(-.2,.1,-.42,.32)}),C.pele,{z:0,irr:.004}));
 cab.add(peca(F(s=>{s.moveTo(-.45,.3);s.quadraticCurveTo(-.86,1.0,-.35,1.38);s.quadraticCurveTo(.25,1.62,.6,1.1);s.quadraticCurveTo(.2,1.2,-.02,.92);s.quadraticCurveTo(-.05,.6,-.2,.5);s.quadraticCurveTo(-.3,.2,-.45,.3)}),C.cabelo,{z:.06,irr:.006}));
 cab.add(peca(circ(.13,.3,.4),'#D9775F',{z:.055,e:.01,irr:.002}));
 const olhoB=G(cab,.34,.72,.06,peca(F(s=>{s.moveTo(-.13,.03);s.quadraticCurveTo(0,-.09,.13,.03);s.lineTo(.12,.06);s.quadraticCurveTo(0,-.03,-.12,.06);s.closePath()}),C.cabelo,{e:.012,irr:0}));
 const olhoA=G(cab,.34,.76,.06,peca(circ(.17,0,0,.2),C.papel,{e:.012,irr:.002}),peca(circ(.075,.04,-.01),C.cabelo,{e:.012,z:.025,irr:0}));
 const sobr=G(cab,.34,.98,.06,peca(ret(.28,.055,.02),C.cabelo,{e:.012,irr:.003}));
 const bocaF=G(cab,.42,.34,.075,peca(ret(.17,.035,.012),C.vinho,{e:.01,irr:0})),bocaO=G(cab,.42,.31,.075,peca(circ(.075,0,0,.1),C.vinho,{e:.01,irr:0}));
 // livro (lado esquerdo e direito) e bracos com colchetes
 const livro=G(lei,1.42,.42,.3);
 const capaE=G(livro,0,0,0,peca(ret(.98,1.22,.05,-.5,0),C.petroleo,{irr:.006}),peca(ret(.88,1.08,.03,-.47,.02),C.papel,{z:.06,e:.05,irr:.004}));
 const capaD=G(livro,0,0,0,peca(ret(.98,1.22,.05,.5,0),C.petroleo,{irr:.006}),peca(ret(.88,1.08,.03,.47,.02),C.papel,{z:.06,e:.05,irr:.004}));
 for(const[g,s]of[[capaE,-1],[capaD,1]])for(let i=0;i<4;i++)g.add(peca(ret(i==3?.4:.6,.035,.01,s*.47-(i==3?.1:0),.3-i*.2),'#C9BFB0',{z:.125,e:.006,irr:0}));
 const folha=G(livro,0,0,.14,peca(ret(.86,1.04,.03,.46,.02),'#F4EFE4',{e:.012,irr:.004}));
 const braco=(px,py,z,cor)=>{const o=G(lei,px,py,z,peca(F(s=>{s.absellipse(0,0,.24,.24,Math.PI/2,Math.PI*1.5);s.lineTo(.85,-.18);s.absellipse(.85,0,.18,.18,-Math.PI/2,Math.PI/2);s.closePath()}),cor,{irr:.006}),(()=>{const c=colchete();c.position.z=.08;return c})());const a=G(o,.85,0,.07,peca(F(s=>{s.absellipse(0,0,.18,.18,Math.PI/2,Math.PI*1.5);s.lineTo(.72,-.13);s.lineTo(.72,.13);s.closePath()}),cor,{irr:.006}),peca(circ(.17,.84,0,.15),C.pele,{z:-.01,irr:.006}),(()=>{const c=colchete(.06);c.position.z=.08;return c})());return[o,a]};
 const[b1,a1]=braco(-.12,.72,.7,'#B9584A');
 // motorista
 const mot=G(bus,2.55,.35,.12,peca(F(s=>{s.moveTo(-.6,-.6);s.quadraticCurveTo(-.6,.8,0,.85);s.quadraticCurveTo(.55,.8,.55,-.6);s.closePath()}),C.petroleo,{z:0}));
 const motC=G(mot,0,.85,.1,peca(circ(.5,.05,.42),'#A9714F',{irr:.008}),peca(F(s=>{s.moveTo(-.55,.55);s.quadraticCurveTo(-.4,1.1,.1,1.08);s.quadraticCurveTo(.5,1.05,.55,.62);s.lineTo(.85,.52);s.lineTo(.8,.44);s.closePath()}),C.vinho,{z:.07}),peca(F(s=>{s.moveTo(.08,.26);s.quadraticCurveTo(.3,.4,.55,.24);s.quadraticCurveTo(.35,.12,.08,.26)}),'#6b4a3a',{z:.06,e:.02,irr:.004}),peca(circ(.05,.33,.45),C.cabelo,{z:.06,e:.012,irr:0}));
 // lataria com janelas vazadas
 const frente=G(bus,0,0,1.02);frente.add(peca(corpo,C.mostarda,{furos:[jan,jan2],irr:.012,e:.08}));
 const mold=(w,h,x,y,r)=>frente.add(peca(ret(w+.22,h+.22,r,x,y),C.papel,{furos:[ret(w-.04,h-.04,r-.05,x,y)],z:.1,e:.04,irr:.006}));mold(4.5,2.75,-1.35,1.25,.34);mold(1.75,2.2,2.72,1.5,.3);
 frente.add(peca(F(s=>{s.moveTo(-4.6,-.95);s.lineTo(4.66,-.95);s.lineTo(4.66,-.5);s.lineTo(-4.6,-.5);s.closePath()}),C.vinho,{z:.1,irr:.012}));
 frente.add(peca(circ(.2,4.35,-1.2),C.papel,{z:.12}));frente.add(peca(ret(1.1,.32,.06,3.35,3.0),C.vinho,{z:.1}));{const e=escrito(['sebo'],1.0,.36,.36,C.papel);e.position.set(3.35,3.0,.178);frente.add(e)}
 const rodas=[-2.7,2.7].map(X=>{const g=G(bus,X,-1.8,1.2);g.add(peca(circ(.92),C.cabelo,{irr:.014}));const r=G(g,0,0,.07,peca(circ(.5),C.linho,{irr:.01}));for(let i=0;i<4;i++){const q=peca(ret(.13,.3,.03,0,.27),C.ocre,{z:.06,e:.02});q.rotation.z=i*Math.PI/2;r.add(q)}const c=colchete(.12);c.position.z=.1;r.add(c);return r});
 // ---- pontos de onibus
 const placa=(ls,X,fs)=>{const g=G(cena,X,0,3.05);g.add(peca(ret(.17,5.9,.03,0,-1.6),C.vinho,{irr:.008}));g.add(peca(circ(1.12,0,1.75),C.papel,{z:.08,rasgo:0}));g.add(peca(circ(.99,0,1.75),C.petroleo,{z:.15,e:.03}));const e=escrito(ls,2,1.7,fs,C.papel);e.position.set(0,1.75,.2);g.add(e);const c=colchete(.07);c.position.set(0,2.62,.2);g.add(c);return g};
 const p1=placa(['seu','ponto'],0,.82),p2=placa(['ponto','final'],0,.82);
 // ---- bilhetes pendurados
 const bilh=(ls,w,h,fs)=>{const g=G(cena,0,14,1.35);g.add(peca(ret(w,h,.04),C.papel,{irr:.012,rasgo:.03}));g.add(escrito(ls,w,h,fs,C.vinho));[-1,1].forEach(s=>{g.add(fio(s*(w/2-.4),h/2-.18));const c=colchete(.06);c.position.set(s*(w/2-.4),h/2-.18,.07);g.add(c)});return g};
 const n1=bilh(['não leia no ônibus.'],7.6,1.75,1.32),n2=bilh(['você vai passar','do ponto.'],6.9,2.65,1.36);
 const marca=G(cena,0,-12,3.75,peca(ret(5.0,1.72,.05),C.papel,{rasgo:.03}),escrito(null,4.3,4.3*94/301,1,C.vinho,logo));

 // ---- tempo
 const vel=t=>4.1*(pv(t,-1,-.5)-pv(t,2.1,3.2)+pv(t,4.5,5.3)*1.6-pv(t,7.8,9.1)*1.6);const ac=[0];const dt=1/240;for(let i=1;i<=240*13;i++)ac.push(ac[i-1]+vel(i*dt)*dt);const S=t=>ac[Math.round(cl(t,0,13)*240)];
 const X1=3.75+S(3.25),X2=3.75+S(9.15);
 quadro=(t0,passo)=>{const t=passo?Math.floor(t0*12+1e-6)/12:t0,k=Math.floor(t0*12+1e-6);
  let js=k*7919+13;const j=a=>{if(!passo)return 0;js=(js*16807)%2147483647;return(js/2147483647-.5)*2*a};
  const s=S(t),v=vel(t)/4.1,nt=pv(t,5.2,6.9);
  cid.position.x=-s*.22;arv.position.x=-s*.55;tracos.position.x=-s;f1.position.x=-s*1.08;f2.position.x=-s*1.22;f3.position.x=-s*1.4;
  p1.position.x=X1-s;p2.position.x=X2-s;p1.visible=Math.abs(p1.position.x)<9;p2.visible=Math.abs(p2.position.x)<9;p1.rotation.z=j(.004);p2.rotation.z=j(.004);
  noite.position.y=18-18*nt+j(.012);
  nuvens.forEach((n,i)=>{n.position.y=[7.9,7.3,4.0][i]+pv(t,5+i*.15,6.3+i*.15)*9;n.rotation.z=Math.sin(t*1.5+i*2)*.03*(.4+v)+j(.006)});
  sol.position.y=7.7-pv(t,4.9,6.4)*12;sol.position.x=3.2+pv(t,4.9,6.4)*1.2;solDisco.rotation.z=t*.35+j(.01);
  lua.position.y=14-6.4*mola(t,6.5);lua.rotation.z=Math.sin(t*1.7)*.05+j(.006);estrelas.forEach((e,i)=>{e.position.y=14-(14-e.userData.y)*mola(t,6.7+i*.13);e.rotation.z=Math.sin(t*2+i)*.09+j(.02)});
  janelas.forEach(l=>l.visible=t>l.userData.t);
  const freia=pv(t,2.5,3.1)-pv(t,3.15,3.5)+pv(t,8.4,9)-pv(t,9.05,9.45),sai=pv(t,4.5,4.8)-pv(t,4.9,5.4);
  const susto=t>9.75;const pulo=susto?Math.max(0,Math.sin((t-9.75)/.34*Math.PI))*(t<10.09?1:0):0;
  bus.position.y=-.95+Math.abs(Math.sin(t*7.2))*.055*v+pulo*.12+j(.006);bus.rotation.z=-freia*.022+sai*.02+Math.sin(t*5)*.004*v+j(.0015);rodas.forEach(r=>r.rotation.z=-s/.92+j(.01));
  // leitora
  const vira=(a)=>pv(t,a,a+.55);const pag=[1.0,3.55,6.0,7.6].map(vira).find(x=>x>0&&x<1)??0;folha.visible=pag>0;folha.rotation.y=-pag*Math.PI;folha.position.z=.15+Math.sin(pag*Math.PI)*.02;
  const ol=susto?1:0;const lev=susto?mola(t,9.75,.5):0;tronco.rotation.z=-.05-freia*.05+sai*.04+lev*.06+j(.004);cab.rotation.z=-.2+Math.sin(t*2.2)*.03*(1-lev)+lev*.26+j(.008);
  olhoA.visible=!!ol;olhoB.visible=!ol;bocaO.visible=!!ol;bocaF.visible=!ol;sobr.position.y=.93+lev*.17;sobr.rotation.z=lev*.12;
  const treme=Math.sin(t*2.2)*.012;livro.position.y=.42+treme+Math.abs(Math.sin(t*7.2+.6))*.02*v-lev*.2;livro.rotation.z=.05-lev*.1+j(.004);capaE.rotation.y=.24;capaD.rotation.y=-.24;
  const M=Math.sin(pag*Math.PI);b1.rotation.z=-1.22+M*.36+treme-lev*.08+j(.006);a1.rotation.z=1.2+M*.3+j(.006);
  motC.rotation.z=Math.sin(t*1.9)*.04+freia*.05+(susto?.0:0)+j(.006);
  // bilhetes
  const bal=(g,a)=>{if(t<a){g.rotation.z=0;return}g.rotation.z=Math.sin((t-a)*3.2)*.05*Math.exp(-(t-a)*.55)+Math.sin(t*1.4)*.006+j(.003)};
  n1.position.y=14-8.75*mola(t,.25)+pv(t,4.5,5.2)*9;bal(n1,.25);n1.position.x=0;n2.position.y=14-9.1*mola(t,10.0);bal(n2,10);
  marca.position.y=-12+pv(t,10.9,11.5)*7.35;marca.rotation.z=-.025+j(.002);
  const l=1-nt*.17;luzes.forEach(q=>{q.intensity=Math.PI*.7/5*l;q.color.set('#fff3e0').lerp(new THREE.Color('#ffe2c4'),nt)});amb.intensity=Math.PI*(.62-nt*.05);
  cam.position.x=Math.sin(t*.45)*.9;cam.position.y=.3;cam.lookAt(0,0,1);ren.render(cena,cam)}
}
window.pronto=async(logo)=>{await document.fonts.load('100px Peg');await monta(logo);return true};
window.quadro=(t,p)=>{quadro(t,p);return ren.domElement.toDataURL('image/jpeg',.94)};
