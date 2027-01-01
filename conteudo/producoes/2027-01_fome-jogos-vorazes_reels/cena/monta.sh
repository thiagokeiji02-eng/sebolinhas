#!/bin/bash
# Junta o motor de papel (o mesmo do video do Mochileiro) com as cenas deste video, em cena.js.
cd "$(dirname "$0")"
python3 - <<'P'
import re
t=open('../../2026-12-31_mochileiro-voce-conhece_reels/cena/story.js',encoding='utf-8').read()
t=t[:t.index('const CN=[]')]
sub=lambda a,b:(t.count(a)==1 or exit('motor mudou: '+a)) and t.replace(a,b)
# legendas e frases sem sombra (pedido de 30/12/2026)
t=sub("const frase=","const semSombra=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=false});return g};\nconst frase=")
i=t.index("const frase=");j=t.index("return G0};",i);t=t[:j]+"return semSombra(G0)};"+t[j+len("return G0};"):]
t=sub("{pai:g,peso:500,lh:1.3});return(t,a)=>","{pai:g,peso:500,lh:1.3});semSombra(g);return(t,a)=>")
open('cena.js','w',encoding='utf-8').write(t+open('cenas.part.js',encoding='utf-8').read())
P
