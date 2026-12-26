# Trilha e efeitos, sintetizados em código. Uso: python3 trilha.py saida.wav
# Melodia: Cânone em ré, de Pachelbel (século XVII, domínio público). Arranjo próprio de piano, caixinha de música e cordas.
import sys, numpy as np, wave
SR = 48000; SEG = 28.5; N = int(SR * SEG); rng = np.random.default_rng(26)
seco = np.zeros((N + SR * 5, 2)); molhado = np.zeros_like(seco)
def poe(som, t, vol=1., pan=0., rev=.3):
    i = int(t * SR); s = som[:len(seco) - i] * vol; st = np.stack([s * np.sqrt((1 - pan) / 2), s * np.sqrt((1 + pan) / 2)], 1) * 1.414
    seco[i:i + len(s)] += st; molhado[i:i + len(s)] += st * rev
T = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def piano(m, d=2.4):
    t = T(d); f = hz(m); s = sum(np.sin(2 * np.pi * f * k * np.sqrt(1 + .0004 * k * k) * t) * np.exp(-t * (1.1 + .55 * k) * (f / 262) ** .35) / k ** 1.35 for k in range(1, 9) if f * k < 9000)
    return s * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .15)
def caixinha(m, d=1.8):
    t = T(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in [(1, 1, 2.6), (2.001, .28, 4), (3.98, .18, 8)]) * np.minimum(1, t / .002)
def corda(m, d):
    t = T(d); f = hz(m); s = sum(np.sin(2 * np.pi * f * k * (1 + dt) * t + p) / k ** 1.7 for k in range(1, 7) for dt, p in [(-.0018, 0), (.0021, 1.3)])
    return s * np.minimum(1, t / .18) * np.minimum(1, (d - t) / .3) * .5
def filtro(x, a, b): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * np.clip((f - a * .7) / (a * .3 + 1), 0, 1) * np.clip((b * 1.3 - f) / (b * .3), 0, 1), len(x))
def papel(d, dens): t = T(d); g = (rng.random(len(t)) < dens / SR).astype(float); e = np.convolve(g * rng.random(len(t)), np.exp(-T(.012) * 380), 'same'); return filtro(rng.normal(size=len(t)) * e, 1400, 9000) * np.sin(np.pi * t / d)
def sopro(d, a, b): t = T(d); s = filtro(rng.normal(size=len(t)), a, b); return s / s.std() * np.sin(np.pi * t / d) ** 2
def chuva(d):
    t = T(d); s = filtro(rng.normal(size=len(t)), 900, 6500); s /= s.std(); return s * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .5)
# música: um acorde a cada 1,025 s, começando em 0,4 s; os rasgos caem no começo de um acorde
P = 1.025; t0 = .4
AC = [(38, 62, 66, 69), (45, 61, 64, 69), (47, 62, 66, 71), (42, 61, 66, 69), (43, 62, 67, 71), (38, 62, 66, 69), (43, 62, 67, 71), (45, 61, 64, 69)]
LONGA = [78, 76, 74, 73, 71, 69, 71, 73]; VAR = [(74, 78), (81, 79), (78, 74), (78, 76), (74, 71), (74, 69), (67, 71), (69, 73)]
for i in range(24):
    a = t0 + i * P; b, *ac = AC[i % 8]; livro = 2 <= i < 4 or 8 <= i < 12 or i >= 16; alto = 1. if livro else .55
    poe(piano(b, 2.6), a, .17 * alto, -.15, .3)
    if livro: poe(piano(b + 12, 2), a, .08, -.15, .3)
    for k, m in enumerate([ac[0], ac[1], ac[2], ac[1]] if livro else [ac[0], ac[2]]): poe(piano(m, 1.6), a + k * P / (4 if livro else 2), .075 * alto, -.25 + .15 * k, .4)
    if i < 8 or 12 <= i < 16: poe(caixinha(LONGA[i % 8], 2), a, .1, .12, .7)
    else:
        for k, m in enumerate(VAR[i % 8]): poe(piano(m, 2.2), a + k * P / 2, .19, .1, .45); poe(caixinha(m + 12, 1.4), a + k * P / 2, .035, .3, .7)
    if livro: [poe(corda(m, P + .28), a - .03, .03 + (.012 if i >= 16 else 0), (j - 1) * .5, .6) for j, m in enumerate(ac)]
    if i >= 16: poe(corda(LONGA[i % 8], P + .28), a - .03, .035, .2, .6)
F = 25.0  # acorde final
for i, m in enumerate((38, 50, 57, 62, 66, 69, 74, 78, 86)): poe(piano(m, 3.4), F + i * .04, .15, (i - 4) * .1, .6)
for m in (50, 57, 62, 66, 74): poe(corda(m, 3.3), F, .035, 0, .6)
# efeitos
t = T(2.3); poe(filtro(rng.normal(size=len(t)), 120, 700) * (rng.random(len(t)) * .5 + .5) * np.minimum(1, t / .2) * np.minimum(1, (2.3 - t) / .3), 0, .05, 0, .1)  # chiado da TV
def projetor(d):
    s = np.zeros(int(d * SR)); c = filtro(rng.normal(size=1400), 900, 3800) * np.exp(-np.arange(1400) / 170)
    for i in range(int(d * 12)): j = int(i * SR / 12); s[j:j + 1400] += c[:len(s) - j] * (1 if i % 2 else .6)
    return s * np.minimum(1, T(d)[:len(s)] / .3)
for a, d in ((4.6, 4.0), (12.8, 4.0)): poe(projetor(d), a, .05, 0, .15)
poe(chuva(4.2), 4.5, .013, 0, .2); poe(chuva(2.4), 0, .007, .4, .2)
poe(papel(.5, 300), 2.05, .13, -.3); poe(sopro(.5, 200, 1400), 2.0, .03)          # pipoca voando
th = T(.25); poe(np.sin(2 * np.pi * 90 * th) * np.exp(-th * 26), 2.5, .22, 0, .3)  # livro chega
for a in (2.45, 8.6, 16.8): poe(papel(1.1, 520), a - .05, .13); poe(sopro(1.4, 500, 6000), a - .1, .026, 0, .5); [poe(caixinha(86 + x, 1.2), a + .1 + i * .06, .035, np.sin(i) * .6, .9) for i, x in enumerate((0, 4, 7, 12, 16))]
for a in (4.5, 12.7, 20.9, 25.0): poe(papel(.6, 420), a - .28, .11, .2); poe(sopro(.7, 400, 4500), a - .32, .026, .2, .3)
for a, pan in ((21.45, -.6), (21.7, .6)): th = T(.2); poe(np.sin(2 * np.pi * 120 * th) * np.exp(-th * 28), a, .13, pan, .3); poe(papel(.25, 260), a - .1, .1, pan)
# reverberação e saída
ir = rng.normal(size=(int(2.2 * SR), 2)) * np.exp(-np.arange(int(2.2 * SR)) / SR * 3.2)[:, None]; n = len(molhado) + len(ir)
rev = np.fft.irfft(np.fft.rfft(molhado, n, 0) * np.fft.rfft(ir, n, 0), n, 0)[:len(seco)]; rev = np.stack([filtro(rev[:, k], 250, 6500) for k in (0, 1)], 1)
x = (seco + rev * .02)[:N]; x[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None] ** 1.5; x = np.tanh(x / np.percentile(np.abs(x), 99.7) * .85); x /= np.abs(x).max() / .85
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
