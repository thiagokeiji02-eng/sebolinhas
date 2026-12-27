# Narração do Reel (vozes neurais Edge pt-BR) com o tempo de cada palavra. Uso: python3 voz.py <pasta de saída>
import asyncio, edge_tts, json, os, sys, subprocess, wave, numpy as np
SR = 48000
def wavfile(n, y):
    with wave.open(n, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(y, -32767, 32767).astype(np.int16).tobytes())
S = sys.argv[1]; os.makedirs(S, exist_ok=True); PX = os.environ.get("HTTPS_PROXY")
N, C = "pt-BR-ThalitaMultilingualNeural", "pt-BR-FranciscaNeural"
# (id, voz, ritmo, tom, texto falado, pausa depois). "palavra~som": a legenda mostra a palavra, a voz lê o som.
F = [   # uma frase por linha: cada ponto final vira uma pausa de verdade
 ("h1", N, "+0%", "+0Hz", "Largada no dia do parto.", .35),
 ("h2", N, "+0%", "+0Hz", "Internada, achando que era um spa.", .45),
 ("h3", N, "-4%", "-2Hz", "Parece drama.", .4),
 ("h4", N, "-2%", "+5Hz", "É comédia.", .85),
 ("i1", N, "+0%", "+0Hz", "A culpa é de uma irlandesa:", .22),
 ("i2", N, "-4%", "+0Hz", "Marian~Mérian Keyes.~Kiiz.", .55),
 ("i3", N, "+0%", "+0Hz", "Ela pega o pior dia da vida de alguém e encontra a graça escondida ali.", .95),
 ("m1", N, "-4%", "+0Hz", "Melancia.", .55),
 ("m2", N, "-3%", "+0Hz", "Esta é a Claire.~Cléer.", .45),
 ("m3", N, "+0%", "+0Hz", "Acabou de ter uma filha.", .4),
 ("m4", N, "+0%", "+0Hz", "No mesmo dia, o marido avisa que vai embora.", .65),
 ("m5", N, "+0%", "+0Hz", "Ela volta para a casa dos pais.", .5),
 ("m6", N, "+0%", "+2Hz", "Só que lá a mãe é viciada em telenovela, e o pai vive à beira de um ataque de nervos.", .75),
 ("q1", C, "+0%", "+0Hz", "Eu sabia, eu simplesmente sabia! A pessoa que escrevia os diálogos da minha vida trabalhava numa telenovela de péssima qualidade.", 1.05),
 ("f1", N, "-4%", "+0Hz", "Férias!", .55),
 ("f2", N, "-2%", "+0Hz", "Agora, a irmã dela: a Rachel.~Reitchel.", .5),
 ("f4", N, "+0%", "+0Hz", "Perdeu o emprego, o namorado e, por causa das drogas, quase a vida.", .6),
 ("f5", N, "+0%", "+0Hz", "A família a interna numa clínica.", .5),
 ("f6", N, "+0%", "+3Hz", "Ela faz a mala pensando em hidromassagem e gente famosa.", .7),
 ("q2", C, "+0%", "+4Hz", "Depois de pensar bem no assunto, um centro de reabilitação me pareceu uma boa ideia. Uma ótima ideia.", .7),
 ("f7", N, "-2%", "+0Hz", "Chegando lá, ganhou uma escala de faxina.", 1.1),
 ("a1", N, "-4%", "+0Hz", "Tem Alguém Aí?", .55),
 ("a2", N, "-2%", "+0Hz", "E mais uma irmã: a Anna.~Ana.", .5),
 ("a4", N, "+0%", "+0Hz", "Depois de um acidente, volta para a casa dos pais toda enfaixada.", .55),
 ("a5", N, "-2%", "+0Hz", "E o amor da vida dela não responde.", .85),
 ("a6", N, "+0%", "+3Hz", "Já a mãe anda ocupada: espiona a velhinha que leva o cachorro para se aliviar no portão dela.", .75),
 ("q3a", C, "+0%", "+6Hz", "Liguei para minha mãe para agradecer por ter me dado à luz, e ela disse:", .4),
 ("q3b", C, "-2%", "-20Hz", "Que escolha eu tinha? Você estava lá dentro, de que outro jeito ia sair?", 1.1),
 ("s1", N, "-4%", "+0Hz", "Sushi.", .55),
 ("s2", N, "+0%", "+0Hz", "Três mulheres que dão conta de tudo.", .45),
 ("s3", N, "-6%", "+0Hz", "Por fora.", .65),
 ("s4", N, "+0%", "+0Hz", "Uma sonhava com Nova York e foi parar em Dublin.~Dâblin.", .5),
 ("s5", N, "+0%", "+0Hz", "Outra é a rainha da ansiedade.", .5),
 ("s6", N, "+0%", "+3Hz", "E a do casamento de princesa anda com vontade de beijar um sapo.", .85),
 ("q4", C, "-2%", "-4Hz", "Talvez a tristeza de um divórcio não desapareça de verdade, ela percebeu. Em vez disso, é preciso incorporá-la, aprender a conviver com ela.", 1.0),
 ("z1", N, "+0%", "+0Hz", "Quatro vidas de pernas para o ar.", .5),
 ("z2", N, "+0%", "+2Hz", "Guarde este vídeo para o dia em que a sua também estiver.", 2.3),
]
async def fala(i, v, r, p, txt):
    vis = [w.split("~")[0] for w in txt.split()]
    suf = lambda w: (w.split("~")[1] if "~" in w else w)
    dito = " ".join(suf(w) for w in txt.split())
    c = edge_tts.Communicate(dito, v, rate=r, pitch=p, proxy=PX, boundary="WordBoundary"); som = b""; ev = []
    async for m in c.stream():
        if m["type"] == "audio": som += m["data"]
        elif m["type"] == "WordBoundary": ev.append((m["offset"] / 1e7, (m["offset"] + m["duration"]) / 1e7, m["text"]))
    open(f"{S}/{i}.mp3", "wb").write(som); return vis, ev
