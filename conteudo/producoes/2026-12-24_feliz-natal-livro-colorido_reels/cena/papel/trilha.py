# Trilha e efeitos do vídeo, sintetizados em código. Uso: python3 trilha.py saida.wav
# Melodias em domínio público: "Noite Feliz" (Gruber, 1818) e "Jingle Bells" (Pierpont, 1857). Arranjo próprio.
import sys, numpy as np, wave
SR = 48000; N = SR * 30; rng = np.random.default_rng(24)
seco = np.zeros((N + SR * 4, 2)); molhado = np.zeros_like(seco)
def poe(som, t, vol=1., pan=0., rev=.3):
    i = int(t * SR); s = som[:len(seco) - i] * vol; st = np.stack([s * np.sqrt((1 - pan) / 2), s * np.sqrt((1 + pan) / 2)], 1) * 1.414
    seco[i:i + len(s)] += st; molhado[i:i + len(s)] += st * rev
T = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def caixinha(m, d=1.8):
    t = T(d); f = hz(m); s = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in [(1, 1, 2.6), (2.001, .28, 4), (3.98, .22, 8), (6.6, .08, 16)])
    return s * np.minimum(1, t / .002)
def corda(m, d):
    t = T(d); f = hz(m); s = sum(np.sin(2 * np.pi * f * k * (1 + dt) * t + p) / k ** 1.6 for k in range(1, 7) for dt, p in [(-.0018, 0), (.0021, 1.3)])
    return s * np.minimum(1, t / .12) * np.minimum(1, (d - t) / .22) * .5
def baixo(m, d=.55): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 5) * np.minimum(1, t / .004)
def filtro(x, a, b): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * np.clip((f - a * .7) / (a * .3 + 1), 0, 1) * np.clip((b * 1.3 - f) / (b * .3), 0, 1), len(x))
def guizo(d=.16):
    t = T(d); s = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) for f in rng.uniform(4200, 9500, 14)) / 6 + filtro(rng.normal(size=len(t)), 5000, 11000) * .6
    return s * np.exp(-t * 26) * np.minimum(1, t / .003)
