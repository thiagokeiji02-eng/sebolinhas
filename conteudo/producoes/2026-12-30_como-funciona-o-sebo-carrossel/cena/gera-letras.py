# Gera letras.json: o contorno das letras da marca (Square Peg) para recortar em papel.
# Uso, nesta pasta:  pip install fonttools brotli  e  python gera-letras.py "todas as frases do video"
import json, pathlib, sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

aqui = pathlib.Path(__file__).resolve().parent
fonte = TTFont(next(p for p in aqui.parents if (p / "docs/marca-seboreando").exists()) / "docs/marca-seboreando/fontes/square-peg-latin-400-normal.woff2")
glifos, mapa, saida = fonte.getGlyphSet(), fonte.getBestCmap(), {}
for letra in sorted(set("".join(sys.argv[1:])) - {" "}):
    if ord(letra) not in mapa:
        sys.exit(f"A fonte nao tem a letra {letra!r}")
    nome = mapa[ord(letra)]
    caneta, c = DecomposingRecordingPen(glifos), []
    glifos[nome].draw(caneta)
    for op, a in caneta.value:
        if op == "moveTo": c.append(["M", *a[0]])
        elif op == "lineTo": c.append(["L", *a[0]])
        elif op == "closePath": c.append(["Z"])
        elif op == "qCurveTo":
            for i in range(len(a) - 1):
                q, p = a[i], a[i + 1]
                fim = p if i == len(a) - 2 else ((q[0] + p[0]) / 2, (q[1] + p[1]) / 2)
                c.append(["Q", *q, *fim])
    saida[letra] = {"a": glifos[nome].width, "c": c}
(aqui / "letras.json").write_text(json.dumps(saida, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
print(len(saida), "letras em letras.json")
