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
const frase=(linhas,{y=5,fs=2,lh=.6,cor=C.papel,z=-.92,x=0,rot=-.025,fios=true,pai=cena,max=9,folga=.1}={})=>{const G0=G(pai,x,y,z);G0.rotation.z=rot;let Y=0,ant=null;linhas.forEach((l,n)=>{const t=(l.t||l).split(' ');let f=l.fs||fs,gs,tot;for(let v=0;v<2;v++){gs=t.map(p=>palavra(p,f,l.cor||cor));tot=gs.reduce((a,g)=>a+g.userData.w,0)+.25*f*(t.length-1);if(tot<=max)break;f*=max/tot}
 let X=-tot/2+(l.x||0);gs.forEach(g=>{g.position.x=X+g.userData.w/2;X+=g.userData.w+.25*f});const pf=perfil(gs);if(ant){Y-=lh*f;for(const b in pf)if(ant[b])Y=Math.min(Y,ant[b][0]-pf[b][1]-folga)}
 gs.forEach((g,i)=>{g.position.y=Y;g.position.z=z<-1?0:(i%2)*.05;if(fios&&n==0)g.add(fio(g.userData.tx,g.userData.ty-.05));G0.add(g);g.userData.y=Y;(G0.userData.ws??=[]).push(g)});ant={...(ant||{})};for(const b in pf)ant[b]=[pf[b][0]+Y,0]});return G0};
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
const legenda=(ls,{cor=N.lua,ct=N.noite,fs=.5,w,z=.5}={})=>{fs=Math.min(fs,8.5/(Math.max(...ls.map(l=>l.length))*.485));const h=.5+ls.length*fs*1.3,y0=ls.length>1?-3.74:-3.88,L0=w||Math.min(8.8,Math.max(...ls.map(l=>l.length))*fs*.53+.9),g=G(cena,0,-3.88,z);P(g,ret(L0,h,.05),cor);letra(ls,L0-.1,h,fs,ct,{pai:g,peso:500,lh:1.3});return(t,a)=>{const k=pousa(t,a,.5);g.position.y=y0-(1-k)*9.5;g.rotation.z=-.012+(1-k)*.25+tr(9,.004)}};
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


// ---- tempo da voz: V(o,v) leva o segundo da gravação para o segundo dentro da cena
const TW=v=>v+.3+(v>43.9?.6:0)+(v>68.4?1.2:0),V=(o,v)=>TW(v)-o.ini;
// títulos: [[segundos da voz de cada palavra], linhas, segundo da voz em que sobe]
const tits=(o,op)=>{const q=o.tits.map(([ts,ls,z])=>({ws:titulo(ls,op),ts,z}));return t=>q.forEach(({ws,ts,z})=>ws.forEach((g,i)=>{const a=ts[i]??ts[ts.length-1]+(i-ts.length+1)*.16;desce([g],t,V(o,a)-.3);if(z!=null){const k=pv(t,V(o,z)+i*.03,V(o,z)+.42+i*.03);g.position.y+=10*k*k;g.visible=k<1}}))};
// legendas: [segundo da voz, linhas, segundo da voz em que sai (opcional)]
const legs=(o,op)=>{const L=o.legs||[],q=L.map(([a,ls,z],i)=>{const n=cena.children.length,f=legenda(ls,op),ant=L[i-1];return{g:cena.children[n],f,a:V(o,a)-.12,z:z!=null?V(o,z):L[i+1]?V(o,L[i+1][0])-.12:1e9,cai:z!=null,ent:!ant||ant[2]!=null}});
 return t=>q.forEach(({g,f,a,z,cai,ent})=>{g.visible=t>=a&&t<z+(cai?.4:0);if(!g.visible)return;f(t,ent?a:-9);const e=ent?0:Math.exp(-(t-a)*9);g.scale.set(1+.07*e,1+.07*e,1);g.rotation.z+=.06*e;if(cai&&t>z)g.position.y-=9*pv(t,z,z+.4)})};
const CN=[];const cenaN=(ini,fim,f)=>CN.push({ini,fim,f});
// 1 · a pergunta
const c1=(o={})=>{const ce=espaco(46,11),ws=tits(o,{fs:o.tit?2.35:2.75,y:o.tit?6:5.5});
 const pl=planeta(-3.5,-1.5,-.5,1.25,N.viol,'#4B53A6',N.rosa),p2=planeta(4.3,1.2,-.9,.55,N.laranja,'#F08C6C');
 const lg=legs(o,{z:1.7});const nv=nave(cena,9,2.45,-.75,.34);const nvs=o.sexta?[[-3.7,2.5,.4],[3.7,2.75,.34],[4.4,-.6,.26]].map(([x,y,s],i)=>nave(cena,x,y,-.7,s)):[];nv.visible=!o.sexta&&!o.guia;
 const g=G(cena,.6,.75,.9),b=arthur(0,0,0,o.leg?.72:.84,{px:-.5,py:.35,inc:.06,boca:o.sexta?'torta':'o',polegar:!o.guia,bracos:[[-1.08,-.42,2.72,-.35,.5],[1.08,-.5,-.75,-.5,.5]]},g),pe=pernas(b.D,N.lua,sapA,[-.22,.3],LP[2]);
 const to=pano(b.D,2.5,-1.55,.5,1.2,2.2);
 if(o.guia){const q=G(b.g.br[0][2],1.25,-.1,.35);q.rotation.z=-2.2;P(q,ret(1.25,1.6,.05,.05,-.03),N.lua,{z:-.1});P(q,ret(1.25,1.6,.05),N.azul);P(q,ret(.95,.9,.05,0,.15),N.limao,{z:.1,e:.03})}
 return t=>{ce(t);lg(t);ws(t);const v=pv(t,1.2,3.5);nv.position.x=8-15.5*v;nv.position.y=1.75+.3*Math.sin(v*3);nv.rotation.z=.04;
  g.position.set(.6+.12*Math.sin(t*1.3),(o.leg?1.12:.55)+.18*Math.sin(t*1.9),.9);g.rotation.z=-.17+.06*Math.sin(t*1.4)+tr(1,.008);braco(b,0,.16*Math.sin(t*6)*(t<1.4||t>2.9?1:.2));braco(b,1,.15*Math.sin(t*2));pe.forEach(([q,r],i)=>q.rotation.z=r+.14*Math.sin(t*2.6+i*2));to.rotation.z=.42+.14*Math.sin(t*2.2-.8);
  const w=cl((4.6-nv.position.x)/9);olha(b,t<1.35?-.5:.55-1.1*w,t<1.35?.35:.45);pisca(b,t,.4);cabeca(b,t<1.35?0:.08-.16*w);pl.rotation.z=.05*Math.sin(t);p2.position.y=1.2+.08*Math.sin(t*1.7)}};
