"""Recorta as fotos (Open Images, CC BY 2.0; créditos no 01-copy.md) em estilo colagem: cor viva,
grão de impressão e borda fina branca de papel. Precisa de opencv-python-headless e numpy.
Uso: python3 arte/preparar-imagens.py <pasta com as fotos originais>"""
import sys, os
import cv2, numpy as np
O, D = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "imagens")
abre = lambda n: cv2.imread(os.path.join(O, n + ".jpg"))

def grab(im, caixa, nada=(), certo=()):
    """Recorte automático dentro da caixa; `nada` e `certo` são polígonos de fundo e de objeto."""
    m = np.full(im.shape[:2], cv2.GC_BGD, np.uint8); x, y, w, h = caixa; m[y:y+h, x:x+w] = cv2.GC_PR_FGD
    for p in nada: cv2.fillPoly(m, [np.array(p, np.int32)], cv2.GC_BGD)
    for p in certo: cv2.fillPoly(m, [np.array(p, np.int32)], cv2.GC_FGD)
    a, b = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(im, m, None, a, b, 6, cv2.GC_INIT_WITH_MASK)
    m = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8)
    n, r, st, _ = cv2.connectedComponentsWithStats(m)
    return np.where(r == 1 + np.argmax(st[1:, 4]), 255, 0).astype(np.uint8)

def salva(im, m, nome, larg, borda=6, sat=1.25, ganho=1.08, furo=False, gira=0, matiz=None):
    if gira: im, m = cv2.rotate(im, gira), cv2.rotate(m, gira)
    x, y, w, h = cv2.boundingRect(m); im, m = im[y:y+h, x:x+w], m[y:y+h, x:x+w]
    f = larg / w; t = (larg, int(h * f)); pad = borda + 6
    im = cv2.resize(im, t, interpolation=cv2.INTER_LANCZOS4 if f > 1 else cv2.INTER_AREA)
    m = cv2.resize(m, t, interpolation=cv2.INTER_CUBIC)
    im = cv2.copyMakeBorder(im, pad, pad, pad, pad, cv2.BORDER_REPLICATE); m = cv2.copyMakeBorder(m, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=0)
    m = cv2.GaussianBlur(m, (0, 0), 2.2); m = np.clip((m.astype(float) - 110) * 7, 0, 255) / 255
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(float)
    if matiz is not None: hsv[..., 0] = matiz
    hsv[..., 1] = np.clip(hsv[..., 1] * sat, 0, 255); hsv[..., 2] = np.clip(hsv[..., 2] * ganho, 0, 255)
    im = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(float)
    # Retícula: pontos a 45°, maiores nas sombras, escurecendo de leve a própria cor.
    yy, xx = np.mgrid[:im.shape[0], :im.shape[1]]; k = np.pi / 5
    trama = (np.cos((xx + yy) * k / 1.414) + np.cos((xx - yy) * k / 1.414)) / 4 + .5
    lum = cv2.GaussianBlur(im.mean(-1), (0, 0), 2) / 255
    ponto = np.clip((trama - (.18 + .8 * lum)) * 5, 0, 1)[..., None]
    im = im * (1 - .15 * ponto) + 14 * (1 - lum[..., None])
    # Papel branco em volta, com corte levemente irregular.
    cheio = (m > .5).astype(np.uint8) * 255
    if not furo:
        c, _ = cv2.findContours(cheio, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(cheio, c, -1, 255, -1)
    papel = cv2.dilate(cheio, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*borda+1,)*2))
    papel = np.clip((cv2.GaussianBlur(papel, (0, 0), 5).astype(float) - 118) * 9, 0, 255) / 255
    a = m[..., None]; cor = im * a + np.array([236, 247, 252]) * (1 - a)
    cv2.imwrite(os.path.join(D, nome), np.dstack([np.clip(cor, 0, 255), papel * 255]).astype(np.uint8))

masc = lambda n: cv2.resize(cv2.imread(os.path.join(O, n + "-mascara.png"), 0), abre(n).shape[1::-1])
salva(abre("pagina"), masc("pagina"), "livro-aberto.png", 900, sat=1.0)

