# Peças que as três telas usam: fontes, cores, logo, capas ilustrativas e moldura da folha de redes.
import json, os
AQUI=os.path.dirname(os.path.abspath(__file__)); SAIDA=os.path.join(AQUI,'..','prototipo','')
# ---- paleta aprovada (base T2 + combinação M4)
N,PG,MA,NV,TE='#4C1B17','#FBFAF7','#E3B23C','#E9E4DA','#8F6200' # vinho-terra, papel, mostarda, linho, ocre
def ff(n,p,w): return f"@font-face{{font-family:'{n}';font-weight:{w};src:url(../fontes/{p}-latin-{w}-normal.woff2)}}"
FI=ff('Peg','square-peg',400)+''.join(ff('Hanken','hanken-grotesk',x) for x in(300,400,500))+''.join(ff('Figtree','figtree',x) for x in(400,500))
def esq(c,sw=1.0): return f"stroke='{c}' stroke-width='{sw}' fill='none' stroke-linecap='round' stroke-linejoin='round'"
# ---- logo: LA = palavra, SA = símbolo (tamanho, cor da letra, cor da xícara, reforço do traço)
def sv(W,vb,inner,st=''):
    x,y,w_,h=vb; return f"<svg width='{W}' height='{W*h/w_:.1f}' viewBox='{x} {y} {w_} {h}' style='display:block;overflow:visible;{st}'>{inner}</svg>"
def tx(f,w,s,c,x=0,y=0,fs=100,sw=0,ex=''): return f"<text x='{x}' y='{y}' font-family='{f}' font-weight='{w}' font-size='{fs}' fill='{c}' {f'stroke={chr(39)}{c}{chr(39)} stroke-width={chr(39)}{sw}{chr(39)} stroke-linejoin=round' if sw else ''} {ex}>{s}</text>"
# ---- desenho próprio da marca: S, mancha de xícara e pingos (curvas geradas por desenho.py)
D=json.load(open(os.path.join(AQUI,'desenho.json')))
def forma(d,c,op=1,sw=0): return f"<path d='{d}' fill='{c}' fill-rule='evenodd'"+(f" fill-opacity='{op:.3f}'" if op<1 else '')+(f" stroke='{c}' stroke-width='{sw:.2f}' stroke-linejoin='round'" if sw else '')+'/>'
def mancha(camadas,c,base): # tons empilhados: base = quanto a parte mais clara cobre o fundo (0 a 1)
    ant=0; x=''; n=len(camadas)-1
    for i,d in enumerate(camadas): op=base+(1-base)*i/n; x+=forma(d,c,(op-ant)/(1-ant) if ant<1 else 1); ant=op
    return x
UMA_COR=('#000','#fff') # nestas, a mancha fica cheia, sem tons
def simbolo(c,r,sw=0): # sw: 0 desenho completo; 1 ou mais, ícone pequeno; 4 ou mais, bem pequeno
    if sw>=1: a,s_=D['p16' if sw>=4 else 'p32']; return forma(a,r)+forma(s_,c)
    if c in UMA_COR: return forma(D['anel'][0],r)+forma(D['pingos'][0],r)+forma(D['s'],c)          # uma cor só: tudo cheio
    b=.68 if r==MA else .72 if r==c else .52; return mancha(D['anel'],r,b)+forma(D['pingos'][0],r,b)+forma(D['pingos'][1],r,.4)+forma(D['s'],c)
def s_e_o(c,r,sw=0): # o "s" e o "o" do nome; as outras letras são da Square Peg
    o=forma(D['o'][0],r,1,sw/.335) if c in UMA_COR or sw>=1 else mancha(D['o'],r,.82 if r==MA else .72)
    return f"<g transform='translate(10.4 -14.6) scale(.375)'>{forma(D['s_nome'],c,1,sw/.375)}</g><g transform='translate(273.5 -14) scale(.335)'>{o}</g>"
