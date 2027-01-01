import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import LETRAS from './letras.json';
LETRAS[' ']={a:230,c:[]};
const C={vinho:'#4C1B17',papel:'#F7F3EA',linho:'#E3DACB',mostarda:'#E3B23C',ocre:'#8F6200',areia:'#CDBBA2',taupe:'#A58A76',barro:'#7D5648',tijolo:'#A8483A',petroleo:'#33545C',pele:'#C98F6B',cabelo:'#2E1A17',noite:'#3A1613',asfalto:'#5F4238',vinhoM:'#6B2E27'};
let sem=7;const R=()=>{sem=(sem*16807)%2147483647;return sem/2147483647},rr=(a,b)=>a+(b-a)*R();
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ea=x=>{x=cl(x);return x*x*(3-2*x)},pv=(t,a,b)=>ea((t-a)/(b-a));
const mola=(t,a,d=.9)=>{const x=(t-a)/d;return x<=0?0:x>=2.2?1:1-Math.exp(-4.2*x)*Math.cos(8*x)};


const W=1080,H=1920,AM=+(window.AM||16);
const ren=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});ren.setSize(W,H);document.body.appendChild(ren.domElement);
const mundo=new THREE.Scene();let cena=mundo;const FOV=24,FOCO=2.7,DIST=19.2/2/Math.tan(FOV/2*Math.PI/180),PPU=100;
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
let prontoM=false;const troca=()=>{prontoM=true;const mp=new Map();mundo.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(!m.isMeshStandardMaterial)return;if(!mp.has(m)){const img=m.map&&m.map!==tex?m.map:null;mp.set(m,new THREE.ShaderMaterial({vertexShader:VM,fragmentShader:FM,defines:img?{IMG:1}:{},side:THREE.DoubleSide,transparent:!!m.transparent,uniforms:{...U,pap:{value:relevo},cor:{value:m.color},emi:{value:m.emi||new THREE.Color(m.metalness>.3?'#2a1c08':0)},rel:{value:m.rel??1.15},...(img?{img:{value:img}}:{})}}))}o.material=mp.get(m);o.userData.transp=!!m.transparent})};
let PX=0,PY=0;function pinta(cx,cy,kKey,kDome,cKey,cDome,ab,amb,glow,gp){if(!prontoM)troca();U.amb.value.copy(amb);U.gc.value.copy(glow);U.gp.value.copy(gp);const semS=[];mundo.traverse(o=>{if(o.isMesh&&(o.userData.transp||!o.castShadow)&&o.visible)semS.push(o)});
 ren.setRenderTarget(soma);ren.setClearColor(0,1);ren.clear();am.forEach((s,i)=>{lc.position.copy(s.d).multiplyScalar(30).add(new THREE.Vector3(0,0,2.5));lc.up.set(0,1,0);lc.lookAt(0,0,2.5);lc.updateMatrixWorld();
  semS.forEach(o=>o.visible=false);mundo.overrideMaterial=mProf;ren.setRenderTarget(mapa);ren.clear();ren.render(mundo,lc);mundo.overrideMaterial=null;semS.forEach(o=>o.visible=true);
  U.lm.value.multiplyMatrices(lc.projectionMatrix,lc.matrixWorldInverse);U.ld.value.copy(s.d);U.sem.value=i*7;U.lcor.value.copy(s.key?cKey:cDome).multiplyScalar(AM/s.n*(s.key?kKey/s.d.z:kDome));
  const x=cx+s.lx*ab,y=cy+s.ly*ab;const k=1-PX,pp=PPU/k;cam.position.set(x,y+PY,DIST*k+FOCO);cam.setViewOffset(W,H,-x*pp+s.jx,y*pp+s.jy,W,H);ren.setRenderTarget(alvo);ren.setClearColor('#1c0b09',1);ren.clear();ren.render(mundo,cam);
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
const parede=(a,b,c,cx=.5,cy=.45)=>{const k=document.createElement('canvas');k.width=432;k.height=540;const g=k.getContext('2d'),q=g.createRadialGradient(432*cx,540*cy,20,432*cx,540*cy,430);q.addColorStop(0,a);q.addColorStop(.55,b);q.addColorStop(1,c);g.fillStyle=q;g.fillRect(0,0,432,540);const m=peca(ret(15,25,.02),b,{z:-1.3,e:.1,irr:0});cena.add(m);return m};
// palavras recortadas; os fios so na primeira linha
const palavra=(txt,fs,cor)=>{const g=new THREE.Group(),k=fs/1000;let w=0;for(const c of txt)w+=LETRAS[c].a*k;let px=-w/2,tx=0,ty=-9;const m=mat(cor);for(const c of txt){const sp=new THREE.ShapePath();if(c==' '){px+=LETRAS[c].a*k;continue}for(const[o,...a]of LETRAS[c].c){const X=i=>a[i]*k+px,Y=i=>a[i]*k;if(o=='M')sp.moveTo(X(0),Y(1));else if(o=='L')sp.lineTo(X(0),Y(1));else if(o=='Q')sp.quadraticCurveTo(X(0),Y(1),X(2),Y(3))}
 const e=new THREE.Mesh(new THREE.ExtrudeGeometry(sp.toShapes(false),{depth:.075,bevelEnabled:true,bevelSize:.012,bevelThickness:.006,bevelSegments:1,curveSegments:8}),m);e.castShadow=e.receiveShadow=true;g.add(e);const p=e.geometry.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i)-Math.abs(X)*.6;if(Y>ty){ty=Y;tx=X}}px+=LETRAS[c].a*k}g.userData={w,tx,ty:ty+Math.abs(tx)*.6};return g};
const perfil=(gs)=>{const o={};gs.forEach(g=>g.children.forEach(e=>{const p=e.geometry.attributes.position;if(e.geometry.type!='ExtrudeGeometry')return;for(let i=0;i<p.count;i++){const b=Math.round((p.getX(i)+g.position.x)/.12),y=p.getY(i);for(let q=b-1;q<=b+1;q++){const v=o[q]??=[9,-9];v[0]=Math.min(v[0],y);v[1]=Math.max(v[1],y)}}}));return o};
const semSombra=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=false});return g};
const frase=(linhas,{y=5,fs=2,lh=.6,cor=C.papel,z=-.92,x=0,rot=-.025,fios=true,pai=cena,max=9,folga=.1}={})=>{const G0=G(pai,x,y,z);G0.rotation.z=rot;let Y=0,ant=null;linhas.forEach((l,n)=>{const t=(l.t||l).split(' ');let f=l.fs||fs,gs,tot;for(let v=0;v<2;v++){gs=t.map(p=>palavra(p,f,l.cor||cor));tot=gs.reduce((a,g)=>a+g.userData.w,0)+.25*f*(t.length-1);if(tot<=max)break;f*=max/tot}
 let X=-tot/2+(l.x||0);gs.forEach(g=>{g.position.x=X+g.userData.w/2;X+=g.userData.w+.25*f});const pf=perfil(gs);if(ant){Y-=lh*f;for(const b in pf)if(ant[b])Y=Math.min(Y,ant[b][0]-pf[b][1]-folga)}
 gs.forEach((g,i)=>{g.position.y=Y;g.position.z=z<-1?0:(i%2)*.05;if(fios&&n==0)g.add(fio(g.userData.tx,g.userData.ty-.05));G0.add(g);g.userData.y=Y;(G0.userData.ws??=[]).push(g)});ant={...(ant||{})};for(const b in pf)ant[b]=[pf[b][0]+Y,0]});return semSombra(G0)};
