# Trilha cômica original e efeitos presos às palavras (2ª versão, mais calma). Uso: python3 trilha.py <pasta com voz.json e wav da voz> <saida.wav>
import sys, os
AQ = os.path.dirname(os.path.abspath(__file__)); b0 = open(AQ + '/v1/trilha.py', encoding='utf-8').read().replace("'../../2026", "'../../../2026")
b0 = b0[:b0.index('A, M, R, NN, S, Z =')] + b0[b0.index('# ---- instrumentos'):b0.index('# gancho\n')]
__file__ = AQ + '/v1/trilha.py'; exec(b0)
I, M, R, NN, S, Z = ini('i1') - .35, ini('m1') - .3, ini('f1') - .3, ini('a1') - .3, ini('s1') - .3, ini('z1') - .35
bl = lambda a, v=.05: [poe(caixinha(m, 1.2), a + i * .07, v, .2, .6) for i, m in enumerate((84, 88, 91))]
def recorta(a, n, v=.1): [(poe(papel(.09, 900), a + i * .045, v * 1.6, (i / n - .5) * .9), pop(a + i * .045, 330 + 28 * i, v, (i / n - .5) * .9)) for i in range(n)]
# gancho: cada letra do título estala no lugar
h2, h3, h4 = ini('h2') - .12, ini('h3') - .15, ini('h4') - .06; fo = w('h1', 3); cai = w('h2', 5) + .28
recorta(0, 6); apito(0, 600, 1300, .28, .08); baque(.39, 95, .32); boing(.42, 230, .1); bebe(.46, .05); banda(.05, h2, 132, ['Am', 'E'], .9, 'pizz'); apito(fo, 700, 2200, .42, .06, .5); [pop(fo + i * .07, 260 + i * 20, .07, .2 + i * .1) for i in range(6)]; baque(fo + .72, 170, .16, .5)
zas(h2); recorta(h2 + .02, 9); banda(h2 + .1, cai, 112, ['C', 'F'], .75, 'xilo', True); risca(cai - .05, .13); apito(cai, 1400, 300, .45, .07, .4); baque(cai + .5, 75, .35, .4)
zas(h3); acorde(h3 + .05, (45, 57, 60, 64), 1.5, .05); recorta(w('h3', 1) - .14, 5, .08); baque(w('h3', 1) - .1, 60, .35); poe(chuva(1.4), h3, .012, 0, .2)
recorta(h4 + .1, 8); tcha(h4 + .1, .12); sino(h4 + .15); baque(h4 + .1, 80, .28); banda(h4 + .1, I, 138, ['C', 'G'], .95, 'xilo')
# a autora
zas(I); p = w('i3', 3) - .3; banda(I + .1, p, 116, ['C', 'Am', 'F', 'G'], .7, 'xilo', True); boing(I + .45, 220, .1); bl(ini('i2')); banda(p, w('i3', 9), 104, ['Am', 'E'], .55, 'fagote', True); pop(p, 280, .12); poe(chuva(2.6), p, .013, 0, .2); apito(w('i3', 9), 500, 1200, .6, .045, .2); tcha(w('i3', 11), .07); sino(w('i3', 11) + .05); banda(w('i3', 11), M, 116, ['C', 'G'], .7, 'xilo', True)
livro = lambda a, pousa: (zas(a - .05), baque(a + .12, 110, .2), poe(papel(.35, 500), a, .16), apito(pousa - .4, 900, 420, .42, .035, -.3), baque(pousa + .08, 150, .2, -.3))
# melancia
c0, ma, em, vo, nv, pa = ini('m2') - .2, w('m4', 4) - .25, w('m4', 8), ini('m5') - .25, ini('m6') - .3, w('m6', 11) - .35
livro(M, c0 + .1); banda(M + .1, em, 116, ['C', 'F', 'G', 'C'], .75, 'xilo', True); bebe(w('m3', 4) + .1, .045); pop(w('m3', 4) - .1, 520, .12); boing(ma, 170, .1, .5); risca(em - .02, .09); [pop(em + .06 + i * .07, 240 + i * 18, .08, .3 + i * .08) for i in range(6)]; apito(em + .06, 800, 2100, .45, .05, .6); baque(em + .82, 170, .16, .5)
banda(vo, nv, 108, ['Am', 'Dm'], .65, 'fagote', True); poe(chuva(2.4), vo, .011, -.4, .2); [pop(w('m5', 4) - .1 + i * .18, 520, .09, .3) for i in range(2)]
zas(nv, .035); acorde(nv + .1, (57, 60, 64, 69), 2.4, .035); [poe(piano(m, 1.2), nv + .2 + i * .3, .06, -.4, .5) for i, m in enumerate((76, 74, 72, 76, 81, 79, 76, 72))]; zas(pa, .035); banda(pa + .1, ini('q1') - .35, 176, ['E', 'Am'], .7, 'pizz', True); bebe(pa + .5, .04); [apito(pa + .4 + i * .5, 900, 1500, .3, .025, .4) for i in range(4)]
q = ini('q1'); zas(q - .3); acorde(q - .1, (45, 57, 60, 64), 1.7); acorde(w('q1', 4) - .05, (44, 56, 59, 64, 68), 1.4, .08); baque(w('q1', 1), 60, .26); baque(w('q1', 4), 60, .34); tcha(w('q1', 4), .05)
for m, a in [((45, 57, 60, 64), 5), ((41, 57, 60, 65), 10), ((38, 57, 62, 65), 14)]: acorde(w('q1', a), m, 2.3, .042)
for i, m in enumerate((69, 72, 76, 74, 72, 71, 69, 68)): poe(piano(m, 1.3), w('q1', 5) + .1 + i * .5, .05, .2, .6)
t = T(1.); poe(filtro(rng.normal(size=len(t)), 1500, 9000) * (np.sin(2 * np.pi * 17 * t) > -.3), w('q1', 18), .038, 0, .1); tromp(fim('q1') + .02, .12)
# férias!
c0, e, n, d, v_, cl, f6, f7 = ini('f2') - .2, w('f4', 2) + .1, w('f4', 4), w('f4', 9), w('f4', 12), w('f5', 5) - .15, ini('f6') - .3, ini('f7') - .3
livro(R, c0 + .1); banda(R + .1, w('f4', 6), 116, ['C', 'G', 'Am', 'F'], .7, 'xilo', True); apito(e, 1100, 300, .5, .055, .4); baque(e + .55, 90, .24, .4); boing(e + .4, 200, .1, .4); apito(n + .4, 400, 1900, .5, .06, .5)
for a in np.arange(w('f4', 7), v_, .5): baque(a, 58, .28); baque(a + .15, 52, .18)
pop(v_, 380, .13); bl(v_ + .05, .04); [baque(cl - .5 + i * .12, 130, .13, -.6) for i in range(2)]; apito(cl - .1, 1300, 500, .25, .04, .4); baque(cl + .15, 80, .34, .4)
zas(f6, .035); banda(f6 + .1, w('q2', 17) + .5, 104, ['C', 'Am', 'Dm', 'G'], .6, 'xilo', True, 5); pop(f6 + .4, 500, .1, .3); [pop(w('f6', 6) - .2 + i * .11, 420 + (i * 97) % 300, .06, .4) for i in range(9)]; sino(w('f6', 8) - .1, (88, 91, 96), .06)
la, es = w('f7', 1), w('f7', 4) - .1; risca(la - .05, .12); apito(la + .05, 1400, 260, .5, .065, .3); baque(la + .6, 70, .36, .3); pop(es, 300, .14, -.2); baque(es + .1, 200, .2, .5); [poe(papel(.28, 1400), es + .5 + i * .34, .2, -.1) for i in range(4)]; tromp(fim('f7') + .05, .11)
# tem alguém aí?
c0, ac, cs, to, en, a5, nao, a6 = ini('a2') - .2, w('a4', 3), w('a4', 7), w('a4', 10), w('a4', 11), ini('a5') - .3, w('a5', 6), ini('a6') - .35
livro(NN, c0 + .1); banda(NN + .1, ac, 112, ['F', 'C', 'G', 'C'], .7, 'pizz', True); risca(ac - .02, .09); baque(ac, 70, .42); tcha(ac, .07); [(poe(papel(.18, 700), x, .24), pop(x + .05, 520 + i * 90, .1)) for i, x in enumerate((ac + .15, cs, to, en))]; banda(ac + .6, w('a5', 4), 100, ['Am', 'Dm', 'E', 'Am'], .6, 'fagote', True); [pop(w('a5', i), 620 + i * 40, .09, .5) for i in range(1, 6)]; grilo(nao + .3, a6 - .05, .035)
sp, ve, dg, al = w('a6', 5), w('a6', 7), w('a6', 11), w('a6', 14); zas(a6, .035); banda(a6 + .15, fim('a6') + .3, 100, ['Dm', 'E', 'Dm', 'Am'], .7, 'pizz', True); apito(sp - .15, 500, 900, .25, .04, -.4); [poe(fagote(m, .16), a6 + .3 + i * .3, .06, -.4, .3) for i, m in enumerate((50, 53, 52, 56, 50, 53, 52, 49))]
[pop(ve - .6 + i * .14, 300, .05, .5) for i in range(5)]
def au(a): t = T(.13); s = np.cumsum(430 * (1 - 1.8 * t)) / SR; poe(sum(np.sin(2 * np.pi * s * k) / k for k in (1, 2, 3, 4, 5)) * np.sin(np.pi * t / .13) ** .5, a, .07, .3, .2)
au(dg + .1); au(dg + .32); [pop(al - .2 + i * .09, 1100 + (i % 3) * 160, .022, .1) for i in range(int((ini('q3a') - .4 - al) / .09))]
[poe(sum(a * np.sin(2 * np.pi * hz(m) * k * T(.24)) for k, a in ((1, 1), (2, .1))) * np.sin(np.pi * T(.24) / .24), al + i * .25, .022, .6, .5) for i, m in enumerate((91, 93, 95, 91, 96, 95, 91))]
q, q2, sai = ini('q3a'), ini('q3b'), w('q3b', 13); zas(q - .3); [poe(sum(np.sin(2 * np.pi * f * T(.35)) for f in (425, 440)) * np.minimum(1, np.minimum(T(.35), .35 - T(.35)) / .02), q - .3 + i * .5, .016, -.3) for i in range(2)]; banda(q + .1, w('q3a', 13), 104, ['C', 'F', 'G', 'C'], .5, 'xilo', True); boing(w('q3a', 3) - .2, 200, .08, .4)
for i, x in enumerate((0, 4, 9)): poe(fagote(43 - i, .3), w('q3b', x) - .03, .09, .3, .2); poe(tuba(31 - i, .3), w('q3b', x) - .03, .14, .3, .2)
pop(sai - .03, 260, .18); apito(sai, 500, 1600, .5, .06); apito(sai + .5, 1600, 450, .55, .05); bebe(sai + .3, .05); [baque(fim('q3b') + .15 + i * .18, 120, .28 - i * .1) for i in range(2)]; tcha(fim('q3b') + .52, .08)   # ba-dum-tss
# sushi
c0, co, fo, p4, du, p5, ra, an, p6, pr, be, sa = ini('s2') - .2, w('s2', 4) - .2, w('s3', 1), ini('s4') - .35, w('s4', 9) - .1, ini('s5') - .3, w('s5', 3) - .1, w('s5', 5), ini('s6') - .3, w('s6', 5) - .15, w('s6', 10), w('s6', 12)
livro(S, c0 + .1); banda(S + .1, du, 126, ['C', 'Am', 'Dm', 'G'], .7, 'xilo'); [pop(c0 + i * .12, 300 + i * 60, .1, (i - 1) * .5) for i in range(3)]; [pop(co + i * .16, 480 + 70 * (i % 4), .05, np.sin(i * 2)) for i in range(9)]; sino(fo, (91, 96), .06); zas(p4, .035); bl(w('s4', 3), .035); risca(du - .04, .1); baque(du + .1, 80, .3, .4); poe(chuva(1), du, .014, -.3, .2)
zas(p5, .035); [poe(fagote(m, .3), ra - .1 + i * .16, .09, 0, .4) for i, m in enumerate((60, 64, 67))]; tcha(ra + .1, .05); [poe(xilo(84 + i % 2, .1), an - .2 + i * .06, .06, (-1) ** i * .3) for i in range(18)]
zas(p6, .035); banda(p6 + .1, be - .6, 100, ['F', 'C'], .55, 'xilo', True, 5); sino(pr, (88, 91, 95), .05); apito(be - .6, 1300, 400, .4, .05, .5); boing(be - .2, 150, .13, .5); t = T(.32); r_ = np.sign(np.sin(2 * np.pi * 95 * t)) * np.sin(np.pi * t / .32) * (.6 + .4 * np.sin(2 * np.pi * 34 * t)); [poe(filtro(r_, 200, 1800), be + .05 + i * .4, .06, .5, .2) for i in range(2)]; poe(filtro(rng.normal(size=4000), 1500, 7000) * np.exp(-np.arange(4000) / 500), sa + .05, .2, .1, .3); pop(sa + .06, 900, .16, .1); bl(sa + .25, .05)
q, conv = ini('q4'), w('q4', 18); zas(q - .3)
for m, a in [((48, 60, 64, 67), 0), ((45, 57, 60, 64), 4), ((41, 57, 60, 65), 8), ((43, 55, 59, 62), 11), ((48, 60, 64, 67), 15), ((48, 60, 64, 67), 20)]: acorde(w('q4', a) - .05, m, 2.2, .038)
for i, m in enumerate((72, 76, 79, 76, 74, 72, 69, 72, 74, 76, 74, 71, 72, 76, 79)): poe(piano(m, 1.8), q + .1 + i * .56, .05, .1, .6)
poe(chuva(7), q, .01, 0, .2); [pop(w('q4', 14) + i * .25, 600 + i * 90, .08, (i - 1) * .4) for i in range(3)]; boing(conv - .4, 210, .09); bl(conv, .045)
# final
pe, z2, fz = w('z1', 3) - .1, ini('z2') - .3, fim('z2') + .12; zas(Z); banda(Z + .1, z2 - .1, 126, ['Am', 'E'], .8, 'pizz'); apito(pe, 1300, 350, .5, .06); baque(pe + .5, 75, .32); boing(pe + .5, 160, .1); apito(z2, 400, 1300, .35, .055); baque(z2 + .5, 80, .3); tcha(z2 + .45, .11); sino(z2 + .5); banda(z2 + .4, fz, 126, ['C', 'F', 'G', 'C'], .85, 'xilo'); boing(ini('z2') + .15, 230, .08, .5)
zas(fz + .1); [poe(xilo(m), fz + .05 + i * .1, .13, -.3 + i * .1, .4) for i, m in enumerate((72, 76, 79, 84, 88))]; [poe(pizz(m, .8), fz + .7, .16, 0, .4) for m in (48, 60, 64, 67, 72)]; poe(tuba(36, .4), fz + .7, .26); tcha(fz + .7, .1); sino(fz + .72, (84, 88, 91, 96), .06)
fonte1 = open(AQ + '/v1/trilha.py', encoding='utf-8').read(); exec(fonte1[fonte1.index('# ---- mixagem'):])
