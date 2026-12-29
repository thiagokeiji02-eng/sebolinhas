// Teste 2: caixa de luz em camadas (shadow box). Muitas luzes somadas por quadro = sombra macia e profundidade de foco reais.
import * as THREE from 'three';
import LETRAS from './letras.json';
const C={vinho:'#4C1B17',papel:'#F7F3EA',linho:'#E3DACB',mostarda:'#E3B23C',ocre:'#8F6200',areia:'#CDBBA2',taupe:'#A58A76',barro:'#7D5648',tijolo:'#A8483A',petroleo:'#33545C',pele:'#C98F6B',cabelo:'#2E1A17',noite:'#3A1613',asfalto:'#5F4238',vinhoM:'#6B2E27'};
let sem=7;const R=()=>{sem=(sem*16807)%2147483647;return sem/2147483647},rr=(a,b)=>a+(b-a)*R();
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ea=x=>{x=cl(x);return x*x*(3-2*x)},pv=(t,a,b)=>ea((t-a)/(b-a));
const mola=(t,a,d=.9)=>{const x=(t-a)/d;return x<=0?0:x>=2.2?1:1-Math.exp(-4.2*x)*Math.cos(8*x)};


const W=1080,H=1920,AM=+(window.AM||16);
const ren=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});ren.setSize(W,H);document.body.appendChild(ren.domElement);
const cena=new THREE.Scene();const FOV=24,FOCO=2.7,DIST=19.2/2/Math.tan(FOV/2*Math.PI/180),PPU=100;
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
function escrito(txt,w,h,fs,cor,img,peso='400',letra='Peg'){const c=document.createElement('canvas');c.width=w*150;c.height=h*150;const g=c.getContext('2d');g.fillStyle=cor;g.font=`${peso} ${fs*150}px ${letra}`;g.textAlign='center';g.textBaseline='middle';txt&&txt.forEach((l,i)=>g.fillText(l,c.width/2,c.height/2+(i-(txt.length-1)/2)*fs*150*.86));if(img)g.drawImage(img,0,0,c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:1}));m.receiveShadow=true;m.position.z=.112;return m}


