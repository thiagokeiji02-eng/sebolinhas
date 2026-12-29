# Gera assinatura/: o @seboreando em curvas, as camadas prontas para sobrepor e o fechamento dos Reels.
# Uso, em gerador/:  pip install fonttools brotli  ;  python assinatura.py  ;  node assinatura.cjs (PNG, precisa do Playwright)
import pathlib, re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

M = pathlib.Path(__file__).resolve().parent.parent
S = M / "assinatura"; S.mkdir(exist_ok=True)
ARROBA = "@seboreando"
VINHO, PAPEL = "#4C1B17", "#FBFAF7"
fonte = TTFont(M / "fontes/hanken-grotesk-latin-500-normal.woff2")
gl, cmap, upm = fonte.getGlyphSet(), fonte.getBestCmap(), fonte["head"].unitsPerEm

def curvas(tam):
    k, x, d = tam / upm, 0, []
    for c in ARROBA:
        g = gl[cmap[ord(c)]]; p = SVGPathPen(gl, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
        g.draw(TransformPen(p, (k, 0, 0, -k, x, 0))); d.append(p.getCommands()); x += g.width * k
    return "".join(d), x

def svg(w, h, corpo, y0=0, rotulo=ARROBA):
    return f"<svg xmlns='http://www.w3.org/2000/svg' width='{w:g}' height='{h:g}' viewBox='0 {y0:g} {w:g} {h:g}' role='img' aria-label='{rotulo}'>{corpo}</svg>\n"

def logo(nome, x, y, larg):
    t = (M / f"logo/{nome}.svg").read_text(encoding="utf-8")
    miolo = re.sub(r"^.*?<svg[^>]*>|</svg>\s*$", "", t, flags=re.S)
    k = larg / 301  # viewBox do logo: -6 -76 301 94
    return f"<g transform='translate({x + 6 * k:.2f} {y + 76 * k:.2f}) scale({k:.4f})'>{miolo}</g>"

for fundo, cor in (("claro", VINHO), ("escuro", PAPEL)):
    d, w = curvas(100)
    (S / f"arroba-fundo-{fundo}.svg").write_text(svg(round(w), 120, f"<path d='{d}' fill='{cor}'/>", -90), encoding="utf-8")
    d, _ = curvas(32)
    # post e carrossel: canto inferior esquerdo, 72 px da borda
    (S / f"camada-4x5-fundo-{fundo}.svg").write_text(svg(1080, 1350, f"<path transform='translate(72 1284)' d='{d}' fill='{cor}'/>"), encoding="utf-8")
    # reels: embaixo, a esquerda, logo depois da faixa de legenda (que acaba em y 1420)
    (S / f"camada-9x16-fundo-{fundo}.svg").write_text(svg(1080, 1920, f"<path transform='translate(64 1466)' d='{d}' fill='{cor}'/>"), encoding="utf-8")
    d, w = curvas(46)
    corpo = logo(f"seboreando-fundo-{fundo}", 190, 800, 700) + f"<path transform='translate({540 - w / 2:.1f} 1120)' d='{d}' fill='{cor}'/>"
    (S / f"fechamento-9x16-fundo-{fundo}.svg").write_text(svg(1080, 1920, corpo, rotulo="Seboreando, @seboreando"), encoding="utf-8")
print(*sorted(p.name for p in S.glob("*.svg")), sep="\n")
