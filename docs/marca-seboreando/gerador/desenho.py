# Desenha o S e a mancha de xícara da marca e grava as curvas em desenho.json (lido pelo kit.py).
# Só precisa rodar de novo se o desenho mudar. Uso: pip install numpy scipy opencv-python; python3 desenho.py
import json, math, os
from concurrent.futures import ProcessPoolExecutor
import numpy as np, cv2
from scipy.ndimage import gaussian_filter as gf, gaussian_filter1d as gf1, distance_transform_edt as dt
L=60; NPX=1600; E=NPX/(2*L)                                  # tela de -60 a 60; E = pixels por unidade
yy,xx=np.mgrid[0:NPX,0:NPX]; X=(xx+.5)/E-L; Y=(yy+.5)/E-L; TH=np.arctan2(Y,X); DG=np.degrees(TH); NADA=np.zeros_like(X,bool)
elipse=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(r*E)+1,)*2)
# ---- o S: eixo em curvas de Bézier + largura do traço ao longo do comprimento (0 a 1)
EIXO=[(23.5,-37.5),((15.5,-46.5),(-4.5,-46),(-11.2,-32.4)),((-17.4,-19.4),(-6.4,-8.6),(1.4,.2)),((10.4,10.4),(17.6,19.6),(11.8,31.4)),((5.2,44.4),(-14.6,47.6),(-31.5,38.4))]
LARGURA=[(0,7.0),(.10,5.6),(.30,8.0),(.52,10.2),(.72,8.4),(.90,4.6),(1,3.0)]
def tracado(n=60):
    a=np.array(EIXO[0],float); o=[a[None]]
    for seg in EIXO[1:]:
        t=np.linspace(0,1,n)[1:,None]; c1,c2,b=(np.array(v,float) for v in seg); o.append((1-t)**3*a+3*(1-t)**2*t*c1+3*(1-t)*t*t*c2+t**3*b); a=b
    q=np.vstack(o); d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; d/=d[-1]; x,y=map(np.array,zip(*LARGURA))
    k=np.clip(np.searchsorted(x,d,side='right')-1,0,len(x)-2); u=(d-x[k])/(x[k+1]-x[k]); return q,y[k]+(y[k+1]-y[k])*u*u*(3-2*u)
def pinta(extra=0):
    q,w=tracado(); r=(w+extra)/2; t=np.gradient(q,axis=0); t/=np.hypot(*t.T)[:,None]; n=np.c_[-t[:,1],t[:,0]]
    ponta=lambda i,s:[q[i]+r[i]*(math.cos(a)*n[i]*s+math.sin(a)*t[i]*s) for a in np.linspace(0,math.pi,14)[1:-1]]
    P=np.vstack([q+n*r[:,None],ponta(-1,1),(q-n*r[:,None])[::-1],ponta(0,-1)]); m=np.zeros((NPX,NPX),np.uint8)
    cv2.fillPoly(m,[np.round((P+L)*E*16).astype(np.int32)],1,shift=4); return m>0
def ruido(g,s): q=gf(g.standard_normal((NPX,NPX)).astype(np.float32),s*E); return (q-q.mean())/q.std()
def tinta(extra,f): g=np.random.default_rng(5); return (gf(pinta(extra).astype(np.float32),.45*E)+f*(.055*ruido(g,.5)+.05*ruido(g,1.6)))>.5
# ---- a mancha: anel torto, com largura irregular, poças e pontas redondas
def onda(g,th,ks,amp,corte=10):
    o=0
    for k in ks: o=o+g.normal()*np.cos(k*th+g.uniform(0,6.28))/k**.55*math.exp(-(k/corte)**2*.6)
    return amp*o/math.sqrt(sum(k**-1.1 for k in ks))
def anel(seed,R=37,larg=4.8,var=.35,torto=.55,vaos=(),pocas=(),fino=2.3):
    g=np.random.default_rng(seed); r=np.hypot(X,Y)
    eixo=R+onda(g,TH,range(2,6),torto*1.25); dentro=onda(g,TH,range(3,14),var*larg*.62); fora=onda(g,TH,range(4,16),var*larg*.30); w=larg*(1+onda(g,TH,range(1,5),var))
    for c,l,k in pocas: a=np.clip((l/2+40-np.abs((DG-c+180)%360-180))/40,0,1); w=w+k*a*a*(3-2*a)
    W=np.maximum(w-dentro+fora,fino); pos=(eixo+larg/2+fora-r)/W; m=(pos>0)&(pos<1)
    for c,l in vaos: a=(np.abs((DG-c+180)%360-180)-l/2)*math.pi/180*R; q=np.clip(a/(W*.5),0,1); m&=np.abs(pos-.5)<.5*np.sqrt(np.clip(1-(1-q)**2,0,1))
    return m,pos,W
