import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import LETRAS from './letras.json';
import {criaBichos} from './bichos.js';
const C={vinho:'#4C1B17',papel:'#F7F3EA',linho:'#E3DACB',mostarda:'#E3B23C',ocre:'#8F6200',areia:'#CDBBA2',taupe:'#A58A76',barro:'#7D5648',tijolo:'#A8483A',petroleo:'#33545C',pele:'#C98F6B',cabelo:'#2E1A17',noite:'#3A1613',asfalto:'#5F4238',vinhoM:'#6B2E27'};
let sem=7;const R=()=>{sem=(sem*16807)%2147483647;return sem/2147483647},rr=(a,b)=>a+(b-a)*R();
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ea=x=>{x=cl(x);return x*x*(3-2*x)},pv=(t,a,b)=>ea((t-a)/(b-a));
const mola=(t,a,d=.9)=>{const x=(t-a)/d;return x<=0?0:x>=2.2?1:1-Math.exp(-4.2*x)*Math.cos(8*x)};


const W=1080,H=1350,AM=+(window.AM||16);
const ren=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});ren.setSize(W,H);document.body.appendChild(ren.domElement);
const cena=new THREE.Scene();const FOV=24,FOCO=2.7,DIST=13.5/2/Math.tan(FOV/2*Math.PI/180),PPU=100;
const cam=new THREE.PerspectiveCamera(FOV,W/H,5,120);
const LS=1792,mapa=new THREE.WebGLRenderTarget(LS,LS,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});mapa.depthTexture=new THREE.DepthTexture(LS,LS,THREE.FloatType);
const lc=new THREE.OrthographicCamera(-8.5,8.5,11.5,-11.5,1,60),mProf=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide});
const U={sm:{value:mapa.depthTexture},lm:{value:new THREE.Matrix4()},ld:{value:new THREE.Vector3()},lcor:{value:new THREE.Color()},amb:{value:new THREE.Color()},gp:{value:new THREE.Vector3(0,3.2,4.4)},gc:{value:new THREE.Color()},sem:{value:0}};
const VM='varying vec2 u;varying vec3 n,p;varying vec4 s;uniform mat4 lm;uniform vec3 ld;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=mat3(modelMatrix)*normal;n=n/max(length(n),1e-6);s=lm*vec4(p+n*.02+ld*.03,1.);gl_Position=projectionMatrix*viewMatrix*w;}';
const FM=`uniform sampler2D sm,pap;uniform vec3 ld,lcor,amb,gp,gc,cor,emi;uniform float rel,sem;varying vec2 u;varying vec3 n,p;varying vec4 s;
#ifdef IMG
uniform sampler2D img;
#endif
float h(vec2 q){return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));}
void main(){vec3 N=length(n)>1e-4?normalize(n):vec3(0.,0.,1.);if(!gl_FrontFacing)N=-N;vec4 P=texture2D(pap,u*.21);N=normalize(N+vec3((P.rg-.5)*rel*abs(N.z),0.));
vec3 a=cor*(.86+.2*P.b);float al=1.;
#ifdef IMG
vec4 I=texture2D(img,u);a=I.rgb;al=I.a;if(al<.02)discard;
#endif
float g=h(gl_FragCoord.xy+sem*vec2(5.588,3.37))*6.2832;vec3 c=s.xyz*.5+.5;c.xy+=vec2(cos(g),sin(g))*(4./1792.);float z=texture2D(sm,c.xy).r;float v=z<c.z-.0013?0.:1.;
vec3 L=lcor*max(0.,dot(N,ld))*v+amb*(.72+.28*N.y);vec3 d=gp-p;float q=dot(d,d);L+=gc*max(0.,.25+.75*dot(N,d*inversesqrt(q)))/(1.+q*.075)*smoothstep(5.2,3.6,p.z);
gl_FragColor=vec4(a*L+emi*a,al);}`;
const alvo=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType}),soma=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,depthBuffer:false});
const tela=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mSoma=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'uniform sampler2D a;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(a,u).rgb*k,1.);}',uniforms:{a:{value:alvo.texture},k:{value:1}},blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false});
const mFim=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:`uniform sampler2D a;varying vec2 u;void main(){vec3 c=texture2D(a,u).rgb;vec2 d=(u-.5)*vec2(.9,1.);c*=1.-.62*dot(d,d);c=c/(1.+max(vec3(0.),c-.82)*.6);c=mix(c*12.92,1.055*pow(max(c,vec3(.0031)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`,uniforms:{a:{value:soma.texture}},depthTest:false});
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=i/b|0}return r};
const NK=Math.round(AM*.5),am=[...Array(AM).keys()].map(i=>{const key=i<NK,k=key?i:i-NK,n=key?NK:AM-NK;const a=(k*2.39996),r=Math.sqrt((k+.5)/n);let d;if(key)d=new THREE.Vector3(-.78+Math.cos(a)*r*.12,.98+Math.sin(a)*r*.12,.98).normalize();else{const s=r*.93;d=new THREE.Vector3(Math.cos(a)*s,Math.sin(a)*s+.1,Math.sqrt(1-s*s)).normalize()}return{key,d,n,jx:hal(i+1,2)-.5,jy:hal(i+1,3)-.5,lx:Math.cos(a*1.7)*Math.sqrt(hal(i+1,5)),ly:Math.sin(a*1.7)*Math.sqrt(hal(i+1,5))}});
let prontoM=false;const troca=()=>{prontoM=true;const mp=new Map();cena.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(!m.isMeshStandardMaterial)return;if(!mp.has(m)){const img=m.map&&m.map!==tex?m.map:null;mp.set(m,new THREE.ShaderMaterial({vertexShader:VM,fragmentShader:FM,defines:img?{IMG:1}:{},side:THREE.DoubleSide,transparent:!!m.transparent,uniforms:{...U,pap:{value:relevo},cor:{value:m.color},emi:{value:m.emi||new THREE.Color(m.metalness>.3?'#2a1c08':0)},rel:{value:m.rel??1.15},...(img?{img:{value:img}}:{})}}))}o.material=mp.get(m);o.userData.transp=!!m.transparent})};
let PX=0,PY=0;function pinta(cx,cy,kKey,kDome,cKey,cDome,ab,amb,glow,gp){if(!prontoM)troca();U.amb.value.copy(amb);U.gc.value.copy(glow);U.gp.value.copy(gp);const semS=[];cena.traverse(o=>{if(o.isMesh&&(o.userData.transp||!o.castShadow)&&o.visible)semS.push(o)});
 ren.setRenderTarget(soma);ren.setClearColor(0,1);ren.clear();am.forEach((s,i)=>{lc.position.copy(s.d).multiplyScalar(30).add(new THREE.Vector3(0,0,2.5));lc.up.set(0,1,0);lc.lookAt(0,0,2.5);lc.updateMatrixWorld();
  semS.forEach(o=>o.visible=false);cena.overrideMaterial=mProf;ren.setRenderTarget(mapa);ren.clear();ren.render(cena,lc);cena.overrideMaterial=null;semS.forEach(o=>o.visible=true);
  U.lm.value.multiplyMatrices(lc.projectionMatrix,lc.matrixWorldInverse);U.ld.value.copy(s.d);U.sem.value=i*7;U.lcor.value.copy(s.key?cKey:cDome).multiplyScalar(AM/s.n*(s.key?kKey/s.d.z:kDome));
  const x=cx+s.lx*ab,y=cy+s.ly*ab;const k=1-PX,pp=PPU/k;cam.position.set(x,y+PY,DIST*k+FOCO);cam.setViewOffset(W,H,-x*pp+s.jx,y*pp+s.jy,W,H);ren.setRenderTarget(alvo);ren.setClearColor('#1c0b09',1);ren.clear();ren.render(cena,cam);
  quad.material=mSoma;mSoma.uniforms.k.value=1/AM;ren.autoClear=false;ren.setRenderTarget(soma);ren.render(quad,tela);ren.autoClear=true});
 ren.setRenderTarget(null);quad.material=mFim;ren.render(quad,tela)}

