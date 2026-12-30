# Trilha e efeitos do Reel, sintetizados em código. Melodia própria (não usa a música da série, do filme nem do rádio).
# Uso: python3 trilha.py saida.wav        1 tempo = 0,6 s; as trocas de cena caem sempre num tempo
import sys, numpy as np, wave
SR = 48000; SEG = 50.4; N = int(SR * SEG); rng = np.random.default_rng(42); B = .6
CORTES = [0, 3.6, 9.6, 15, 20.4, 25.2, 30, 36.6, 42, 47.4]
seco = np.zeros((N + SR * 5, 2)); molhado = np.zeros_like(seco)
def poe(som, t, vol=1., pan=0., rev=.25):
    i = max(0, int(t * SR)); s = som[:len(seco) - i] * vol; st = np.stack([s * np.sqrt((1 - pan) / 2), s * np.sqrt((1 + pan) / 2)], 1) * 1.414
    seco[i:i + len(s)] += st; molhado[i:i + len(s)] += st * rev
T = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filtro(x, a, b): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * np.clip((f - a * .7) / (a * .3 + 1), 0, 1) * np.clip((b * 1.3 - f) / (b * .3), 0, 1), len(x))
_c = {}
def corda(m, d=1.1, brilho=.5):  # cordinha dedilhada, tipo ukulele
    k = (m, d, brilho)
    if k not in _c:
        t = T(d); f = hz(m); s = sum(np.sin(2 * np.pi * f * n * (1 + .00012 * n * n) * t + n) * np.exp(-t * (2.6 + 1.5 * n)) * abs(np.sin(np.pi * n * .21)) / n ** (1.5 - brilho * .6) for n in range(1, 12) if f * n < 11000)
        s += filtro(rng.normal(size=len(t)), 1500, 5000) * np.exp(-t * 260) * .25; _c[k] = s * np.minimum(1, t / .0015) * np.minimum(1, (d - t) / .08)
    return _c[k]
def baixo(m, d=.55): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9)) * np.minimum(1, t / .006) * np.exp(-t * 3.2) * np.minimum(1, (d - t) / .05)
def voz(notas):  # onda de "teremim": desliza de uma nota para a outra
    d = sum(x for _, x in notas) * B; t = T(d); m = np.zeros(len(t)); amp = np.zeros(len(t)); a = 0
    for n, x in notas:
        i, j = int(a * B * SR), int((a + x) * B * SR); j = min(j, len(t)); amp[i:j] = 0 if n is None else 1; m[i:j] = n if n else (m[i - 1] if i else 72); a += x
    g = np.exp(-T(.12) * 34); g /= g.sum(); m = np.convolve(np.concatenate([np.full(len(g), m[0]), m]), g)[len(g):len(g) + len(t)]
    h = np.hanning(int(.05 * SR)); amp = np.convolve(amp, h / h.sum(), 'same'); f = hz(m + .22 * np.sin(2 * np.pi * 5.6 * t)); p = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(p) + .16 * np.sin(2 * p) + .06 * np.sin(3 * p)) * amp