async def tudo():
    rs = await asyncio.gather(*[fala(*f[:5]) for f in F]); t = .08; out = []
    for (i, v, r, p, txt, pausa), (vis, ev) in zip(F, rs):
        x = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{S}/{i}.mp3", "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout, np.int16).astype(float)
        if len(ev) != len(vis): print("CONFERIR", i, len(vis), len(ev), [e[2] for e in ev])
        # corta só o silêncio do começo e do fim; as pausas de vírgula e ponto ficam como a voz fez
        ini = max(0, ev[0][0] - .04); pedacos, tempos, pos, a = [], [], 0., ini
        for k, (b0, b1, _) in enumerate(ev):
            tempos.append((pos + b0 - a, pos + b1 - a)); prox = ev[k + 1][0] if k + 1 < len(ev) else None
            if prox is None or False:
                fim = b1 + (.14 if prox is None else .13); y = x[int(a * SR):int(fim * SR)].copy(); n = 400; y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
                pedacos.append(y); pos += len(y) / SR
                if prox is not None: a = prox - .07
        y = np.concatenate(pedacos); wavfile(f"{S}/{i}.wav", y); d = len(y) / SR
        out.append(dict(id=i, t0=round(t, 3), dur=round(d, 3), voz="livro" if i[0] == "q" else "narra", palavras=[[w, round(t + p0, 3), round(t + p1, 3)] for w, (p0, p1) in zip(vis, tempos)]))
        t += d - .12 + pausa
    json.dump(dict(total=round(t, 2), falas=out), open(f"{S}/voz.json", "w"), ensure_ascii=False, indent=0); print("total", t)
    for o in out: print(o["id"], o["t0"], round(o["t0"] + o["dur"], 2))
asyncio.run(tudo())