// 2 · a casa
const c2=(o={})=>{parede('#8FB3DC','#7BA3D2','#56799F',.5,.3);const ws=tits(o,{fs:o.tit?1.95:2.1,cor:N.noite,z:RENTE,y:6.25});const lg=legs(o,{z:1.25});
 const nu=[[-4.6,2.9,.6],[1.3,3.2,.55]].map(([x,y,s])=>{const g=G(cena,x,y,-1);S(g,s);P(g,fecha(['M',-1.6,-.3],['C',-2,.4,-1,.75,-.75,.4],['C',-.6,1.1,.6,1.1,.75,.45],['C',1.4,.8,2,.1,1.5,-.3]),N.lua);return g});let am,casa,ch,t0,ar,pe,esc,fu=[];
 const pc=palco(()=>{onda(-2.4,14,'#4C6FA8',-.8,4.2,.4);
 casa=G(cena,-2.9,-1.65,-.35);{const h=casa;P(h,ret(.5,1.3,.02),N.viol,{z:-.1},.95,2.15);P(h,ret(3.4,2.8,.03),'#EBD9BE',{z:0},0,-.3);P(h,fecha(['M',-2.15,.95],['L',0,2.5],['L',2.15,.95]),N.laranja,{z:.14});P(h,ret(.75,1.45,.04),N.viol,{z:.12},-.75,-.97);const c=colchete(.06);c.position.set(-.5,-.95,.26);h.add(c);P(h,ret(1.05,.95,.03),N.lua,{z:.12},.75,-.3);P(h,ret(.85,.75,.02),N.cian,{z:.2,e:.02},.75,-.3);P(h,ret(.07,.8,.01),N.lua,{z:.24,e:.02,irr:0},.75,-.3);P(h,ret(.9,.07,.01),N.lua,{z:.24,e:.02,irr:0},.75,-.3);
  // rosto assustado da casa fica por conta das janelas
 }
 mesa(-3.25,'#27457A','#3A5F9C',.1);
 {const t=G(cena,3.0,-1.95,.45);t0=t;S(t,.86);esc=P(t,ret(.2,.95,.03),N.azul,{z:-.08},.1,1.0);P(t,ret(1.75,2.0,.12),N.ambar,{z:0},1.35,.85);P(t,ret(1.2,1.0,.08),N.claro,{z:.1,e:.03},1.3,1.15);P(t,ret(2.1,.22,.05),'#B87420',{z:.1},1.35,1.95);P(t,ret(3.3,1.15,.12),N.ambar,{z:.12},.65,-.2);[-.35,-.08,.19].forEach(x=>P(t,ret(.11,.55,.03),'#B87420',{z:.24,e:.03,irr:0},x-.2,-.1));P(t,ret(3.5,1.15,.55),N.azul,{z:.2},.75,-1.15);P(t,ret(3.05,.72,.35),N.noite,{z:.3,e:.04},.75,-1.15);t.rod=[-.35,.38,1.11,1.84].map(x=>{const r=P(t,circ(.29),N.claro,{z:.36,e:.06},x,-1.15);P(r,ret(.44,.08,.02),N.viol,{z:.08,e:.02,irr:0});return r});const pa=G(t,-.2,-.6,0);t.pa=pa;P(pa,ret(1.15,.24,.05),'#B87420',{z:.3},-.85,-.15);P(pa,fecha(['M',-1.3,.75],['Q',-1.7,-.1,-1.3,-1.1],['L',-1.95,-1.12],['Q',-2.15,-.1,-1.8,.8]),N.claro,{z:.4});
  for(let i=0;i<3;i++)fu.push(P(t,circ(.3),N.lua,{z:-.2},.1,1.6))}
 {ar=G(cena,-.25,-1.2,.62);ar.bs=[['aberto','o',-.35],['cansado','reta',0],['aberto','reta',0]].map(([olho,boca,sr])=>{const b=arthur(0,0,0,.62,{olho,or:.28,px:.1,boca,sr,bracos:[[-1.0,-.45,-1.3,.6,.5],[1.0,-.45,-1.8,-.6,.5]]},ar);b.pe=pernas(b.D,N.lua,sapA,[0,0],LP[2]);return b})}{am=ford(-4.05,-1.75,.7,.66,{px:.7,py:-.7,boca:'riso',dedo:1,bracos:[[-1.05,-.5,-1.4,.3,.5],[1.05,-.5,-.6,1.7,.6]]});pernas(am.D,'#8A5A34',N.viol)}});
 const TV=V(o,6.48)-1.0,TD=V(o,11.72),TF=V(o,16.28)-.25;return t=>{ws(t);lg(t);nu[0].position.x=-4.6+.12*t;nu[1].position.x=1.3-.1*t;
  const v=pousa(t,TV,1.7);t0.position.x=8.9-5.3*v;const and=t>TV-.1&&t<TV+1.9,vib=and?1:.45;t0.position.y=-1.98+tr(1,.07*vib);t0.rotation.z=tr(2,.014*vib);t0.rod.forEach(r=>r.rotation.z=t0.position.x*3.4);t0.pa.rotation.z=.1*Math.sin(Math.max(0,t-TV-2)*4)*(t<TD?1:.4);esc.position.y=1+tr(3,.06);
  fu.forEach((f,i)=>{const u=(t*1.1+i/3)%1;f.position.set(.1+u*.9,1.7+u*1.7,-.2);f.scale.set(.35+u*.9,.35+u*.9,1);f.visible=u<.86});casa.rotation.z=and?tr(4,.02):tr(4,.008);
  am.g.visible=t>TF;am.g.position.x=-4.05-(1-pousa(t,TF,.8))*4;braco(am,1,.16*Math.sin(t*7)*(t<TF+2?1:.4));pisca(am,t,.3);cabeca(am,.04*Math.sin(t*3));
  // em pé, olhando o trator; cai de lado e fica
  const q=cl((t-TD)/.42),e=q*q,u=t-TD-.42,p=u>0?.35*Math.exp(-u*7)*Math.abs(Math.sin(u*11)):0,n=t>TF+.45?2:q>.5?1:0;ar.bs.forEach((b,i)=>b.g.visible=i==n);const b=ar.bs[n];
  ar.rotation.z=(1-e)*(.02*Math.sin(t*3)+(and?tr(8,.03):0))+e*Math.PI/2;ar.position.x=-.25-.7*e;ar.position.y=-1.2-2.82*e+.9*Math.sin(q*Math.PI)*(1-q)+p+tr(5,.02);
  b.pe.forEach(([g,r],i)=>g.rotation.z=r+(q<1?.35*Math.sin(q*Math.PI)*(i?1:-1):n==1&&t>V(o,13.46)?.2*Math.sin(t*7+i*Math.PI):0));
  if(n==0){olha(b,.75,t<TV+.3?.1:-.1);cabeca(b,-.06+(and?tr(9,.05):0))}else if(n==1){olha(b,.1,-.75);pisca(b,t,.2);cabeca(b,.05*Math.sin(t*2))}else{olha(b,-.1,.75);pisca(b,t,.9);cabeca(b,.07)}}};