# Pedaços de papel rasgado, cada um em um PNG.
rng = np.random.default_rng(12)
def ruido(n, esc): return cv2.resize(rng.random((max(2, n // esc), max(2, n // esc))), (n, n), interpolation=cv2.INTER_CUBIC) - .5
def papel(nome, im, w, h):
    f = max(w / im.shape[1], h / im.shape[0]); im = cv2.resize(im, None, fx=f, fy=f, interpolation=cv2.INTER_AREA if f < 1 else cv2.INTER_CUBIC)
    y0, x0 = (im.shape[0]-h)//2, (im.shape[1]-w)//2; im = im[y0:y0+h, x0:x0+w].astype(float)
    n = max(w, h) + 60; yy, xx = np.mgrid[:n, :n]
    d = np.minimum(np.minimum(xx - (n-w)/2, (n+w)/2 - xx), np.minimum(yy - (n-h)/2, (n+h)/2 - yy)) + ruido(n, 60)*18 + ruido(n, 9)*6 + ruido(n, 3)*3
    cor = np.full((n, n, 3), 236.); oy, ox = (n-h)//2, (n-w)//2; cor[oy:oy+h, ox:ox+w] = im
    branco = np.clip((d - 5 - ruido(n, 22)*9) / 2, 0, 1)[..., None]
    cor = cor * branco + np.array([226, 238, 243]) * (1 - branco); cor *= 1 + ruido(n, 2)[..., None] * .08
    m = np.clip((d + 5) / 1.6, 0, 1) * 255; x, y, w, h = cv2.boundingRect((m > 9).astype(np.uint8))
    cv2.imwrite(os.path.join(D, nome), np.dstack([np.clip(cor, 0, 255), m]).astype(np.uint8)[y:y+h, x:x+w])
corta = lambda i, a, b, c, d: i[int(b*i.shape[0]):int(d*i.shape[0]), int(a*i.shape[1]):int(c*i.shape[1])]
quente = lambda i: np.clip(i.astype(float) * np.array([.86, 1.0, 1.08]) + 8, 0, 255).astype(np.uint8)
pag = abre("pagina"); papel("pagina-a.png", quente(corta(pag, .1, .13, .37, .66)), 330, 400); papel("pagina-b.png", quente(corta(pag, .1, .3, .37, .62)), 420, 300)

folha = cv2.resize(quente(corta(pag, .1, .13, .37, .66)), (560, 670), interpolation=cv2.INTER_CUBIC)
folha = folha[22:-14, :-10]; tom = [int(c) for c in np.percentile(folha.reshape(-1, 3), 75, axis=0)]
folha = cv2.copyMakeBorder(folha, 84, 50, 40, 50, cv2.BORDER_CONSTANT, value=tom); lim = np.zeros(folha.shape[:2], np.float32); lim[100:-66, 56:-66] = 1; lim = cv2.GaussianBlur(lim, (0, 0), 9)[..., None]; folha = (folha * lim + np.array(tom) * (1 - lim)).astype(np.uint8); cv2.imwrite(os.path.join(D, "folha-livro.jpg"), folha, [1, 90])

b = abre("bola"); m = np.zeros(b.shape[:2], np.uint8)
cv2.ellipse(m, (509, 588), (258, 243), 0, 0, 360, 255, -1); cv2.fillPoly(m, [np.array([(455, 805), (610, 805), (600, 940), (560, 962), (500, 962), (465, 930)])], 255)
for nome, mz in (("bola-dourada", None), ("bola-vermelha", 177)):
    salva(b, m, nome + ".png", 560, gira=cv2.ROTATE_180, matiz=mz, sat=1.0)
g = abre("guirlanda"); circ = lambda c, rr: [(int(c[0] + rr * np.cos(t)), int(c[1] + rr * np.sin(t))) for t in np.linspace(0, 6.283, 60)]
salva(g, grab(g, (165, 15, 730, 715), [circ((518, 338), 92)]), "guirlanda.png", 760, furo=True, sat=1.3)
f = abre("flor"); salva(f, grab(f, (190, 100, 660, 650)), "flor.png", 620)

# Trama de tecido (cinza médio) usada nos fundos e cartões.
r = np.random.default_rng(24); L, A = 1080, 1350
fio = lambda e: cv2.resize(r.random(e), (L, A), interpolation=cv2.INTER_CUBIC) - .5
onda = lambda n: 9 * np.sin(np.arange(n) * np.pi / 2)
t = 128 + 70 * fio((A, 44)) + 70 * fio((55, L)) + 26 * (r.random((A, L)) - .5) + onda(L)[None] + onda(A)[:, None]
cv2.imwrite(os.path.join(D, "tecido.png"), np.clip(t, 0, 255).astype(np.uint8))