def xicara(W,r,st=''): return sv(W,(-50,-50,100,100),mancha(D['xicara'],r,.68 if r==MA else .52),st)   # a mancha sozinha, como enfeite
# A bilhete
def LA(W,c,r,sw=0): return sv(W,(-3,-70,293,82),tx('Peg',400,'eboreand',c,x=19.3,sw=sw)+s_e_o(c,r,sw))
def SA(z,c,r,sw=0): return sv(z,(-50,-50,100,100),simbolo(c,r,sw))
# ---- capas ilustrativas, so formas
B={
'jogos':('Jogos Vorazes','Suzanne Collins','raiva','#2C4A40','#F0C15F','<circle cx=100 cy=168 r=58 fill="none" stroke="#E9B44C" stroke-width="10"/><circle cx=100 cy=168 r=20 fill="#C8402B"/><path d="M28 240L160 108" stroke="#F3EFE6" stroke-width="8"/><path d="M172 96l-8 34-26-26z" fill="#F3EFE6"/>'),
'diario':('Diário de uma Paixão','Nicholas Sparks','paixão','#7FA6B8','#fff','<path d="M0 226h200v74H0z" fill="#3E6A80"/><path d="M52 214h96l-16 24H68z" fill="#F4E9DC"/><path d="M98 132v76H60z" fill="#E7808F"/><path d="M106 118v90h40z" fill="#F4E9DC"/>'),
'pipas':('O Caçador de Pipas','Khaled Hosseini','choro','#E9C58D','#5B2A1C','<path d="M128 104l40 52-52 56-34-62z" fill="#B8432F"/><path d="M128 104l-12 108M82 150l86 6" stroke="#E9C58D" stroke-width="4"/><path d="M116 212c-14 20 34 30 60 58" stroke="#5B2A1C" stroke-width="5" fill="none"/>'),
'poe':('Contos de Imaginação e Mistério','Edgar Allan Poe','nervoso','#3A2F4D','#F1E3C8','<path d="M0 136h200M0 178h200M0 220h200M0 262h200M70 136v42M140 178v42M46 220v42" stroke="#221A30" stroke-width="5"/><path d="M100 240c-50-32-48-70-22-74 12-2 20 8 22 16 2-8 10-18 22-16 26 4 28 42-22 74z" fill="#C93A3F"/>'),
'lado':('O Lado Bom da Vida','Matthew Quick','me vi ali','#F2C230','#2B2B2B','<circle cx=100 cy=208 r=50 fill="#E2612F"/><circle cx=100 cy=208 r=29 fill="#F7E8C9"/><path d="M34 128h50M116 128h50" stroke="#2B2B2B" stroke-width="7"/>'),
'melancia':('Melancia','Marian Keyes','me vi ali','#F0A3AE','#3B1420','<path d="M24 170h152a76 76 0 0 1-152 0z" fill="#3E7A4C"/><path d="M36 170h128a64 64 0 0 1-128 0z" fill="#D83A45"/><g fill="#3B1420"><circle cx=76 cy=190 r=5 /><circle cx=104 cy=204 r=5 /><circle cx=128 cy=188 r=5 /></g>')}
def capa(k,W,extra='',st=''):
    t,a,s,bg,fg,art=B[k]; L=t.split(' '); lines=[];cur=''
    for p in L:
        if len(cur)+len(p)>12 and cur: lines.append(cur);cur=p
        else: cur=(cur+' '+p).strip()
    lines.append(cur); fs=25 if len(lines)<3 else 21
    tx=''.join(f'<text x=15 y={36+i*fs*1.08:.0f} font-size={fs}>{l}</text>' for i,l in enumerate(lines))
    return f'<svg width={W} height={W*1.5:.0f} viewBox="0 0 200 300" style="display:block;{st}"><rect width=200 height=300 fill="{bg}"/>{art}<g fill="{fg}" font-family="Figtree" font-weight=500>{tx}<text x=16 y=284 font-size=13 font-weight=400 fill="{fg}">{a}</text></g>{extra}</svg>'
