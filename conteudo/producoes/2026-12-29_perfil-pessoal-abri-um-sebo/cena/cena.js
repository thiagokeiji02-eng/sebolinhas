import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import LETRAS from './letras.json';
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
const logoNome=(svg,x,y,z,q,c1,c2)=>{const n=G(cena,x,y,z);const D=new SVGLoader().parse(svg.nome);D.paths.forEach((p,i)=>SVGLoader.createShapes(p).forEach(s=>{const e=s.extractPoints(8),f=v=>new THREE.Vector2(v.x*q,-v.y*q),o=new THREE.Shape(e.shape.map(f));e.holes.forEach(h=>o.holes.push(new THREE.Path(h.map(f))));n.add(extr(o,i==D.paths.length-1?c2:c1,0,.08))}));return n};
const lombadas=(pai,x,y,z,lista)=>lista.forEach(([w,h,c],i)=>{P(pai,ret(w,h,.03,x+w/2,y+h/2),c,{z:z+(i%2)*.08,e:.16});P(pai,ret(w*.6,.07,.01,x+w/2,y+h-.24),c==C.mostarda||c==C.papel?C.vinho:C.mostarda,{z:z+.2+(i%2)*.08,e:.015,irr:0});x+=w+.04});
L[1]=()=>{parede('#5A221D',C.vinho,'#3a1512');
 frase(['abri um sebo.'],{y:4.35,fs:3,max:9.2});frase(['(de livros. calma.)'],{y:2.35,x:.5,fs:1.75,cor:C.mostarda,fios:false,rot:.02});
 mesa(-4.75,C.barro,'#A58A76',.2);
 const g=G(cena,0,-1.95,.75);
 // notebook: a loja fica dentro da tela
 P(g,ret(7.5,5.0,.28),C.petroleo,{z:.35,e:.16,furos:[ret(6.7,4.2,.1)]});P(g,ret(7.2,4.7,.1),'#EFE3CC',{z:-.75});
 P(g,ret(7.0,.16,.02),'#A58A76',{z:-.62,e:.6},0,-.62);P(g,ret(7.0,.16,.02),'#A58A76',{z:-.62,e:.6},0,-2.12);
 lombadas(g,-3.2,-.54,-.45,[[.36,1.05,C.vinhoM],[.3,.9,C.mostarda],[.4,1.12,C.petroleo],[.32,.95,C.tijolo],[.38,1.05,C.papel],[.3,.88,C.vinho]]);
 lombadas(g,1.0,-.54,-.45,[[.34,.95,C.petroleo],[.4,1.1,C.tijolo],[.3,.86,C.papel],[.38,1.05,C.vinho],[.34,.95,C.mostarda]]);
 lombadas(g,-3.2,-2.04,-.45,[[.4,1.1,C.tijolo],[.32,.92,C.papel],[.38,1.02,C.vinho],[.3,.86,C.petroleo]]);
 lombadas(g,.7,-2.04,-.45,[[.36,1.0,C.mostarda],[.4,1.12,C.vinhoM],[.32,.9,C.petroleo],[.38,1.05,C.tijolo],[.3,.88,C.vinho],[.34,1.0,C.papel]]);
 xicara(g,-.55,-1.62,-.35,.38,C.vinhoM,C.mostarda,false);
 // toldo
 const n=8,w=6.7/n;for(let i=0;i<n;i++){const x=-3.35+i*w,c=i%2?C.papel:C.tijolo;P(g,fecha(['M',x,2.1],['L',x+w,2.1],['L',x+w,1.15],['Q',x+w,.78,x+w/2,.78],['Q',x,.78,x,1.15]),c,{z:.02+(i%2)*.03,e:.1,irr:.003})}
 // placa aberto, pendurada na tela
 const pl=G(g,2.15,-2.05,.95);pl.rotation.z=-.05;P(pl,ret(2.5,1.05,.1),C.mostarda);letra(['aberto'],2.4,1,.92,C.vinho,{pai:pl,fonte:'Peg'});[-1,1].forEach(k=>{const f=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1.0,6),fioM);f.position.set(k*.5,.92,.05);f.rotation.z=k*.52;pl.add(f)});const cc=colchete(.1);cc.position.set(0,1.36,.06);pl.add(cc);
 // teclado
 P(cena,fecha(['M',-4.15,0],['L',4.15,0],['L',4.7,-.62],['L',-4.7,-.62]),'#466A72',{z:1.5},0,-4.5);P(cena,ret(9.4,.2,.08),C.petroleo,{z:1.55},0,-5.16);P(cena,ret(1.6,.16,.04),'#2a464c',{z:1.62,e:.03},0,-4.86);
 return luz(.8,.36)};
