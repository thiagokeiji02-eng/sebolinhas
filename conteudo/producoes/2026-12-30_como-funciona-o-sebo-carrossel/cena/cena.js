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
LETRAS[' ']??={a:250,c:[]};
const palavra=(txt,fs,cor)=>{const g=new THREE.Group(),k=fs/1000;let w=0;for(const c of txt)w+=LETRAS[c].a*k;let px=-w/2,tx=0,ty=-9;const m=mat(cor);for(const c of txt){const sp=new THREE.ShapePath();for(const[o,...a]of LETRAS[c].c){const X=i=>a[i]*k+px,Y=i=>a[i]*k;if(o=='M')sp.moveTo(X(0),Y(1));else if(o=='L')sp.lineTo(X(0),Y(1));else if(o=='Q')sp.quadraticCurveTo(X(0),Y(1),X(2),Y(3))}
 const e=new THREE.Mesh(new THREE.ExtrudeGeometry(sp.toShapes(false),{depth:.075,bevelEnabled:true,bevelSize:.012,bevelThickness:.006,bevelSegments:1,curveSegments:8}),m);e.castShadow=e.receiveShadow=true;g.add(e);const p=e.geometry.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i)-Math.abs(X)*.6;if(Y>ty){ty=Y;tx=X}}px+=LETRAS[c].a*k}g.userData={w,tx,ty:ty+Math.abs(tx)*.6};return g};
const perfil=(gs)=>{const o={};gs.forEach(g=>g.children.forEach(e=>{const p=e.geometry.attributes.position;if(e.geometry.type!='ExtrudeGeometry')return;for(let i=0;i<p.count;i++){const b=Math.round((p.getX(i)+g.position.x)/.12),y=p.getY(i);for(let q=b-1;q<=b+1;q++){const v=o[q]??=[9,-9];v[0]=Math.min(v[0],y);v[1]=Math.max(v[1],y)}}}));return o};
const semSombra=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=false});return g};
const frase=(linhas,{y=5,fs=2,lh=.6,cor=C.papel,z=-.92,x=0,rot=-.025,fios=true,pai=cena,max=9,folga=.1}={})=>{const G0=G(pai,x,y,z);G0.rotation.z=rot;let Y=0,ant=null;linhas.forEach((l,n)=>{const t=(l.t||l).split(' ');let f=l.fs||fs,gs,tot;for(let v=0;v<2;v++){gs=t.map(p=>palavra(p,f,l.cor||cor));tot=gs.reduce((a,g)=>a+g.userData.w,0)+.25*f*(t.length-1);if(tot<=max)break;f*=max/tot}
 let X=-tot/2+(l.x||0);gs.forEach(g=>{g.position.x=X+g.userData.w/2;X+=g.userData.w+.25*f});const pf=perfil(gs);if(ant){Y-=lh*f;for(const b in pf)if(ant[b])Y=Math.min(Y,ant[b][0]-pf[b][1]-folga)}
 gs.forEach((g,i)=>{g.position.y=Y;g.position.z=z<-1?0:(i%2)*.05;if(fios&&n==0)g.add(fio(g.userData.tx,g.userData.ty-.05));G0.add(g)});ant={...(ant||{})};for(const b in pf)ant[b]=[pf[b][0]+Y,0]});return semSombra(G0)};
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
// marca da xicara recortada em papel: vai na primeira ou na ultima lamina (Regra 12)
const mancha=(svg,x,y,z,k,cor=C.mostarda)=>{const g=G(cena,x,y,z);svgForma(svg.xicara,[0],k).forEach(s=>g.add(extr(s,cor,0,.1)));return g};
// ================= "o que e um sebo?" =================
const faixa=(ls,{x=0,y=-4.55,w=8.6,fs=.44,cor=C.papel,ct=C.vinho,z=2.3,rot=-.008,peso=500}={})=>{const h=.55+ls.length*fs*1.34,g=G(cena,x,y,z);g.rotation.z=rot;P(g,ret(w,h,.05),cor,{irr:.004});letra(ls,w-.1,h,fs,ct,{pai:g,peso,lh:1.34});return semSombra(g)};
const livroDeitado=(pai,x,y,z,w,h,c,d)=>{const g=G(pai,x,y,z);P(g,ret(w,h,.06,0,h/2),c,{e:.4});P(g,ret(w-.35,h*.62,.02,.1,h/2),C.papel,{z:-.12,e:.1});[-.32,.32].forEach(q=>P(g,ret(.09,h*.96,.01,w*q,h/2),d,{z:.42,e:.02,irr:0}));return g};
const lombada=(x,y,w,h,c,d,z=-.8,rot=0)=>{const g=G(cena,x,y,z);g.rotation.z=rot;P(g,ret(w,h,.05,0,h/2),c,{e:.3});[h-.3,h-.46,.3].forEach(q=>P(g,ret(w*.98,.07,.01,0,q),d,{z:.31,e:.02,irr:0}));return g};
// palavra recortada que se ajusta sozinha a um espaco w x h, centrada
const cabe=(pai,txt,cor,w,h,x=0,y=0,z=.12)=>{const f0=2,m=palavra(txt,f0,cor),b=new THREE.Box3().setFromObject(m),k=Math.min(w/(b.max.x-b.min.x),h/(b.max.y-b.min.y));const q=palavra(txt,f0*k,cor);q.position.set(x-(b.min.x+b.max.x)/2*k,y-(b.min.y+b.max.y)/2*k,z);pai.add(semSombra(q));return q};
// CAPA A: a pilha de livros e o titulo (uma palavra por lombada)
L[1]=svg=>{parede('#5A221D',C.vinho,'#3a1512');onda(-3.4,8,C.vinhoM,-.7,3.8,.4);mesa(-5.2,C.barro,'#A58A76',.0);
 let y=-5.12;[['funciona',9.0,1.85,C.petroleo,C.papel,C.mostarda,.1,.006],['e como o nosso',8.5,1.6,C.papel,C.vinho,C.tijolo,-.22,-.008],['sebo',9.5,4.75,C.mostarda,C.vinho,C.vinho,.05,.004],['o que é um',8.3,1.75,C.tijolo,C.papel,C.mostarda,-.15,-.012]].forEach(([s,w,h,c,ct,cd,x,ro],i)=>{const g=G(cena,x,y+h/2,.35);g.rotation.z=ro;P(g,ret(w,h,.16),c,{e:.5});[-1,1].forEach(k=>[0,1].forEach(q=>P(g,ret(q?.08:.2,h*.985,.01),cd,{z:.52,e:.03,irr:0},k*(w/2-.42-q*.24))));cabe(g,s,ct,w-1.75,h-.4,0,0,.53);y+=h+.04});
 gata(cena,1.9,y-.02,.6,.4,{pose:'dormindo'});
 return luz(.8,.38)};