BASE="""*{box-sizing:border-box;margin:0;padding:0}body{font-family:Figtree;font-weight:500;-webkit-font-smoothing:antialiased}a{color:inherit;text-decoration:none}ul{list-style:none}
.nav{display:flex;gap:34px;font-weight:700;font-size:18px}.w{width:1240px;margin:0 auto}"""
def html(nome,css,body,W=1440): open(SAIDA+nome,'w',encoding='utf8').write(f'<!doctype html><html lang=pt-BR><meta charset=utf8><style>{BASE}body{{width:{W}px}}{css}</style><body>{body}')
ICO='<svg width=%d height=%d viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round>%s</svg>'
sacola=lambda s=24:ICO%(s,s,'<path d="M5 8h14l1 13H4zM9 11V7a3 3 0 0 1 6 0v4"/>')
menu=lambda s=26:ICO%(s,s,'<path d="M4 8h16M4 16h16"/>')
# ---------- folha de redes
SOC="""body{background:#E6E7E8;color:#1b1b1b}.fo{padding:70px;display:grid;gap:64px}
.cab{display:flex;justify-content:space-between;align-items:flex-end}.cab h1{font:800 54px Figtree;letter-spacing:-1px}.cab p{font-size:25px;max-width:690px;line-height:1.35;margin-top:10px}
.pal{display:flex;height:150px;width:640px;border-radius:12px;overflow:hidden}.pal div{padding:0 0 14px 16px;display:flex;flex-direction:column;justify-content:flex-end;font-size:18px;line-height:1.25}.pal b{font-weight:800}
.l1{display:grid;grid-template-columns:460px 460px 1fr;gap:56px;align-items:start}
.fone{width:460px;height:810px;background:#fff;border:11px solid #111;border-radius:58px;overflow:hidden;position:relative}
.leg{font:700 22px Figtree;margin-bottom:18px}
.ig{padding:20px 0 0}.ig .u{font:800 21px Figtree;padding:10px 20px 16px}.ig .p{display:flex;gap:20px;align-items:center;padding:0 20px}.ig .av{width:108px;height:108px;border-radius:50%;overflow:hidden;display:grid;place-items:center;flex:none}
.ig .bio{padding:16px 20px 0;font-size:16.5px;line-height:1.38}.ig .bio b{font-weight:800}.ig .bt{display:flex;gap:8px;padding:16px 20px}.ig .bt span{flex:1;text-align:center;background:#EFEFEF;border-radius:9px;padding:9px;font:700 15px Figtree}
.ig .de{display:flex;justify-content:space-between;padding:4px 20px 18px}.ig .de div{width:68px;text-align:center;font-size:13px}.ig .de i{font-style:normal;display:grid;place-items:center;width:64px;height:64px;border-radius:50%;margin:0 auto 6px;overflow:hidden}
.gr{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}.mini{width:144.6px;height:180.8px;overflow:hidden}.mini>div{transform:scale(.26782);transform-origin:0 0}
.po{width:540px;height:675px;position:relative;overflow:hidden}
.l2{display:grid;grid-template-columns:repeat(3,438px);gap:36px}.gd{width:438px;height:547.5px;overflow:hidden}.gd>div{transform:scale(.8112);transform-origin:0 0}
.aba{background:#CFD2D6;border-radius:14px 14px 0 0;padding:14px 14px 0;display:flex;gap:8px}.aba span{background:#fff;border-radius:12px 12px 0 0;padding:14px 18px;display:flex;gap:12px;align-items:center;font:600 17px Figtree;width:286px;white-space:nowrap}.end{background:#fff;padding:12px 18px;border-radius:0 0 14px 14px}.end div{background:#EFF0F1;border-radius:20px;padding:10px 18px;font-size:16px}
.tam{display:flex;align-items:flex-end;gap:24px;margin-top:30px}.tam>div{font-size:15px;text-align:center}.tam>div>*{margin:0 auto 8px}
.st{width:260px;height:400px;border-radius:22px;overflow:hidden;position:relative;margin-top:0}"""
def social(nome,tit,ideia,pal,avatar,bio,dest,posts,mob,fav,story,css=''):
    P=''.join(f"<div style='background:{h};color:{c};flex:{f}'>{f'<b>{n}</b>{h}' if n else ''}</div>" for n,h,c,f in pal)
    mini=''.join(f'<div class=mini>{p}</div>' for p in posts)
    gd=''.join(f'<div class=gd>{p}</div>' for p in posts[:3])
    D=''.join(f'<div>{i}{n}</div>' for i,n in dest)
    body=f"""<div class=fo><div class=cab><div><h1>{tit}</h1><p>{ideia}</p></div><div class=pal>{P}</div></div>
<div class=l1><div><div class=leg>Perfil no Instagram</div><div class=fone><div class=ig><div class=u>seboreando</div><div class=p><div class=av>{avatar}</div><div style='font-size:17px;line-height:1.35'><b style='font-weight:800'>Seboreando</b><br>Sebo online</div></div><div class=bio>{bio}</div><div class=bt><span>Seguir</span><span>Mensagem</span></div><div class=de>{D}</div><div class=gr>{mini}</div></div></div></div>
<div><div class=leg>Site no celular</div><div class=fone>{mob}</div></div>
<div><div class=leg>Favicon</div><div class=aba><span>{fav(24)}Seboreando, sebo online</span></div><div class=end><div>seu endereço aqui</div></div><div class=tam>{''.join(f'<div>{fav(s)}{s}</div>' for s in (150,64,32,16))}</div><div class=leg style='margin-top:36px'>Story</div><div class=st>{story}</div></div></div>
<div><div class=leg>Posts</div><div class=l2>{gd}</div></div></div>"""
    html(nome,SOC+css,body,1454+70)
LV=".fo .cab h1{font-weight:500}.leg{font-weight:500}.ig .u{font-weight:600}.ig .p b{font-weight:600!important}.ig .bt span{font-weight:500}.pal b{font-weight:500}.aba span{font-weight:500}body{font-weight:400}.nav{font-weight:400}"