// queda macia: passa so um pouco do lugar
const pousa=(t,a,d=1)=>{const x=(t-a)/d;return x<=0?0:x>=2?1:1-Math.exp(-5.2*x)*Math.cos(5*x)*(1-x/2)};
// papel com relevo: polpa em varias escalas + fibras curtas prensadas
const T=1024,alt=new Float32Array(T*T);{for(const[n,p]of[[8,.22],[32,.2],[96,.26],[256,.3],[512,.24]]){const a=Float32Array.from({length:n*n},R);for(let y=0;y<T;y++){const w=y/T*n,j=w|0,h=ea(w-j);for(let x=0;x<T;x++){const u=x/T*n,i=u|0,f=ea(u-i),q=(p,o)=>a[(o%n)*n+p%n];alt[y*T+x]+=p*((q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h)}}}
for(let k=0;k<1500;k++){let x=R()*T,y=R()*T,a=R()*6.28;const s=rr(-.07,.09),L=rr(10,34);for(let i=0;i<L;i++){a+=rr(-.16,.16);x+=Math.cos(a);y+=Math.sin(a);const X=(x|0)+T&T-1,Y=(y|0)+T&T-1;alt[Y*T+X]+=s;alt[Y*T+(X+1&T-1)]+=s*.5}}}
const tex=new THREE.Texture();const relevo=(()=>{const d=new Uint8Array(T*T*4);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const q=(a,b)=>alt[((b+T)%T)*T+(a+T)%T],i=y*T+x;d[i*4]=cl(128+(q(x-1,y)-q(x+1,y))*330,0,255);d[i*4+1]=cl(128+(q(x,y-1)-q(x,y+1))*330,0,255);d[i*4+2]=cl(alt[i]*205,0,255);d[i*4+3]=255}const t=new THREE.DataTexture(d,T,T);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapNearestFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
const mats={};const mat=c=>mats[c]??=new THREE.MeshStandardMaterial({color:c,roughness:.97,map:tex,side:THREE.DoubleSide});
const F=f=>{const s=new THREE.Shape();f(s);return s};
function pontos(s,passo=.1){const c=s.getSpacedPoints(Math.max(12,Math.round(s.getLength()/passo)));if(c[0].distanceTo(c[c.length-1])<1e-3)c.pop();return c}
function mexe(ps,amp){const n=ps.length,o=Array.from({length:Math.max(4,Math.round(n/5))},()=>rr(-1,1));return ps.map((p,i)=>{const a=ps[(i+n-1)%n],b=ps[(i+1)%n];let nx=b.y-a.y,ny=a.x-b.x;const l=Math.hypot(nx,ny)||1;const u=i/n*o.length,k=u|0,f=ea(u-k);const v=(o[k%o.length]*(1-f)+o[(k+1)%o.length]*f)*amp;return new THREE.Vector2(p.x+nx/l*v,p.y+ny/l*v)})}
function peca(s,cor,{z=0,e=.085,irr=.006,rasgo=0,dupla=0,furos=[],reto=false}={}){const g=new THREE.Group();const ps=reto?s.getPoints(10):mexe(pontos(s),irr);const sh=new THREE.Shape(ps);furos.forEach(f=>sh.holes.push(new THREE.Path(mexe(pontos(f),irr*.5))));
const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:e,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1}),mat(cor));m.castShadow=m.receiveShadow=true;g.add(m);
if(rasgo){const horario=THREE.ShapeUtils.isClockWise(ps)?-1:1;const n=ps.length;const q=pontos(new THREE.Shape(ps),.07);const N=q.length;const r=q.map((p,i)=>{const a=q[(i+N-2)%N],b=q[(i+2)%N];const nx=(b.y-a.y)*horario,ny=(a.x-b.x)*horario,l=Math.hypot(nx,ny)||1,v=rasgo*rr(.35,1.25);return new THREE.Vector2(p.x+nx/l*v,p.y+ny/l*v)});const t=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(r),{depth:e*.7,bevelEnabled:false}),mat(C.papel));t.position.z=-e*.72;t.castShadow=t.receiveShadow=true;g.add(t)}
g.position.z=z;return g}
const ret=(w,h,r=.05,x=0,y=0)=>F(s=>{const a=x-w/2,b=y-h/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);s.lineTo(a+w,b+h-r);s.quadraticCurveTo(a+w,b+h,a+w-r,b+h);s.lineTo(a+r,b+h);s.quadraticCurveTo(a,b+h,a,b+h-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b)});
const circ=(r,x=0,y=0,ry=r)=>F(s=>{s.absellipse(x,y,r,ry,0,Math.PI*2)});
const G=(pai,x=0,y=0,z=0,...fs)=>{const g=new THREE.Group();g.position.set(x,y,z);fs.forEach(f=>g.add(f));pai&&pai.add(g);return g};
const latao=new THREE.MeshStandardMaterial({color:'#C99A3B',roughness:.35,metalness:.55});
const colchete=(r=.075)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,12),latao);m.scale.z=.55;m.castShadow=true;return m};
const fioM=new THREE.MeshStandardMaterial({color:'#4a3a34',roughness:1});
const fio=(x,y,h=14)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,h,6),fioM);m.position.set(x,y+h/2,.02);return m};
function escrito(txt,w,h,fs,cor,img){const c=document.createElement('canvas');c.width=w*150;c.height=h*150;const g=c.getContext('2d');g.fillStyle=cor;g.font=`${fs*150}px Peg`;g.textAlign='center';g.textBaseline='middle';txt&&txt.forEach((l,i)=>g.fillText(l,c.width/2,c.height/2+(i-(txt.length-1)/2)*fs*150*.86));if(img)g.drawImage(img,0,0,c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:1}));m.receiveShadow=true;m.position.z=.112;return m}