# vento do mundo cinza
t = T(10); v = filtro(rng.normal(size=len(t)), 160, 620); poe(v / v.std() * (.55 + .45 * np.sin(t * 1.1) * np.sin(t * .37 + 1)) * np.minimum(1, t / 1.2) * np.clip((9.4 - t) / 1.2, 0, 1), 0, .035, 0, .4)
# "Noite Feliz", devagar
for m, a in [(79, .7), (81, 1.65), (79, 1.95), (76, 2.6), (79, 4.5), (81, 5.45), (79, 5.75), (76, 6.4)]: poe(caixinha(m, 2.6), a, .16, -.1, .7)
for ac, a in [((48, 55, 64), .7), ((48, 55, 64), 4.5)]: [poe(corda(m, 3.4), a, .025, 0, .6) for m in ac]
# efeitos: presente deslizando, papel, tampa, livro, cor
def papel(d, dens): t = T(d); g = (rng.random(len(t)) < dens / SR).astype(float); e = np.convolve(g * rng.random(len(t)), np.exp(-T(.012) * 380), 'same'); return filtro(rng.normal(size=len(t)) * e, 1400, 9000) * np.sin(np.pi * t / d)
def sopro(d, a, b): t = T(d); s = filtro(rng.normal(size=len(t)), a, b); return s / s.std() * np.sin(np.pi * t / d) ** 2
poe(sopro(1.5, 300, 1500), 2.95, .035, .4, .3); poe(papel(1.1, 170), 5.4, .16); poe(papel(.8, 420), 6.2, .2); poe(sopro(.7, 700, 4000), 6.3, .025, .3); poe(papel(.45, 260), 8.3, .2); poe(sopro(3.2, 500, 7000), 8.8, .03, 0, .5)
for i in range(22): poe(caixinha(84 + [0, 4, 7, 12, 16, 19][i % 6] - (12 if i < 6 else 0), 1.2), 8.45 + i * .045, .05 + i * .001, np.sin(i) * .6, .8)
# "Jingle Bells": 10 compassos de 9,0 a 27,75 s
C = 1.875; q = C / 4; t0 = 9.0; E, D, F, G, c = 76, 74, 77, 79, 72
mel = [[(E, 0), (E, 1), (E, 2)], [(E, 0), (E, 1), (E, 2)], [(E, 0), (G, 1), (c, 2), (D, 3.5)], [(E, 0)], [(F, 0), (F, 1), (F, 2), (F, 3.5)], [(F, 0), (E, 1), (E, 2), (E, 3), (E, 3.5)], [(E, 0), (D, 1), (D, 2), (E, 3)], [(D, 0), (G, 2)], [(G, 0), (G, 1), (F, 2), (D, 3)], [(c, 0), (84, 2)]]
har = [(48, 64, 67, 72), (48, 64, 67, 72), (48, 64, 67, 72), (48, 64, 67, 72), (53, 65, 69, 72), (48, 64, 67, 72), (50, 62, 66, 72), (43, 62, 67, 71), (43, 62, 65, 71), (48, 64, 67, 72)]
for b in range(10):
    ini = t0 + b * C; cheio = b >= 2; h = har[b]
    for m, k in mel[b]: poe(caixinha(m + 12, 1.6), ini + k * q, .15, .1, .45); poe(caixinha(m, 1.6), ini + k * q, .13, -.15, .35)
    for k in range(4):
        poe(guizo(), ini + k * q, .1 if k % 2 == 0 else .065, .25, .2)
        if cheio: poe(guizo(.1), ini + (k + .5) * q, .04, -.3, .2); poe(baixo((h[0] if k % 2 == 0 else h[0] - 5) - 0), ini + k * q, .2 if k % 2 == 0 else .13, 0, .08)
        if cheio and k % 2: [poe(caixinha(m - 0, .5), ini + k * q, .04, .3 * j - .3, .3) for j, m in enumerate(h[1:])]
    for j, m in enumerate(h[1:]): poe(corda(m, C + .2), ini, .022 + .012 * min(1, b / 5), (j - 1) * .5, .5)
# cada criatura chega com um arpejo; pulinhos; papel final e acorde
for a, r, p in [(12.6, 79, -.4), (14.4, 84, .5), (16.2, 76, .5), (18, 72, -.5), (19.6, 88, -.7)]: poe(sopro(.9, 500, 5000), a, .03, p, .4); [poe(caixinha(r + x, .9), a + .25 + i * .07, .05, p, .7) for i, x in enumerate((0, 4, 7, 12))]
poe(sopro(.9, 400, 5000), 27.45, .035, 0, .3); poe(papel(.7, 380), 27.45, .16)
for i, m in enumerate((48, 60, 64, 67, 72, 76, 79, 84)): poe(caixinha(m, 3), 27.85 + i * .035, .13, (i - 4) * .12, .7)
for m in (48, 60, 64, 67): poe(corda(m, 2.1), 27.85, .035, 0, .5)
for i in range(5): poe(guizo(.3), 27.85 + i * .09, .1 - i * .015, .2, .4)
# reverberação e saída
ir = rng.normal(size=(int(1.9 * SR), 2)) * np.exp(-np.arange(int(1.9 * SR)) / SR * 3.6)[:, None]; n = len(molhado) + len(ir)
rev = np.fft.irfft(np.fft.rfft(molhado, n, 0) * np.fft.rfft(ir, n, 0), n, 0)[:len(seco)]; rev = np.stack([filtro(rev[:, k], 250, 7000) for k in (0, 1)], 1)
x = (seco + rev * .022)[:N]; x[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))[:, None] ** 1.5; x = np.tanh(x / np.percentile(np.abs(x), 99.5) * .9); x /= np.abs(x).max() / .85
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