// a foto (window.FOTO) fica fora do repositorio: FOTO=<caminho> node render.cjs ...
L[2]=()=>{parede('#EBC052',C.mostarda,'#c4952a');
 frase(['essa sou eu.'],{y:4.75,fs:2.9,cor:C.vinho,z:RENTE});frase(['(a culpada.)'],{y:3.15,x:1.5,fs:1.6,cor:C.tijolo,z:RENTE,fios:false,rot:.02});
 mesa(-5.2,C.barro,'#A58A76',.0);
 const g=G(cena,-.15,-1.5,-.35);g.rotation.z=-.035;P(g,ret(6.6,7.15,.05),'#FFFDF6',{irr:.003});
 const tx=new THREE.CanvasTexture(window.FOTO);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(6,6.3),new THREE.MeshStandardMaterial({map:tx}));m.material.rel=0;m.position.set(0,.15,.112);g.add(m);
 P(g,ret(1.9,.5,.02),C.tijolo,{z:.13,e:.02},0,3.68,.04);
 xicara(cena,3.85,-4.35,1.0,.78,C.vinhoM,C.linho);
 return luz(.78,.36)};
L[3]=()=>{parede('#F0E9DD',C.linho,'#cbbfac');
 frase(['e o sebo',{t:'é meu.',fs:3.3}],{y:5.35,fs:2.2,cor:C.vinho,z:RENTE});frase(['(tenho provas.)'],{y:1.85,x:1.0,fs:1.45,cor:C.tijolo,z:RENTE,fios:false,rot:.02});
 mesa(-5.05,C.barro,'#A58A76',.2);
 // livrao com etiqueta de caderno
 const g=G(cena,0,-1.95,.7);g.rotation.z=-.035;
 P(g,ret(7.6,5.9,.1,.16,-.1),'#D8C6AE',{z:-.3,e:.12});P(g,ret(7.6,5.9,.1,.08,-.05),C.papel,{z:-.14,e:.1});P(g,ret(7.6,5.9,.14),C.vinho,{z:0});P(g,ret(1.0,5.92,.06,-3.3,0),C.vinhoM,{z:.13,e:.06});[1.9,-1.9].forEach(y=>P(g,ret(1.0,.16,.02,-3.3,y),C.mostarda,{z:.24,e:.03,irr:0}));
 const e=G(g,.5,.15,.16);P(e,ret(5.5,3.4,.32),C.mostarda,{z:0});P(e,ret(5.1,3.0,.22),'#FFFDF6',{z:.12});letra(['este sebo pertence a:'],4.8,.6,.4,C.vinho,{pai:e,y:.92,z:.235,peso:500});
 const m=palavra('mim.',3.0,C.vinho);m.position.set(0,-.62,.26);m.rotation.z=.03;e.add(m);P(e,ret(4.1,.05,.02),'#C9BFB0',{z:.225,e:.012,irr:0},0,-.95);
 // lapis na mesa
 const l=G(cena,1.7,-5.35,1.3);l.rotation.z=.06;P(l,ret(4.2,.34,.03),C.mostarda);P(l,ret(4.2,.1,.02),C.ocre,{z:.12,e:.02,irr:0});P(l,fecha(['M',2.1,.17],['L',2.75,0],['L',2.1,-.17]),C.linho);P(l,fecha(['M',2.55,.055],['L',2.8,0],['L',2.55,-.055]),C.cabelo,{z:.1,e:.03,irr:0});P(l,ret(.4,.36,.08,-2.25,0),C.tijolo);
 return luz(.72,.33)};