// 3 · o amigo
const c3=(o={})=>{parede('#3E3F8E',N.viol,'#1c1f4e',.5,.4);const ws=tits(o,{fs:2.2,y:5.95});const lg=legs(o,{z:2.15});
 let f,a,cs=[];palco(()=>{P(cena,ret(9.4,2.8,.3,0,-3.2),'#23275F',{z:-.5});
 f=ford(-2.75,-2.85,.3,.95,{px:.5,dedo:1,bracos:[[-1.05,-.5,-1.3,.9,.5],[1.05,-.5,-1.0,1.95,.6]]});a=arthur(2.75,-2.85,.3,.95,{px:-.6,or:.3,sr:-.4,sy:.5,boca:'o',bracos:[[-1.05,-.5,-1.35,.9,.5],[1.05,-.5,-1.75,-.8,.5]]});
 mesa(-5.0,'#6B4326','#8A5A34',1.6);
 [[-.62,-4.42],[.72,-4.42]].forEach(([x,y])=>{const g=G(cena,x,y,2.0);S(g,.78);if(x<0)g.scale.x=-.78;P(g,circ(.42),N.claro,{z:-.05,furos:[circ(.26)]},.62,.0);P(g,ret(1.1,1.4,.1),N.ambar);[-.25,.05,.35].forEach(q=>P(g,ret(.08,.95,.03),'#C27F22',{z:.1,e:.02,irr:0},q-.05,-.1));[[-.4,.7,.27],[0,.8,.33],[.4,.7,.27]].forEach(([p,b,r],i)=>P(g,circ(r),N.lua,{z:.08+i*.03},p,b));cs.push(g)})});
 const R=V(o,22.54);return t=>{ws(t);lg(t);const s=t>1.7?1:0,sus=pousa(t,R,.5);f.g.position.x=-2.75+.35*pv(t,1.4,1.9);f.g.rotation.z=-.07*pv(t,1.4,1.9);braco(f,1,t>.9?.16*Math.sin(t*7)*(t<R+1.2?1:.3):0,.1*Math.sin(t*7));braco(f,0,.05*Math.sin(t*2));olha(f,.55,t>R+1.2?.45:.05);pisca(f,t,1.1);cabeca(f,-.05+.05*Math.sin(t*3.4));sobr(f,.1*s);
  a.g.position.y=-2.85+.22*sus*Math.exp(-Math.max(0,t-R-.25)*1.5);olha(a,-.6,t<R?-.1:t>R+1.2?.55:.1);const k=1+.18*sus;a.g.ol.forEach(e=>e.scale.set(k,k,1));if(t<R-.2)pisca(a,t,.6);sobr(a,.2*sus);cabeca(a,.07*Math.sin(t*2.2)*(1-sus)+(t>R?tr(11,.05):0));braco(a,0,.5*sus,.35*sus);braco(a,1,-.1*sus);cs.forEach((c,i)=>c.rotation.z=t>R&&t<R+1?tr(20+i,.09):0)}};