def tambor(): t = T(.22); return np.sin(2 * np.pi * (52 * t + 3.2 * (1 - np.exp(-t * 30)))) * np.exp(-t * 17)
def vassoura(d=.09): t = T(d); return filtro(rng.normal(size=len(t)), 3500, 11000) * np.exp(-t * 48)
def estalo(): t = T(.12); return filtro(rng.normal(size=len(t)), 900, 4500) * np.exp(-t * 45) + .4 * np.sin(2 * np.pi * 210 * t) * np.exp(-t * 40)
def papel(d, dens): t = T(d); g = (rng.random(len(t)) < dens / SR).astype(float); e = np.convolve(g * rng.random(len(t)), np.exp(-T(.012) * 380), 'same'); return filtro(rng.normal(size=len(t)) * e, 1200, 9000) * np.sin(np.pi * t / d)
def sopro(d, a, b): t = T(d); s = filtro(rng.normal(size=len(t)), a, b); return s / s.std() * np.sin(np.pi * t / d) ** 2
def pop(f0=300, f1=900, d=.09): t = T(d); return np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * d))) * np.sin(np.pi * t / d) ** .6 * np.exp(-t * 14)
def bip(f, d=.08): t = T(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .012)
def tum(f=85, d=.25): t = T(d); return np.sin(2 * np.pi * f * t * (1 - .5 * t)) * np.exp(-t * 20) + .25 * filtro(rng.normal(size=len(t)), 200, 1800) * np.exp(-t * 60)
# --- música: sol maior com um fá de "espaço"; 4 tempos por acorde
AC = {'G': (43, [67, 71, 74, 79]), 'F': (41, [65, 69, 72, 77]), 'C': (36, [64, 67, 72, 76]), 'D': (38, [66, 69, 74, 78]), 'Em': (40, [64, 67, 71, 76]), 'Eb': (39, [63, 67, 70, 75])}
# tempo inicial, acorde, intensidade (0 = só cordas, 1 = com baixo, 2 = cheio, 3 = suspense)
SEQ = [(0, 'G', 0), (4, 'F', 0), (6, 'G', 2), (10, 'C', 2), (14, 'D', 2), (16, 'Em', 1), (20, 'C', 1), (23, 'D', 1), (25, 'Eb', 3), (29, 'D', 3), (34, 'G', 2), (38, 'F', 2), (42, 'C', 1), (46, 'G', 1), (50, 'G', 2), (54, 'F', 2), (58, 'C', 2), (61, 'Em', 1), (65, 'F', 1), (68, 'D', 1), (70, 'G', 2), (74, 'C', 2), (77, 'D', 2), (79, 'G', 9)]
for i, (a, ac, q) in enumerate(SEQ[:-1]):
    fim = SEQ[i + 1][0]; b, ns = AC[ac]
    for k in range((fim - a) * 2):
        t0 = (a + k / 2 + (.06 if k % 2 else 0)) * B; tempo = a + k / 2
        if 32.2 <= tempo < 34: continue            # a Terra some: silêncio
        if q == 3:
            if k % 2 == 0: poe(corda(ns[0] - 12, .7, .2), t0, .16, -.2); poe(baixo(b - 0, .5), t0, .2)
            continue
        n = ns[[0, 2, 1, 3, 0, 2, 3, 1][k % 8]]; poe(corda(n), t0, .15 if k % 2 == 0 else .11, -.3 + .2 * (k % 4), .3)
        if q >= 1 and k % 4 == 0: poe(baixo(b), t0, .26)
        if q >= 1 and k % 4 == 2: poe(baixo(b + 7), t0, .2)
        if q == 2:
            if k % 4 == 0: poe(tambor(), t0, .3, 0, .05)
            if k % 4 == 2: poe(estalo(), t0, .1, .1, .2); [poe(corda(x, .35, .9), t0 + .008 * j, .05, .25) for j, x in enumerate(ns)]
            poe(vassoura(), t0, .035 if k % 2 else .02, .35, .1)
MEL = [(0, [(74, 1), (79, 1), (77, .5), (74, .5), (72, 1), (74, 1.5), (None, .5)]), (6, [(79, 1.5), (78, .5), (76, 1), (74, 1), (76, 1.5), (72, .5), (74, 2), (None, 2)]),
       (34, [(79, .5), (83, .5), (81, 1), (79, 1), (74, 1), (77, 1.5), (76, .5), (74, 2)]), (50, [(74, 1), (76, .5), (79, .5), (81, 1), (79, 1), (77, 1), (74, 1), (72, 2), (76, 1), (74, 1), (72, 1)]), (70, [(79, 1), (83, 1), (81, .5), (79, .5), (76, 1), (79, 1), (84, 1), (83, 1), (81, 1), (78, 1), (74, 1)])]