def sem_o_s(m,folga): return cv2.morphologyEx((m&~pinta(folga)).astype(np.uint8),cv2.MORPH_OPEN,elipse(1.15))>0
LIM=[.38,.54,.70,.88]                                          # do mais claro ao mais escuro, por cima da base
def tons(m,pos,W,molhado):
    g=np.random.default_rng(5); d=dt(m)/E; ex=pos<.5
    t=.44+.075*ruido(g,4.2)+.045*ruido(g,1.5)+np.where(ex,.42,.20)*np.exp(-d/.38)+np.where(ex,.16,.03)*np.exp(-d/1.3)+.10*np.cos(TH-math.radians(molhado))
    lin=.62+onda(g,TH,range(2,9),.13,6); t=gf((t+.13*np.exp(-((pos-lin)*W/.30)**2)*(W>3.6)).astype(np.float32),.10*E)
    return [m]+[m&(gf((m&(t>l)).astype(np.float32),.08*E)>.5) for l in LIM]
# ---- os pingos: dois com a mesma área e um menor, cada um com o seu contorno. (x, y, raio, alongado, giro, ondas)
PINGOS=[(35.4,25.2,1.25,1.05,20,[(2,.03,.4),(3,.028,1.1)]),(-32.8,-25.8,1.25,1.34,-42,[(1,.09,0),(3,.02,2.6)]),(39.4,-13.2,.75,1.10,75,[(2,.03,2),(3,.03,.3)])]
def gotas():
    o=NADA.copy()
    for cx,cy,raio,al,a,hs in PINGOS:
        a=math.radians(a); u=(X-cx)*math.cos(a)+(Y-cy)*math.sin(a); v=-(X-cx)*math.sin(a)+(Y-cy)*math.cos(a); t=np.arctan2(v*al,u/al); d=np.hypot(u/al**.5,v*al**.5)/(1+sum(q*np.cos(k*t+z) for k,q,z in hs)); k=1
        for _ in range(12): k*=math.sqrt(math.pi*raio**2*E*E/max((d<k).sum(),1))
        o|=d<k
    return o
def curva(m,passo=1.0,minimo=.12):
    """máscara -> contorno em curvas de Bézier, com coordenadas relativas para o arquivo ficar leve"""
    b=(gf(m.astype(np.float32),1.6)>.5).astype(np.uint8); cs,_=cv2.findContours(b,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); o=''
    f=lambda v:f'{v/100:.2f}'.replace('0.','.',1).rstrip('0').rstrip('.') if abs(v)<100 else f'{v/100:.2f}'.rstrip('0').rstrip('.')
    for c in cs:
        if cv2.contourArea(c)<minimo*E*E: continue
        c=gf1((c[:,0,:]+.5)/E-L,2.2,axis=0,mode='wrap'); n=max(8,int(len(c)/E/passo)); q=c[np.linspace(0,len(c),n,endpoint=False).astype(int)]
        a,z,k=np.roll(q,1,0),np.roll(q,-1,0),np.roll(q,-2,0); I=lambda v:np.round(v*100).astype(int); Q,C1,C2,Z=I(q),I(q+(z-a)/6),I(z-(k-q)/6),I(z)
        o+=f'M{f(Q[0][0])} {f(Q[0][1])}c'+' '.join(f(int(v)) or '0' for i in range(n) for v in np.r_[C1[i]-Q[i],C2[i]-Q[i],Z[i]-Q[i]])+'z'
    return o
P2=[(-28,40,2.2),(158,30,1.2)]                                # poças do anel do símbolo
def p_s(): return {'s':curva(tinta(0,.25),1.6),'s_nome':curva(tinta(1.6,0),1.6)}
def p_anel(): m,p,w=anel(23,R=33,pocas=P2); return {'anel':[curva(z) for z in tons(sem_o_s(m,3),p,w,-20)]}
def p_pingos(): go=gotas(); return {'pingos':[curva(go),curva(go&(dt(go)/E<.30))]}
def pequeno(nome,e): m,_,_=anel(23,R=33,larg=4.8+e*.9,pocas=P2,fino=2.3+e); return {nome:[curva(sem_o_s(m,3+e*.8),1.6),curva(tinta(e,.25),2)]}   # mais grosso, sem tons nem pingos
def p_32(): return pequeno('p32',1.4)
def p_16(): return pequeno('p16',2.8)
def p_o(): m,p,w=anel(23,larg=9.6,var=.24,torto=1.3,vaos=[(-62,26)],pocas=[(28,44,4.2)],fino=6); return {'o':[curva(z,2.2,1.5) for z in tons(m,p,w,30)]}
def p_xicara(): m,p,w=anel(23,vaos=[(-62,24)],pocas=[(28,44,2.6),(170,30,1.2)]); return {'xicara':[curva(z) for z in tons(m,p,w,30)]}
if __name__=='__main__':
    D={}
    with ProcessPoolExecutor(6) as ex:
        for f in [ex.submit(f) for f in (p_s,p_anel,p_pingos,p_32,p_16,p_o,p_xicara)]: D.update(f.result())
    json.dump(D,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'desenho.json'),'w'),indent=0)
    print({k:round(len(v if isinstance(v,str) else ''.join(v))/1024,1) for k,v in D.items()},'KB')