// 4 · a Terra
const c4=(o={})=>{const ce=espaco(40,23),ws=tits(o,{fs:2.35,y:5.75});const lg=legs(o,{z:1.0});
 const g=G(cena,0,-.05,.1),K='#7FA65A';P(g,circ(2.4),N.ceu);
 P(g,fecha(['M',-1.75,1.1],['C',-1.0,1.9,.1,1.6,-.15,.95],['C',-.3,.5,-.95,.7,-.85,.1],['C',-.8,-.4,-1.7,-.1,-2.0,.35]),K,{z:.1,e:.04});P(g,fecha(['M',-.75,-.15],['C',.2,-.05,.35,-.7,-.05,-1.15],['C',-.3,-1.7,-.6,-1.85,-.7,-1.4],['C',-.8,-.9,-1.2,-.5,-.75,-.15]),K,{z:.1,e:.04});P(g,fecha(['M',.75,1.5],['C',1.4,1.4,2.0,.7,1.95,.0],['C',1.6,-.5,1.2,-.1,.95,.35],['C',.6,.7,.4,1.2,.75,1.5]),K,{z:.1,e:.04});
 const ol=[],sb=[];[-1,1].forEach(k=>{const e=G(g,k*.66,.2,.2);P(e,circ(.42),'#FFFDF6',{e:.03});ol.push(P(e,circ(.18),N.noite,{z:.06,e:.02},.02,.17));sb.push(P(e,ret(.66,.11,.03),N.noite,{z:.08,e:.03},0,.62,k*-.32))});P(g,galho([[-.38,-.12],[-.13,.05],[.13,.05],[.38,-.12]],.06,.06),N.noite,{z:.2,e:.03},0,-.75);const go=P(g,gota(.14),N.lua,{z:.2,e:.04,irr:0},1.5,.75);
 const nv=[[-3.2,2.15,1.0,.55],[3.2,2.3,1.1,.56],[4.35,.55,.6,.34],[-4.4,.3,.6,.32]].map(([x,y,z,s],i)=>[nave(cena,x,y,z,s),x,y,i]);
 const pl=G(cena,2.95,-1.75,.62);P(pl,ret(.18,1.0,.02),N.claro,{z:-.08},0,-.9);P(pl,ret(2.7,1.3,.08),N.ambar);P(pl,ret(2.5,1.1,.05),N.noite,{z:.09,e:.02});letra(['em obras'],2.5,1.1,.98,N.ambar,{pai:pl,fonte:'Peg',z:.14});
 sem=99;const cf=[...Array(34)].map((_,i)=>[P(cena,i%3?ret(rr(.2,.45),rr(.16,.34),.03):circ(rr(.1,.2)),[N.ceu,K,N.ceu,N.lua,N.laranja][i%5],{z:.4+i*.03,e:.05}),i/34*6.283+rr(-.1,.1),rr(3,6.6),rr(-4,4)]);
 const po=P(cena,estrela(2.9,14,.62),N.lua,{z:.3,e:.06}),B=28.75-o.ini;return t=>{po.visible=t>=B&&t<B+.25;{const s=t<B+.09?.75:t<B+.17?1.05:.6;po.scale.set(s,s,1);po.position.y=-.05}ce(t);ws(t);lg(t);nv.forEach(([n,x,y,i])=>{const k=pousa(t,.5+i*.22,.9);n.position.set(x+.06*Math.sin(t*2+i),y+(1-k)*8+.08*Math.sin(t*1.7+i*2),n.position.z);n.rotation.z=.02*Math.sin(t*2+i)});
  const med=pv(t,1.2,1.8),b=t>=B;g.visible=t<B+.02;const ch=t>B-.35?.96-.14*pv(t,B-.35,B):.96;g.scale.set(ch,ch,1);g.position.x=med*tr(1,.09);g.position.y=-.05+med*tr(2,.06);g.rotation.z=.04*Math.sin(t*1.5);ol.forEach(o=>{o.position.x=.02+.2*Math.sin(t*2.4)*med;o.position.y=.17*med});go.position.y=.75-((t*1.1)%1)*1.1;go.visible=t>1.4;
  cf.forEach(([o,a,v,w])=>{const u=Math.max(0,t-B),r=2.0*Math.min(1,u*14)+v*(1-Math.exp(-u*2.2))*.62;o.visible=b&&(-.05+Math.sin(a)*r-u*u*1.3)>-2.7;o.position.x=Math.cos(a)*r;o.position.y=-.05+Math.sin(a)*r-u*u*1.3;o.rotation.set(w*u*.6,w*u*.4,w*u)});
  const k=pousa(t,2.7,.7);pl.position.y=-1.6-(1-k)*12;pl.rotation.z=.06+(t>B?.35*Math.sin((t-B)*9)*Math.exp(-(t-B)*2):0)+tr(6,.01)}};
// 5 · a carona
const c5=(o={})=>{const ce=espaco(46,57),ws=tits(o,{fs:2.4,y:5.75});const lg=legs(o,{z:1.6});
 const g=G(cena,0,2.75,.6),n=nave(g,0,0,0,1.2);const to=pano(g,-.05,-.85,.3,.85,2.0);
 const f=G(g,-1.85,-1.65,.75),fb=ford(0,0,0,.6,{px:.5,py:.3,boca:'riso',bracos:[[-1.05,-.5,-2.0,-.5,.5],[1.05,-.4,.62,.25,.5]]},f),fp=pernas(fb.D,'#8A5A34',N.viol,[-.2,.0]);
 const a=G(g,1.8,-1.8,.8),ab=arthur(0,0,0,.6,{px:-.3,py:.3,or:.31,sy:.56,sr:-.4,boca:'grito',bracos:[[-1.05,-.4,2.5,-.2,.5],[1.05,-.5,-.6,.8,.5]]},a),ap=pernas(ab.D,N.lua,sapA,[.05,.35],LP[2]);
 const pl=planeta(-4.1,-2.6,-.9,.6,N.laranja,'#F08C6C');const li=[...Array(7)].map((_,i)=>P(cena,ret(.07,1.3,.03),N.claro,{z:-1,e:.03,irr:0},-4.8+i*1.6,0));
 return t=>{ce(t);ws(t);lg(t);const e=pousa(t,.35,1.1),sa=0;g.position.set(.12*Math.sin(t*1.8),1.88-(1-e)*11+.12*Math.sin(t*2.3)+sa*4,.6);g.rotation.z=.05*Math.sin(t*1.9);to.rotation.z=.1*Math.sin(t*2.6);f.rotation.z=-.14+.1*Math.sin(t*2.6+.4);a.rotation.z=.16+.13*Math.sin(t*2.6-.6);fp.forEach(([q,r],i)=>q.rotation.z=r+.12*Math.sin(t*3+i));ap.forEach(([q,r],i)=>q.rotation.z=r+.32*Math.sin(t*8+i*Math.PI));braco(ab,1,.4*Math.sin(t*8));braco(fb,0,.12*Math.sin(t*3));olha(ab,-.2+.5*Math.sin(t*3),t>2.4?-.5:.4);olha(fb,.6,.15);pisca(fb,t,.9);cabeca(ab,.06*Math.sin(t*5));cabeca(fb,.05*Math.sin(t*2.6));pl.position.y=-1.6-t*.35;li.forEach((l,i)=>{const u=(t*1.5+acaso(3,i)+.5)%1;l.position.y=8-u*17;l.visible=l.position.y>7.8||l.position.y<2.6})}};