// CAPA B: cada livro da estante e uma letra
L[11]=svg=>{parede('#EBC052',C.mostarda,'#c4952a');
 frase(['o que é um'],{y:4.75,fs:2.9,cor:C.vinho,z:RENTE});
 cena.add(semSombra(peca(ret(17,.42,.03,0,-1.75),C.barro,{z:-1.15,e:1.5})));cena.add(peca(ret(17,9,.02,0,-6.4),C.vinho,{z:-1.17,e:.1}));
 [['s',-3.6,2.3,4.6,C.tijolo,C.papel,0],['e',-1.23,2.2,4.1,C.papel,C.vinho,0],['b',1.12,2.3,4.9,C.petroleo,C.papel,0],['o',3.72,2.3,4.3,C.vinho,C.mostarda,-.07]].forEach(([s,x,w,h,c,ct,ro])=>{const g=G(cena,x,-1.5+h/2,-.6);g.rotation.z=ro;P(g,ret(w,h,.04,.1,-.05),C.papel,{z:-.2,e:.18});P(g,ret(w,h,.07),c,{e:.12});P(g,ret(.16,h,.02),c==C.papel?C.linho:C.vinhoM,{z:.13,e:.03},-w/2+.2);cabe(g,s,ct,w-.75,h-1.2,.1,0,.14)});
 frase(['e como o nosso funciona'],{y:-3.6,fs:2.6,cor:C.mostarda,z:-1.0,fios:false,max:9.1});
 faixa(['guia rápido'],{y:-4.95,w:2.9,fs:.42});
 gata(cena,-1.35,2.6,-.4,.34,{pose:'dormindo'});
 return luz(.74,.34)};