// em fundo claro as palavras ficam rentes a parede: sombra curta, para nao atrapalhar a leitura
const RENTE=-1.165;
// texto pequeno impresso (Hanken)
const letra=(ls,w,h,fs,cor,{z=.112,x=0,y=0,pai,peso=400,al='center',fonte='Hank',lh=1.32}={})=>{const c=document.createElement('canvas'),q=180;c.width=w*q;c.height=h*q;const g=c.getContext('2d');g.fillStyle=cor;g.font=`${peso} ${fs*q}px ${fonte}`;g.textAlign=al;g.textBaseline='middle';ls.forEach((l,i)=>{const a=[l,al=='left'?4:c.width/2,c.height/2+(i-(ls.length-1)/2)*fs*q*lh];g.fillText(...a);if(fonte=='Peg'){g.strokeStyle=cor;g.lineWidth=.016*q;g.strokeText(...a)}});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true}));m.position.set(x,y,z);m.receiveShadow=true;pai.add(m);return m};
const onda=(y,h,cor,z,passo,amp,x0=-8)=>cena.add(peca(F(s=>{s.moveTo(x0,y);for(let X=x0;X<9;X+=passo)s.quadraticCurveTo(X+passo/2,y+amp*rr(1.4,2.2),X+passo,y);s.lineTo(10,y-h);s.lineTo(x0,y-h);s.closePath()}),cor,{z,irr:.004}));
const mesa=(y,cor,cor2,z=1.2)=>{cena.add(peca(ret(17,12,.02,0,y-6),cor,{z,irr:.004}));cena.add(peca(ret(17,.34,.02,0,y-.12),cor2,{z:z+.12,irr:.004}))};
const xicara=(pai,x,y,z,s,c1,c2,vapor=true)=>{const g=G(pai,x,y,z);g.scale.set(s,s,1);P(g,F(q=>q.absellipse(0,0,1.25,.24,0,Math.PI*2)),c2,{z:0},0,-.98);P(g,circ(.46),c1,{z:.05,furos:[circ(.27)]},.93,-.15);P(g,fecha(['M',-.9,.5],['L',.9,.5],['C',.95,-.5,.55,-.98,.35,-.98],['L',-.35,-.98],['C',-.55,-.98,-.95,-.5,-.9,.5]),c1,{z:.18});P(g,F(q=>q.absellipse(0,0,.9,.17,0,Math.PI*2)),c2,{z:.3},0,.5);P(g,F(q=>q.absellipse(0,0,.74,.11,0,Math.PI*2)),C.cabelo,{z:.42,e:.02},0,.49);
 if(vapor)[[-.28,0],[.25,.25]].forEach(([a,b])=>P(g,galho([[a,.85+b],[a+.2,1.25+b],[a-.12,1.65+b],[a+.1,2.05+b]],.07,.02),C.papel,{z:.1,e:.04}));return g};
