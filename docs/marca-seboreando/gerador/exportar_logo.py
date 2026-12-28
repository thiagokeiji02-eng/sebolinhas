# Exporta logo/*.svg e favicon/*.svg com as letras em curvas. Uso: pip install fonttools brotli; python3 exportar_logo.py
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from kit import N,PG,MA,TE,D,simbolo,s_e_o,mancha,AQUI
F=TTFont(os.path.join(AQUI,'..','fontes','square-peg-latin-400-normal.woff2')); G=F.getGlyphSet(); C=F.getBestCmap(); U=F['head'].unitsPerEm
# início de cada letra de "eboreand" em corpo 100, medido no navegador (inclui o ajuste entre pares)
X=[19.2967,42.7957,78.3923,104.3921,129.1933,152.6923,189.4876,223.7889]
def curva(t,xs,y,fs):
    p=SVGPathPen(G,ntos=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')); e=fs/U
    for l,x in zip(t,xs): G[C[ord(l)]].draw(TransformPen(p,(e,0,0,-e,x,y)))
    return p.getCommands()
def traco(d,c,sw): return f"<path d='{d}' fill='{c}'"+(f" stroke='{c}' stroke-width='{sw}' stroke-linejoin='round'" if sw else '')+'/>'
def salva(pasta,nome,vb,dentro,titulo='Seboreando'):
    open(os.path.join(AQUI,'..',pasta,nome),'w',encoding='utf8').write(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='{vb}' role='img' aria-label='{titulo}'>{dentro}</svg>\n")
def palavra(c,r,sw=0): return traco(curva('eboreand',X,0,100),c,sw)+s_e_o(c,r,sw)
VP='-6 -76 301 94'; VS='-50 -50 100 100'
for nome,c,r in (('fundo-escuro',PG,MA),('fundo-claro',N,TE),('sobre-mostarda',N,N),('uma-cor-preto','#000','#000'),('uma-cor-branco','#fff','#fff')):
    salva('logo',f'seboreando-{nome}.svg',VP,palavra(c,r,.2)); salva('logo',f'simbolo-{nome}.svg',VS,simbolo(c,r))
for nome,r,b in (('fundo-escuro',MA,.68),('fundo-claro',TE,.52)): salva('logo',f'xicara-{nome}.svg',VS,mancha(D['xicara'],r,b),'Mancha de xícara')
salva('logo','seboreando-pequeno-fundo-escuro.svg',VP,palavra(PG,MA,1)); salva('logo','seboreando-pequeno-fundo-claro.svg',VP,palavra(N,TE,1))
for nome,sw,e in (('favicon',1,.84),('favicon-16',4,.84),('icone-app',0,.8),('perfil-instagram',0,.74)):
    canto=0 if nome in('icone-app','perfil-instagram') else 20
    salva('favicon',f'{nome}.svg',VS,f"<rect x='-50' y='-50' width='100' height='100' rx='{canto}' fill='{N}'/><g transform='scale({e})'>{simbolo(PG,MA,sw)}</g>")