// 6 · a bagagem
const c6=(o={})=>{parede('#5D88C4',N.ceu,'#355389',.5,.4);const ws=tits(o,{fs:2.3,y:5.95});const lg=legs(o,{z:.85});
 let gu,to,pl=[],bt=[];palco(()=>{mesa(-4.95,'#27305F',N.viol,.2);
 gu=G(cena,1.75,-2.05,.9);{const g=gu;P(g,ret(4.5,5.5,.12,.16,-.08),N.lua,{z:-.2,e:.18});P(g,ret(4.5,5.5,.14),N.noite,{z:0});P(g,ret(.32,5.5,.05,-2.03,0),N.viol,{z:.1,e:.03});P(g,ret(3.6,3.7,.1),N.azul,{z:.1,e:.04},.17,.55);[['não',1.3],['entre em',.25],['pânico',-.85]].forEach(([t,y])=>{const q=G(g,.17,.55+y,.16),p=palavra(t,1.6,N.limao);q.add(p);p.position.y=-.12;pl.push(q)});[N.cian,N.ambar,N.rosa].forEach((c,i)=>bt.push(P(g,circ(.3),c,{z:.1},-.9+i*1.05,-2.05)))}
 {const g=G(cena,-2.95,.75,.5);P(g,ret(3.4,.2,.08),N.azul,{z:.2});[-1.45,1.45].forEach(x=>{const c=colchete(.13);c.position.set(x,0,.34);g.add(c)});to=G(g,0,.12,.34);P(to,fecha(['M',-1.15,0],['L',1.15,0],['C',1.25,-1.6,1.1,-3.1,1.2,-4.5],['Q',.6,-4.35,0,-4.5],['Q',-.6,-4.62,-1.2,-4.48],['C',-1.1,-3.1,-1.25,-1.6,-1.15,0]),N.laranja);[-3.45,-3.75].forEach(y=>P(to,ret(2.24,.14,.01,0,y),N.lua,{z:.12,e:.02,irr:.002}));P(to,fecha(['M',-1.15,.02],['L',1.15,.02],['L',1.15,-1.3],['Q',0,-1.15,-1.15,-1.3]),'#F08C6C',{z:.12,e:.05})}});
 let pn;if(o.panico){to.parent.visible=false;palco(()=>{pn=arthur(-2.95,-2.75,-.62,.86,{or:.33,sr:-.45,sy:.58,boca:'grito',bracos:[[-1.05,-.45,2.5,-1.9,.6],[1.05,-.45,.65,1.9,.6]]})})}
 return t=>{ws(t);lg(t);if(pn){pn.g.position.y=-2.75-(1-pousa(t,V(o,42.72),.5))*7;cabeca(pn,.07*Math.sin(t*14));braco(pn,0,.12*Math.sin(t*13));braco(pn,1,-.12*Math.sin(t*13));olha(pn,.2*Math.sin(t*9),.1)}to.rotation.z=.05*Math.sin(t*2.6)*(1+1.6*Math.exp(-Math.max(0,t-.9)*1.4));to.rotation.x=.12*Math.sin(t*2.1);const k=pousa(t,.12,.7);gu.position.y=-2.05+(1-k)*11;gu.rotation.z=-.05+(1-k)*.3+.02*Math.sin(t*2)+tr(1,.006);pl.forEach((p,i)=>{const s=some(t,V(o,[41.62,41.88,42.3][i]),.45)*(t>V(o,42.8)?1+.05*Math.max(0,Math.sin(t*6)):1);S(p,s)});bt.forEach((b,i)=>{const s=(Math.floor(t*3)%3)==i?1.28:1;b.scale.set(s,s,1)})}};
