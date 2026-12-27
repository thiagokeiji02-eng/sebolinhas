# Narração do Reel (vozes neurais Edge pt-BR) com o tempo de cada palavra. Uso: python3 voz.py <pasta de saída>
import asyncio, edge_tts, json, os, sys, subprocess, wave, numpy as np
SR = 48000
def wavfile(n, y):
    with wave.open(n, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(y, -32767, 32767).astype(np.int16).tobytes())
S = sys.argv[1]; os.makedirs(S, exist_ok=True); PX = os.environ.get("HTTPS_PROXY")
N, C = "pt-BR-ThalitaMultilingualNeural", "pt-BR-FranciscaNeural"
# (id, voz, ritmo, tom, texto falado, pausa depois). "palavra~som": a legenda mostra a palavra, a voz lê o som.
F = [
 ("h1", N, "+16%", "+2Hz", "Largada no dia do parto.", .1),
 ("h2", N, "+18%", "+2Hz", "Internada, achando que é um spa.", .12),
 ("h3", N, "+8%", "+6Hz", "E você ainda vai rir.", .4),
 ("autora", N, "+20%", "+0Hz", "É que a Marian~Mérian Keyes~Káiz conta o pior dia da vida de uma mulher de um jeito que faz rir.", .3),
 ("m1", N, "+20%", "+0Hz", "Em Melancia, a Claire~Cléier acabou de ter uma filha.", .12),
 ("m2", N, "+18%", "+0Hz", "E o marido avisa que vai embora.", .35),
 ("m3", N, "+20%", "+0Hz", "Ela volta pra casa dos pais com um bebê no colo e o coração partido.", .35),
 ("q1", C, "+14%", "+0Hz", "Eu sabia, eu simplesmente sabia! A pessoa que escrevia os diálogos da minha vida trabalhava numa telenovela de péssima qualidade.", .45),
 ("f1", N, "+20%", "+0Hz", "Em Férias, a irmã dela, a Rachel,~Reitchel, perde o emprego, o namorado e, por causa das drogas, quase a vida.", .2),
 ("f2", N, "+18%", "+0Hz", "A família interna a Rachel~Reitchel.", .2),
 ("f3", N, "+12%", "+4Hz", "Ela acha que vai pra um spa.", .35),
 ("q2", C, "+14%", "+6Hz", "Depois de pensar bem no assunto, um centro de reabilitação me pareceu uma boa ideia. Uma ótima ideia.", .5),
 ("a1", N, "+20%", "+0Hz", "Em Tem Alguém Aí, a Anna, outra irmã, sofre um acidente e volta pra casa dos pais toda quebrada.", .2),
 ("a2", N, "+12%", "+0Hz", "E o Aidan,~Êidan, o amor dela, não responde.", .45),
 ("q3a", C, "+16%", "+8Hz", "Liguei para minha mãe para agradecer por ter me dado à luz, e ela disse:", .2),
 ("q3b", C, "+10%", "-22Hz", "Que escolha eu tinha? Você estava lá dentro, de que outro jeito ia sair?", .5),
 ("s1", N, "+20%", "+0Hz", "E em Sushi, que não é das irmãs, três mulheres dão conta de tudo.", .15),
 ("s2", N, "+6%", "+0Hz", "Por fora.", .35),
 ("s3", N, "+16%", "+0Hz", "Por dentro, cada uma está desabando.", .4),
 ("q4", C, "+12%", "-4Hz", "Talvez a tristeza de um divórcio não desapareça de verdade, ela percebeu. Em vez disso, é preciso incorporá-la, aprender a conviver com ela.", .45),
 ("fim1", N, "+14%", "+0Hz", "Está tudo um caos. E mesmo assim você ri.", .25),
 ("fim2", N, "+14%", "+2Hz", "Guarde este vídeo para o dia em que precisar rir.", 1.9),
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
        # encurta os silêncios longos entre as palavras (edição seca, mais ritmo), com emenda suave
        ini = max(0, ev[0][0] - .04); pedacos, tempos, pos, a = [], [], 0., ini
        for k, (b0, b1, _) in enumerate(ev):
            tempos.append((pos + b0 - a, pos + b1 - a)); prox = ev[k + 1][0] if k + 1 < len(ev) else None
            if prox is None or prox - b1 > .3:
                fim = b1 + (.14 if prox is None else .13); y = x[int(a * SR):int(fim * SR)].copy(); n = 400; y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
                pedacos.append(y); pos += len(y) / SR
                if prox is not None: a = prox - .07
        y = np.concatenate(pedacos); wavfile(f"{S}/{i}.wav", y); d = len(y) / SR
        out.append(dict(id=i, t0=round(t, 3), dur=round(d, 3), voz="livro" if i[0] == "q" else "narra", palavras=[[w, round(t + p0, 3), round(t + p1, 3)] for w, (p0, p1) in zip(vis, tempos)]))
        t += d - .12 + pausa
    json.dump(dict(total=round(t, 2), falas=out), open(f"{S}/voz.json", "w"), ensure_ascii=False, indent=0); print("total", t)
    for o in out: print(o["id"], o["t0"], round(o["t0"] + o["dur"], 2))
asyncio.run(tudo())