// folha com dobra no meio e pontas levantadas
const gFolha=(()=>{const nu=9,nv=2,p=[],uv=[],ix=[];for(let i=0;i<=nu;i++)for(let j=-nv;j<=nv;j++){const u=i/nu,w=Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),.85)*.27*(1+.07*Math.sin(u*28)),v=j/nv;p.push(v*w,u,Math.abs(v)*w*.75+u*u*.16);uv.push(v*w+u,u)}const m=2*nv+1;for(let i=0;i<nu;i++)for(let j=0;j<m-1;j++){const a=i*m+j;ix.push(a,a+1,a+m,a+1,a+m+1,a+m)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g})();
const mF={};const folhinha=(cor,s)=>{const m=new THREE.Mesh(gFolha,mF[cor]??=Object.assign(mat(cor).clone(),{rel:.35,map:tex}));m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;return m};
// galho: fita que afina ao longo de uma curva
function galho(pts,w0,w1){const c=new THREE.CatmullRomCurve3(pts.map(([x,y])=>new THREE.Vector3(x,y,0))),n=26,E=[],D=[];for(let i=0;i<=n;i++){const u=i/n,p=c.getPoint(u),t=c.getTangent(u),w=(w0*(1-u)+w1*u)*(1+.06*Math.sin(u*17));E.push(new THREE.Vector2(p.x-t.y*w,p.y+t.x*w));D.push(new THREE.Vector2(p.x+t.y*w,p.y-t.x*w))}return new THREE.Shape(E.concat(D.reverse()))}// ================= pecas comuns =================
const fecha=(...c)=>F(s=>{c.forEach(([o,...a])=>s[{M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo'}[o]](...a));s.closePath()});
const P=(pai,forma,cor,op={},x=0,y=0,rot=0)=>{const g=peca(forma,cor,op);g.position.x=x;g.position.y=y;g.rotation.z=rot;pai.add(g);return g};
const parede=(a,b,c,cx=.5,cy=.45)=>{const k=document.createElement('canvas');k.width=432;k.height=540;const g=k.getContext('2d'),q=g.createRadialGradient(432*cx,540*cy,20,432*cx,540*cy,430);q.addColorStop(0,a);q.addColorStop(.55,b);q.addColorStop(1,c);g.fillStyle=q;g.fillRect(0,0,432,540);const m=peca(ret(17,20,.02),b,{z:-1.3,e:.1,irr:0});cena.add(m);return m};
// palavras recortadas; os fios so na primeira linha
const palavra=(txt,fs,cor)=>{const g=new THREE.Group(),k=fs/1000;let w=0;for(const c of txt)w+=LETRAS[c].a*k;let px=-w/2,tx=0,ty=-9;const m=mat(cor);for(const c of txt){const sp=new THREE.ShapePath();for(const[o,...a]of LETRAS[c].c){const X=i=>a[i]*k+px,Y=i=>a[i]*k;if(o=='M')sp.moveTo(X(0),Y(1));else if(o=='L')sp.lineTo(X(0),Y(1));else if(o=='Q')sp.quadraticCurveTo(X(0),Y(1),X(2),Y(3))}
 const e=new THREE.Mesh(new THREE.ExtrudeGeometry(sp.toShapes(false),{depth:.075,bevelEnabled:true,bevelSize:.012,bevelThickness:.006,bevelSegments:1,curveSegments:8}),m);e.castShadow=e.receiveShadow=true;g.add(e);const p=e.geometry.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i)-Math.abs(X)*.6;if(Y>ty){ty=Y;tx=X}}px+=LETRAS[c].a*k}g.userData={w,tx,ty:ty+Math.abs(tx)*.6};return g};
const perfil=(gs)=>{const o={};gs.forEach(g=>g.children.forEach(e=>{const p=e.geometry.attributes.position;if(e.geometry.type!='ExtrudeGeometry')return;for(let i=0;i<p.count;i++){const b=Math.round((p.getX(i)+g.position.x)/.12),y=p.getY(i);for(let q=b-1;q<=b+1;q++){const v=o[q]??=[9,-9];v[0]=Math.min(v[0],y);v[1]=Math.max(v[1],y)}}}));return o};
const frase=(linhas,{y=5,fs=2,lh=.6,cor=C.papel,z=-.92,x=0,rot=-.025,fios=true,pai=cena,max=9,folga=.1}={})=>{const G0=G(pai,x,y,z);G0.rotation.z=rot;let Y=0,ant=null;linhas.forEach((l,n)=>{const t=(l.t||l).split(' ');let f=l.fs||fs,gs,tot;for(let v=0;v<2;v++){gs=t.map(p=>palavra(p,f,l.cor||cor));tot=gs.reduce((a,g)=>a+g.userData.w,0)+.25*f*(t.length-1);if(tot<=max)break;f*=max/tot}
 let X=-tot/2+(l.x||0);gs.forEach(g=>{g.position.x=X+g.userData.w/2;X+=g.userData.w+.25*f});const pf=perfil(gs);if(ant){Y-=lh*f;for(const b in pf)if(ant[b])Y=Math.min(Y,ant[b][0]-pf[b][1]-folga)}
 gs.forEach((g,i)=>{g.position.y=Y;g.position.z=z<-1?0:(i%2)*.05;if(fios&&n==0)g.add(fio(g.userData.tx,g.userData.ty-.05));G0.add(g)});ant={...(ant||{})};for(const b in pf)ant[b]=[pf[b][0]+Y,0]});return G0};
// em fundo claro as palavras ficam rentes a parede: sombra curta, para nao atrapalhar a leitura
const RENTE=-1.165;
// texto pequeno impresso (Hanken)
const letra=(ls,w,h,fs,cor,{z=.112,x=0,y=0,pai,peso=400,al='center',fonte='Hank',lh=1.32}={})=>{const c=document.createElement('canvas'),q=180;c.width=w*q;c.height=h*q;const g=c.getContext('2d');g.fillStyle=cor;g.font=`${peso} ${fs*q}px ${fonte}`;g.textAlign=al;g.textBaseline='middle';ls.forEach((l,i)=>{const a=[l,al=='left'?4:c.width/2,c.height/2+(i-(ls.length-1)/2)*fs*q*lh];g.fillText(...a);if(fonte=='Peg'){g.strokeStyle=cor;g.lineWidth=.016*q;g.strokeText(...a)}});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true}));m.position.set(x,y,z);m.receiveShadow=true;pai.add(m);return m};
const onda=(y,h,cor,z,passo,amp,x0=-8)=>cena.add(peca(F(s=>{s.moveTo(x0,y);for(let X=x0;X<9;X+=passo)s.quadraticCurveTo(X+passo/2,y+amp*rr(1.4,2.2),X+passo,y);s.lineTo(10,y-h);s.lineTo(x0,y-h);s.closePath()}),cor,{z,irr:.004}));
const mesa=(y,cor,cor2,z=1.2)=>{cena.add(peca(ret(17,9,.02,0,y-4.5),cor,{z,irr:.004}));cena.add(peca(ret(17,.34,.02,0,y-.12),cor2,{z:z+.12,irr:.004}))};
const xicara=(pai,x,y,z,s,c1,c2,vapor=true)=>{const g=G(pai,x,y,z);g.scale.set(s,s,1);P(g,F(q=>q.absellipse(0,0,1.25,.24,0,Math.PI*2)),c2,{z:0},0,-.98);P(g,circ(.46),c1,{z:.05,furos:[circ(.27)]},.93,-.15);P(g,fecha(['M',-.9,.5],['L',.9,.5],['C',.95,-.5,.55,-.98,.35,-.98],['L',-.35,-.98],['C',-.55,-.98,-.95,-.5,-.9,.5]),c1,{z:.18});P(g,F(q=>q.absellipse(0,0,.9,.17,0,Math.PI*2)),c2,{z:.3},0,.5);P(g,F(q=>q.absellipse(0,0,.74,.11,0,Math.PI*2)),C.cabelo,{z:.42,e:.02},0,.49);
 if(vapor)[[-.28,0],[.25,.25]].forEach(([a,b])=>P(g,galho([[a,.85+b],[a+.2,1.25+b],[a-.12,1.65+b],[a+.1,2.05+b]],.07,.02),C.papel,{z:.1,e:.04}));return g};
