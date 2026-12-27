# Trilha cômica original (pizzicato, tuba, xilofone) e efeitos presos às palavras. Uso: python3 trilha.py <pasta com voz.json e os wav da voz> <saida.wav>
import sys, os, json, wave, subprocess, numpy as np
b = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../2026-12-26_livro-x-filme-sparks_reels/cena/trilha.py'), encoding='utf-8').read()
P, OUT = sys.argv[1:3]; V = json.load(open(P + '/voz.json')); FA = {f['id']: f for f in V['falas']}; w = lambda i, n: FA[i]['palavras'][n][1]; ini = lambda i: FA[i]['t0']; fim = lambda i: FA[i]['t0'] + FA[i]['dur']
exec(b[b.index('SR = 48000'):b.index('# música:')].replace('SEG = 28.5', f'SEG = {V["total"]}'))
A, M, R, NN, S, Z = ini('autora') - .12, ini('m1') - .13, ini('f1') - .15, ini('a1') - .15, ini('s1') - .15, ini('fim1') - .12
# ---- instrumentos
def pizz(m, d=.5): t = T(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (7 + 5 * k)) / k ** 1.1 for k in range(1, 7)) * np.minimum(1, t / .002) + filtro(rng.normal(size=len(t)), 500, 3000) * np.exp(-t * 160) * .5
def tuba(m, d=.3): t = T(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.6 for k in range(1, 6)) * np.minimum(1, t / .015) * np.minimum(1, (d - t) / .08) * np.exp(-t * 2)
def xilo(m, d=.45): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 11) + .4 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-t * 26) + .2 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60)) * np.minimum(1, t / .001)
def fagote(m, d=.22): t = T(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * k * t) for k, a in [(1, .5), (2, .9), (3, .6), (4, .35), (5, .2)]) * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .05) * .6
def estalo(d=.06): t = T(d); return filtro(rng.normal(size=len(t)), 1500, 6000) * np.exp(-t * 90)
def prato(d=.05): t = T(d); return filtro(rng.normal(size=len(t)), 6000, 14000) * np.exp(-t * 80)
# ---- música: cada cena tem andamento e arranjo próprios
AC = {'C': (36, 60, 64, 67), 'F': (41, 60, 65, 69), 'G': (43, 59, 62, 67), 'Am': (45, 60, 64, 69), 'Dm': (38, 57, 62, 65), 'E': (40, 59, 64, 68), 'D': (38, 57, 62, 66)}
MEL = [[(0, 76), (1, 79), (2, 76), (3, 72), (4, 74), (6, 71)], [(0, 72), (1, 74), (2, 76), (4, 81), (6, 79)], [(0, 77), (1, 76), (2, 74), (3, 72), (4, 71), (5, 72), (6, 74)], [(0, 79), (2, 67), (4, 72), (5, 71), (6, 72)]]
def banda(a, z, bpm, ac, v=1., mel='xilo', leve=False, tr=0, k0=0):
    q = 60 / bpm; b, k = a, k0
    while b < z - .08:
        r, *n = AC[ac[k % len(ac)]]
        for i in range(8):
            t = b + i * q / 2
            if t >= z - .05: break
            if i % 4 == 0: poe(tuba((r if i == 0 else r + (7 if r < 43 else -5)) + tr, q * .8), t, .2 * v, -.1, .1)
            if i % 4 == 2: [poe(pizz(m + tr), t, .085 * v, (j - 1) * .35, .25) for j, m in enumerate(n)]; leve or poe(estalo(), t, .05 * v, .2, .3)
            if not leve: poe(prato(), t, (.022 if i % 2 else .012) * v, .35, .1)
        for i, m in MEL[k % 4] if mel else []:
            t = b + i * q / 2
            if t < z - .05: poe({'xilo': xilo, 'fagote': fagote, 'pizz': pizz}[mel](m + tr - (24 if mel == 'fagote' else 0)), t, {'xilo': .1, 'fagote': .09, 'pizz': .15}[mel] * v, .25, .35)
        b += 4 * q; k += 1