const estrela=(r,n=5,k=.42)=>F(s=>{for(let i=0;i<n*2;i++){const q=i%2?r*k:r,a=i/(n*2)*Math.PI*2+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath()});
const gota=(r)=>fecha(['M',0,r*1.7],['C',r*.35,r*.9,r,r*.45,r,-.05*r],['C',r,-r*1.25,-r,-r*1.25,-r,-.05*r],['C',-r,r*.45,-r*.35,r*.9,0,r*1.7]);
// boneco de frente, com colchetes nas juntas
function boneco(pai,x,y,z,s,o){const g=G(pai,x,y,z);g.scale.set(s,s,1);g.ol=[];g.pup=[];g.br=[];g.sb=[];const D=G(g);
 if(!o.soCabeca)P(D,fecha(['M',-1.3,-3.2],['L',-1.36,-.75],['Q',-1.3,-.1,-.5,.06],['L',.5,.06],['Q',1.3,-.1,1.36,-.75],['L',1.3,-3.2]),o.roupa,{z:0});
 if(o.gola&&!o.soCorpo)P(D,fecha(['M',-.55,.1],['Q',0,-.55,.55,.1],['L',.38,.16],['Q',0,-.22,-.38,.16]),o.gola,{z:.12,e:.04});
 if(o.soCorpo)o.pent=0;else P(D,ret(.56,.75,.12,0,.2),o.sombra||o.pele,{z:.06});
 const cb=G(D,0,1.42,.2);cb.visible=!o.soCorpo;cb.rotation.z=o.inc||0;const R=o.cabelo;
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
 [-1,1].forEach(k=>{const e=G(cb,k*dx,.12,zr);g.ol.push(e);
  if(ol=='fechado')P(e,fecha(['M',-.21,.06],['Q',0,-.17,.21,.06],['L',.2,.12],['Q',0,-.07,-.2,.12]),C.cabelo,{e:.015,irr:0});
  else{const r=o.or||.24;P(e,circ(r),'#FFFDF6',{e:.015,irr:.001});g.pup.push([P(e,circ(r*.45),C.cabelo,{z:.03,e:.012,irr:0},(o.px||0)*r,(o.py||0)*r),r]);
   if(ol=='cansado'){P(e,F(q=>{q.absellipse(0,0,r+.02,r+.02,.18,Math.PI-.18);q.closePath()}),o.sombra,{z:.055,e:.012,irr:0});P(e,fecha(['M',-.24,-.26],['Q',0,-.46,.24,-.26],['Q',0,-.37,-.24,-.26]),o.sombra,{e:.012,irr:0})}}
  const sb=P(e,ret(.44,.085,.035),R,{z:.04,e:.02,irr:.001},0,(o.sy??.38));sb.rotation.z=k*(o.sr||0);g.sb.push([sb,sb.position.y])});
 P(cb,fecha(['M',-.07,.05],['Q',-.17,-.2,.0,-.23],['Q',.17,-.2,.07,.05]),o.nariz||o.sombra,{z:.18,e:.05,irr:.001},0,-.1);
 if(o.rosto!==0)[-1,1].forEach(k=>P(cb,circ(o.rb||.17),o.rosto||'#D9775F',{z:.17,e:.012,irr:.001},k*.6,-.3));
 const b=G(cb,0,-.58,.2);const bz=o.boca;
 if(bz=='reta')P(b,ret(.34,.06,.02),C.vinho,{e:.015,irr:0});
 if(bz=='torta')P(b,galho([[-.26,.02],[-.1,.08],[.06,-.05],[.26,.04]],.035,.035),C.vinho,{e:.015,irr:0});
 if(bz=='triste')P(b,galho([[-.24,-.1],[-.1,.04],[.1,.04],[.24,-.1]],.04,.04),C.vinho,{e:.015,irr:0});
 if(bz=='grito'){P(b,F(q=>q.absellipse(0,0,.34,.3,0,Math.PI*2)),C.vinho,{e:.015,irr:.001},0,-.02);P(b,ret(.4,.1,.03),'#FFFDF6',{z:.03,e:.012,irr:0},0,.17);P(b,F(q=>q.absellipse(0,0,.17,.09,0,Math.PI*2)),C.tijolo,{z:.03,e:.012,irr:0},0,-.2)}
 if(bz=='riso')P(b,fecha(['M',-.36,.08],['Q',0,-.06,.36,.08],['Q',.05,-.5,-.36,.08]),'#FFFDF6',{e:.02,irr:0});
 if(bz=='o')P(b,F(q=>q.absellipse(0,0,.11,.15,0,Math.PI*2)),C.vinho,{e:.015,irr:0});
 if(o.oculos){[-1,1].forEach(k=>P(cb,circ(.37),C.mostarda,{z:.27,e:.03,irr:0,furos:[circ(.31)]},k*.4,.12));P(cb,ret(.14,.06,.02),C.mostarda,{z:.27,e:.03,irr:0},0,.14)}
 // bracos: [ombro x,y, angulo braco, angulo antebraco, z]
 (o.bracos||[]).forEach(([a,b2,r1,r2,bz2=.55,L1=1.05,L2=1.0])=>{const seg=(L,r0,r1)=>F(q=>{q.absarc(0,0,r0,Math.PI/2,Math.PI*1.5);q.lineTo(L,-r1);q.absarc(L,0,r1,-Math.PI/2,Math.PI/2);q.closePath()});const A=G(D,a,b2,bz2,peca(seg(L1,.29,.23),o.manga||o.roupa,{irr:.004}));A.rotation.z=r1;const c0=colchete(.08);c0.position.z=.12;A.add(c0);const Bb=G(A,L1,0,.12,peca(seg(L2,.22,.16),o.manga||o.roupa,{irr:.004}));Bb.rotation.z=r2;g.br.push([A,r1,Bb,r2]);const c1=colchete(.07);c1.position.z=.12;Bb.add(c1);P(Bb,circ(.23),o.pele,{z:-.05},L2+.14,0);if(o.polegar&&a<0){P(Bb,ret(.17,.5,.08),o.pele,{z:-.02},L2+.12,-.33)}if(o.dedo&&a>0)P(Bb,ret(.42,.13,.06),o.pele,{z:.0},L2+.45,.04)});
 return{g,D,cb,inc:o.inc||0}}
// livro aberto visto de frente para quem olha (capa virada para nos)
const livroCapa=(pai,x,y,z,s,cor,rot=0,simb)=>{const g=G(pai,x,y,z);g.scale.set(s,s,1);g.rotation.z=rot;[-1,1].forEach(k=>{const h=G(g);P(h,ret(1.55,2.05,.04,k*.8,0),C.papel,{z:0,e:.05},0,.07);P(h,ret(1.62,2.1,.06,k*.82,0),cor,{z:.1});h.rotation.y=k*.16});P(g,ret(.2,2.12,.04),C.vinhoM,{z:.2,e:.05});if(simb)simb(g);return g};
const PELE=[['#C98F6B','#A86E4E'],['#8A5A3E','#6A4029'],['#E2B28E','#C48B66'],['#A9714F','#87543A']];
const luz=(kKey,kDome,ck='#FFF3E2',cd='#FAF6F2',amb='#5d534a',glow='#000000',gk=0,gp=[0,2,3])=>()=>pinta(.25,.25,kKey,kDome,new THREE.Color(ck),new THREE.Color(cd),.05,new THREE.Color(amb),new THREE.Color(glow).multiplyScalar(gk),new THREE.Vector3(...gp));
const svgForma=(url,sel,esc)=>{const d=new SVGLoader().parse(url);return d.paths.filter((_,i)=>sel.includes(i)).map(p=>SVGLoader.createShapes(p).map(s=>{const f=v=>new THREE.Vector2(v.x*esc,-v.y*esc),e=s.extractPoints(4);const o=new THREE.Shape(e.shape.map(f));e.holes.forEach(h=>o.holes.push(new THREE.Path(h.map(f))));return o})).flat()};
const extr=(forma,cor,z,e=.1)=>{const m=new THREE.Mesh(new THREE.ExtrudeGeometry(forma,{depth:e,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:1}),mat(cor));m.position.z=z;m.castShadow=m.receiveShadow=true;return m};

// ================= cores da saga: as lombadas dos cinco livros =================
const N={noite:'#0E1230',azul:'#1C2456',viol:'#343A82',ceu:'#4F74B8',claro:'#A9C4E6',lua:'#F4F3EC',limao:'#C3DC4A',cian:'#57B4DA',ambar:'#EDA43C',rosa:'#DB62A0',laranja:'#EA6A45'};
const PEL=['#DDAA85','#BE8461'],PELF=['#E6B692','#C98D68'],ROUPAO='#6C9CC2',ROUPAO2='#91B9D8',FAIXA='#33527E';
const passo12=t=>Math.floor(t*12+1e-6);
const acaso=(k,i)=>{const x=Math.sin(k*127.1+i*311.7)*43758.5453;return x-Math.floor(x)-.5};
let QD=0;const tr=(i,a=.012)=>acaso(QD,i)*a;           // tremido de stop motion
const some=(t,a,d=.45)=>Math.max(.001,mola(t,a,d));     // aparece com um pulinho
const S=(g,k)=>g.scale.set(k,k,1);
const palco=(f,dy=2.7,k=1.1)=>{const a=cena,g=G(a,0,dy,0);g.scale.set(k,k,1);cena=g;f();cena=a;return g};
const espaco=(n,s,c1=N.azul,c2=N.noite)=>{parede(c1,c2,'#080a1f',.5,.42);sem=s;const est=[];for(let i=0;i<n;i++){const x=rr(-6,6),y=rr(-9.5,9.5),g=i%5==0;if(y>2.9&&y<7.7&&Math.abs(x)<5.1)continue;est.push([P(cena,g?estrela(rr(.13,.2),4,.3):circ(rr(.035,.075)),i%4?N.lua:N.claro,{z:-1.17,e:.03,irr:0},x,y),g,i])}
 onda(-5.6,9,N.viol,-1.05,4.6,.6);onda(-6.7,9,'#28306C',-.75,3.7,.5,-9);onda(-7.9,9,N.azul,-.4,5.1,.45);return t=>est.forEach(([o,g,i])=>{if(g){const k=1+.35*Math.sin(t*3+i*2);o.scale.set(k,k,1);o.rotation.z=.12*Math.sin(t*2+i)}})};
const titulo=(l,o={})=>{const ws=frase(l,{y:5.75,cor:N.lua,...o}).userData.ws,y0=ws[0].userData.y;if(o.z!==RENTE)ws.forEach(g=>{if(g.userData.y<y0-.01)g.position.z=-.13});return ws};
const desce=(ws,t,a,p=.16)=>ws.forEach((g,i)=>{const t1=a+i*p,y=g.userData.y;g.position.y=y+9-9*pousa(t,t1,.85);g.rotation.z=t<t1?0:Math.sin((t-t1)*4.6+i*1.7)*.12*Math.exp(-(t-t1)*1.7)+Math.sin(t*1.5+i*2)*.008+tr(i+40,.006)});
// legenda em tira de papel, na faixa fixa logo abaixo do palco
const legenda=(ls,{cor=N.lua,ct=N.noite,fs=.5,w,z=.5}={})=>{fs=Math.min(fs,8.5/(Math.max(...ls.map(l=>l.length))*.485));const h=.5+ls.length*fs*1.3,y0=ls.length>1?-3.74:-3.88,L0=w||Math.min(8.8,Math.max(...ls.map(l=>l.length))*fs*.53+.9),g=G(cena,0,-3.88,z);P(g,ret(L0,h,.05),cor);letra(ls,L0-.1,h,fs,ct,{pai:g,peso:500,lh:1.3});semSombra(g);return(t,a)=>{const k=pousa(t,a,.5);g.position.y=y0-(1-k)*9.5;g.rotation.z=-.012+(1-k)*.25+tr(9,.004)}};
const planeta=(x,y,z,r,c1,c2,anel)=>{const g=G(cena,x,y,z);if(anel)P(g,F(q=>q.absellipse(0,0,r*1.75,r*.42,0,Math.PI*2)),anel,{z:-.12,furos:[F(q=>q.absellipse(0,0,r*1.45,r*.28,0,Math.PI*2))]},0,0,-.25);P(g,circ(r),c1);P(g,fecha(['M',-r*.93,r*.3],['Q',0,r*.02,r*.95,r*.22],['L',r*.98,-.02*r],['Q',0,-r*.25,-r*.99,.05*r]),c2,{z:.1,e:.03});if(anel){const f=fecha(['M',-r*1.75,0],['C',-r*1.7,-r*.56,r*1.7,-r*.56,r*1.75,0],['L',r*1.45,0],['C',r*1.4,-r*.37,-r*1.4,-r*.37,-r*1.45,0]);P(g,f,anel,{z:.2},0,0,-.25)}return g};
const roupao=b=>{const D=b.D;P(D,fecha(['M',-.5,.1],['L',0,-1.35],['L',.5,.1],['Q',0,-.4,-.5,.1]),N.lua,{z:.1,e:.03});[-1,1].forEach(k=>P(D,fecha(['M',k*.42,.16],['L',k*.78,.02],['L',k*.12,-1.75],['L',k*-.12,-1.5]),ROUPAO2,{z:k>0?.16:.2,e:.04}));P(D,ret(2.62,.3,.04),FAIXA,{z:.24,e:.04},0,-1.95);P(D,ret(.36,.42,.06),FAIXA,{z:.3,e:.05},.25,-1.95);P(D,fecha(['M',.15,-2.1],['L',.4,-2.1],['L',.62,-2.95],['L',.3,-2.9]),FAIXA,{z:.27,e:.04})};
const pernas=(D,calca,sap,[a,b]=[.06,-.06],listra)=>[[-.62,a],[.62,b]].map(([x,r],i)=>{const g=G(D,x,-3.0,-.1-i*.02);g.rotation.z=r;P(g,ret(.72,1.7,.1,0,-.75),calca);if(listra)[-.2,.1].forEach(q=>P(g,ret(.07,1.4,.01,q,-.85),listra,{z:.1,e:.015,irr:0}));P(g,fecha(['M',-.45,-1.95],['C',-.6,-1.45,.6,-1.45,.45,-1.95]),sap,{z:.12});return[g,r]});
const arthur=(x,y,z,s,o={},pai=cena)=>{const b=boneco(pai,x,y,z,s,{pele:PEL[0],sombra:PEL[1],cabelo:'#5A3525',pent:'curto',roupa:ROUPAO,olho:'aberto',or:.27,py:0,sr:-.3,sy:.46,boca:'torta',...o});roupao(b);return b};
const ford=(x,y,z,s,o={},pai=cena)=>{const b=boneco(pai,x,y,z,s,{pele:PELF[0],sombra:PELF[1],cabelo:'#B4602F',pent:'curto',roupa:N.ambar,gola:N.viol,olho:'aberto',or:.25,sr:.12,sy:.44,boca:'reta',...o});P(b.D,fecha(['M',-1.05,-.12],['L',-.75,.02],['L',1.25,-2.6],['L',1.25,-3.1]),'#8A5A34',{z:.14,e:.04});return b};
const LP=[N.lua,N.lua,'#9DB4D8'],sapA=N.laranja;
const pano=(pai,x,y,z,w,h)=>{const g=G(pai,x,y,z);P(g,fecha(['M',-w/2,0],['Q',0,-.12,w/2,0],['C',w/2+.12,-h/2,w/2-.1,-h*.75,w/2+.05,-h],['Q',0,-h+.14,-w/2,-h],['C',-w/2+.1,-h*.75,-w/2-.1,-h/2,-w/2,0]),N.laranja);[.78,.88].forEach(q=>P(g,ret(w*.97,.1,.01,0,-h*q),N.lua,{z:.1,e:.02,irr:.002}));return g};
const nave=(pai,x,y,z,s)=>{const cor='#D9C23F',c2='#A3902B',g=G(pai,x,y,z);g.scale.set(s,s,1);P(g,ret(2.2,.5,.05,.1,1.1),c2,{z:-.1});P(g,fecha(['M',-3,-.75],['L',-2.7,.55],['L',-1.7,.95],['L',1.9,.95],['L',2.8,.45],['L',3.1,-.75]),cor);P(g,ret(6.2,.36,.04,0,-.82),c2,{z:.1});[-2,-1.1,-.2,.7,1.6].forEach(a=>P(g,ret(.45,.34,.05),N.noite,{z:.1,e:.03},a,.2));return g};
// vida nos bonecos
const olha=(b,x,y)=>b.g.pup.forEach(([m,r])=>{m.position.x=x*r;m.position.y=y*r});
const pisca=(b,t,f=0)=>{const q=(t+f)%2.7;b.g.ol.forEach(e=>e.scale.y=q<.17?.12:1)};
const braco=(b,i,d1=0,d2=0)=>{const[A,r1,B,r2]=b.g.br[i];A.rotation.z=r1+d1+tr(i+3,.012);B.rotation.z=r2+d2+tr(i+5,.012)};
const cabeca=(b,r,x=0,y=0)=>{b.cb.rotation.z=b.inc+r+tr(7,.01);b.cb.position.x=(b.x0??=b.cb.position.x)+x;b.cb.position.y=(b.y0??=b.cb.position.y)+y};
const sobr=(b,d)=>b.g.sb.forEach(([m,y])=>m.position.y=y+d);

// ================= um pedaco de pao: historia original, numa estacao de trem =================
const J={noite:'#1F2F36',fundo:'#3A545C',medio:'#5E7A80',claro:'#9DB0B0',nevoa:'#C9CFC8',papel:'#F4EFE4',most:'#E3B23C',tij:'#B5583B',mad:'#5A3E30',mad2:'#7A5440',pao:'#C98F4E',casca:'#A56A35',miolo:'#F3E2BE',vinho:'#4C1B17',luz:'#F0D08A'};
const PN=['#8A5A3E','#6A4029'],PG=['#D3A07C','#B07D5A'];
const tit=(l,o={})=>titulo(l,{y:5.9,fs:2.3,cor:J.papel,...o});
const leg=(ls,z=2.4)=>{legenda(ls,{z,cor:J.papel,ct:J.vinho})(9,0)};
const perna=(D,cal,sap,furo)=>[-.55,.55].forEach((x,i)=>{const g=G(D,x,-2.75,.34);P(g,ret(.78,1.75,.3,0,-.7),cal);P(g,fecha(['M',-.45,-1.95],['C',-.6,-1.45,.6,-1.45,.45,-1.95]),sap,{z:.12});if(furo&&i)P(g,circ(.13),PG[0],{z:.24,e:.02},.05,-1.72)});
const cachecol=(D)=>{P(D,ret(1.5,.42,.2),J.most,{z:.3},0,.12);P(D,ret(.42,1.5,.08),J.most,{z:.26},.42,-.7,.06);[-.12,.12].forEach(q=>P(D,ret(.06,.3,.01),J.most,{z:.26},.48+q,-1.55))};
// ela: cachos e cachecol mostarda. o cachecol e a pista de que a adulta e a mesma pessoa
const ela=(x,y,z,s,o={},pai=cena)=>{const b=boneco(pai,x,y,z,s,{pele:PN[0],sombra:PN[1],cabelo:'#2C1C1A',pent:o.adulta?'coque':'cachos',roupa:o.adulta?J.vinho:J.medio,olho:'aberto',or:.26,sr:-.25,sy:.44,boca:'triste',rosto:'#B5654C',rb:.15,...o});cachecol(b.D);if(o.pe)pernas(b.D,J.noite,J.mad,[0,0]);else if(!o.sem)perna(b.D,J.noite,J.mad);return b};
// ele: gorro tijolo, casaco remendado e sapato furado
const ele=(x,y,z,s,o={},pai=cena)=>{const b=boneco(pai,x,y,z,s,{pele:PG[0],sombra:PG[1],cabelo:'#3B2A22',pent:'curto',roupa:J.mad2,gola:J.nevoa,olho:'aberto',or:.25,sr:-.1,sy:.42,boca:'reta',...o});
 P(b.cb,fecha(['M',-1.08,.5],['C',-1.1,1.75,1.1,1.75,1.08,.5]),J.tij,{z:.26});P(b.cb,ret(2.3,.36,.12),'#96452D',{z:.34},0,.58);P(b.cb,circ(.24),J.nevoa,{z:.3},0,1.55);
 [[-.6,-1.1,J.medio,.1],[.55,-2.1,J.tij,-.12]].forEach(([a,q,c,r])=>{const g=P(b.D,ret(.62,.6,.04),c,{z:.1,e:.03},a,q,r);[-.2,0,.2].forEach(k=>P(g,ret(.04,.16,.01),J.papel,{z:.1,e:.015,irr:0},k,.27))});
 if(o.pe)pernas(b.D,J.noite,J.mad,[0,0]);else if(!o.sem)perna(b.D,'#4A4F4C',J.mad,1);return b};
const filao=(pai,x,y,z,s=1,r=0)=>{const g=G(pai,x,y,z);S(g,s);g.rotation.z=r;P(g,F(q=>q.absellipse(0,0,1.5,.52,0,Math.PI*2)),J.pao);[-.75,-.1,.55].forEach(k=>P(g,galho([[k-.16,-.14],[k+.02,.08],[k+.3,.26]],.07,.03),J.miolo,{z:.11,e:.03}));return g};
const meio=(pai,x,y,z,s=1,l=1,r=0)=>{const g=G(pai,x,y,z);g.scale.set(s*l,s,1);g.rotation.z=r;P(g,fecha(['M',0,.5],['C',-.9,.55,-1.5,.35,-1.5,0],['C',-1.5,-.35,-.9,-.55,0,-.5],['L',.1,-.25],['L',-.06,0],['L',.1,.25]),J.pao);P(g,fecha(['M',-.05,.42],['L',.16,.25],['L',.04,.02],['L',.18,-.22],['L',-.05,-.42],['Q',-.25,0,-.05,.42]),J.miolo,{z:.1,e:.05});P(g,galho([[-.95,-.12],[-.8,.08],[-.5,.24]],.07,.03),J.miolo,{z:.11,e:.03});return g};
const mao=(b,i,f)=>{const q=G(b.g.br[i][2],1.2,0,.35);q.rotation.z=-(b.g.br[i][1]+b.g.br[i][3]);f(q)};
const marmita=(pai,x,y,z,s=1)=>{const g=G(pai,x,y,z);S(g,s);P(g,F(q=>q.absellipse(0,.45,1.1,.3,0,Math.PI*2)),J.claro);P(g,F(q=>q.absellipse(0,.45,.92,.2,0,Math.PI*2)),J.noite,{z:.1,e:.02});P(g,fecha(['M',-1.1,.42],['Q',0,.0,1.1,.42],['L',.98,-.55],['Q',0,-.8,-.98,-.55]),J.claro,{z:.12});return g};
// estacao: parede, arcos, relogio, banco
const relogio=(x,y,h,m,z=-.85,s=1)=>{const g=G(cena,x,y,z);S(g,s);P(g,circ(1.0),J.noite);P(g,circ(.84),J.papel,{z:.1,e:.03});for(let i=0;i<12;i++){const a=i/12*6.283;P(g,circ(.05),J.noite,{z:.14,e:.015,irr:0},Math.sin(a)*.68,Math.cos(a)*.68)}[[h,.42,.07],[m,.62,.045]].forEach(([a,c,w])=>{const q=P(g,ret(w*2,c,.02,0,c/2),J.noite,{z:.17,e:.02,irr:0});q.rotation.z=-a/12*6.283});return g};
const estacao=(o={})=>{const[a,b,c]=o.cor||[J.medio,J.fundo,J.noite];parede(a,b,c,.5,.4);palco(()=>{[-4.1,0,4.1].forEach(x=>{P(cena,F(s=>{s.moveTo(x-1.55,-5);s.lineTo(x-1.55,-.9);s.absarc(x,-.9,1.55,Math.PI,0,true);s.lineTo(x+1.55,-5);s.closePath()}),o.arco||J.noite,{z:-1.02})});mesa(-5.0,o.chao||J.mad,o.borda||J.mad2,-.3);if(!o.semBanco){P(cena,ret(7.6,.38,.06),J.mad2,{z:.1},0,-2.7);P(cena,ret(7.6,.34,.06),J.mad2,{z:.1},0,-2.1);P(cena,ret(7.9,.42,.06),'#8C6249',{z:.3},0,-3.6);[-3.4,3.4].forEach(x=>P(cena,ret(.32,3.3,.04),J.mad,{z:.2},x,-3.45))}})};
const baixo=[[-1.05,-.45,-1.35,.95,.6],[1.05,-.45,-1.8,-.95,.6]];
const manha={cor:['#D9B98A','#B58B63','#6E5142'],arco:'#F0D9AE'};
const c1=()=>{estacao();tit(['ela estava',{t:'com fome.',cor:J.most}],{fs:2.5});palco(()=>{relogio(3.3,-.55,8.3,4,-.8,.72);ela(-1.1,-1.55,.5,.66,{px:.1,py:-.5,bracos:baixo})});leg(['Não era uma fome passageira.'])};
const c2=()=>{estacao({semBanco:1});tit(['nenhuma saída.'],{fs:2.5,y:5.3});palco(()=>{P(cena,ret(3.9,3.6,.05),J.mad,{z:-.8},2.75,-1.3);P(cena,ret(3.4,2.3,.04),J.nevoa,{z:-.65,e:.05},2.75,-1.0);[-1.1,-.55,0,.55,1.1].forEach(k=>P(cena,ret(3.4,.07,.01),J.claro,{z:-.55,e:.02,irr:0},2.75,-1.0+k*.9));const t=G(cena,2.75,-1.0,-.35);t.rotation.z=-.06;P(t,ret(2.3,.9,.05),J.vinho);semSombra(letra(['fechado'],2.2,.9,.72,J.papel,{pai:t,fonte:'Peg'}));const b=ela(-1.7,-1.7,.4,.67,{px:.1,py:-.8,pe:1,bracos:baixo});marmita(b.D,0,-1.75,.95,.8)});leg(['Era daqueles dias em que parecia','não existir mais nenhuma saída.'])};
const c3=()=>{estacao({semBanco:1});tit(['continuar.'],{fs:2.9,y:5.3});palco(()=>{relogio(-3.1,-1.0,10,2,-.75,1.35);[[1.0,.9],[3.3,.9],[5.4,.9]].forEach(([x,s],i)=>{const g=G(cena,x+1.1,-3.1,-.5);P(g,ret(2.15,2.6,.1),i%2?'#8A4330':J.tij);P(g,ret(1.3,1.0,.06),J.luz,{z:.1,e:.03},0,.35);[-.55,.55].forEach(k=>P(g,circ(.34),J.noite,{z:.1},k,-1.4))});ela(-.6,-2.5,.5,.5,{px:.6,py:.1,pe:1,bracos:[[-1.05,-.45,-1.9,.3,.5],[1.05,-.45,-1.2,.4,.5]]})});leg(['Ela só precisava encontrar','alguma maneira de continuar.'])};
const c4=()=>{estacao();tit(['até que...'],{fs:2.8,y:5.3});palco(()=>{relogio(0,.4,10.5,6,-.8,.75);ela(-2.2,-1.55,.5,.64,{px:.55,py:.1,sr:-.4,boca:'o',bracos:baixo});ele(2.3,-1.55,.5,.64,{px:-.55,py:.05,bracos:baixo})});leg(['Alguém fez algo inesperado.'])};
const c5=()=>{estacao({semBanco:1});tit(['ele também',{t:'tinha pouco.',cor:J.most}],{fs:2.3,y:6.2});palco(()=>{const b=ele(0,-1.85,.4,.64,{pe:1,px:.1,py:-.7,bracos:baixo});filao(b.D,0,-1.55,.95,.95,.04)});leg(['Um garoto, que também tinha','seus próprios problemas...'])};
const bracoG=(x,y,l,cor,pele,rem)=>{const g=G(cena,x,y,.6);g.scale.x=l;P(g,ret(4.6,1.35,.3,-2.6,0),cor);P(g,ret(.45,1.5,.1,-.45,0),rem,{z:.1});P(g,circ(.72),pele,{z:.05},.3,0);[-.34,0,.34].forEach((k,i)=>P(g,ret(.95,.3,.14),pele,{z:.55},.95,k,0));return g};
const c6=()=>{estacao({semBanco:1});tit(['metade para',{t:'cada um.',cor:J.most}],{fs:2.5});palco(()=>{meio(cena,-.3,-2.2,.9,1.25,1,.08);meio(cena,.45,-2.2,.9,1.25,-1,-.08);bracoG(-2.75,-2.35,1,J.mad2,PG[0],J.nevoa);bracoG(2.9,-2.35,-1,J.mad2,PG[0],J.nevoa);[[-.05,-3.2],[.25,-3.6],[.0,-4.1],[-.3,-3.8]].forEach(([x,y],i)=>P(cena,circ(.07+.02*(i%2)),J.miolo,{z:.7,e:.03},x,y))});leg(['...abriu mão de algo que','poderia fazer falta para ele.'])};
const c7=()=>{estacao();tit(['só um pedaço',{t:'de pão.',cor:J.most}],{fs:2.5});palco(()=>{ela(-1.95,-1.55,.5,.66,{px:.6,py:-.35,sr:-.4,boca:'o',bracos:[[-1.05,-.45,-1.35,.95,.6],[1.05,-.45,-.75,.75,.7]]});const b=ele(1.95,-1.55,.5,.66,{px:-.6,py:-.2,bracos:[[-1.05,-.45,-2.45,-.7,.7],[1.05,-.45,-1.8,-.95,.6]]});meio(cena,.25,-2.25,1.7,.62,1,0);meio(b.D,.1,-1.85,.95,.8,-1,0)});leg(['Era apenas um pedaço de pão.'])};
const c8=()=>{estacao();tit(['para os outros,','quase nada.'],{fs:2.4});palco(()=>{ela(-1.0,-1.55,.45,.56,{px:.3,py:-.5,boca:'reta',bracos:baixo});ele(1.15,-1.55,.45,.56,{px:-.3,py:-.5,bracos:baixo});[[-3.9,J.claro,1],[3.75,J.nevoa,-1]].forEach(([x,c,l])=>{const g=G(cena,x,-1.5,1.2);g.scale.set(.74*l,.74,1);P(g,fecha(['M',-1.0,.1],['Q',0,.4,1.0,.1],['L',1.3,-3.3],['L',-1.3,-3.3]),c);P(g,circ(.72),c,{z:.05},.1,1.0);P(g,ret(1.9,.2,.05),J.mad2,{z:.2},.15,1.45);P(g,ret(1.2,.75,.08),J.mad2,{z:.2},.1,1.85);[[-.5,-.14],[.5,.18]].forEach(([a,r])=>P(g,ret(.55,1.6,.08),J.noite,{z:-.1},a,-4.0,r));P(g,ret(1.15,.85,.08),J.mad,{z:.2},1.0,-2.9)})});leg(['Para qualquer outra pessoa,','talvez não significasse muita coisa.'])};
const c9=()=>{estacao({...manha,semBanco:1});tit(['para ela,',{t:'muito mais.',cor:J.vinho}],{fs:2.6,cor:J.vinho});palco(()=>{P(cena,circ(2.9),'#F3DFB4',{z:-.9},0,-1.9);const b=ela(0,-2.75,.3,1.0,{sem:1,px:0,py:-.45,sr:-.15,boca:'riso',bracos:[[-1.1,-.5,-1.2,1.3,.6],[1.1,-.5,-1.95,-1.3,.6]]});meio(b.D,.45,-1.15,1.05,.8,1,0);P(cena,ret(17,8,.02),J.mad,{z:1.7},0,-9.1)});leg(['Aquele gesto foi muito mais','do que matar a fome.'])};
const c10=()=>{estacao(manha);tit(['muito tempo',{t:'depois.',cor:J.vinho}],{fs:2.4,y:6.2,cor:J.vinho});palco(()=>{relogio(3.3,-.45,9,0,-.8,.72);ela(-.9,-1.6,.5,.65,{adulta:1,px:.5,py:.2,sr:0,boca:'reta',bracos:baixo});P(cena,ret(1.5,.95,.12),J.tij,{z:.6},2.3,-2.95);P(cena,ret(.6,.3,.1),J.mad,{z:.5},2.3,-2.4)});leg(['Aquele pequeno gesto seria','lembrado muito tempo depois.'])};
const c11=()=>{estacao({...manha,semBanco:1});tit(['algumas histórias',{t:'começam pequenas.',cor:J.vinho}],{fs:2.3,cor:J.vinho});palco(()=>{const g=G(cena,0,-4.1,.6);[-1,1].forEach(k=>{P(g,fecha(['M',0,-.45],['Q',k*1.9,.2,k*3.9,-.35],['L',k*3.9,.35],['Q',k*1.9,.95,0,.25]),J.vinho,{z:-.1},0,-.12);P(g,fecha(['M',0,-.4],['Q',k*1.9,.3,k*3.7,-.25],['L',k*3.5,.5],['Q',k*1.8,1.05,0,.3]),J.papel,{z:.05});[.05,.25].forEach(q=>P(g,galho([[k*.5,q+.25],[k*1.8,q+.48],[k*3.1,q+.2]],.03,.03),J.nevoa,{z:.17,e:.02}))});P(cena,ret(3.4,.2,.04),J.mad2,{z:.25},0,-2.75);[-1.45,1.45].forEach(x=>P(cena,ret(.15,.95,.02),J.mad,{z:.2},x,-3.1));ela(-.75,-1.65,.35,.38,{px:.5,py:0,boca:'riso',bracos:baixo});ele(.8,-1.65,.35,.38,{px:-.5,py:0,boca:'riso',bracos:baixo})});leg(['Algumas histórias não começam','com grandes acontecimentos.'])};
const c12=()=>{estacao(manha);tit(['às vezes,',{t:'começam assim.',cor:J.vinho}],{fs:2.6,cor:J.vinho});palco(()=>{ela(-1.75,-1.5,.5,.67,{adulta:1,px:.6,py:-.35,sr:0,boca:'riso',bracos:[[-1.05,-.45,-1.35,.95,.6],[1.05,-.45,-.95,.85,.7]]});const k=boneco(cena,2.05,-1.95,.5,.53,{pele:PG[0],sombra:PG[1],cabelo:'#8C4A2C',pent:'longo',roupa:J.claro,gola:J.papel,olho:'aberto',or:.28,px:-.5,py:.3,sr:-.45,sy:.48,boca:'o',bracos:[[-1.05,-.45,-2.5,-.7,.7],[1.05,-.45,-1.8,-.95,.6]]});perna(k.D,J.medio,J.mad);meio(cena,.55,-2.45,1.7,.6,1,0)});leg(['Com alguém que decide não deixar','outra pessoa passar fome.'])};
let SVGS;const c13=()=>{parede('#5A221D',C.vinho,'#3a1512',.5,.45);const g=G(cena,0,1.7,-.7),k=.058;svgForma(SVGS.simb,[0],k).forEach(s=>g.add(extr(s,C.mostarda,0,.14)));svgForma(SVGS.simb,[1],k).forEach(s=>g.add(extr(s,C.papel,.42,.16)));
 const n=G(cena,-4.35,-2.25,-.8);n.rotation.z=.035;const q=.03;const D=new SVGLoader().parse(SVGS.nome);D.paths.forEach((p,i)=>SVGLoader.createShapes(p).forEach(s=>{const e=s.extractPoints(8),f=v=>new THREE.Vector2(v.x*q,-v.y*q),o=new THREE.Shape(e.shape.map(f));e.holes.forEach(h=>o.holes.push(new THREE.Path(h.map(f))));n.add(extr(o,i==D.paths.length-1?C.mostarda:C.papel,0,.08))}));semSombra(n);letra(['@seboreando'],6,.9,.62,C.linho,{pai:cena,y:-3.6,z:-1.0})};
const LISTA=[c1,c2,c3,c4,c5,c6,c7,c8,c9,c10,c11,c12,c13];
window.pronto=async svg=>{SVGS=svg;await Promise.all(['100px Peg','400 40px Hank','500 40px Hank'].map(f=>document.fonts.load(f)));window.G_=LISTA.map((f,i)=>{sem=7+i*31;const g=cena=G(mundo);f();cena=mundo;return g});return true};
// storyboard: quadro(n) desenha a cena n parada
window.quadro=n=>{const i=Math.round(n)-1;window.G_.forEach((g,k)=>g.visible=k==i);const q=i>7;PX=.02;PY=0;pinta(.15,.1,.8,.4,new THREE.Color('#FFF3E2'),new THREE.Color(q?'#FFF4E6':'#F0F4F6'),.05,new THREE.Color(q?'#5d534a':'#4d5860'),new THREE.Color(0),new THREE.Vector3(0,2,3));return ren.domElement.toDataURL('image/jpeg',.94)};