const estrela=(r,n=5,k=.42)=>F(s=>{for(let i=0;i<n*2;i++){const q=i%2?r*k:r,a=i/(n*2)*Math.PI*2+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath()});
const gota=(r)=>fecha(['M',0,r*1.7],['C',r*.35,r*.9,r,r*.45,r,-.05*r],['C',r,-r*1.25,-r,-r*1.25,-r,-.05*r],['C',-r,r*.45,-r*.35,r*.9,0,r*1.7]);
// boneco de frente, com colchetes nas juntas
function boneco(pai,x,y,z,s,o){const g=G(pai,x,y,z);g.scale.set(s,s,1);const D=G(g);
 P(D,fecha(['M',-1.3,-3.2],['L',-1.36,-.75],['Q',-1.3,-.1,-.5,.06],['L',.5,.06],['Q',1.3,-.1,1.36,-.75],['L',1.3,-3.2]),o.roupa,{z:0});
 if(o.gola)P(D,fecha(['M',-.55,.1],['Q',0,-.55,.55,.1],['L',.38,.16],['Q',0,-.22,-.38,.16]),o.gola,{z:.12,e:.04});
 P(D,ret(.56,.75,.12,0,.2),o.sombra||o.pele,{z:.06});
 const cb=G(D,0,1.42,.2);cb.rotation.z=o.inc||0;const R=o.cabelo;
 if(o.pent=='coque'){P(cb,circ(.46),R,{z:-.12},0,1.36);P(cb,F(q=>q.absellipse(0,.1,1.08,1.14,0,Math.PI*2)),R,{z:-.06})}
 if(o.pent=='longo')P(cb,fecha(['M',-1.1,-1.35],['C',-1.45,.2,-1.2,1.35,0,1.36],['C',1.2,1.35,1.45,.2,1.1,-1.35],['Q',0,-1.05,-1.1,-1.35]),R,{z:-.12});
 if(o.pent=='cachos')[[-.95,.1],[-.98,.62],[-.62,1.05],[-.05,1.22],[.55,1.08],[.95,.65],[.97,.1],[-.85,-.35],[.87,-.35]].forEach(([a,b],i)=>P(cb,circ(.46),R,{z:-.12+(i%2)*.05},a,b));
 [-1,1].forEach(k=>P(cb,circ(.17),o.pele,{z:.0},k*.93,-.05));
 P(cb,F(q=>q.absellipse(0,0,.93,1.06,0,Math.PI*2)),o.pele,{z:.06,irr:.004});
 if(o.pent=='coque')P(cb,fecha(['M',-.98,.1],['C',-1.0,1.35,1.0,1.35,.98,.1],['C',.8,.62,.45,.72,.1,.74],['C',-.3,.72,-.8,.6,-.98,.1]),R,{z:.17});
 if(o.pent=='longo')P(cb,fecha(['M',-1.0,-.25],['C',-1.15,1.3,1.15,1.3,1.0,-.25],['C',.85,.45,.4,.6,-.25,.78],['C',-.6,.55,-.85,.3,-1.0,-.25]),R,{z:.17});
 if(o.pent=='cachos')[[-.6,.78],[-.2,.95],[.25,.93],[.63,.76]].forEach(([a,b],i)=>P(cb,circ(.3),R,{z:.17+(i%2)*.04},a,b));
 if(o.pent=='curto')P(cb,fecha(['M',-.98,.15],['C',-1.2,1.0,-.6,1.42,.1,1.32],['C',.9,1.35,1.12,.75,.98,.15],['C',.9,.5,.75,.66,.55,.62],['C',.2,.78,-.35,.55,-.62,.62],['C',-.8,.6,-.92,.4,-.98,.15]),R,{z:.17});
 if(o.barba)P(cb,fecha(['M',-.92,-.05],['C',-1.0,-1.35,1.0,-1.35,.92,-.05],['C',.75,-.35,.45,-.32,0,-.3],['C',-.45,-.32,-.75,-.35,-.92,-.05]),R,{z:.16});
 const zr=.18,ol=o.olho,dx=.38;
 [-1,1].forEach(k=>{const e=G(cb,k*dx,.12,zr);
  if(ol=='fechado')P(e,fecha(['M',-.21,.06],['Q',0,-.17,.21,.06],['L',.2,.12],['Q',0,-.07,-.2,.12]),C.cabelo,{e:.015,irr:0});
  else{const r=o.or||.24;P(e,circ(r),'#FFFDF6',{e:.015,irr:.001});P(e,circ(r*.45),C.cabelo,{z:.03,e:.012,irr:0},(o.px||0)*r,(o.py||0)*r);
   if(ol=='cansado'){P(e,F(q=>{q.absellipse(0,0,r+.02,r+.02,.18,Math.PI-.18);q.closePath()}),o.sombra,{z:.055,e:.012,irr:0});P(e,fecha(['M',-.24,-.26],['Q',0,-.46,.24,-.26],['Q',0,-.37,-.24,-.26]),o.sombra,{e:.012,irr:0})}}
  const sb=P(e,ret(.44,.085,.035),R,{z:.04,e:.02,irr:.001},0,(o.sy??.38));sb.rotation.z=k*(o.sr||0)});
 P(cb,fecha(['M',-.07,.05],['Q',-.17,-.2,.0,-.23],['Q',.17,-.2,.07,.05]),o.nariz||o.sombra,{z:.18,e:.05,irr:.001},0,-.1);
 if(o.rosto!==0)[-1,1].forEach(k=>P(cb,circ(o.rb||.17),o.rosto||'#D9775F',{z:.17,e:.012,irr:.001},k*.6,-.3));
 const b=G(cb,0,-.58,.2);const bz=o.boca;
 if(bz=='reta')P(b,ret(.34,.06,.02),C.vinho,{e:.015,irr:0});
 if(bz=='torta')P(b,galho([[-.26,.02],[-.1,.08],[.06,-.05],[.26,.04]],.035,.035),C.vinho,{e:.015,irr:0});
 if(bz=='triste')P(b,galho([[-.24,-.1],[-.1,.04],[.1,.04],[.24,-.1]],.04,.04),C.vinho,{e:.015,irr:0});
 if(bz=='grito'){P(b,F(q=>q.absellipse(0,0,.34,.3,0,Math.PI*2)),C.vinho,{e:.015,irr:.001},0,-.02);P(b,ret(.4,.1,.03),'#FFFDF6',{z:.03,e:.012,irr:0},0,.17);P(b,F(q=>q.absellipse(0,0,.17,.09,0,Math.PI*2)),C.tijolo,{z:.03,e:.012,irr:0},0,-.2)}
 if(bz=='o')P(b,F(q=>q.absellipse(0,0,.11,.15,0,Math.PI*2)),C.vinho,{e:.015,irr:0});
 if(o.oculos){[-1,1].forEach(k=>P(cb,circ(.37),C.mostarda,{z:.27,e:.03,irr:0,furos:[circ(.31)]},k*.4,.12));P(cb,ret(.14,.06,.02),C.mostarda,{z:.27,e:.03,irr:0},0,.14)}
 // bracos: [ombro x,y, angulo braco, angulo antebraco, z]
 (o.bracos||[]).forEach(([a,b2,r1,r2,bz2=.55,L1=1.05,L2=1.0])=>{const seg=(L,r0,r1)=>F(q=>{q.absarc(0,0,r0,Math.PI/2,Math.PI*1.5);q.lineTo(L,-r1);q.absarc(L,0,r1,-Math.PI/2,Math.PI/2);q.closePath()});const A=G(D,a,b2,bz2,peca(seg(L1,.29,.23),o.manga||o.roupa,{irr:.004}));A.rotation.z=r1;const c0=colchete(.08);c0.position.z=.12;A.add(c0);const Bb=G(A,L1,0,.12,peca(seg(L2,.22,.16),o.manga||o.roupa,{irr:.004}));Bb.rotation.z=r2;const c1=colchete(.07);c1.position.z=.12;Bb.add(c1);P(Bb,circ(.23),o.pele,{z:-.05},L2+.14,0);if(o.dedo&&a>0)P(Bb,ret(.42,.13,.06),o.pele,{z:.0},L2+.45,.04)});
 return{g,D,cb}}
// livro aberto visto de frente para quem olha (capa virada para nos)
const livroCapa=(pai,x,y,z,s,cor,rot=0,simb)=>{const g=G(pai,x,y,z);g.scale.set(s,s,1);g.rotation.z=rot;[-1,1].forEach(k=>{const h=G(g);P(h,ret(1.55,2.05,.04,k*.8,0),C.papel,{z:0,e:.05},0,.07);P(h,ret(1.62,2.1,.06,k*.82,0),cor,{z:.1});h.rotation.y=k*.16});P(g,ret(.2,2.12,.04),C.vinhoM,{z:.2,e:.05});if(simb)simb(g);return g};
const PELE=[['#C98F6B','#A86E4E'],['#8A5A3E','#6A4029'],['#E2B28E','#C48B66'],['#A9714F','#87543A']];
const luz=(kKey,kDome,ck='#FFF3E2',cd='#FAF6F2',amb='#5d534a',glow='#000000',gk=0,gp=[0,2,3])=>()=>pinta(.25,.25,kKey,kDome,new THREE.Color(ck),new THREE.Color(cd),.05,new THREE.Color(amb),new THREE.Color(glow).multiplyScalar(gk),new THREE.Vector3(...gp));
const svgForma=(url,sel,esc)=>{const d=new SVGLoader().parse(url);return d.paths.filter((_,i)=>sel.includes(i)).map(p=>SVGLoader.createShapes(p).map(s=>{const f=v=>new THREE.Vector2(v.x*esc,-v.y*esc),e=s.extractPoints(4);const o=new THREE.Shape(e.shape.map(f));e.holes.forEach(h=>o.holes.push(new THREE.Path(h.map(f))));return o})).flat()};
const extr=(forma,cor,z,e=.1)=>{const m=new THREE.Mesh(new THREE.ExtrudeGeometry(forma,{depth:e,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:1}),mat(cor));m.position.z=z;m.castShadow=m.receiveShadow=true;return m};

// ================= laminas =================
const L={};
// os dois bichos oficiais: todo gato e todo cachorro sao estas duas (Regra 10)
const {gata,cachorra}=criaBichos({THREE,peca,F,circ,ret,galho});
L[1]=()=>{parede('#5A221D',C.vinho,'#3a1512');
 frase(['não siga','este perfil.'],{y:4.15,fs:3.2});
 onda(-2.6,8,C.vinhoM,-.4,3.6,.35);mesa(-3.9,C.barro,'#A58A76',.2);
 const g=G(cena,0,-3.35,1.1);
 // capa e paginas
 const asa=(t,b,x)=>fecha(['M',0,t],['C',x*.25,t+.75,x*.7,t+.75,x,t+.35],['L',x,b+.35],['C',x*.7,b+.75,x*.25,b+.75,0,b],['C',-x*.25,b+.75,-x*.7,b+.75,-x,b+.35],['L',-x,t+.35],['C',-x*.7,t+.75,-x*.25,t+.75,0,t]);
 P(g,asa(1.05,-2.55,4.75),C.petroleo,{z:0});P(g,asa(1.1,-2.3,4.5),'#D8C6AE',{z:.12});P(g,asa(1.16,-2.2,4.42),C.linho,{z:.26});P(g,asa(1.22,-2.1,4.34),C.papel,{z:.4});
 // buraco, pernas e labio da frente
 P(g,F(q=>q.absellipse(0,0,1.75,.62,0,Math.PI*2)),C.cabelo,{z:.53,e:.03},0,-.05);
 const perna=(x,a,b,L1,L2,meia)=>{const q=G(g,x,-.55,.56);q.rotation.z=a;P(q,fecha(['M',-.42,0],['L',-.34,L1],['L',.34,L1],['L',.42,0]),C.areia,{z:0});const j=G(q,0,L1-.05,.14);j.rotation.z=b;P(j,fecha(['M',-.36,-.1],['L',-.3,L2],['L',.3,L2],['L',.36,-.1]),C.areia,{z:0});P(j,circ(.36),C.areia,{z:.0});const c=colchete(.085);c.position.z=.13;j.add(c);
  P(j,ret(.44,.8,.05,0,L2+.3),C.mostarda,{z:-.08});[0,1].forEach(i=>P(j,ret(.45,.1,.02,0,L2+.25+i*.24),C.tijolo,{z:.03,e:.02}));return[j,L2+.72]};
 const sapato=(j,h,k)=>{const s=G(j,0,h,.02);P(s,fecha(['M',-.3*k,-.2],['L',.3*k,-.2],['C',.55*k,.0,1.15*k,.0,1.2*k,.32],['L',-.32*k,.36]),C.petroleo,{z:0});P(s,ret(1.55,.13,.04,.44*k,.4),C.papel,{z:.04})};
 let[j,h]=perna(-.62,.2,.12,1.15,.9);sapato(j,h,-1);[j,h]=perna(.66,-.55,.95,1.15,.85);sapato(j,h,1);
 P(g,fecha(['M',-1.78,-.08],['C',-1.3,-.72,1.3,-.72,1.78,-.08],['C',2.6,-.25,3.4,-.5,4.3,-.75],['L',4.3,-1.75],['C',3.04,-1.35,1.08,-1.35,0,-2.08],['C',-1.08,-1.35,-3.04,-1.35,-4.3,-1.75],['L',-4.3,-.75],['C',-3.4,-.5,-2.6,-.25,-1.78,-.08]),C.papel,{z:.86});
 [-1,1].forEach(k=>[0,1,2].forEach(i=>P(g,ret(i==2?.9:1.35,.07,.02),'#C9BFB0',{z:.52,e:.012,irr:0},k*3.35-(i==2?.22:0),1.08-i*.42,k*-.1)));
 // oculos e letras voando
 const oc=G(cena,-3.6,-.7,1.9);oc.rotation.z=.35;[-1,1].forEach(k=>P(oc,circ(.42),C.mostarda,{e:.05,furos:[circ(.32)]},k*.52,0));P(oc,ret(.24,.09,.03),C.mostarda,{e:.05});
 [['a',2.9,.05,.3,C.mostarda],['s',.02,-.62,-.25,C.papel],['o',3.75,-1.0,-.2,C.papel]].forEach(([c,x,y,r,k])=>{const q=palavra(c,2.1,k);q.position.set(x,y,1.8);q.rotation.z=r;cena.add(q)});
 return luz(.8,.36)};
L[2]=()=>{parede('#4a1c18',C.noite,'#1f0a08');
 frase([{t:'você vai dizer:',fs:1.6},'só mais um','capítulo.'],{y:5.3,fs:2.35});frase(['(mentira)'],{y:.95,x:2.95,fs:1.5,cor:C.mostarda,fios:false,rot:.05});
 // cama
 P(cena,fecha(['M',-4.6,-6.9],['L',-4.6,-1.5],['C',-4.5,-.1,1.7,-.1,1.8,-1.5],['L',1.8,-6.9]),C.barro,{z:.0});P(cena,ret(3.7,1.9,.7,-1.4,-2.35),C.linho,{z:.25},0,0);P(cena,ret(3.3,1.6,.6,-1.4,-2.45),C.papel,{z:.42});
 const b=boneco(cena,-1.4,-3.15,.85,.98,{pele:PELE[0][0],sombra:PELE[0][1],cabelo:C.cabelo,pent:'coque',roupa:C.petroleo,gola:C.papel,olho:'cansado',or:.29,py:-.35,boca:'reta',sy:.42,rosto:0,bracos:[[-1.05,-.5,-1.15,1.0,.5],[1.05,-.5,-2.0,-1.0,.5]]});
 onda(-4.75,8,C.vinhoM,1.75,2.6,.3);livroCapa(cena,-1.4,-4.55,1.95,.86,C.tijolo,.02,g=>P(g,estrela(.3),C.mostarda,{z:.22,e:.04},.85,.1));
 onda(-5.65,8,'#8A4A3C',2.35,3.1,.25,-9);
 // criado-mudo, abajur e relogio
 P(cena,ret(3.0,.3,.05,3.75,-3.3),'#A58A76',{z:1.0});P(cena,ret(2.6,4,.05,3.75,-5.4),C.barro,{z:.8});P(cena,ret(1.9,.9,.05,3.75,-4.2),'#8f6a5a',{z:.95});{const c=colchete(.12);c.position.set(3.75,-4.2,1.1);cena.add(c)}
 const ab=G(cena,4.25,-3.15,1.05);P(ab,ret(.5,.16,.05,0,.1),C.ocre);P(ab,ret(.13,1.5,.03,0,.8),C.ocre,{z:-.02});P(ab,fecha(['M',-.95,1.35],['L',.95,1.35],['L',.5,2.65],['L',-.5,2.65]),'#F6D888',{z:.15}).traverse(o=>{if(o.isMesh){o.material=mat('#F6D888').clone();o.material.emi=new THREE.Color('#E0A63C').multiplyScalar(.8)}});
 const re=G(cena,2.95,-2.5,1.25);[-1,1].forEach(k=>P(re,circ(.2),C.mostarda,{z:-.05},k*.42,.58));P(re,circ(.68),C.tijolo);P(re,circ(.54),C.papel,{z:.13,e:.03});P(re,ret(.07,.34,.02,0,.15),C.vinho,{z:.19,e:.02},0,0,-1.92);P(re,ret(.055,.46,.02,0,.2),C.vinho,{z:.22,e:.02},0,0,-4.19);
 // a gata dorme no pe da cama
 gata(cena,2.25,-5.62,2.75,.55,{pose:'dormindo'});
 return luz(.56,.3,'#E6DACE','#D8CDC6','#3a2c2b','#E3A84C',1.5,[3.9,-1.3,3.1])};
L[3]=()=>{parede('#F0E9DD',C.linho,'#cbbfac');
 frase(['vai chorar',{t:'e dizer que é rinite.',fs:2}],{y:4.35,fs:2.8,cor:C.vinho,z:RENTE});
 onda(-2.0,9,'#D3C3AB',-.5,4.1,.5);
 boneco(cena,0,-2.55,.6,1.2,{pele:PELE[1][0],sombra:PELE[1][1],cabelo:C.cabelo,pent:'cachos',roupa:C.mostarda,gola:C.papel,olho:'fechado',boca:'triste',sr:-.35,sy:.42,nariz:'#C4523F',rosto:'#B5563F',bracos:[[-1.08,-.5,-1.2,1.05,.5],[1.08,-.5,-1.94,-1.05,.5]]});
 // lagrimas
 const ag='#7FA3AA';[[-.5,-1.35,.13],[-.68,-1.95,.16],[-1.05,-2.5,.19],[.5,-1.3,.13],[.7,-1.85,.16],[1.08,-2.45,.19],[-1.75,-2.75,.16],[1.8,-2.7,.16]].forEach(([x,y,r])=>P(cena,gota(r),ag,{z:1.35,e:.05,irr:0},x,y+.25,x*.12));
 livroCapa(cena,0,-4.25,1.5,1.05,C.petroleo,-.02,g=>P(g,fecha(['M',0,-.32],['C',-.75,.1,-.3,.6,0,.22],['C',.3,.6,.75,.1,0,-.32]),C.tijolo,{z:.22,e:.04},.85,0));
 mesa(-5.45,C.barro,'#A58A76',1.9);
 // caixa de lencos e bolinhas
 const cx=G(cena,3.45,-4.75,2.3);P(cx,ret(2.3,1.35,.06),C.vinhoM);P(cx,ret(2.3,.3,.02,0,.2),C.mostarda,{z:.1,e:.03});P(cx,fecha(['M',-.55,.6],['C',-.9,1.1,-.5,1.5,-.75,1.95],['C',-.3,1.7,-.1,2.2,.2,1.85],['C',.45,2.05,.6,1.6,.85,1.75],['C',.6,1.3,.75,1.0,.5,.6]),'#FFFDF6',{z:-.08});P(cx,fecha(['M',-.35,.6],['C',-.5,1.0,-.2,1.2,-.3,1.5],['C',.1,1.35,.3,1.4,.5,1.3],['C',.35,1.0,.4,.8,.3,.6]),C.papel,{z:.0});
 [[-3.55,-5.1,.55],[-2.65,-5.25,.42],[-3.15,-4.45,.45],[2.0,-5.35,.36]].forEach(([x,y,r],i)=>{const n=9,f=(k)=>F(s=>{for(let a=0;a<n;a++){const q=a/n*6.283+k,m=r*k*rr(.82,1.12);s[a?'lineTo':'moveTo'](Math.cos(q)*m,Math.sin(q)*m)}s.closePath()});P(cena,f(1),'#FFFDF6',{z:2.3+i*.05},x,y);P(cena,f(.62),C.papel,{z:2.42+i*.05},x+.05,y+.04);P(cena,f(.3),C.linho,{z:2.54+i*.05},x-.04,y)});
 return luz(.72,.33)};
L[4]=()=>{parede('#EBC052',C.mostarda,'#c4952a');
 frase(['vai brigar',{t:'com personagem.',fs:2.3}],{y:4.35,fs:2.8,cor:C.vinho,z:RENTE});
 onda(-3.2,9,'#CF9C2E',-.5,4.4,.45);
 boneco(cena,-2.55,-3.3,.7,1.08,{pele:PELE[2][0],sombra:PELE[2][1],cabelo:'#7A3B24',pent:'curto',barba:0,roupa:C.vinhoM,gola:C.papel,olho:'aberto',or:.23,px:.4,py:-.1,sr:.5,sy:.3,boca:'grito',rosto:'#CF6A50',inc:-.08,dedo:1,bracos:[[-1.08,-.5,-1.35,.5,.5],[1.1,-.5,-.35,.75,.6]]});
 mesa(-5.15,C.barro,'#A58A76',1.5);
 // livro aberto na mesa, com o personagem saindo dele, de bracos cruzados
 const l=G(cena,2.45,-4.75,1.95);[-1,1].forEach(k=>{P(l,fecha(['M',0,-.5],['C',k*.8,-.1,k*1.7,-.15,k*2.3,-.35],['L',k*2.3,.05],['C',k*1.7,.3,k*.8,.35,0,0]),C.petroleo,{z:0});P(l,fecha(['M',0,-.25],['C',k*.8,.2,k*1.6,.1,k*2.15,-.08],['L',k*2.1,.35],['C',k*1.6,.62,k*.8,.65,0,.3]),C.papel,{z:-.12+(k>0?0:.02)})});
 const pz=boneco(l,0,1.75,-.55,.62,{pele:PELE[3][0],sombra:PELE[3][1],cabelo:C.cabelo,pent:'curto',roupa:C.petroleo,gola:C.mostarda,olho:'aberto',or:.23,px:-.55,py:.25,sr:.25,sy:.36,boca:'torta',inc:.1,bracos:[[-1.0,-.6,-.95,1.35,.4,.95,.95],[1.0,-.6,-2.15,-1.45,.55,.95,.95]]});
 {const c=G(pz.cb,0,1.12,.32);P(c,fecha(['M',-.7,-.15],['L',-.75,.5],['L',-.36,.2],['L',0,.62],['L',.36,.2],['L',.75,.5],['L',.7,-.15]),C.tijolo)}
 // balao com xingamento desenhado
 const bl=G(cena,.35,-.25,1.35);P(bl,fecha(['M',-1.0,-.95],['L',-1.95,-1.35],['L',-1.4,-.55],['C',-2.0,.9,2.0,1.35,1.95,.1],['C',1.95,-1.0,0,-1.05,-1.0,-.95]),C.papel);
 P(bl,fecha(['M',.12,.42],['L',-.22,-.02],['L',.02,-.02],['L',-.14,-.42],['L',.26,.08],['L',.02,.08]),C.tijolo,{z:.12,e:.04,irr:0},-.95,-.02);P(bl,estrela(.33,6,.45),C.petroleo,{z:.12,e:.04,irr:0},-.18,.05);P(bl,galho([[0,0],[.1,.07],[.0,.17],[-.17,.05],[-.05,-.2],[.25,-.12],[.27,.2],[-.05,.36]],.04,.035),C.vinho,{z:.12,e:.03,irr:0},.55,-.05);P(bl,ret(.12,.42,.04,0,.12),C.tijolo,{z:.12,e:.04,irr:0},1.25,0);P(bl,circ(.08),C.tijolo,{z:.12,e:.04,irr:0},1.25,-.22);
 return luz(.72,.32)};
L[5]=(svg)=>{parede('#5A221D',C.vinho,'#3a1512');
 frase(['ainda aqui?',{t:'então, prazer.',cor:C.mostarda,fs:2}],{y:4.85,fs:2.3});
 const g=G(cena,0,-.6,-.75);const k=.052;svgForma(svg.simb,[0],k).forEach(s=>g.add(extr(s,C.mostarda,0,.14)));svgForma(svg.simb,[1],k).forEach(s=>g.add(extr(s,C.papel,.42,.16)));
 const n=G(cena,-4.0,-4.55,-.88);n.rotation.z=.035;const q=.0275;const D=new SVGLoader().parse(svg.nome);D.paths.forEach((p,i)=>SVGLoader.createShapes(p).forEach(s=>{const e=s.extractPoints(8),f=v=>new THREE.Vector2(v.x*q,-v.y*q),o=new THREE.Shape(e.shape.map(f));e.holes.forEach(h=>o.holes.push(new THREE.Path(h.map(f))));n.add(extr(o,i==D.paths.length-1?C.mostarda:C.papel,0,.08))}));
 letra(['de sebo + saborear'],8,.8,.46,C.linho,{pai:cena,y:-5.55,z:-1.15});
 return luz(.8,.36)};
L[6]=()=>{parede('#F0E9DD',C.linho,'#cbbfac');
 frase(['livros usados,',{t:'com aviso de quem já leu.',fs:1.7}],{y:5.0,fs:2.3,cor:C.vinho,z:RENTE});
 const prat=y=>{cena.add(peca(ret(17,.36,.03,0,y),C.barro,{z:-1.15,e:.95}))};cena.add(peca(ret(17,9,.02,0,-5.2),'#A58A76',{z:-1.18,e:.08}));prat(-.7);prat(-5.0);
 const capa=(x,y,w,h,cor,tit,aut,cc,des)=>{const g=G(cena,x,y+h/2+.18,-.75);P(g,ret(w,h,.04,.07,-.0),C.papel,{z:-.12,e:.1});P(g,ret(w,h,.05),cor,{z:0});letra(tit,w-.1,.85,tit[0].length>12?.2:.27,cc,{pai:g,y:h/2-.5,peso:500,lh:1.12});letra([aut],w-.2,.3,.19,cor=='#D9A24A'?C.noite:cc,{peso:500,pai:g,y:-h/2+.24});des(g);return g};
 const nota=(x,y,ls,rot,w=3.15,h=1.72)=>{const g=G(cena,x,y,-.08);g.rotation.z=rot;P(g,ret(w,h,.03),'#FFFDF6',{irr:.003});const c=colchete(.085);c.position.set(0,h/2-.13,.12);g.add(c);letra(ls,w-.1,h-.2,.56,C.vinho,{pai:g,y:-.07,fonte:'Peg',lh:.8});return g};
 capa(-3.15,-.7,2.3,3.2,'#D9A24A',['O Caçador','de Pipas'],'Khaled Hosseini',C.vinho,g=>{const q=G(g,.1,-.05,.12);q.rotation.z=-.25;P(q,fecha(['M',0,.62],['L',.46,0],['L',0,-.66],['L',-.46,0]),C.tijolo);P(q,ret(.05,1.24,.01),C.papel,{z:.1,e:.02,irr:0});P(q,ret(.9,.05,.01),C.papel,{z:.1,e:.02,irr:0});P(q,galho([[0,-.66],[.2,-.95],[-.1,-1.1]],.03,.02),C.vinho,{e:.03,irr:0})});
 capa(.1,-.7,2.2,3.0,C.petroleo,['Jogos','Vorazes'],'Suzanne Collins',C.papel,g=>{P(g,circ(.55),C.mostarda,{z:.12,furos:[circ(.44)]},0,-.15);P(g,ret(.07,1.5,.02),C.papel,{z:.2,e:.04,irr:0},0,-.15,-.75);P(g,fecha(['M',0,.24],['L',.16,-.08],['L',-.16,-.08]),C.papel,{z:.2,e:.04,irr:0},.54,.4,-.75)});
 capa(3.3,-.7,2.2,3.15,C.noite,['Contos de Imaginação','e Mistério'],'Edgar Allan Poe',C.linho,g=>{P(g,ret(.3,.75,.03),C.linho,{z:.12},0,-.45);P(g,gota(.17),C.mostarda,{z:.12,irr:0},0,.18);P(g,circ(.48),'#5b2a22',{z:.08,e:.02},0,.15)});
 nota(-3.38,-1.8,['separe um lenço.','melhor, separe','a caixa.'],-.035);nota(0,-1.95,['cuidado:','você vai xingar','em voz alta.'],.03);nota(3.38,-1.8,['li com a luz do','corredor acesa.','e a da cozinha.'],-.02);
 // prateleira de baixo: lombadas e xicara
 let x=-4.9;[[.5,1.55,C.vinho],[.42,1.35,C.mostarda],[.6,1.65,'#A58A76'],[.45,1.45,C.tijolo],[.5,1.6,C.petroleo],[.38,1.3,C.papel],[.55,1.55,C.vinhoM]].forEach(([w,h,c],i)=>{P(cena,ret(w,h,.04,x+w/2,-4.82+h/2),c,{z:-.9+(i%2)*.15,e:.25});P(cena,ret(w*.6,.09,.01,x+w/2,-4.82+h-.32),i%2?C.vinho:C.mostarda,{z:-.63+(i%2)*.15,e:.02,irr:0});x+=w+.05});
 [[2.9,.42,C.petroleo],[2.6,.36,C.papel],[2.75,.42,C.tijolo]].reduce((y,[w,h,c],i)=>{P(cena,ret(w,h,.04,.75+(i%2)*.12,y+h/2),c,{z:-.85+.06*i,e:.25});P(cena,ret(.09,h*.7,.01,-.25+(i%2)*.1,y+h/2),i==1?C.vinho:C.mostarda,{z:-.58+.06*i,e:.02,irr:0});return y+h+.03},-4.82);
 xicara(cena,3.45,-3.98,-.8,.82,C.vinhoM,C.mostarda,false);
 {const pl=G(cena,0,-5.95,-.6);P(pl,ret(9.3,.95,.05),C.vinho);letra(['Guardados há mais de 15 anos e escolhidos um a um.'],9.1,.7,.355,C.papel,{pai:pl})};
 return luz(.72,.33)};
L[7]=()=>{parede('#5A221D',C.vinho,'#3a1512');
 frase(['qual livro já fez','você passar vergonha','em público?'],{y:5.35,fs:1.85,max:9.2});
 onda(-1.7,9,C.vinhoM,-.6,4.2,.5);
 // banco com duas pessoas olhando
 P(cena,ret(10.4,1.9,.3,0,-3.55),'#A58A76',{z:-.2});
 boneco(cena,-3.45,-2.75,.15,.78,{pele:PELE[1][0],sombra:PELE[1][1],cabelo:'#CDBBA2',pent:'curto',barba:1,oculos:1,roupa:'#CDBBA2',gola:C.papel,olho:'aberto',or:.23,px:.6,py:.05,sy:.5,boca:'reta',rosto:0,bracos:[[-1.05,-.5,-1.4,.6,.4],[1.05,-.5,-1.75,-.6,.4]]});
 boneco(cena,3.45,-2.8,.15,.76,{pele:PELE[2][0],sombra:PELE[2][1],cabelo:'#7A3B24',pent:'longo',roupa:C.petroleo,gola:C.mostarda,olho:'aberto',or:.25,px:-.6,py:.05,sy:.5,sr:.0,boca:'o',rosto:0,bracos:[[-1.05,-.5,-1.4,.6,.4],[1.05,-.5,-1.75,-.6,.4]]});
 boneco(cena,0,-2.75,.75,1.08,{pele:PELE[0][0],sombra:PELE[0][1],cabelo:C.cabelo,pent:'coque',roupa:C.mostarda,gola:C.papel,olho:'aberto',or:.27,px:-.5,py:-.3,sr:-.3,sy:.44,boca:'torta',rosto:'#C8432F',rb:.25,nariz:'#C4523F',bracos:[[-1.08,-.5,-1.2,1.05,.5],[1.08,-.5,-1.94,-1.05,.5]]});
 livroCapa(cena,0,-4.35,1.65,.95,C.tijolo,.03,g=>P(g,estrela(.3),C.mostarda,{z:.22,e:.04},.85,.1));
 P(cena,ret(17,3,.02,0,-6.45),C.barro,{z:1.95});P(cena,ret(17,.3,.02,0,-5.05),'#A58A76',{z:2.1});
 const pl=G(cena,0,-5.9,2.4);P(pl,ret(7.4,1.05,.05),C.papel);letra(['conta nos comentários. a gente não julga.'],7.2,.8,.37,C.vinho,{pai:pl,peso:500});
 return luz(.78,.36)};
// marca da xicara recortada em papel: vai na primeira ou na ultima lamina (Regra 12)
const mancha=(svg,x,y,z,k,cor=C.mostarda)=>{const g=G(cena,x,y,z);svgForma(svg.xicara,[0],k).forEach(s=>g.add(extr(s,cor,0,.1)));return g};
// exemplo de ultima lamina: frase, xicara no canto e espaco livre para o arroba
L[8]=svg=>{parede('#5A221D',C.vinho,'#3a1512');frase(['a frase final','do post.'],{y:2.6,fs:2.9});mancha(svg,3.6,-4.3,-.85,.085);return luz(.8,.36)};
// prancha dos bichos, com as poses prontas
L[9]=()=>{parede('#EBC052',C.mostarda,'#c4952a');mesa(-.55,C.barro,'#A58A76',.0);mesa(-5.0,'#6d4a3e','#A58A76',1.6);
 gata(cena,-2.4,-.5,.75,1.05);cachorra(cena,2.35,-.5,.75,1.1);
 gata(cena,-2.55,-4.85,2.0,.74,{pose:'dormindo'});cachorra(cena,2.75,-4.85,2.0,.82,{pose:'deitada'});return luz(.76,.35)};
window.pronto=async(n,svg)=>{await Promise.all(['100px Peg','400 40px Hank','500 40px Hank'].map(f=>document.fonts.load(f)));window._p=L[n](svg);return true};
window.quadro=()=>{window._p();return ren.domElement.toDataURL('image/png')};
