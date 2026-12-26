# Trilha e efeitos do vídeo Diário de uma Paixão, sintetizados em código. Uso: python3 trilha-diario.py saida.wav
# Melodia: Gymnopédie nº 1, de Erik Satie (1888, domínio público). Arranjo próprio de piano, cordas e caixinha.
import sys, os, wave, numpy as np
fonte = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'trilha.py'), encoding='utf-8').read()
exec(fonte[fonte.index('SR = 48000'):fonte.index('# música:')].replace('SEG = 28.5', 'SEG = 57.2'))  # mesmos instrumentos e efeitos da primeira trilha
C = 2.05; q = C / 3; t0 = .4   # um compasso 3/4 a cada 2,05 s; as mudanças de cena caem no tempo forte
def abafa(x, f): return filtro(x, 20, f)
def toca(m, a, d, v, livro=True, pan=.05): poe(piano(m, d) if livro else abafa(piano(m, d), 1500), a, v, pan, .55)
livro = lambda b: b >= 2   # na abertura (o filme) o piano soa abafado, sem cordas
for b in range(26):
    a = t0 + b * C; g, ac = (43, (59, 62, 66)) if b % 2 == 0 else (38, (57, 61, 66)); L = livro(b); v = 1. if L else .7
    toca(g, a, 3.2, .2 * v, L, -.15); [toca(m, a + q, 2.6, .075 * v, L, -.2 + .12 * i) for i, m in enumerate(ac)]
    if L: [poe(corda(m, C + .3), a - .04, .028 + (.01 if b >= 13 else 0), (i - 1) * .5, .6) for i, m in enumerate(ac)]; poe(corda(g + 12, C + .3), a - .04, .022, 0, .4)
frase = [[(78, 1), (81, 2)], [(79, 0), (78, 1), (73, 2)], [(71, 0), (73, 1), (74, 2)], [(69, 0)], [(66, 0)]]
for ini in (2, 8, 14, 18, 22):
    for i, comp in enumerate(frase):
        for m, k in comp:
            a = t0 + (ini + i) * C + k * q
            if a >= 53.6: continue
            L = livro(ini + i); toca(m, a, 2.8 if len(comp) > 1 else 3.6, .26, L)
            if L: poe(caixinha(m + 12, 1.8), a, .035, .3, .8)
            if ini in (14, 18, 22): poe(corda(m, q * (3 if len(comp) == 1 else 1) + .25), a, .035, .15, .6)
for i, m in enumerate((38, 50, 57, 61, 66, 69, 78)): poe(piano(m, 3.4), 53.7 + i * .07, .17, (i - 3) * .12, .6)
for m in (50, 57, 61, 66): poe(corda(m, 3.3), 53.7, .034, 0, .6)
# efeitos
def baque(f, a, v, pan=0): th = T(.28); poe(np.sin(2 * np.pi * f * th * (1 + .4 * np.exp(-th * 30))) * np.exp(-th * 22), a, v, pan, .3)
def pop(a, f, pan=0): th = T(.12); poe(np.sin(2 * np.pi * (f * th + f * 1.2 * th * th)) * np.exp(-th * 38), a, .07, pan, .5); poe(papel(.16, 420), a - .05, .1, pan, .2)
def gota(a, pan): th = T(.09); f = rng.uniform(900, 1700); poe(np.sin(2 * np.pi * (f * th + f * 3 * th * th)) * np.exp(-th * 55), a, .035, pan, .7)
def projetor(d):
    s = np.zeros(int(d * SR)); c = filtro(rng.normal(size=1400), 900, 3800) * np.exp(-np.arange(1400) / 170)
    for i in range(int(d * 12)): j = int(i * SR / 12); s[j:j + 1400] += c[:len(s) - j] * (1 if i % 2 else .6)
    return s
for a in np.sort(rng.uniform(.1, 2, 10)): gota(a, rng.uniform(-.7, .7))
baque(80, 4.5, .3); poe(papel(.4, 420), 4.47, .12)
t = T(2.3); s = filtro(rng.normal(size=len(t)), 150, 1500); poe(s / s.std() * np.sin(np.pi * t / 2.3) ** 1.5 * (.8 + .2 * np.sin(t * 9)), 4.55, .03, 0, .4)   # enchente
for a, d in ((.25, 3.7),): poe(projetor(d), a, .045, 0, .15); poe(sopro(.6, 400, 4000), a - .2, .024, .2, .3); poe(papel(.3, 300), a + .15, .1)
poe(chuva(4.3), .1, .02, 0, .2); poe(chuva(4), 29.3, .014, 0, .2)
for base in (8.6, 16.8, 25, 29.1, 33.2, 37.3, 41.4):
    poe(sopro(.7, 300, 3500), base - .45, .03, -.2, .3); poe(papel(.7, 380), base - .3, .11)
    for i, k in enumerate((0, .15, .3, .5, .7, .85)): pop(base + .22 + k * .75, 260 + 55 * i, np.sin(i * 2) * .5)
for i in range(9): poe(papel(.2, 260), 42.7 + i * .12, .06, np.sin(i * 1.7) * .7)
for i, m in enumerate((86, 90, 93, 98)): poe(caixinha(m, 1.4), 12.9 + i * .17, .03, .3, .9)
poe(papel(.3, 300), 21.2, .12)
for a in (45.5,): poe(papel(.6, 420), a - .4, .11); poe(sopro(.6, 400, 4000), a - .2, .024, -.2, .3); poe(papel(.3, 300), a + .15, .1)
baque(110, 49.8, .16, -.4); pop(50.3, 420); [gota(a, rng.uniform(-.6, .6)) for a in np.sort(rng.uniform(50.8, 53.4, 8))]
poe(sopro(.8, 250, 3000), 53.55, .032, .3, .3); baque(65, 54.25, .26); poe(papel(.4, 300), 54.1, .1)
for a in rng.uniform(33.6, 37, 26): poe(filtro(rng.normal(size=500), 700, 5000) * np.exp(-np.arange(500) / 70), a, rng.uniform(.015, .05), rng.uniform(0, .6), .2)   # estalos da lareira
# reverberação e saída
exec(fonte[fonte.index('ir = rng.normal'):])