L[4]=()=>{parede('#EBC052',C.mostarda,'#c4952a');
 frase(['mais de 15 anos','guardando livro.',{t:'agora eles querem sair de casa.',fs:1.75}],{y:5.15,fs:2.35,cor:C.vinho,z:RENTE});
 mesa(-4.75,C.barro,'#A58A76',.0);
 // porta aberta
 const p=G(cena,3.55,-2.35,-.95);P(p,ret(3.0,5.0,.05),C.vinho,{z:0,furos:[ret(2.4,4.7,.03,0,-.0)]});P(p,ret(2.5,4.8,.02),'#FFF3D2',{z:-.12,e:.04}).traverse(o=>{if(o.isMesh){o.material=mat('#FFF3D2').clone();o.material.emi=new THREE.Color('#E8C67A').multiplyScalar(.35)}});
 const f=G(p,1.25,0,.12);f.rotation.y=-1.0;P(f,ret(2.3,4.7,.03,1.15,0),C.vinhoM);
 // livros com pernas
 const anda=(x,y,z,s,cor,w,h,passo,inc,det)=>{const g=G(cena,x,y,z);g.scale.set(s,s,1);
  [-1,1].forEach(k=>{const q=G(g,k*w*.2,.12,k*.12-.05);q.rotation.z=k*passo;P(q,ret(.24,1.15,.06,0,-.5),C.areia);[0,1].forEach(i=>P(q,ret(.26,.08,.01,0,-.72-i*.16),C.tijolo,{z:.09,e:.015,irr:0}));P(q,fecha(['M',-.2,-1.22],['L',.55,-1.22],['C',.62,-.95,.35,-.86,.16,-.82],['L',-.2,-.82]),C.vinho,{z:.04})});
  const c=G(g,0,h/2+.05,.15);c.rotation.z=inc;P(c,ret(w,h,.04,.1,.06),C.papel,{z:-.16,e:.12});P(c,ret(w,h,.06),cor);P(c,ret(.2,h,.02,-w/2+.12,0),C.noite,{z:.11,e:.02,irr:0});det(c);return c};
 const braco=(c,x,y,r,L1=.95)=>{const b=G(c,x,y,.2);b.rotation.z=r;P(b,ret(L1,.2,.09,L1/2,0),C.areia);P(b,circ(.17),C.papel,{z:.03},L1,0);const k=colchete(.07);k.position.z=.12;b.add(k);return b};
 anda(-3.55,-3.55,.75,1,C.petroleo,2.0,2.75,.42,-.07,c=>{P(c,ret(1.1,.12,.02,.1,.75),C.mostarda,{z:.12,e:.03,irr:0});P(c,ret(.7,.12,.02,.1,.48),C.mostarda,{z:.12,e:.03,irr:0});P(c,estrela(.34),C.mostarda,{z:.12,e:.04,irr:0},.1,-.35);
  // trouxinha
  braco(c,.75,.1,1.0,.75);const v=G(c,0,1.05,-.42);v.rotation.z=-.5;P(v,ret(3.6,.12,.03),C.barro,{z:0});
  const t=G(c,-1.48,1.93,-.3);P(t,circ(.62),C.tijolo,{z:.02});P(t,fecha(['M',-.12,.4],['L',-.5,.95],['L',0,.72],['L',.45,.98],['L',.12,.4]),C.tijolo,{z:.1});[[-.25,.1],[.2,.2],[.05,-.22],[-.3,-.3],[.35,-.15]].forEach(([a,b])=>P(t,circ(.075),C.papel,{z:.14,e:.015,irr:0},a,b))});
 anda(-.95,-3.6,1.05,1,C.tijolo,1.75,2.3,.5,-.1,c=>{P(c,circ(.4),C.papel,{z:.12,e:.04,furos:[circ(.3)]},.1,.25);P(c,ret(.9,.1,.02,.1,-.45),C.papel,{z:.12,e:.03,irr:0});braco(c,.7,-.35,-.75,.8);
  const m=G(c,1.42,-1.35,.35);m.rotation.z=.1;P(m,ret(1.25,.85,.1),C.vinho);P(m,ret(1.25,.14,.02,0,.05),C.mostarda,{z:.11,e:.02,irr:0});P(m,ret(.5,.3,.1,0,.52),C.vinho,{z:-.02,furos:[ret(.3,.16,.05,0,.5)]})});
 anda(1.95,-3.5,.8,.94,C.papel,1.6,2.5,.4,-.12,c=>{P(c,ret(1.0,.12,.02,.1,.6),C.vinho,{z:.12,e:.03,irr:0});P(c,ret(.7,.12,.02,.1,.34),C.vinho,{z:.12,e:.03,irr:0});P(c,gota(.2),C.tijolo,{z:.12,e:.04,irr:0},.1,-.4);braco(c,.65,.2,.9,.85);
  const h=G(c,.0,1.42,.2);P(h,ret(1.7,.16,.06),C.petroleo);P(h,fecha(['M',-.55,.05],['L',-.45,.72],['Q',0,.55,.45,.72],['L',.55,.05]),C.petroleo,{z:-.02});P(h,ret(1.06,.14,.02,0,.17),C.mostarda,{z:.1,e:.02,irr:0})});
 return luz(.72,.32)};