def pop(a, f=500, v=.12, pan=0): t = T(.12); poe(np.sin(2 * np.pi * (f * t + f * 3 * t * t)) * np.exp(-t * 34), a, v, pan, .3)
def boing(a, f=190, v=.17, pan=0, d=.6): t = T(d); poe(np.sin(2 * np.pi * np.cumsum(f * (1 + .35 * np.sin(2 * np.pi * (9 + 14 * t) * t) * np.exp(-t * 3))) / SR) * np.exp(-t * 6), a, v, pan, .25)
def apito(a, f0, f1, d, v=.09, pan=0): t = T(d); f = f0 * (f1 / f0) ** (t / d) * (1 + .012 * np.sin(2 * np.pi * 7 * t)); poe((np.sin(2 * np.pi * np.cumsum(f) / SR) + .02 * filtro(rng.normal(size=len(t)), 1000, 5000)) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .05), a, v, pan, .3)
def baque(a, f=75, v=.42, pan=0): t = T(.32); poe(np.sin(2 * np.pi * f * t * (1 + .5 * np.exp(-t * 30))) * np.exp(-t * 15), a, v, pan, .25); poe(filtro(rng.normal(size=9600), 200, 2500) * np.exp(-np.arange(9600) / 900), a, v * .5, pan, .25)
def tcha(a, v=.09): t = T(1.1); poe(filtro(rng.normal(size=len(t)), 3500, 13000) * np.exp(-t * 4.5), a, v, .1, .4)
def zas(a, v=.05): poe(sopro(.42, 500, 6000), a - .2, v, 0, .2); poe(papel(.3, 420), a - .15, .12, 0, .1)
def risca(a, v=.16): t = T(.3); f = 700 + 1500 * np.abs(np.sin(2 * np.pi * 4.5 * t)); poe((np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .25 + filtro(rng.normal(size=len(t)), 900, 7000) * .5) * np.sin(np.pi * t / .3) ** .5, a, v, 0, .1)
def grilo(a, z, v=.03):
    while a < z:
        for i in range(3): t = T(.045); poe(np.sin(2 * np.pi * 4300 * t) * np.sin(np.pi * t / .045), a + i * .06, v, .4, .5)
        a += .48
def bebe(a, v=.06): t = T(.4); f = 520 * (1 + .25 * np.sin(np.pi * t / .4)); s = np.cumsum(f) / SR; poe(sum(np.sin(2 * np.pi * s * k) / k for k in (1, 2, 3, 4)) * np.sin(np.pi * t / .4) ** .6 * (1 + .3 * np.sin(2 * np.pi * 24 * t)), a, v, 0, .3)
def sino(a, m=(84, 88, 91), v=.07): [poe(caixinha(x, 1.4), a + i * .06, v, .2, .6) for i, x in enumerate(m)]
def tromp(a, v=.12):   # "uá-uá-uáá" de fracasso
    for i, (m, d) in enumerate([(58, .2), (57, .2), (56, .62)]): t = T(d); f = hz(m) * (1 + (.02 * np.sin(2 * np.pi * 6 * t) if i == 2 else 0)); s = np.cumsum(np.ones(len(t)) * f) / SR; poe(sum(np.sin(2 * np.pi * s * k) / k ** .9 * (.55 + .45 * np.sin(np.pi * t / d)) for k in range(1, 7)) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .06), a + i * .22, v * .5, 0, .35)