for a, ns in MEL: poe(voz(ns), a * B, .062, .12, .75)
for j, m in enumerate((43, 55, 62, 67, 71, 74, 79, 83)): poe(corda(m, 2.6, .4), 47.4 + .1 + j * .055, .17, (j - 4) * .12, .6)
poe(baixo(31, 1.8), 47.5, .3); poe(voz([(79, 1), (83, 1), (86, 2)]), 47.4 + .2, .05, .1, .9)
# --- efeitos
for c in CORTES[1:]: poe(sopro(.62, 500, 5200), c - .36, .05, 0, .2); poe(papel(.6, 520), c - .34, .2, .1)
for c, a in [(3.6, 2.0), (9.6, 2.2), (15, 1.9), (20.4, 1.7), (25.2, 2.6), (36.6, 2.5), (42, 3.0)]: poe(papel(.22, 420), c + a - .02, .2, -.1); poe(tum(150, .12), c + a + .1, .1)
t = T(2.2); s = filtro(rng.normal(size=len(t)), 300, 2200); poe(s / s.std() * np.sin(np.pi * t / 2.2) ** 3, 1.3, .035, .3)               # nave passa direto
t = T(2.4); mot = np.sign(np.sin(2 * np.pi * 46 * t + 2 * np.sin(2 * np.pi * 11 * t))) * .5; poe(filtro(mot, 40, 420) * np.minimum(1, t / .3) * np.minimum(1, (2.4 - t) / .5), 3.9, .16, .4, .05)
for i in range(4): poe(bip(1050, .16), 6.7 + i * .6, .035, .5, .1)                                                       # trator dando ré
poe(tum(110), 4.75, .22, -.3); poe(pop(500, 260, .12), 11.95, .16, .4)                                                    # deita / susto
for x in (0, .05): poe(bip(2300 + 900 * x * 10, .25) * np.exp(-T(.25) * 22), 11.98 + x, .05, .1, .5)                       # canecas
for i in range(4): t = T(1.1); poe(np.sin(2 * np.pi * (110 - 22 * t) * t) * np.sin(np.pi * t / 1.1) ** 2, 15.45 + i * .22, .07, (-.6, .6, .8, -.8)[i], .3)
poe(tum(130), 18.05, .2, .4)                                                                                         # placa
Z = 19.35; poe(pop(180, 70, .3), Z, .5, 0, .4); poe(estalo(), Z, .35, 0, .5); poe(papel(1.4, 260), Z + .05, .3, 0, .3); poe(voz([(74, .4), (70, .4), (65, .7)]), Z + .28, .045, 0, .7)  # puf
poe(sopro(1.2, 300, 2400), 20.7, .035, -.2)
poe(tum(80, .3), 26.2, .3, .3)
for i in range(3): poe(pop(420 + 90 * i, 900 + 120 * i), 26.72 + i * .28, .14, .3)
for i, a in enumerate((.8, 2.3, 3.8)): poe(pop(260, 720, .12), 30 + a, .16, (-.5, 0, .5)[i]); poe(papel(.2, 400), 30.3 + a, .18, (-.5, 0, .5)[i])
poe(voz([(67, .6), (64, .9)]), 33.05, .05, 0, .3)                                                                      # suspiro do robô
for i in range(17): poe(bip([880, 1175, 990, 1320, 740][int(rng.integers(5))], .06), 36.95 + i * .15, .02, rng.uniform(-.6, .6), .3)
for i in range(6): poe(estalo(), 38.2 + i * .165, .08, 0, .1)
for i in range(3): poe(bip(1480, .07), 38.95 + i * .35, .035)
for i in range(5): poe(tum(95 + i * 9), 42.72 + i * .42, .3, (-.5, 0, .5, -.25, .25)[i]); poe(pop(500 + 70 * i, 950 + 90 * i), 43.02 + i * .42, .09, (-.5, 0, .5, -.25, .25)[i])
# reverberação e saída
ir = rng.normal(size=(int(1.8 * SR), 2)) * np.exp(-np.arange(int(1.8 * SR)) / SR * 3.8)[:, None]; n = len(molhado) + len(ir)
rev = np.fft.irfft(np.fft.rfft(molhado, n, 0) * np.fft.rfft(ir, n, 0), n, 0)[:len(seco)]; rev = np.stack([filtro(rev[:, k], 250, 6500) for k in (0, 1)], 1)
x = (seco + rev * .018)[:N]; x[-int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR))[:, None] ** 1.4; x = np.tanh(x / np.percentile(np.abs(x), 99.7) * .85); x /= np.abs(x).max() / .85
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