// 7 · a turma
const c7=(o={})=>{parede('#3E3F8E',N.viol,'#1c1f4e',.5,.42);const ws=tits(o,{fs:2.45,y:5.8});
 let z1,z2,z3,ro,rh,ra=[],ru=[],tl,et=[];palco(()=>{onda(-1.5,12,'#2A2F6E',-.8,4.1,.4);
 {const o={pele:'#C98F6B',sombra:'#A86E4E',cabelo:'#E0C35A',pent:'curto',roupa:N.rosa,gola:N.ambar,olho:'aberto',or:.24,sy:.44};z3=G(cena,-2.85,-1.75,.4);
  z1=boneco(z3,0,0,0,.76,{...o,soCorpo:1,bracos:[[-1.2,-.5,-1.35,1.0,.5],[1.2,-.5,-1.2,1.5,.5],[1.05,-1.35,-.75,1.0,.42]]});
  z2=[boneco(z3,-.72,-.05,.1,.66,{...o,soCabeca:1,px:.4,boca:'reta',sr:.4,inc:.1}),boneco(z3,.72,-.05,.15,.66,{...o,soCabeca:1,px:-.3,boca:'riso',sr:-.2,inc:-.1})]}
 {ro=G(cena,.42,-2.5,.5);S(ro,.92);const g=ro,m='#C6D0E0',e='#8C9AB5';P(g,ret(1.9,2.6,.35),m,{z:0},0,-1.6);P(g,ret(1.1,.8,.1),e,{z:.1,e:.04},0,-1.4);[-.28,0,.28].forEach((x,i)=>P(g,circ(.09),[N.laranja,N.ambar,N.limao][i],{z:.16,e:.03,irr:0},x,-1.4));P(g,ret(.4,.5,.05),e,{z:.02},0,-.2);
  rh=G(g,0,.72,.15);const h=rh;P(h,ret(.09,.6,.03),e,{z:-.05},0,1.15);P(h,circ(.16),N.laranja,{z:0},0,1.5);P(h,ret(2.5,1.85,.75),m);P(h,ret(2.0,1.0,.45),N.noite,{z:.1,e:.03},0,.02);ru=[-1,1].map(k=>P(h,fecha(['M',k*.68,-.1],['L',k*.2,.12],['Q',k*.38,-.32,k*.68,-.1]),N.limao,{z:.16,e:.03,irr:0}));P(h,galho([[-.2,-.05],[0,.03],[.2,-.05]],.03,.03),N.limao,{z:.16,e:.02,irr:0},0,-.3);
  ra=[-1,1].map(k=>{const b=G(g,k*1.1,-.8,-.06);P(b,ret(.36,1.9,.17,0,-.85),e);P(b,circ(.24),m,{z:.08},0,-1.9);b.rotation.z=k*.06;return[b,k]})}
 tl=boneco(cena,3.4,-1.8,.45,.8,{pele:PELE[1][0],sombra:PELE[1][1],cabelo:'#2A1B2E',pent:'longo',roupa:N.cian,gola:N.lua,olho:'cansado',or:.27,px:-.55,sy:.42,boca:'torta',bracos:[[-1.05,-.5,-.95,1.35,.4,.95,.95],[1.05,-.5,-2.15,-1.45,.55,.95,.95]]});
 mesa(-4.0,'#1B2050',N.ceu,1.2)});
 const et0=(x,t,ls,c,l2,w=2.95)=>{const g=G(cena,x,-3.2,1.75);P(g,ret(w,2.15,.06),N.lua);P(g,ret(w-.3,.12,.03,0,.28),c,{z:.09,e:.02,irr:0});letra([t],w,.9,1.02,N.noite,{pai:g,y:.66,fonte:'Peg'});const m=(q,f=.36)=>letra(q,w-.05,1.2,f,N.noite,{pai:g,y:-.38,peso:500,lh:1.24}),l1=m(ls);if(l2)et.zap=[l1,m(l2,.325)];et.push(g)};
 et0(-3.1,'zaphod',['presidente','da galáxia'],N.rosa,['duas cabeças,','não usa nenhuma']);et0(.1,'marvin',['robô genial','e deprimido'],N.limao);et0(3.3,'trillian',['a única','com juízo'],N.cian);
 const A=[V(o,45.54)-.35,V(o,49.76)-.35,V(o,52.9)-.35];return t=>{et.zap.forEach((g,i)=>g.visible=(t>=V(o,47.86))==(i==1));ws(t);et.forEach((g,i)=>{const k=pousa(t,A[i]+.3,.5);g.position.y=-3.2-(1-k)*10;g.rotation.z=[-.03,.02,-.02][i]+(1-k)*.3+tr(30+i,.005)});
  const u=i=>pousa(t,A[i],.6);z3.position.y=-1.75-(1-u(0))*6;const b1=.12*Math.sin(t*3.1),b2=-.12*Math.sin(t*3.1+.5);cabeca(z2[0],b1);cabeca(z2[1],b2);olha(z2[0],t>A[1]?.6:.5,t>A[1]?0:.1+.2*Math.sin(t*3));olha(z2[1],t>A[1]?.6:-.55,.1);pisca(z2[0],t,.3);pisca(z2[1],t,1.7);braco(z1,2,.5+.35*Math.sin(t*6));braco(z1,0,0);braco(z1,1,.08*Math.sin(t*3));
  ro.position.y=-2.45-(1-u(1))*6;const su=pv(t,V(o,51.04),V(o,51.04)+.6);rh.rotation.z=-.05-.16*su+tr(12,.008);rh.position.y=.72-.14*su;ru.forEach(r=>r.scale.y=1-.45*su);ra.forEach(([b,k])=>b.rotation.z=k*(.06-.05*su)+.03*Math.sin(t*2));
  tl.g.position.y=-1.8-(1-u(2))*6;olha(tl,-.6+.3*pv(t,V(o,53.8),V(o,53.8)+.2),t>V(o,53.8)?.55:.0);cabeca(tl,(t>V(o,53.6)&&t<V(o,54.6)?.09*Math.sin(t*7):0));pisca(tl,t,.5)}};
// 8 · a pergunta
const c8=(o={})=>{const ce=espaco(30,71),ws=tits(o,{fs:2.1,y:6.0});const lg=legs(o,{cor:N.limao,z:1.3});
 let l=[],tc=[],ol=[],pa,g;palco(()=>{mesa(-4.9,'#1B2050',N.viol,.3);g=G(cena,0,-2.35,.0);[-3.75,3.75].forEach(x=>P(g,ret(1.5,5.3,.15,x,-.05),'#3E4A92',{z:-.12}));P(g,ret(7.2,4.9,.35),N.ceu);P(g,ret(4.3,2.7,.3,0,.8),N.noite,{z:.1,e:.04});
  [-1,1].forEach(k=>{const e=G(g,k*.85,1.0,.2);P(e,circ(.58),N.limao,{e:.03});ol.push(P(e,circ(.26),N.noite,{z:.05,e:.03}),);P(e,F(q=>{q.absellipse(0,0,.61,.61,.45,Math.PI-.45);q.closePath()}),N.noite,{z:.1,e:.02,irr:0})});P(g,ret(.9,.1,.04),N.limao,{z:.2,e:.03},0,.0);
  [[-2.8,1.5],[-2.8,.7],[-2.8,-.1],[2.8,1.5],[2.8,.7],[2.8,-.1]].forEach(([x,y],i)=>l.push(P(g,circ(.26),[N.laranja,N.ambar,N.lua,N.rosa,N.cian,N.laranja][i],{z:.1},x,y)));
  for(let i=0;i<9;i++)tc.push(P(g,ret(.45,.36,.05),i%4==1?N.ambar:N.lua,{z:.1},-2.4+i*.6,-1.05));P(g,ret(3.0,.18,.04),N.noite,{z:.1,e:.03},0,-1.65);
  pa=G(g,0,-1.68,.75);P(pa,fecha(['M',-1.2,0],['L',1.2,0],['C',1.3,-.6,1.15,-.8,1.25,-1.3],['L',-1.15,-1.3],['C',-1.25,-.8,-1.1,-.6,-1.2,0]),N.lua);pa.pt=[-.45,0,.45].map(x=>P(pa,circ(.1),N.noite,{z:.1,e:.03,irr:0},x,-.7))});
 return t=>{ce(t);ws(t);lg(t);const q=passo12(t);g.position.x=tr(1,.03);g.rotation.z=tr(2,.004);l.forEach((o,i)=>{const s=acaso(Math.floor(q/3),i+50)>0?1.22:.86;o.scale.set(s,s,1)});tc.forEach((o,i)=>{o.position.y=-1.05-(acaso(Math.floor(q/2),i+70)>.25?.09:0)});ol.forEach(o=>{o.position.x=.2*Math.cos(t*2.6);o.position.y=.06+.17*Math.sin(t*2.6)});const k=pv(t,V(o,62.2),V(o,63.2));pa.visible=k>0;pa.scale.y=Math.max(.02,Math.floor(k*6)/6);pa.pt.forEach((m,i)=>m.visible=t>V(o,63.3)+i*.3)}};