def acorde(a, ms, d, v=.07): [poe(corda(m, d) * (1 + .15 * np.sin(2 * np.pi * 6 * T(d))), a, v, (i - 1.5) * .3, .6) for i, m in enumerate(ms)]
# gancho
h2, h3 = ini('h2') - .04, ini('h3') - .04; cai = w('h2', 5) + .12; ri = w('h3', 4) - .05; foge = w('h1', 2) + .05
apito(0, 500, 1300, .3, .1); baque(.41, 95, .4); boing(.43, 230, .13); bebe(.5); banda(.05, h2, 176, ['Am', 'E'], 1.1, 'pizz'); apito(foge, 700, 2400, .4, .07, .5); zas(foge + .1); [pop(foge + i * .055, 260 + i * 20, .08, .2 + i * .1) for i in range(6)]; baque(foge + .5, 160, .2, .6)
zas(h2); boing(h2 + .1, 260, .13); banda(h2, cai, 120, ['C'], .9, 'xilo', True); risca(cai - .06, .2); apito(cai, 1500, 260, .42, .1, .3); baque(cai + .42, 70, .45)
[baque(h3 + i * .09, 150 + i * 20, .2, (i - 1) * .5) for i in range(3)]; [pop(ri + i * .07, 420 + 90 * i) for i in range(4)]; tcha(ri, .12); sino(ri + .05)
# a autora
faz = w('autora', 18); zas(A); banda(ri, faz, 138, ['C', 'Am', 'Dm', 'G'], .75, 'fagote', True); pop(w('autora', 7) - .3, 300, .14, -.4); poe(chuva(1.8), w('autora', 7) - .1, .014, -.3, .2); boing(w('autora', 13) - .45, 240, .12); apito(faz, 1300, 420, .4, .06, -.5); tcha(faz + .05); sino(faz + .08); [pop(faz + i * .1, 500 + i * 70, .09) for i in range(3)]
# melancia
em = w('m2', 6); zas(M); banda(M, em, 138, ['C', 'F', 'G', 'C'], .85, 'xilo'); [pop(w('m1', 1) + i * .11, 340 + i * 60, .1, .2 + i * .1) for i in range(3)]; bebe(w('m1', 8) + .1, .05); boing(w('m2', 2) - .1, 170, .13, .5); risca(em - .02, .13); [pop(em + .06 + i * .055, 240 + i * 18, .09, .3 + i * .08) for i in range(6)]; apito(em + .06, 800, 2300, .4, .06, .6); baque(em + .62, 170, .18, .5)
banda(ini('m3') - .05, w('m3', 13), 126, ['Am', 'Dm', 'E', 'Am'], .75, 'fagote', True); poe(chuva(3), ini('m3') - .3, .012, -.2, .2); [pop(w('m3', 5) + i * .14, 520, .1, .3) for i in range(2)]; baque(w('m3', 14), 220, .2, .1); poe(papel(.25, 500), w('m3', 14), .22); pop(w('m3', 14) + .32, 700, .1)
q = ini('q1'); zas(q - .25); acorde(q - .1, (45, 57, 60, 64), 1.6); acorde(w('q1', 4) - .05, (44, 56, 59, 64, 68), 1.3, .08); baque(w('q1', 1), 60, .3); baque(w('q1', 4), 60, .38); tcha(w('q1', 4), .06)   # telenovela
for i, (m, a) in enumerate([((45, 57, 60, 64), 5), ((41, 57, 60, 65), 10), ((38, 57, 62, 65), 14)]): acorde(w('q1', a), m, 2, .045)
for i, m in enumerate((69, 72, 76, 74, 72, 71, 69, 68)): poe(piano(m, 1.2), w('q1', 5) + .1 + i * .42, .05, .2, .6)
t = T(.9); poe(filtro(rng.normal(size=len(t)), 1500, 9000) * (np.sin(2 * np.pi * 17 * t) > -.3), w('q1', 18), .045, 0, .1); tromp(fim('q1') - .12, .13)
# férias!
zas(R); e, n, d, v_ = w('f1', 9), w('f1', 11), w('f1', 16), w('f1', 19); banda(R, w('f1', 12), 138, ['C', 'G', 'Am', 'F'], .8, 'xilo'); apito(e, 1100, 300, .5, .07, .4); baque(e + .5, 90, .28, .4); boing(n + .1, 200, .13, .4); apito(n + .15, 400, 1900, .45, .07, .5)
for a in np.arange(w('f1', 14), v_, .42): baque(a, 58, .3); baque(a + .13, 52, .2)
pop(v_, 380, .15); sino(v_ + .05, (79, 84), .05); it = w('f2', 2); banda(v_ + .3, ini('f3') - .2, 150, ['Dm', 'G'], .7, 'pizz'); [baque(it - .3 + i * .1, 130, .16, -.6) for i in range(3)]; poe(papel(1.1, 200), it, .16, .3); zas(ini('f3') - .25)
sp = w('f3', 6); rea = w('q2', 9); oti = w('q2', 15); banda(ini('f3') - .02, rea, 112, ['C', 'Am', 'Dm', 'G'], .7, 'xilo', True, 5); boing(sp - .05, 260, .13, .3); sino(sp, (88, 91, 96), .05); t = T(4); m_ = filtro(rng.normal(size=len(t)), 300, 2200); poe(m_ / m_.std() * np.sin(np.pi * t / 4) ** 2, ini('f3'), .012, 0, .2)
risca(rea - .02, .17); apito(rea + .14, 1500, 240, .5, .08, .3); baque(rea + .66, 70, .4, .3); grilo(rea + .9, oti - .3); poe(xilo(84), oti - .08, .12, 0, .4); poe(xilo(79), oti + .12, .12, 0, .4); [pop(oti + .5 + i * .35, 900, .05, (-1) ** i * .4) for i in range(3)]; tromp(fim('q2') - .08, .12)
# tem alguém aí?
a0, ac, to, qb, nao = w('a1', 5), w('a1', 10), w('a1', 17), w('a1', 18), w('a2', 6); zas(NN); banda(NN, ac, 126, ['F', 'C', 'G', 'C'], .75, 'pizz', True); apito(a0 - .3, 1400, 400, .28, .06); baque(a0, 80, .3); boing(a0 + .02, 150, .14); baque(ac, 70, .45); tcha(ac, .08); risca(ac - .02, .1)
[(poe(papel(.18, 700), x, .26), pop(x + .05, 520 + i * 90, .12)) for i, x in enumerate((ac + .35, to, qb))]; banda(ac + .5, w('a2', 3), 108, ['Am', 'Dm', 'E', 'Am'], .7, 'fagote', True); poe(chuva(4), ac + .2, .011, -.3, .2); [pop(w('a2', i), 620 + i * 40, .1, .5) for i in range(1, 6)]; grilo(nao + .15, ini('q3a') - .1, .04)
[poe(xilo(m, .2), nao + .3 + i * .1, .035, -.8 + i * .2) for i, m in enumerate((91, 93, 91, 93, 91, 93, 91))]; q = ini('q3a'); zas(q - .25); banda(q, w('q3a', 13), 120, ['C', 'F', 'G', 'C'], .55, 'xilo', True)
[poe(sum(np.sin(2 * np.pi * f * T(.3)) for f in (425, 440)) * np.minimum(1, np.minimum(T(.3), .3 - T(.3)) / .02), q - .25 + i * .45, .02, -.3) for i in range(2)]; boing(w('q3a', 3) - .12, 200, .1, .4); sai = w('q3b', 13)
for i, x in enumerate((0, 4, 9)): poe(fagote(43 - i, .3), w('q3b', x) - .03, .1, .3, .2); poe(tuba(31 - i, .3), w('q3b', x) - .03, .16, .3, .2)
pop(sai - .03, 260, .22, .4); apito(sai, 500, 1700, .35, .08, .3); apito(sai + .35, 1700, 500, .4, .06, -.1); bebe(sai + .1, .06); [baque(fim('q3b') + .08 + i * .16, 120, .3 - i * .1) for i in range(2)]; tcha(fim('q3b') + .3, .08)   # ba-dum-tss
# sushi
fo, cada, de = w('s2', 1), w('s3', 2), w('s3', 5); zas(S); banda(S, cada, 168, ['C', 'Am', 'Dm', 'G'], .8, 'xilo'); [pop(S + .4 + i * .14, 300 + i * 60, .12, (i - 1) * .5) for i in range(3)]; [pop(w('s1', 8) + i * .16, 480 + 70 * (i % 4), .06, np.sin(i * 2)) for i in range(8)]; sino(fo, (91, 96), .07)
for i, (x, m) in enumerate(((cada, 70), (w('s3', 3), 62), (de, 52))): baque(x, m, .42, (i - 1) * .5); apito(x - .05, 1100 - i * 180, 300 - i * 50, .38, .07, (i - 1) * .5); poe(papel(.4, 600), x, .18); [poe(xilo(rng.integers(76, 96), .12), x + .1 + j * .05, .035, rng.uniform(-.6, .6)) for j in range(6)]
q = ini('q4'); zas(q - .25)
for i, (m, a) in enumerate([((48, 60, 64, 67), 0), ((45, 57, 60, 64), 4), ((41, 57, 60, 65), 8), ((43, 55, 59, 62), 11), ((48, 60, 64, 67), 15)]): acorde(w('q4', a) - .05, m, 1.9, .04)
for i, m in enumerate((72, 76, 79, 76, 74, 72, 69, 72, 74, 76, 74, 71, 72, 76, 79)): poe(piano(m, 1.6), q + .1 + i * .47, .05, .1, .6)
poe(chuva(6), q, .012, 0, .2); [pop(q + .7 + i * .25, 600 + i * 90, .09, (-.4, 0, .4)[i]) for i in range(3)]; boing(w('q4', 18) - .35, 210, .11); sino(w('q4', 18), (84, 88, 91), .05)
# final
ca, ri = w('fim1', 3), w('fim1', 8) - .05; zas(Z); banda(Z, ri - .1, 190, ['Am', 'E'], 1, 'pizz'); baque(ca, 65, .4); [apito(Z + .1 + i * .3, 500 + 300 * i, 1100 + 200 * i, .22, .045, (-1) ** i * .5) for i in range(4)]
tcha(ri, .13); baque(ri, 70, .35); sino(ri + .03); fz = fim('fim2') + .02; banda(ri, fz, 150, ['C', 'F', 'G', 'C'], 1, 'xilo'); [pop(ri + i * .1, 440 + 60 * i, .09) for i in range(5)]; boing(ini('fim2') + .05, 230, .1, .5)
zas(fz + .1); [poe(xilo(m), fz + .05 + i * .09, .13, -.3 + i * .1, .4) for i, m in enumerate((72, 76, 79, 84, 88))]; [poe(pizz(m, .8), fz + .62, .16, 0, .4) for m in (48, 60, 64, 67, 72)]; poe(tuba(36, .4), fz + .62, .26); tcha(fz + .62, .1); sino(fz + .64, (84, 88, 91, 96), .06)
# ---- mixagem: a trilha abaixa quando alguém fala
ir = rng.normal(size=(int(1.2 * SR), 2)) * np.exp(-np.arange(int(1.2 * SR)) / SR * 6)[:, None]; n = len(molhado) + len(ir)
rev = np.fft.irfft(np.fft.rfft(molhado, n, 0) * np.fft.rfft(ir, n, 0), n, 0)[:len(seco)]; tri = (seco + np.stack([filtro(rev[:, k], 250, 6500) for k in (0, 1)], 1) * .03)[:N]
voz = np.zeros(N)
for f in V['falas']:
    with wave.open(f"{P}/{f['id']}.wav") as h: y = np.frombuffer(h.readframes(h.getnframes()), np.int16) / 32768
    y = filtro(y, 90, 15000); at = np.abs(y) > .02; y = y / np.sqrt((y[at] ** 2).mean()) * .15; y = np.tanh(y * 1.5) / 1.5; i = int(f['t0'] * SR); m = min(len(y), N - i); voz[i:i + m] += y[:m]