// CAPA C: verbete de dicionario corrigido a mao
L[12]=svg=>{parede('#5A221D',C.vinho,'#3a1512');
 const g=G(cena,0,.55,-.7);g.rotation.z=-.018;P(g,ret(9.5,11.2,.06,.12,-.1),C.linho,{z:-.15,e:.1});P(g,ret(9.5,11.2,.06),C.papel);
 cabe(g,'o que é um',C.vinho,4.3,1.35,-2.1,4.6);cabe(g,'sebo',C.tijolo,8.3,4.3,.35,2.25);
 letra(['substantivo masculino'],8.4,.6,.38,'#8a7468',{pai:g,y:-.35,al:'left',z:.12});
 letra(['1. gordura.'],8.4,.7,.54,C.vinho,{pai:g,y:-1.2,al:'left',z:.12,peso:500});letra(['2. loja de livros usados.'],8.4,.7,.54,C.vinho,{pai:g,y:-2.25,al:'left',z:.12,peso:500});
 semSombra(P(g,galho([[-4.35,-1.28],[-3.2,-1.1],[-2.3,-1.3],[-1.2,-1.08]],.07,.05),C.tijolo,{z:.14,e:.03}));
 semSombra(P(g,galho([[-3.75,-2.72],[-1.5,-2.62],[.6,-2.76],[2.35,-2.6]],.09,.05),C.mostarda,{z:.13,e:.03}));
 cabe(g,'e como o nosso funciona',C.vinho,8.3,1.7,0,-4.1);
 {const l=G(cena,3.45,-1.0,.5);l.rotation.z=-.7;P(l,ret(.5,3.0,.03),C.mostarda,{e:.2});P(l,ret(.5,.35,.03),C.areia,{z:.02,e:.2},0,1.6);P(l,ret(.5,.4,.1),C.tijolo,{z:.02,e:.2},0,1.95);P(l,fecha(['M',-.25,-1.5],['L',.25,-1.5],['L',0,-2.15]),C.linho,{e:.2});P(l,fecha(['M',-.08,-1.92],['L',.08,-1.92],['L',0,-2.15]),C.vinho,{z:.03,e:.2});semSombra(l)}
 return luz(.8,.38)};
L[2]=()=>{parede('#F0E9DD',C.linho,'#cbbfac');
 frase(['é onde o livro',{t:'ganha outra casa.'}],{y:4.75,fs:2.45,cor:C.vinho,z:RENTE});

 // de uma mao para a outra
 const braco=(k,cor,pun,pele,y,z,r)=>{const g=G(cena,k*5.9,y,z);g.scale.x=-k;g.rotation.z=r*-k;P(g,ret(4.2,1.65,.12,1.1,0),cor,{e:.12});P(g,ret(.5,1.78,.1,3.25,0),pun,{z:.12});P(g,fecha(['M',3.3,-.62],['C',4.0,-.8,4.6,-.75,4.95,-.62],['C',5.15,-.5,5.1,-.25,4.8,-.25],['L',4.35,-.22],['C',4.7,.0,4.6,.62,4.0,.66],['L',3.3,.6]),pele,{z:-.05});return g};
 braco(-1,C.petroleo,C.mostarda,PELE[3][0],-1.35,-.55,.06);braco(1,C.vinhoM,C.papel,PELE[2][0],-1.75,-.58,.04);
 {const g=G(cena,0,-.75,-.22);g.rotation.z=.07;P(g,ret(2.7,3.5,.05,.12,-.08),C.papel,{z:-.2,e:.18});P(g,ret(2.75,3.55,.07),C.tijolo);P(g,ret(.24,3.55,.03,-1.24,0),'#8a3328',{z:.1,e:.04});P(g,circ(.62),C.mostarda,{z:.1},.12,.35);P(g,fecha(['M',0,-.36],['C',-.8,.1,-.32,.62,0,.24],['C',.32,.62,.8,.1,0,-.36]),C.tijolo,{z:.2,e:.04},.12,.32);[0,1].forEach(i=>P(g,ret(i?.9:1.5,.1,.03),C.papel,{z:.1,e:.02,irr:0},.12,-.75-i*.28))}
 // polegares por cima do livro
 [[-1,PELE[3][0],-1.12],[1,PELE[2][0],-1.55]].forEach(([k,c,y])=>P(cena,ret(1.15,.42,.2),c,{z:.06},k*1.25,y,k*-.18));
 faixa(['Sebo é uma loja de livros usados. Eles já foram','lidos e agora procuram a próxima estante.'],{y:-4.45,w:9.3,fs:.4,cor:C.vinho,ct:C.papel,z:1.6});
 return luz(.72,.33)};