export let quadro;
// folha com dobra no meio e pontas levantadas
const gFolha=(()=>{const nu=9,nv=2,p=[],uv=[],ix=[];for(let i=0;i<=nu;i++)for(let j=-nv;j<=nv;j++){const u=i/nu,w=Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),.85)*.27*(1+.07*Math.sin(u*28)),v=j/nv;p.push(v*w,u,Math.abs(v)*w*.75+u*u*.16);uv.push(v*w+u,u)}const m=2*nv+1;for(let i=0;i<nu;i++)for(let j=0;j<m-1;j++){const a=i*m+j;ix.push(a,a+1,a+m,a+1,a+m+1,a+m)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g})();
const mF={};const folhinha=(cor,s)=>{const m=new THREE.Mesh(gFolha,mF[cor]??=Object.assign(mat(cor).clone(),{rel:.35,map:tex}));m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;return m};
// galho: fita que afina ao longo de uma curva
function galho(pts,w0,w1){const c=new THREE.CatmullRomCurve3(pts.map(([x,y])=>new THREE.Vector3(x,y,0))),n=26,E=[],D=[];for(let i=0;i<=n;i++){const u=i/n,p=c.getPoint(u),t=c.getTangent(u),w=(w0*(1-u)+w1*u)*(1+.06*Math.sin(u*17));E.push(new THREE.Vector2(p.x-t.y*w,p.y+t.x*w));D.push(new THREE.Vector2(p.x+t.y*w,p.y-t.x*w))}return new THREE.Shape(E.concat(D.reverse()))}
async function monta(logoURL){
 const logo=new Image();logo.src=logoURL;await logo.decode();const vento=[];
 // ---- fundo com luz no centro
 const grad=(a,b,c)=>{const k=document.createElement('canvas');k.width=360;k.height=640;const g=k.getContext('2d'),q=g.createRadialGradient(180,300,20,180,300,380);q.addColorStop(0,a);q.addColorStop(.5,b);q.addColorStop(1,c);g.fillStyle=q;g.fillRect(0,0,360,640);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;return t};
 const fundo=(t,z,op)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(15,24),new THREE.MeshStandardMaterial({map:t,roughness:1,bumpMap:null,transparent:op,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.22}));m.position.z=z;m.receiveShadow=true;cena.add(m);return m};
 fundo(grad('#FFF3CF','#EBD3A0','#B99A78'),-1.2);
 [[3.4,'#F3E2B8',-1.05,2.6,.5],[1.9,'#E9D3A2',-.92,2.0,.45]].forEach(([y,c,z,o,a])=>cena.add(peca(F(s=>{s.moveTo(-9,y);for(let X=-9;X<9;X+=o)s.quadraticCurveTo(X+o/2,y+a*2.4,X+o,y);s.lineTo(10,-6);s.lineTo(-9,-6);s.closePath()}),c,{z,irr:.004})));
 const noite=G(cena,0,0,-.75);noite.add(peca(F(s=>{s.moveTo(-8,-6);for(let x=-8;x<8;x+=2)s.quadraticCurveTo(x+1,-7,x+2,-6);s.lineTo(8,13);s.lineTo(-8,13);s.lineTo(-8,-6)}),C.noite));
 const nuv=(w,c)=>peca(F(s=>{s.moveTo(-w,-.3*w);s.bezierCurveTo(-w*1.4,.05*w,-w*.95,.42*w,-w*.58,.25*w);s.bezierCurveTo(-w*.45,.75*w,w*.22,.78*w,w*.36,.32*w);s.bezierCurveTo(w*.75,.55*w,w*1.35,.12*w,w,-.3*w);s.closePath()}),c);
 const nuvens=[[-3.2,5.6,1.05,-.1],[3.4,6.0,.95,.25],[-1.7,6.7,.8,-.35]].map(([x,y,w,z],i)=>{const g=G(cena,x,y,z,nuv(w,C.papel));const b=nuv(w*.62,'#FFFDF6');b.position.set(w*.12,-.06,.2);g.add(b,fio(0,w*.4));g.userData={x,y};return g});
 const raios=F(s=>{for(let i=0;i<32;i++){const r=i%2?1.08:1.42,a=i/32*Math.PI*2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath()});
 const solD=G(null,0,0,0,peca(raios,C.mostarda,{irr:.003}));const sol=G(cena,1.1,7.7,-.45,solD,peca(circ(.98),'#EDC25B',{z:.2}),peca(circ(.72),'#F6D888',{z:.38}),fio(0,1.1));
 const lua=G(cena,-3.0,14,-.2,peca(circ(1.12),'#CDBBA2'),peca(circ(.97),'#F3E6C6',{z:.2,furos:[circ(.2,-.36,.3),circ(.13,.3,.46),circ(.26,.3,-.32),circ(.1,-.4,-.4)]}),fio(0,1.1));
 const est=F(s=>{for(let i=0;i<10;i++){const r=i%2?.12:.29,a=i/10*Math.PI*2+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath()});
 const estrelas=[[-.5,7.35],[1.1,6.75],[2.5,7.5],[3.9,6.6],[-4.7,8.3],[.3,8.6]].map(([x,y],i)=>{const g=G(cena,x,14,-.3+(i%3)*.25,peca(est,C.mostarda,{irr:.002}),fio(0,.25));g.userData.y=y;return g});
 // ---- cidade em 3 profundidades, janelas vazadas com luz atras
 const mAp=new THREE.MeshBasicMaterial({color:'#4a332b'}),mAc=new THREE.MeshBasicMaterial({color:'#FFC95A'});const janelas=[];
 const cidade=(z,cor,telha,hm,hM,L,wm)=>{const g=G(cena,0,0,z);let x=-6.5,i=0;while(x<L){const w=rr(wm,wm*1.5),h=rr(hm,hM)-(i%3==0?w*.3:0),b=G(g,x+w/2,-3.6,(i%2)*.28);const bico=i%3==0,f=[],n=w>1.5?2:1;for(let a=0;a<n;a++)for(let c=0;c<Math.min(3,(h-3.0)/1.2|0);c++){const X=(a-(n-1)/2)*w*.46,Y=h-.8-c*1.15,arco=i%2;f.push(arco?F(s=>{s.moveTo(X-.26,Y-.38);s.lineTo(X+.26,Y-.38);s.lineTo(X+.26,Y+.1);s.absarc(X,Y+.1,.26,0,Math.PI,false);s.closePath()}):ret(.5,.68,.03,X,Y));const p=new THREE.Mesh(new THREE.PlaneGeometry(.62,.86),mAp);p.position.set(X,Y,-.12);p.userData.t=R()<.62?rr(6.2,7.6):99;janelas.push(p);b.add(p)}
   const corpo=F(s=>{s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);if(bico)s.lineTo(0,h+w*.42);s.lineTo(-w/2,h);s.closePath()});b.add(peca(corpo,cor,{furos:f,irr:.004}));
   if(bico){const t=F(s=>{s.moveTo(-w/2-.18,h-.1);s.lineTo(0,h+w*.42+.1);s.lineTo(w/2+.18,h-.1);s.lineTo(w/2+.18,h+.1);s.lineTo(0,h+w*.42+.32);s.lineTo(-w/2-.18,h+.1);s.closePath()});b.add(peca(t,telha,{z:.16}))}else b.add(peca(ret(w+.28,.22,.03,0,h),telha,{z:.16}));x+=w+rr(-.02,.2);i++}return g};
 const c1=cidade(0,'#D8C6A8','#B89D7E',6.1,7.5,16,1.75),c2=cidade(.75,'#B2957C',C.barro,4.3,5.8,24,2.1);
 const arv=G(cena,0,0,1.15);for(let X=-6;X<36;X+=rr(2.7,4.1)){const h=rr(1.5,2.2),g=G(arv,X,-3.0,rr(0,.15));g.add(peca(galho([[0,-.4],[.05,h*.5],[-.03,h+.5]],.12,.06),C.vinho));[[1.02,0],[.78,.13],[.52,.26]].forEach(([r,z],i)=>g.add(peca(F(s=>{const n=9;for(let k=0;k<=n*4;k++){const a=k/(n*4)*Math.PI*2,q=r*(1+.055*Math.cos(a*n));s[k?'lineTo':'moveTo'](Math.cos(a)*q-.05*i,h+.75+Math.sin(a)*q*1.12+.08*i)}s.closePath()}),['#7D5648','#94695A','#AD8371'][i],{z:.12+z,irr:0})))}
 // ---- rua
 cena.add(peca(ret(17,6,.02,0,-5.95),C.asfalto,{z:1.62}));cena.add(peca(ret(17,.3,.02,0,-2.93),C.areia,{z:1.72}));
 const tracos=G(cena,0,-3.72,1.76);for(let X=-7;X<45;X+=2)tracos.add(peca(ret(.95,.13,.03,X,0),C.papel,{e:.03}));
 // ---- onibus
 const bus=G(cena,-.1,0,2.0);bus.scale.set(.84,.84,1);const jan=ret(4.5,2.75,.3,-1.35,1.25),jan2=ret(1.75,2.2,.25,2.72,1.5);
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
 cab.add(peca(circ(.13,.3,.4),'#D9775F',{z:.095,e:.012,irr:.002}));
 const olhoB=G(cab,.34,.72,.105,peca(F(s=>{s.moveTo(-.13,.03);s.quadraticCurveTo(0,-.09,.13,.03);s.lineTo(.12,.06);s.quadraticCurveTo(0,-.03,-.12,.06);s.closePath()}),C.cabelo,{e:.012,irr:0}));
 const olhoA=G(cab,.34,.76,.105,peca(circ(.17,0,0,.2),C.papel,{e:.012,irr:.002}),peca(circ(.075,.04,-.01),C.cabelo,{e:.012,z:.025,irr:0}));
 const sobr=G(cab,.34,.98,.11,peca(ret(.28,.055,.02),C.cabelo,{e:.012,irr:.003}));
 const bocaF=G(cab,.42,.34,.112,peca(ret(.17,.035,.012),C.vinho,{e:.01,irr:0})),bocaO=G(cab,.42,.31,.112,peca(circ(.075,0,0,.1),C.vinho,{e:.01,irr:0}));
 // livro (lado esquerdo e direito) e bracos com colchetes
 const livro=G(lei,1.42,.42,.3);
 const capaE=G(livro,0,0,0,peca(ret(.98,1.22,.05,-.5,0),C.petroleo,{irr:.006}),peca(ret(.88,1.08,.03,-.47,.02),C.papel,{z:.06,e:.05,irr:.004}));
 const capaD=G(livro,0,0,0,peca(ret(.98,1.22,.05,.5,0),C.petroleo,{irr:.006}),peca(ret(.88,1.08,.03,.47,.02),C.papel,{z:.06,e:.05,irr:.004}));
 for(const[g,s]of[[capaE,-1],[capaD,1]])for(let i=0;i<4;i++)g.add(peca(ret(i==3?.4:.6,.035,.01,s*.47-(i==3?.1:0),.3-i*.2),'#C9BFB0',{z:.13,e:.006,irr:0}));
 const folha=G(livro,0,0,.17,peca(ret(.86,1.04,.03,.46,.02),'#F4EFE4',{e:.012,irr:.004}));
 const braco=(px,py,z,cor)=>{const o=G(lei,px,py,z,peca(F(s=>{s.absellipse(0,0,.24,.24,Math.PI/2,Math.PI*1.5);s.lineTo(.85,-.18);s.absellipse(.85,0,.18,.18,-Math.PI/2,Math.PI/2);s.closePath()}),cor,{irr:.006}),(()=>{const c=colchete();c.position.z=.12;return c})());const a=G(o,.85,0,.11,peca(F(s=>{s.absellipse(0,0,.18,.18,Math.PI/2,Math.PI*1.5);s.lineTo(.72,-.13);s.lineTo(.72,.13);s.closePath()}),cor,{irr:.006}),peca(circ(.17,.84,0,.15),C.pele,{z:-.01,irr:.006}),(()=>{const c=colchete(.06);c.position.z=.12;return c})());return[o,a]};
 const[b1,a1]=braco(-.12,.72,.6,'#B9584A');
 // motorista
 const mot=G(bus,2.55,.35,.12,peca(F(s=>{s.moveTo(-.6,-.6);s.quadraticCurveTo(-.6,.8,0,.85);s.quadraticCurveTo(.55,.8,.55,-.6);s.closePath()}),C.petroleo,{z:0}));
 const motC=G(mot,0,.85,.1,peca(circ(.5,.05,.42),'#A9714F',{irr:.008}),peca(F(s=>{s.moveTo(-.55,.55);s.quadraticCurveTo(-.4,1.1,.1,1.08);s.quadraticCurveTo(.5,1.05,.55,.62);s.lineTo(.85,.52);s.lineTo(.8,.44);s.closePath()}),C.vinho,{z:.07}),peca(F(s=>{s.moveTo(.08,.26);s.quadraticCurveTo(.3,.4,.55,.24);s.quadraticCurveTo(.35,.12,.08,.26)}),'#6b4a3a',{z:.1,e:.02,irr:.004}),peca(circ(.05,.33,.45),C.cabelo,{z:.1,e:.012,irr:0}));
 // lataria com janelas vazadas
 const frente=G(bus,0,0,1.02);frente.add(peca(corpo,C.mostarda,{furos:[jan,jan2],irr:.012,e:.08}));
 const mold=(w,h,x,y,r)=>frente.add(peca(ret(w+.22,h+.22,r,x,y),C.papel,{furos:[ret(w-.04,h-.04,r-.05,x,y)],z:.1,e:.04,irr:.006}));mold(4.5,2.75,-1.35,1.25,.34);mold(1.75,2.2,2.72,1.5,.3);
 frente.add(peca(F(s=>{s.moveTo(-4.6,-.95);s.lineTo(4.66,-.95);s.lineTo(4.66,-.5);s.lineTo(-4.6,-.5);s.closePath()}),C.vinho,{z:.1,irr:.012}));
 frente.add(peca(circ(.2,4.35,-1.2),C.papel,{z:.12}));frente.add(peca(ret(1.1,.32,.06,3.35,3.0),C.vinho,{z:.1}));{const e=escrito(['sebo'],1.0,.36,.36,C.papel);e.position.set(3.35,3.0,.21);frente.add(e)}
 const rodas=[-2.7,2.7].map(X=>{const g=G(bus,X,-1.8,1.2);g.add(peca(circ(.92),C.cabelo,{irr:.014}));const r=G(g,0,0,.11,peca(circ(.5),C.linho,{irr:.01}));for(let i=0;i<4;i++){const q=peca(ret(.13,.3,.03,0,.27),C.ocre,{z:.1,e:.03});q.rotation.z=i*Math.PI/2;r.add(q)}const c=colchete(.12);c.position.z=.15;r.add(c);return r});

 // livros no bagageiro
 const bag=G(bus,-1.2,3.42,.45);bag.add(peca(ret(4.9,.13,.04,0,.02),C.vinho,{z:.35}));[-2.2,-.75,.75,2.2].forEach(x=>bag.add(peca(ret(.1,.42,.02,x,-.13),C.vinho,{z:.3})));
 let bx=-1.9;[[.34,1.25,C.petroleo],[.46,1.45,C.tijolo],[.3,1.1,C.papel],[.5,1.32,C.vinhoM],[.36,1.5,C.areia]].forEach(([w,h,c],i)=>{bag.add(peca(ret(w,h,.04,bx+w/2,.1+h/2),c,{z:(i%2)*.14,e:.2}));bag.add(peca(ret(w*.62,.07,.01,bx+w/2,h-.18),i%2?C.mostarda:C.vinho,{z:(i%2)*.14+.21,e:.015,irr:0}));bx+=w+.05});
 [[2.0,.34,C.tijolo],[1.75,.28,C.papel],[1.9,.34,C.petroleo]].reduce((y,[w,h,c],i)=>{bag.add(peca(ret(w,h,.04,1.25+(i%2)*.1,y+h/2),c,{z:.05*i,e:.22}));bag.add(peca(ret(.07,h*.7,.01,.6+(i%2)*.1,y+h/2),C.mostarda,{z:.05*i+.23,e:.012,irr:0}));return y+h+.03},.1);
 // ---- sebe e pontos (passam na frente)
 const faixa=(y,h,cor,z,ond,amp,L)=>peca(F(s=>{s.moveTo(-8,y);for(let X=-8;X<L;X+=ond)s.quadraticCurveTo(X+ond/2,y+amp*rr(1.4,2.4),X+ond,y);s.lineTo(L+ond,y-h);s.lineTo(-8,y-h);s.closePath()}),cor,{z,irr:.004});
 const f1=faixa(-4.75,6,'#A58A76',3.15,1.15,.34,58),f2=faixa(-5.5,6,'#7D5648',3.65,1.6,.4,60);cena.add(f1,f2);
 const placa=(ls)=>{const g=G(cena,0,0,3.3);g.add(peca(ret(.17,9.6,.03,0,-2.7),C.vinho));g.add(peca(circ(1.05,0,2.15),C.papel,{z:.12}));g.add(peca(circ(.9,0,2.15),C.petroleo,{z:.26}));const e=escrito(ls,2,1.7,.76,C.papel);e.position.set(0,2.15,.37);g.add(e);const c=colchete(.07);c.position.set(0,2.91,.38);g.add(c);return g};
 const p1=placa(['seu','ponto']),p2=placa(['ponto','final']);
 // ---- primeiro plano aberto: canteiros em camadas, com plantas, que passam mais depressa quanto mais perto
 const f3=G(cena),f4=G(cena),f5=G(cena);f3.add(faixa(-6.35,6,C.barro,4.2,2.1,.42,56));f4.add(faixa(-7.45,6,C.vinhoM,4.85,2.7,.5,62));f5.add(faixa(-8.75,6,C.vinho,5.6,3.3,.5,68));
 const tufo=(pai,cor,x,y,z,n,h)=>{for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*1.7,l=h*rr(.7,1.1);const g=G(pai,x+a*.18,y,z+R()*.2,peca(F(q=>{q.moveTo(-.07,0);q.quadraticCurveTo(-.05+a*l*.25,l*.6,a*l*.75,l);q.quadraticCurveTo(.07+a*l*.3,l*.55,.07,0);q.closePath()}),cor,{e:.04,irr:0}));g.userData={a:0,f:R()*6,c:1};vento.push(g)}};
 const planta=(pai,cor,cf,x,y,z,h,inc)=>{const g=G(pai,x,y,z);g.add(peca(galho([[0,-.5],[inc*.25,h*.45],[inc,h]],.07,.03),cor));const c=new THREE.CatmullRomCurve3([[0,-.5],[inc*.25,h*.45],[inc,h]].map(([a,b])=>new THREE.Vector3(a,b,0)));for(let i=0;i<7;i++){const u=.42+.58*i/6,p=c.getPoint(u),l=i==6?0:(i%2?1:-1);const f=G(g,p.x,p.y,.1+R()*.12,folhinha(cf,(1-.3*u)*rr(.75,.95)));f.rotation.set(rr(.05,.4),rr(-.3,.3),l*rr(.75,1.05)-inc*.3);f.userData={a:f.rotation.z,f:R()*6};vento.push(f)}g.userData={a:0,f:R()*6,c:1};vento.push(g)};
 for(let X=-6,i=0;X<52;X+=rr(3.4,5),i++)i%2?tufo(f3,'#A58A76',X,-6.75,3.88,6,1.45):planta(f3,C.barro,'#A9826F',X,-6.4,4.0,1.6,rr(-.4,.4));
 for(let X=-5,i=0;X<58;X+=rr(4,5.6),i++)i%3==1?tufo(f4,C.mostarda,X,-7.75,4.5,7,1.55):planta(f4,C.vinho,i%3?'#CDBBA2':'#B08C78',X,-7.4,4.65,2.0,rr(-.5,.5));
 for(let X=-6.5,i=0;X<64;X+=rr(4.6,6.4),i++)i%2?tufo(f5,'#CDBBA2',X,-8.95,5.22,8,1.75):planta(f5,C.barro,C.papel,X,-8.7,5.4,2.4,rr(-.6,.6));
 // ---- mais nuvens, em alturas e distancias diferentes
 [[-3.9,7.7,1.5,1.0],[3.7,8.1,1.7,1.5],[-.7,9.0,1.2,.4],[-4.4,4.6,.7,-.2],[4.9,4.7,.7,.2]].forEach(([x,y,w,z])=>{const g=G(cena,x,y,z,nuv(w,z>.9?'#FFFDF6':C.papel));const b=nuv(w*.62,z>.9?C.papel:'#FFFDF6');b.position.set(-w*.1,-.08,.22);g.add(b,fio(0,w*.4));g.userData={x,y};nuvens.push(g)});
 // folhas soltas
 const soltas=[...Array(5).keys()].map(i=>{const g=G(cena,0,0,i%3?1.78:4.0+R()*.4,folhinha(['#FFFCF4',C.mostarda,'#D8C6AE'][i%3],rr(.5,.75)));g.userData={x:rr(-4,5),v:rr(.55,.95),f:R()*9,y0:rr(0,16)};return g});
 // ---- bilhetes
 const palavra=(txt,fs,cor,x,y,z)=>{const g=G(cena,x,14,z),k=fs/1000;let w=0;for(const c of txt)w+=LETRAS[c].a*k;let px=-w/2;const m=mat(cor);let tx=0,ty=-9;for(const c of txt){const sp=new THREE.ShapePath();for(const[o,...a]of LETRAS[c].c){const X=i=>a[i]*k+px,Y=i=>a[i]*k;if(o=='M')sp.moveTo(X(0),Y(1));else if(o=='L')sp.lineTo(X(0),Y(1));else if(o=='Q')sp.quadraticCurveTo(X(0),Y(1),X(2),Y(3))}const e=new THREE.Mesh(new THREE.ExtrudeGeometry(sp.toShapes(false),{depth:.075,bevelEnabled:true,bevelSize:.012,bevelThickness:.006,bevelSegments:1,curveSegments:8}),m);e.castShadow=e.receiveShadow=true;e.position.y=-.34*fs;g.add(e);{const p=e.geometry.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i)-.34*fs-Math.abs(X)*.9;if(Y>ty+Math.abs(tx)*0){ty=Y;tx=X}}}px+=LETRAS[c].a*k}g.add(fio(tx,ty+Math.abs(tx)*.9-.05));g.userData={y,w};return g};
 // linha de palavras: distribui da esquerda para a direita, centrada
 const linha=(ps,fs,cor,y,z,cx=0)=>{const gs=ps.map(p=>palavra(p,fs,cor,0,y,z)),e=.27*fs,tot=gs.reduce((a,g)=>a+g.userData.w,0)+e*(ps.length-1);let x=cx-tot/2;gs.forEach(g=>{g.position.x=x+g.userData.w/2;x+=g.userData.w+e});return gs};
 const n1=[...linha(['não','leia'],2.05,C.vinho,5.5,2.7),...linha(['no','ônibus.'],2.05,C.vinho,4.2,2.7)],n2=[...linha(['você','vai','passar'],1.8,'#FFFDF6',5.5,2.7,-.15),...linha(['do','ponto.'],1.8,'#FFFDF6',4.1,2.7,-.55)];
 // arvores grandes, bem perto da camera: passam por cima do ceu, nunca param na frente dos personagens
 const perto=(x0)=>{const g=G(cena,0,0,5.05);g.userData.x=x0;g.add(peca(galho([[.1,-9.5],[-.12,-2],[.08,4],[0,8.5]],.25,.15),C.barro));g.add(peca(galho([[0,3.4],[-.7,4.6],[-1.3,5.6]],.1,.05),C.barro,{z:.06}));[[0,8.0,2.5,C.vinho,.25],[-1.0,7.0,1.75,C.vinhoM,.62],[1.1,6.6,1.9,'#8A4A3C',.98]].forEach(([x,y,R0,c,z])=>g.add(peca(F(s=>{const n=60;for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,q=R0*(1+.03*Math.sin(a*3+x*5)+.02*Math.sin(a*5+y));s[k?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}s.closePath()}),c,{z,irr:.004})));return g};
 const marca=G(cena,0,-14,7.3,peca(ret(4.9,2.2,.06),C.papel),(m=>{m.position.y=.24;return m})(escrito(null,4.2,4.2*94/301,1,C.vinho,logo)),(m=>{m.position.y=-.68;return m})(escrito(['@seboreando'],4.2,.5,.33,C.vinho,null,'500','Hank')));
 const mInt=mat('#E8D9B8');mInt.emi=new THREE.Color(0);
 // ---- tempo
 const vel=t=>4.1*(pv(t,-1,-.5)-pv(t,2.1,3.2)+pv(t,4.5,5.3)*1.6-pv(t,7.8,9.1)*1.6);const ac=[0];const dt=1/240;for(let i=1;i<=240*13;i++)ac.push(ac[i-1]+vel(i*dt)*dt);const S=t=>ac[Math.round(cl(t,0,13)*240)];
 const X1=2.9+S(3.25),X2=2.9+S(9.15),VP=1.45;const pertos=[perto(-5.6),perto(6.4+VP*S(3.25)),perto(5.9+VP*S(9.15))];
 quadro=(t0,passo)=>{const t=passo?Math.floor(t0*12+1e-6)/12:t0,k=Math.floor(t0*12+1e-6);
  let js=k*7919+13;const j=a=>{if(!passo)return 0;js=(js*16807)%2147483647;return(js/2147483647-.5)*2*a};
  const s=S(t),v=vel(t)/4.1,nt=pv(t,5.2,6.9);
  c1.position.x=-s*.12;c2.position.x=-s*.3;arv.position.x=-s*.6;tracos.position.x=-s;f1.position.x=-s*1.1;f2.position.x=-s*1.2;f3.position.x=-s*1.3;f4.position.x=-s*1.42;f5.position.x=-s*1.56;
  p1.position.x=X1-s;p2.position.x=X2-s;p1.visible=Math.abs(p1.position.x)<9;p2.visible=Math.abs(p2.position.x)<9;p1.rotation.z=j(.004);p2.rotation.z=j(.004);
  noite.position.y=20-20*nt+j(.01);
  nuvens.forEach((n,i)=>{n.position.y=n.userData.y+pv(t,5+i*.15,6.3+i*.15)*9;n.position.x=n.userData.x+Math.sin(t*.5+i)*.18;n.rotation.z=Math.sin(t*1.5+i*2)*.03+j(.005)});
  sol.position.y=7.7-pv(t,4.8,6.4)*13;sol.visible=t<6.45;solD.rotation.z=t*.3+j(.008);
  lua.position.y=14-6.8*mola(t,6.4);lua.rotation.z=Math.sin(t*1.7)*.05+j(.005);estrelas.forEach((e,i)=>{e.position.y=14-(14-e.userData.y)*mola(t,6.6+i*.12);e.rotation.z=Math.sin(t*2+i)*.09+j(.015)});
  vento.forEach(g=>{const w=.35+.65*v;g.rotation.z=g.userData.a+Math.sin(t*2.6+g.userData.f)*(g.userData.c?.05:.07)*w+j(.008)});
  soltas.forEach(g=>{const u=g.userData,q=(u.y0+t*u.v*1.5)%17;g.position.x=((u.x-t*u.v*(.6+1.1*v)+Math.sin(t*1.6+u.f)*.5+60)%10)-5;if(g.position.z>3)g.position.x=(u.x>.5?1:-1)*(4.7+.3*Math.sin(t*1.6+u.f));g.position.y=8.4-q;g.rotation.set(Math.sin(t*2.1+u.f)*.9,Math.cos(t*1.7+u.f)*.8,t*1.1*u.v+u.f)});
  janelas.forEach(l=>l.material=t>l.userData.t?mAc:mAp);
  const freia=pv(t,2.5,3.1)-pv(t,3.15,3.5)+pv(t,8.4,9)-pv(t,9.05,9.45),sai=pv(t,4.5,4.8)-pv(t,4.9,5.4);
  const susto=t>9.75;const pulo=susto?Math.max(0,Math.sin((t-9.75)/.34*Math.PI))*(t<10.09?1:0):0;
  bus.position.y=-1.3+Math.abs(Math.sin(t*7.2))*.055*v+pulo*.12+j(.006);bus.rotation.z=-freia*.022+sai*.02+Math.sin(t*5)*.004*v+j(.0015);rodas.forEach(r=>r.rotation.z=-s/.92+j(.01));
  lua.scale.set(.82,.82,1);
  // leitora
  const vira=(a)=>pv(t,a,a+.55);const pag=[1.0,3.55,6.0,7.6].map(vira).find(x=>x>0&&x<1)??0;folha.visible=pag>0;folha.rotation.y=-pag*Math.PI;folha.position.z=.18+Math.sin(pag*Math.PI)*.02;
  const ol=susto?1:0;const lev=susto?mola(t,9.75,.5):0;tronco.rotation.z=-.05-freia*.05+sai*.04+lev*.06+j(.004);cab.rotation.z=-.2+Math.sin(t*2.2)*.03*(1-lev)+lev*.26+j(.008);
  olhoA.visible=!!ol;olhoB.visible=!ol;bocaO.visible=!!ol;bocaF.visible=!ol;sobr.position.y=.93+lev*.17;sobr.rotation.z=lev*.12;
  const treme=Math.sin(t*2.2)*.012;livro.position.y=.42+treme+Math.abs(Math.sin(t*7.2+.6))*.02*v-lev*.2;livro.rotation.z=.05-lev*.1+j(.004);capaE.rotation.y=.24;capaD.rotation.y=-.24;
  const M=Math.sin(pag*Math.PI);b1.rotation.z=-1.22+M*.36+treme-lev*.08+j(.006);a1.rotation.z=1.2+M*.3+j(.006);
  motC.rotation.z=Math.sin(t*1.9)*.04+freia*.05+(susto?.0:0)+j(.006);
  // bilhetes
  const bal=(g,a)=>{if(t<a){g.rotation.z=0;return}g.rotation.z=Math.sin((t-a)*3.2)*.05*Math.exp(-(t-a)*.55)+Math.sin(t*1.4)*.006+j(.003)};
  const desce=(gs,a,sai)=>gs.forEach((g,i)=>{const t1=a+i*.2;g.position.y=14-(14-g.userData.y)*pousa(t,t1)+(sai?pv(t,sai+i*.07,sai+.75+i*.07)*10:0);g.rotation.z=t<t1?0:Math.sin((t-t1)*4.2+i*1.7)*.2*Math.exp(-(t-t1)*1.15)+Math.sin(t*1.5+i*2)*.012+j(.004);g.rotation.y=t<t1?0:Math.sin((t-t1)*3+i)*.25*Math.exp(-(t-t1)*1.1)});
  desce(n1,.15,4.45);desce(n2,9.95);pertos.forEach(g=>{g.position.x=g.userData.x-s*VP;g.visible=Math.abs(g.position.x)<10.5;g.rotation.z=Math.sin(t*1.1)*.004+j(.0015)});
  const ap=cl(t/13.5);PX=-.02+.13*ap;PY=-.75*ap;
  marca.position.y=-14+10.75*pousa(t,11.4);marca.rotation.z=-.025+j(.002);
  mInt.emi.set('#F2C24E').multiplyScalar(nt*.42);const mix=(a,b)=>new THREE.Color(a).lerp(new THREE.Color(b),nt);
  pinta(Math.sin(t*.52-.5)*2.1,.4+Math.sin(t*.37)*.5,.74-nt*.27,.3-nt*.08,mix('#FFF3E2','#E6DACE'),mix('#FAF6F2','#D8CDC6'),.16,mix('#5d534a','#33282a'),mix('#FFE9BF','#D9A25E').multiplyScalar(1.75-nt*1.0),new THREE.Vector3(0,3.2,3.2))}
}
window.info=()=>{let m=0,k=0;cena.traverse(o=>{if(o.isMesh){m++;const g=o.geometry;k+=(g.index?g.index.count:g.attributes.position.count)/3}});return{m,k}};
window.pronto=async(logo)=>{await document.fonts.load('100px Peg');await document.fonts.load('500 50px Hank');await monta(logo);return true};
window.quadro=(t,p)=>{quadro(t,p);return ren.domElement.toDataURL('image/jpeg',.94)};