// 9 · os cinco
const c9=(o={})=>{parede('#1E2658',N.azul,N.noite,.5,.42);const ws=tits(o,{fs:2.3,y:5.95});const lg=legs(o,{z:.6});
 [.12,-3.15].forEach(y=>{P(cena,ret(14,.34,.03),'#7A4A2A',{z:-1.15,e:.66},0,y)});
 const T=[['O Guia do','Mochileiro das','Galáxias'],['O Restaurante','no Fim do','Universo'],['A Vida, o','Universo e','Tudo Mais'],['Até Mais, e','Obrigado pelos','Peixes!'],['Praticamente','Inofensiva']],K=[N.limao,N.cian,N.ambar,N.rosa,N.laranja],BG=[N.noite,'#27408A','#343A82','#141838','#262C66'];
 const D=[(g,c)=>{P(g,ret(.2,.5,.08,0,.3),c);P(g,ret(.62,.5,.16),c,{z:.02},.08,-.08);P(g,ret(.4,.42,.03),N.lua,{z:-.02},.08,-.46)},(g,c)=>{P(g,F(q=>q.absellipse(0,0,.66,.17,0,Math.PI*2)),N.lua,{},0,-.35);P(g,F(q=>{q.absellipse(0,-.3,.5,.5,0,Math.PI);q.closePath()}),c,{z:.08});P(g,circ(.09),N.lua,{z:.08},0,.28)},(g,c)=>{P(g,circ(.42),c);P(g,F(q=>q.absellipse(0,0,.75,.17,0,Math.PI*2)),N.lua,{z:.05,e:.03,furos:[F(q=>q.absellipse(0,0,.58,.09,0,Math.PI*2))]},0,0,-.3)},(g,c)=>{P(g,fecha(['M',-.65,0],['C',-.3,.42,.25,.35,.45,0],['L',.75,.3],['L',.75,-.3],['L',.45,0],['C',.25,-.35,-.3,-.42,-.65,0]),c);P(g,circ(.05),N.noite,{z:.1,e:.02,irr:0},-.32,.08)},(g,c)=>{P(g,circ(.45),N.cian);P(g,fecha(['M',-.3,.2],['C',-.05,.42,.2,.2,.05,0],['C',-.1,-.25,-.3,-.1,-.3,.2]),'#7FA65A',{z:.09,e:.03});P(g,ret(1.15,.1,.02),c,{z:.14,e:.04},0,0,.75);P(g,ret(1.15,.1,.02),c,{z:.14,e:.04},0,0,-.75)}];
 const w=2.62,h=2.92,X=[-3.15,0,3.15,-1.65,1.65],Y=[.29,.29,.29,-2.98,-2.98];const lv=T.map((t,i)=>{const g=G(cena,X[i],Y[i],-.6);const c=K[i];P(g,ret(w,h,.04,.08,h/2),N.lua,{z:-.14,e:.12});P(g,ret(w,h,.05,0,h/2),BG[i],{z:0});sem=100+i;for(let s=0;s<9;s++)P(g,circ(rr(.018,.035)),N.lua,{z:.09,e:.015,irr:0},rr(.45,1.15)*(s%2?1:-1),rr(.15,1.5));letra(['DOUGLAS ADAMS'],w,.35,.22,c,{pai:g,y:h-.27,peso:500});letra(t,w,1.2,.32,N.lua,{pai:g,y:h-.45-t.length*.18,peso:500,lh:1.12});const q=G(g,0,.98,.11);q.scale.set(.72,.72,1);D[i](q,c);const d=G(g,0,.32,.12);P(d,circ(.25),c);letra([''+(i+1)],.6,.6,.36,N.noite,{pai:d,peso:500});return[g,d,q,i]});
 return t=>{ws(t);lg(t);lv.forEach(([g,d,q,i])=>{const a=.12+i*.26,k=pousa(t,a,.6);g.position.y=Y[i]+(1-k)*15;g.rotation.z=t<a?.1:.05*Math.sin((t-a)*9)*Math.exp(-(t-a)*3)*(i%2?1:-1);const s=some(t,a+.45,.45)*(t>2.2+i*.16&&t<2.45+i*.16?1.25:1);S(d,s);q.rotation.z=.07*Math.sin(t*2.4+i)})}};
// 10 · assinatura
let SVGS;const c10=(o={})=>{parede('#5A221D',C.vinho,'#3a1512',.5,.45);const g=G(cena,0,1.7,-.7),k=.058,a=G(g),b=G(g);svgForma(SVGS.simb,[0],k).forEach(s=>a.add(extr(s,C.mostarda,0,.14)));svgForma(SVGS.simb,[1],k).forEach(s=>b.add(extr(s,C.papel,.42,.16)));
 const n=G(cena,-4.35,-2.25,-.8);n.rotation.z=.035;const q=.03;const D=new SVGLoader().parse(SVGS.nome);D.paths.forEach((p,i)=>SVGLoader.createShapes(p).forEach(s=>{const e=s.extractPoints(8),f=v=>new THREE.Vector2(v.x*q,-v.y*q),o=new THREE.Shape(e.shape.map(f));e.holes.forEach(h=>o.holes.push(new THREE.Path(h.map(f))));n.add(extr(o,i==D.paths.length-1?C.mostarda:C.papel,0,.08))}));
 const ar=letra(['@seboreando'],6,.9,.62,C.linho,{pai:cena,y:-3.6,z:-1.0});
 return t=>{const s=some(t,.15,.7);S(g,s);a.rotation.z=(1-pousa(t,.15,1.1))*-1.6;const u=pousa(t,.55,.8);n.position.y=-2.25-(1-u)*11;ar.position.y=-3.6-(1-pousa(t,.9,.7))*9;g.rotation.z=.02*Math.sin(t*2)}};

