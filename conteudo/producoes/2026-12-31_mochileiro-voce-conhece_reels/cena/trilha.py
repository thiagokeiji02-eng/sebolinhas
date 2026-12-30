# Trilha e efeitos do Reel, sintetizados em código. Melodia própria (não usa a música da série, do filme nem do rádio).
# Uso: python3 trilha.py saida.wav        1 tempo = 0,6 s; as pausas da música caem nas piadas da narração
import sys, numpy as np, wave
SR = 48000; SEG = 84.1; N = int(SR * SEG); rng = np.random.default_rng(42); B = .6
CORTES = [0, 5.03, 20.57, 26.5, 34.0, 38.94, 43.78, 48.4, 59.65, 72.2, 77.1, 81]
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
SEQ = [(0, 'G', 0), (4, 'F', 0), (8, 'G', 2), (12, 'C', 2), (16, 'D', 2), (20, 'Em', 2), (27, 'G', 2), (31, 'C', 2), (34, 'Em', 1), (39, 'C', 1), (44, 'Eb', 3), (49, 'D', 3), (54, 'G', 0), (57, 'G', 2), (61, 'F', 2), (65, 'C', 1), (69, 'Em', 1), (73, 'D', 1), (81, 'G', 2), (85, 'F', 2), (90, 'C', 2), (95, 'D', 2), (99, 'Eb', 3), (104, 'Em', 1), (109, 'C', 1), (114, 'D', 1), (120.5, 'G', 2), (124.5, 'C', 2), (127.5, 'G', 1), (131.5, 'F', 0), (135, 'G', 9)]
# silêncios (em tempos): "de roupão", a Terra some, "tarde demais", "não ajuda em nada", "imagina a sexta"
PAUSA = [(24.4, 26.9), (52.1, 54.2), (78.3, 80.9), (118.1, 120.4), (128.6, 131.4)]
for i, (a, ac, q) in enumerate(SEQ[:-1]):
    fim = SEQ[i + 1][0]; b, ns = AC[ac]
    for k in range(int((fim - a) * 2)):
        t0 = (a + k / 2 + (.06 if k % 2 else 0)) * B; tempo = a + k / 2
        if any(p <= tempo < z for p, z in PAUSA): continue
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
MEL = [(131.5, [(79, 1), (83, 1), (81, .5), (79, 1)])]
for a, ns in MEL: poe(voz(ns), a * B, .062, .12, .75)
for j, m in enumerate((43, 55, 62, 67, 71, 74, 79, 83)): poe(corda(m, 2.6, .4), 81.1 + j * .055, .17, (j - 4) * .12, .6)
poe(baixo(31, 1.8), 81.1, .3); poe(voz([(79, 1), (83, 1), (86, 2)]), 81.2, .05, .1, .9)
# --- efeitos
for c in CORTES[1:]: poe(sopro(.62, 500, 5200), c - .36, .05, 0, .2); poe(papel(.6, 520), c - .34, .2, .1)
# os efeitos foram marcados na primeira montagem (voz a 1,25x); K leva cada um para o tempo da voz final (1,15x)
K = lambda t: (t - .3 - (.6 if t > 44.5 else 0) - (1.2 if t > 70 else 0)) * 1.25 / 1.15 + .3
poe0 = poe
def poe(som, t, *a): poe0(som, K(t), *a)
def legenda(c): poe(papel(.22, 420), c - .1, .18, -.1); poe(tum(150, .12), c + .02, .08)
for c in (6.2, 13.9, 16.1, 19.3, 21.4, 26, 29.4, 34, 38.4, 40.6, 55.9, 65.6, 70.7): legenda(c)
t = T(2.2); s = filtro(rng.normal(size=len(t)), 300, 2200); poe(s / s.std() * np.sin(np.pi * t / 2.2) ** 3, 1.3, .03, .3)                # nave passa direto
t = T(2.6); mot = np.sign(np.sin(2 * np.pi * 46 * t + 2 * np.sin(2 * np.pi * 11 * t))) * .5; poe(filtro(mot, 40, 420) * np.minimum(1, t / .3) * np.minimum(1, (2.6 - t) / .7), 5.6, .14, .4, .05)
for i in range(3): poe(bip(1050, .14), 9.1 + i * .5, .022, .5, .1)                                                        # trator dando ré
poe(tum(95, .3), 12.44, .4, -.2); poe(papel(.3, 500), 12.42, .25, -.2)               # deita na frente do trator
poe(corda(55, .9, .2), 14.75, .16); poe(pop(300, 640, .12), 16.45, .14, -.5)                                               # o amigo chega
poe(pop(500, 260, .12), 22.86, .16, .4)                                                                                  # susto
for x in (0, .05): poe(bip(2300 + 900 * x * 10, .25) * np.exp(-T(.25) * 22), 22.9 + x, .04, .1, .5)                        # canecas
for i in range(4): t = T(1.1); poe(np.sin(2 * np.pi * (110 - 22 * t) * t) * np.sin(np.pi * t / 1.1) ** 2, 24.85 + i * .22, .06, (-.6, .6, .8, -.8)[i], .3)
poe(tum(130), 27.45, .2, .4)                                                                                             # placa
Z = 28.75; poe(pop(180, 70, .3), Z, .5, 0, .4); poe(estalo(), Z, .35, 0, .5); poe(papel(1.2, 260), Z + .05, .22, 0, .3)          # a Terra some
poe(sopro(1.2, 300, 2400), 31.5, .035, -.2); poe(tum(80, .3), 40.75, .25, .3)
for i, c in enumerate((41.95, 42.2, 42.62)): poe(pop(420 + 90 * i, 900 + 120 * i), c, .11, .3)
poe(pop(260, 980, .22), 43.12, .16, -.4)                                                                                  # Arthur em pânico
for i, c in enumerate((46.15, 50.35, 53.5)): poe(pop(260, 720, .12), c, .13, (-.5, 0, .5)[i]); poe(papel(.2, 400), c + .3, .16, (-.5, 0, .5)[i])
poe(papel(.15, 500), 48.76, .22, -.5); poe(voz([(67, .6), (64, .9)]), 52.0, .035, 0, .3)                                       # etiqueta vira; suspiro do robô
for i in range(16): poe(bip([880, 1175, 990, 1320, 740][int(rng.integers(5))], .06), 56.1 + i * .19, .012, rng.uniform(-.6, .6), .3)
for i in range(6): poe(estalo(), 63.1 + i * .165, .08, 0, .1)
for i in range(3): poe(bip(1480, .07), 64.2 + i * .3, .028)
for i in range(5): poe(tum(95 + i * 9), 67.42 + i * .331, .26, (-.5, 0, .5, -.25, .25)[i]); poe(pop(500 + 70 * i, 950 + 90 * i), 67.62 + i * .331, .07, (-.5, 0, .5, -.25, .25)[i])
poe(voz([(74, .5), (70, .5), (67, .9)]), 74.0, .04, 0, .7)                                                                 # "a sexta"
# reverberação e saída
ir = rng.normal(size=(int(1.8 * SR), 2)) * np.exp(-np.arange(int(1.8 * SR)) / SR * 3.8)[:, None]; n = len(molhado) + len(ir)
rev = np.fft.irfft(np.fft.rfft(molhado, n, 0) * np.fft.rfft(ir, n, 0), n, 0)[:len(seco)]; rev = np.stack([filtro(rev[:, k], 250, 6500) for k in (0, 1)], 1)
x = (seco + rev * .018)[:N]; x[-int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR))[:, None] ** 1.4; x = np.tanh(x / np.percentile(np.abs(x), 99.7) * .85); x /= np.abs(x).max() / .85
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