e = np.convolve((np.abs(voz) > .02).astype(float), np.ones(int(.22 * SR)) / int(.22 * SR), 'same'); g = 1 - .56 * np.clip(e * 3, 0, 1)
tri = np.tanh(tri / np.percentile(np.abs(tri), 99.5) * .6) * .5
x = tri * g[:, None] * float(os.environ.get('TRI', '.8')) + voz[:, None]; x[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))[:, None]; tmp = OUT + '.bruto.wav'
with wave.open(tmp, 'wb') as h: h.setnchannels(2); h.setsampwidth(2); h.setframerate(SR); h.writeframes((np.clip(x / max(1, np.abs(x).max()), -1, 1) * 32767).astype('<i2').tobytes())
# -14 LUFS com limitador
L = subprocess.run(['ffmpeg', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(L[L.rindex('I:') + 2:].split()[0])
for _ in range(3):
    ganho = -14 - I if _ == 0 else ganho + (-14 - J)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', f'volume={ganho}dB,aresample=192000,alimiter=limit=0.82:level=false:attack=3:release=60,aresample=48000', OUT], check=True)
    L = subprocess.run(['ffmpeg', '-i', OUT, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; J = float(L[L.rindex('I:') + 2:].split()[0])
print('LUFS', J, 'pico', L[L.rindex('Peak:'):].split()[1], 'voz/trilha dB', round(20 * np.log10(np.sqrt((voz[e > .3] ** 2).mean()) / np.sqrt(((tri * g[:, None] * .8)[e > .3] ** 2).mean())), 1))