const X=(ini,fim,f,o={})=>cenaN(ini,fim,()=>f({ini,tit:1,leg:1,...o}));
X(0,4.65,c1,{tits:[[[-2,-1.9,-1.8,-1.7],['a pior quinta-feira',{t:'do universo.',cor:N.limao}]]],legs:[[-3,['Você conhece a saga do homem que','teve a pior quinta-feira do universo?']]]});
X(4.65,18.95,c2,{tits:[[[4.58,4.8,4.95,5.1],['esse é o arthur.'],9.15],[[9.7,9.9,10.1,10.25,10.4,10.7,11.05],['ele fez o que qualquer','adulto faria.'],14.2],[[14.58,14.9,15.15,15.35],['estava até','dando certo.']]],
 legs:[[5.74,['Ele acordou com um trator na porta,','pronto para derrubar a casa dele.'],9.15],[11.72,['Deitou na frente do trator.']],[13.46,['De roupão.'],14.25],[15.68,['Quando o melhor amigo dele','chegou com duas notícias.']]]});
X(18.95,24.4,c3,{tits:[[[18.95,19.6,19.74,19.86,20,20.18,21.1,21.8,21.95,22.4,22.6],['1. ele é de outro planeta.',{t:'2. o nosso vai acabar.',cor:N.ambar}]]],legs:[[18.9,['A primeira: ele é','de outro planeta.']],[20.98,['A segunda: o nosso acaba','em alguns minutos.']]]});
X(24.4,31.3,c4,{tits:[[[24.3,24.46,24.76],['e acabou mesmo.'],28.35],[[28.95,29.2,29.46],['menos um problema.']]],legs:[[25.56,['Demoliram a Terra para passar','uma via expressa espacial.'],28.4],[28.95,['Pelo menos a casa','deixou de ser um problema.']]]});
X(31.3,35.85,c5,{tits:[[[31.54,31.82,32.7,32.9],['só escaparam',{t:'de carona.',cor:N.rosa}]]],legs:[[33.52,['Numa nave que odeia dar carona.']]]});
X(35.85,40.3,c1,{guia:1,tits:[[[36.66,37.12,37.28],['perdido no espaço.']]],legs:[[37.9,['Só com uma toalha','e um guia de viagem.']]]});
X(40.3,44.85,c6,{panico:1,tits:[[[43.02,43.22],['tarde demais.']]],legs:[[40.18,['Na capa do guia está escrito:','não entre em pânico.']]]});
X(44.85,55.5,c7,{tits:[[[44.1,44.16,44.22,44.62,44.82],['e a companhia',{t:'não ajuda.',cor:N.cian}],51.6],[[51.95,52.08,52.28,52.45,53.8],['a única com juízo.',{t:'coitada.',cor:N.cian}]]]});
X(55.5,66.95,c8,{tits:[[[58.12,58.4,58.56,58.72,59.1,59.36,59.94,60.16,60.68,61.2,61.36],['qual é o sentido da vida,',{t:'do universo e tudo mais?',cor:N.ambar}],61.8],[[62.2,62.36,62.68,63.56,63.76,63.88,64.2],['a resposta existe.',{t:'está no primeiro livro.',cor:N.ambar}]]],legs:[[54.88,['É com essa turma que ele esbarra','na maior pergunta de todas.'],58],[64.6,['E não ajuda em nada.']]]});
X(66.95,70.55,c9,{tits:[[[66.3,66.5,66.8,67.3,67.7],['são cinco livros,',{t:'nesta ordem.',cor:N.limao}]]],legs:[[68.35,['Já leu ou vai começar agora?']]]});
X(70.55,75.3,c1,{sexta:1,tits:[[[70.9,71.4,71.55],['imagina',{t:'a sexta.',cor:N.limao}]]],legs:[[68.6,['E tudo isso começou','numa quinta-feira.']]]});
X(75.3,78.3,c10);
// folha de papel que varre a tela na troca de cena
let folha;const montaFolha=()=>{folha=G(cena,0,0,3.35);const borda=(x,s)=>F(q=>{sem=s;q.moveTo(-x,-12);for(let y=-12;y<12;y+=2)q.quadraticCurveTo(-x-rr(.35,.8),y+1,-x,y+2);q.lineTo(7.4,12);for(let y=12;y>-12;y-=2)q.quadraticCurveTo(7.4+rr(.35,.8),y-1,7.4,y-2);q.closePath()});P(folha,borda(8.2,5),N.lua,{z:0,irr:0});P(folha,borda(7.3,9),N.viol,{z:.2,irr:0},-.2)};
window.pronto=async svg=>{SVGS=svg;await Promise.all(['100px Peg','400 40px Hank','500 40px Hank'].map(f=>document.fonts.load(f)));CN.forEach((c,i)=>{sem=7+i*31;cena=G(mundo);c.g=cena;c.anda=c.f();cena=mundo});montaFolha();return true};
window.quadro=(t0)=>{const t=passo12(t0)/12;QD=passo12(t0);let at=CN.findIndex(c=>t<c.fim-1e-6);if(at<0)at=CN.length-1;CN.forEach((c,i)=>c.g.visible=i==at);const c=CN[at],u=t-c.ini;c.anda(u);
 folha.visible=false;for(let i=0;i<CN.length-1;i++){const b=CN[i].fim,d=t-b;if(d>-.42&&d<.42){folha.visible=true;const k=d/.42;folha.position.x=-16*Math.sign(k)*Math.pow(Math.abs(k),1.6)}}
 const p=u/(c.fim-c.ini);PX=.035*p;PY=0;const ul=at==CN.length-1;pinta(.35*Math.sin(p*2.2-1.1),.12*Math.sin(p*3),ul?.8:.78,ul?.36:.42,new THREE.Color('#FFF3E2'),new THREE.Color(ul?'#FAF6F2':'#EEF1FF'),.05,new THREE.Color(ul?'#5d534a':'#4d5272'),new THREE.Color(0),new THREE.Vector3(0,2,3));return ren.domElement.toDataURL('image/jpeg',.94)};