L[3]=()=>{parede('#5A221D',C.vinho,'#3a1512');
 frase(['aqui no nosso',{t:'tem de tudo um pouco.',cor:C.mostarda,fs:2}],{y:5.25,fs:2.3});
 const prat=y=>cena.add(peca(ret(17,.36,.03,0,y),C.barro,{z:-1.15,e:1.25}));prat(-.75);prat(-4.6);
 const tag=(x,y,ls,w=2.6)=>{const h=ls.length>1?1.12:.72,g=G(cena,x,y-h/2-.22,.2);g.rotation.z=((x*7)%3-1)*.012;P(g,ret(w,h,.05),C.papel,{irr:.003});letra(ls,w-.05,h,.38,C.vinho,{pai:g,peso:500,lh:1.2});semSombra(g)};
 // usados
 [[-4.3,.5,1.9,C.petroleo,C.mostarda],[-3.75,.42,1.65,C.papel,C.tijolo],[-3.22,.55,2.05,C.mostarda,C.vinho],[-2.66,.44,1.75,'#A58A76',C.vinho]].forEach(([x,w,h,c,d])=>lombada(x,-.55,w,h,c,d));lombada(-1.93,-.5,.46,1.85,C.tijolo,C.mostarda,-.75,.2);
 // box
 {const g=G(cena,.35,-.57,-.85);P(g,ret(2.35,2.35,.05,0,1.17),'#8a3328',{z:-.1,e:.1});[[-.78,C.papel],[-.26,C.linho],[.26,C.papel],[.78,C.linho]].forEach(([x,c],i)=>{P(g,ret(.48,2.15,.04,x,1.14),c,{z:.08,e:.28});P(g,ret(.48,.34,.01,x,1.72),C.petroleo,{z:.38,e:.02,irr:0});letra([''+(i+1)],.5,.5,.32,C.vinho,{pai:g,x,y:.55,z:.41,peso:500})});P(g,ret(2.5,.2,.03,0,.1),C.tijolo,{z:.1,e:.4});P(g,ret(2.5,.2,.03,0,2.32),C.tijolo,{z:.1,e:.4});[-1.2,1.2].forEach(x=>P(g,ret(.16,2.4,.03,x,1.2),C.tijolo,{z:.1,e:.4}))}
 // hq
 {const g=G(cena,3.35,.72,-.7);g.rotation.z=-.05;P(g,ret(1.95,2.5,.03,.08,-.03),C.papel,{z:-.1,e:.06});P(g,ret(1.95,2.5,.03),C.petroleo);P(g,estrela(1.0,11,.74),C.mostarda,{z:.1},0,-.2);const q=palavra('pow!',1.2,C.vinho);q.position.set(-.02,-.42,.24);q.rotation.z=.12;g.add(q);letra(['HQ'],1.6,.5,.34,C.papel,{pai:g,y:.95,peso:500})}
 tag(-3.05,-.75,['livros usados']);tag(.35,-.75,['box']);tag(3.35,-.75,['HQs']);
 // colecionador
 {const g=G(cena,-2.35,-3.27,-.6);g.scale.set(.84,.84,1);P(g,ret(2.15,2.7,.05,.1,-.04),C.mostarda,{z:-.14,e:.12});P(g,ret(2.2,2.75,.07),C.noite,{e:.12});P(g,ret(1.8,2.35,.05),C.mostarda,{z:.13,e:.03,furos:[ret(1.68,2.23,.05)]});[[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([a,b])=>P(g,fecha(['M',a*1.1,b*1.37],['L',a*1.1,b*.92],['L',a*.65,b*1.37]),C.mostarda,{z:.14,e:.04,irr:0}));P(g,estrela(.55,8,.5),C.mostarda,{z:.14});P(g,circ(.18),C.tijolo,{z:.25,e:.05});P(g,ret(.3,1.0,.02,.72,-1.55),C.tijolo,{z:-.05,e:.04})}
 // classicos: pilha, oculos e pena
 {[[2.7,.46,C.vinhoM,C.mostarda],[2.45,.4,C.linho,C.tijolo],[2.6,.44,C.petroleo,C.mostarda]].reduce((y,[w,h,c,d],i)=>{livroDeitado(cena,2.3+(i%2)*.12,y,-.75,w,h,c,d);return y+h+.03},-4.42);
 const o=G(cena,1.95,-2.72,-.2);[-1,1].forEach(k=>P(o,circ(.36),C.mostarda,{e:.05,furos:[circ(.28)]},k*.45,0));P(o,ret(.2,.08,.03),C.mostarda,{e:.05});
 const t=G(cena,3.3,-3.05,-.35);t.scale.set(.6,.6,1);P(t,fecha(['M',-.05,-.1],['C',.1,.6,.05,1.3,.75,2.0],['C',1.0,1.3,.75,.6,.12,-.05]),C.papel,{z:-.1});P(t,galho([[0,-.15],[.2,.7],[.65,1.75]],.03,.015),C.barro,{e:.02});}
 tag(-2.35,-4.6,['edições de','colecionador'],3.3);tag(2.35,-4.6,['clássicos']);
 return luz(.8,.38)};
L[4]=()=>{parede('#EBC052',C.mostarda,'#c4952a');
 frase(['só tem um','de cada.'],{y:4.75,fs:2.8,cor:C.vinho,z:RENTE});
 onda(-2.7,9,'#CF9C2E',-.5,4.4,.45);
 boneco(cena,-3.3,-2.6,.6,1.0,{pele:PELE[1][0],sombra:PELE[1][1],cabelo:C.cabelo,pent:'coque',roupa:C.petroleo,gola:C.papel,olho:'aberto',or:.25,px:.5,py:-.15,sr:.45,sy:.32,boca:'torta',rosto:'#B5563F',inc:.1,bracos:[[-1.05,-.5,-1.1,1.35,.5],[1.05,-.5,-.684,1.843,.6]]});
 boneco(cena,3.3,-2.6,.6,1.0,{pele:PELE[2][0],sombra:PELE[2][1],cabelo:'#7A3B24',pent:'curto',oculos:1,roupa:C.vinhoM,gola:C.linho,olho:'aberto',or:.23,px:-.5,py:-.15,sr:.45,sy:.36,boca:'grito',rosto:'#CF6A50',inc:-.1,bracos:[[1.05,-.5,-2.04,-1.35,.5],[-1.05,-.5,-2.457,-1.843,.6]]});
 {const g=G(cena,0,-2.75,1.05);g.rotation.z=.09;P(g,ret(1.75,2.35,.04,.08,-.05),C.papel,{z:-.14,e:.12});P(g,ret(1.8,2.4,.06),C.tijolo);P(g,ret(.18,2.4,.03,-.8,0),'#8a3328',{z:.1,e:.04});P(g,estrela(.48),C.mostarda,{z:.1},.08,.2)}
 [[-1,PELE[1][0]],[1,PELE[2][0]]].forEach(([k,c])=>P(cena,ret(.62,.3,.14),c,{z:1.35},k*.98,-2.72,k*-.1));
 mesa(-4.55,C.barro,'#A58A76',1.5);
 faixa(['Cada exemplar é único, com o estado e o preço','à vista antes de comprar. Vendeu, acabou.'],{y:-4.75,w:9.3,fs:.4});
 return luz(.72,.32)};
L[5]=()=>{parede('#F0E9DD',C.linho,'#cbbfac');
 frase(['o livro vai até você.',{t:'ou você vem até ele.',cor:C.tijolo}],{y:4.75,fs:2.1,cor:C.vinho,z:RENTE});
 onda(-1.2,9,'#D3C3AB',-.8,4.1,.45);mesa(-2.85,'#A58A76',C.barro,-.2);
 // caixa
 {const g=G(cena,-2.6,-1.15,.5);[0,1,2].forEach(i=>P(g,ret(.75-i*.15,.1,.04),C.barro,{z:-.3,e:.03},-2.15+i*.12,.75-i*.62));P(g,ret(3.3,2.9,.06,0,-.2),'#C79A6B',{e:.2});P(g,ret(3.3,.62,.04,0,.95),'#B58656',{z:.2,e:.04});P(g,ret(.55,2.9,.02,0,-.2),'#E2C49B',{z:.25,e:.02});P(g,ret(1.95,1.2,.04),C.papel,{z:.3},.35,-.65,.04);letra(['para: você'],1.9,.6,.62,C.vinho,{pai:g,x:.35,y:-.45,z:.41,fonte:'Peg'});[0,1].forEach(i=>P(g,ret(i?.8:1.4,.06,.02),C.areia,{z:.4,e:.015,irr:0},.35-(i?.3:0),-.85-i*.18));P(g,ret(.62,.72,.03),C.tijolo,{z:.27},-1.15,.05,-.08);P(g,circ(.18),C.mostarda,{z:.37,e:.03},-1.15,.05)}
 // sacola
 {const g=G(cena,2.6,-1.4,.5);[[-.75,2.1,C.petroleo,.05],[-.1,2.5,C.mostarda,-.04],[.6,2.2,C.tijolo,.07]].forEach(([x,h,c,r],i)=>{const q=G(g,x,.2,-.35+i*.08);q.rotation.z=r;P(q,ret(.72,h,.05,0,.4),c);P(q,ret(.5,.09,.02,0,1.2),C.papel,{z:.1,e:.02,irr:0})});P(g,galho([[-.8,.95],[-.75,2.35],[0,2.75],[.75,2.35],[.8,.95]],.09,.09),C.vinhoM,{z:.02});P(g,fecha(['M',-1.45,1.15],['L',1.45,1.15],['C',1.5,0,1.6,-.8,1.55,-1.4],['L',-1.55,-1.4],['C',-1.6,-.8,-1.5,0,-1.45,1.15]),C.vinho,{z:.15});P(g,circ(.62),C.mostarda,{z:.27,e:.05,furos:[circ(.5)]},0,-.2);const s=palavra('s',1.9,C.papel);s.position.set(.02,-.55,.32);g.add(s)}
 faixa(['Envio para todo o Brasil,','com frete pelo seu CEP'],{x:-2.45,y:-4.05,w:4.65,fs:.36,z:1.2,rot:-.012,cor:C.vinho,ct:C.papel});faixa(['Tem opção de retirada:','é só combinar com a gente'],{x:2.45,y:-4.05,w:4.65,fs:.36,z:1.2,rot:.012,cor:C.vinho,ct:C.papel});
 return luz(.72,.33)};
L[6]=()=>{parede('#5A221D',C.vinho,'#3a1512');
 frase(['não achou o seu?',{t:'a gente procura.',cor:C.mostarda}],{y:5.1,fs:2.35});
 onda(-2.4,8,C.vinhoM,-.9,3.8,.4);mesa(-4.3,C.barro,'#A58A76',1.1);
 {const g=G(cena,-2.35,-1.15,1.4);g.rotation.z=.03;P(g,ret(4.3,6.1,.45),C.noite,{e:.18});P(g,ret(3.95,5.7,.32),C.papel,{z:.2,e:.02});
  letra(['procurando um livro?','conta pra gente.'],3.9,1.5,.62,C.vinho,{pai:g,y:1.95,z:.25,fonte:'Peg',lh:.86});
  const campo=(y,r,v)=>{letra([r],3.4,.4,.28,C.vinho,{pai:g,y:y+.55,z:.25,peso:500});P(g,ret(3.4,.72,.12),'#FFFDF6',{z:.22,e:.05},0,y);letra([v],3.3,.6,.27,'#8a7468',{pai:g,y,z:.3})};
  campo(.25,'Qual livro?','o que você tanto quer');campo(-1.15,'Seu WhatsApp','(00) 00000-0000');P(g,ret(3.4,.78,.35),C.mostarda,{z:.22,e:.08},0,-2.2);letra(['Me avise quando chegar'],3.3,.6,.27,C.vinho,{pai:g,y:-2.2,z:.34,peso:500})}
 {const b=boneco(cena,2.1,-2.75,-.3,.95,{pele:PELE[3][0],sombra:PELE[3][1],cabelo:C.cabelo,pent:'cachos',roupa:C.mostarda,gola:C.papel,olho:'aberto',or:.27,px:-.45,py:.2,sy:.46,sr:-.12,boca:'',rosto:'#C4633F',rb:.19,inc:.06,bracos:[[-1.05,-.5,-3.6,-.9,.5,.85,.8],[1.05,-.5,.5,1.05,.5,.85,.8]]});
  P(b.cb,fecha(['M',-.36,.1],['Q',0,.02,.36,.1],['C',.32,-.42,-.32,-.42,-.36,.1]),C.vinho,{z:.2,e:.02,irr:0},0,-.52);P(b.cb,fecha(['M',-.27,.07],['Q',0,.0,.27,.07],['L',.23,-.05],['Q',0,-.1,-.23,-.05]),'#FFFDF6',{z:.235,e:.012,irr:0},0,-.52)}
 {const g=G(cena,2.6,1.35,1.6);P(g,fecha(['M',-2.0,-.15],['L',-2.75,-.55],['L',-1.85,-.62],['Q',-1.75,-.72,-1.6,-.72],['L',1.6,-.72],['Q',2.05,-.7,2.05,-.2],['L',2.05,.35],['Q',2.05,.8,1.6,.8],['L',-1.6,.8],['Q',-2.0,.8,-2.0,.35]),C.papel);letra(['seu livro chegou!'],4,1,.72,C.vinho,{pai:g,y:.04,fonte:'Peg'});semSombra(g)}
 cachorra(cena,4.4,-4.24,1.5,.42,{px:-.3});
 faixa(['Escreva no site o livro e o seu WhatsApp. Se ele','chegar, a gente te avisa. Sem compromisso.'],{y:-4.8,w:9.5,fs:.37});
 return luz(.8,.37)};
L[7]=svg=>{parede('#F0E9DD',C.linho,'#cbbfac');
 frase(['qual livro você','está procurando?'],{y:4.45,fs:2.6,cor:C.vinho,z:RENTE,folga:.24});
 mancha(svg,3.2,.4,-1.1,.042,C.mostarda);
 mesa(-3.6,'#A58A76',C.barro,.6);
 boneco(cena,-1.75,-1.95,-.75,1.08,{pele:PELE[0][0],sombra:PELE[0][1],cabelo:C.cabelo,pent:'coque',oculos:1,roupa:C.petroleo,gola:C.papel,olho:'aberto',or:.25,px:.4,py:-.5,sy:.42,sr:-.1,boca:'reta',inc:-.07});
 {let x=-5.6;[[.62,2.0,C.petroleo,C.mostarda],[.5,1.75,C.papel,C.tijolo],[.7,2.15,C.vinho,C.mostarda],[.55,1.8,C.mostarda,C.vinho],[.62,1.95,C.tijolo,C.papel],[.5,1.7,'#8f6a5a',C.papel],[.7,1.9,C.petroleo,C.papel],[.52,1.75,C.papel,C.vinho],[.64,2.1,C.vinhoM,C.mostarda],[.55,1.85,C.mostarda,C.tijolo],[.6,2.0,C.vinho,C.papel]].forEach(([w,h,c,d],i)=>{lombada(x+w/2,-3.5,w,h,c,d,.05+(i%2)*.1);x+=w+.05});lombada(x+.42,-3.47,.55,1.9,C.tijolo,C.mostarda,.1,.17)}
 [-2.75,-.78].forEach((x,i)=>P(cena,ret(.5,.42,.18),PELE[0][0],{z:.5},x,-1.58+i*.0));
 [[2.9,.5,C.petroleo,C.mostarda],[2.6,.44,C.papel,C.tijolo]].reduce((y,[w,h,c,d],i)=>{livroDeitado(cena,3.55+(i%2)*.1,y,.1,w,h,c,d);return y+h+.03},-3.5);
 gata(cena,3.45,-2.5,.35,.42,{pose:'dormindo'});
 faixa(['Conta nos comentários ou procura no site:','o link está na bio.'],{y:-4.7,w:8.8,fs:.42,cor:C.vinho,ct:C.papel,z:1.6});
 return luz(.72,.33)};
window.pronto=async(n,svg)=>{await Promise.all(['100px Peg','400 40px Hank','500 40px Hank'].map(f=>document.fonts.load(f)));window._p=L[n](svg);return true};
window.quadro=()=>{window._p();return ren.domElement.toDataURL('image/png')};