L[5]=()=>{parede('#F0E9DD',C.linho,'#cbbfac');
 frase(['vão com aviso',{t:'de quem já leu.',fs:2.3}],{y:4.7,fs:2.7,cor:C.vinho,z:RENTE});
 cena.add(peca(ret(17,9,.02,0,-9.0),C.barro,{z:-1.18,e:.08}));cena.add(peca(ret(17,.4,.03,0,-4.7),'#A58A76',{z:-1.15,e:1.3}));
 const livro=(x,z,w,h,cor,rot)=>{const g=G(cena,x,-4.5+h/2,z);g.rotation.z=rot;P(g,ret(w,h,.04,.1,.05),C.papel,{z:-.2,e:.16});P(g,ret(w,h,.06),cor);P(g,ret(.24,h,.02,-w/2+.14,0),C.noite,{z:.11,e:.02,irr:0});return g};
 const nota=(g,x,y,ls,rot,w=2.62,h=1.95)=>{const n=G(g,x,y,.32);n.rotation.z=rot;P(n,ret(w,h,.03),'#FFFDF6',{irr:.003});const c=colchete(.1);c.position.set(0,h/2-.16,.12);n.add(c);letra(ls,w-.05,h-.25,.6,C.vinho,{pai:n,y:-.1,fonte:'Peg',lh:.78})};
 const a=livro(-3.35,-.55,2.85,5.0,C.petroleo,0),b=livro(0,-.35,2.95,5.7,C.vinhoM,0),c=livro(3.35,-.55,2.85,4.8,C.mostarda,0);
 P(a,circ(.5),C.mostarda,{z:.12,e:.05,furos:[circ(.4)]},.1,1.4);P(b,estrela(.5),C.mostarda,{z:.12,e:.05,irr:0},.1,1.75);P(c,gota(.36),C.tijolo,{z:.12,e:.05,irr:0},.1,1.35);
 nota(a,.05,-.55,['não comece','às onze','da noite.'],-.05);nota(b,.05,-.35,['calma:','o cachorro','não morre.'],.04);nota(c,.0,-.6,['leve um lanche.','é difícil','parar.'],-.03);
 return luz(.72,.33)};
L[6]=svg=>{parede('#5A221D',C.vinho,'#3a1512');
 frase(['o nome é'],{y:5.0,fs:2.2,cor:C.mostarda});
 const g=G(cena,0,1.75,-.75),k=.043;svgForma(svg.simb,[0],k).forEach(s=>g.add(extr(s,C.mostarda,0,.14)));svgForma(svg.simb,[1],k).forEach(s=>g.add(extr(s,C.papel,.42,.16)));
 const n=logoNome(svg,-4.0,-2.5,-.88,.0275,C.papel,C.mostarda);n.rotation.z=.03;
 letra(['de sebo + saborear'],8,.8,.44,C.linho,{pai:cena,y:-3.5,z:-1.15});
 const p=G(cena,0,-4.75,-.5);p.rotation.z=-.012;P(p,ret(8.4,1.05,.05),C.papel);letra(['segue lá. eu agradeço, e os livros também.'],8.2,.8,.4,C.vinho,{pai:p,peso:500});
 return luz(.8,.36)};
// marca da xicara recortada em papel: vai na primeira ou na ultima lamina (Regra 12)
const mancha=(svg,x,y,z,k,cor=C.mostarda)=>{const g=G(cena,x,y,z);svgForma(svg.xicara,[0],k).forEach(s=>g.add(extr(s,cor,0,.1)));return g};
window.pronto=async(n,svg)=>{await Promise.all(['100px Peg','400 40px Hank','500 40px Hank'].map(f=>document.fonts.load(f)));if(svg.foto){const i=new Image();i.src=svg.foto;await i.decode();window.FOTO=i}window._p=L[n](svg);return true};
window.quadro=()=>{window._p();return ren.domElement.toDataURL('image/png')};
