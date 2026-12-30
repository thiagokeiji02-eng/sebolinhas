# Você conhece essa saga? · O Guia do Mochileiro das Galáxias

Vídeo animado 9:16 · 50,4 s · Reels e TikTok · 31/12/2026 às 19h · **texto em revisão: vale a narração de `02-narracao-v2.md` e o storyboard em `midia/`, aguardando aprovação e o áudio (`03-voz-elevenlabs.md`)**. Feito por Claude Code (nuvem).

**Pedido (30/12/2026):** no lugar de "Uma saga inteira para começar 2027", perguntar se a pessoa conhece a saga e resumir a história do Mochileiro, para situar o leitor antes de começar. Animação, não carrossel, com as cores próximas da saga.

**Cores:** tiradas das lombadas dos cinco exemplares do acervo: fundo de espaço (azul-noite e violeta) e uma cor por livro, verde-limão (1), azul-céu (2), âmbar (3), rosa (4) e laranja (5). O fechamento volta ao vinho da marca. Estilo de papel da Regra 10.

| Tempo | Cena | Na tela |
|---|---|---|
| 0 a 3,6 s | Arthur flutua de roupão, pedindo carona; a nave passa direto | você conhece essa saga? |
| 3,6 a 9,6 s | Ele deitado entre a casa e o trator | era quinta-feira e iam derrubar a casa do arthur. · Ele deitou na frente do trator. De roupão. |
| 9,6 a 15 s | Os dois amigos no bar | o melhor amigo dele é de outro planeta. · E avisa: a Terra só tem mais alguns minutos. |
| 15 a 20,4 s | As naves chegam e a Terra vira confete | a terra também vai ser demolida. · Está no caminho de uma via expressa espacial. |
| 20,4 a 25,2 s | Os dois pendurados na nave pela toalha | os dois fogem de carona. · Numa nave que odeia dar carona. |
| 25,2 a 30 s | A toalha e o guia | na bagagem: uma toalha e um guia. · (na capa: não entre em pânico) · O melhor conselho já vem na capa. |
| 30 a 36,6 s | Zaphod, Marvin e Trillian | pelo caminho, a turma só piora. · presidente da galáxia · robô genial e deprimido · a única com juízo |
| 36,6 a 42 s | O computador pensando | qual é o sentido da vida, do universo e tudo mais? · A resposta está no primeiro livro. |
| 42 a 47,4 s | Os livros caem na estante, de 1 a 5 | são cinco livros, nesta ordem. · Já leu ou vai começar agora? |
| 47,4 a 50,4 s | Fechamento | logo e @seboreando |

**Legenda:**
Derrubaram a casa dele. Depois, o planeta. E era só quinta-feira.

O Guia do Mochileiro das Galáxias é para quem quer rir do fim do mundo. São cinco livros, e a ordem é esta:
1. O Guia do Mochileiro das Galáxias
2. O Restaurante no Fim do Universo
3. A Vida, o Universo e Tudo Mais
4. Até Mais, e Obrigado pelos Peixes!
5. Praticamente Inofensiva

Os cinco estão no site, usados, um exemplar de cada.
Você já leu ou vai começar agora? Só não vale contar a resposta nos comentários.

#mochileirodasgalaxias #douglasadams #sebo

**Sem spoiler:** o resumo conta só a situação inicial. A resposta famosa e o final não aparecem.

**Fatos e fontes:** casa, trator e desvio: Shmoop, cap. 1. Ford vindo de outro planeta, fim da Terra, carona na nave, toalha e "não entre em pânico": GradeSaver, SparkNotes e Skoob (lidos pelo resumo da busca). Ordem dos livros: numeração das lombadas dos exemplares (`L061` a `L065`), conferidos no site em 30/12/2026.

**Arte e som:** personagens originais, sem semelhança com os atores do filme; capas dos livros ilustradas, não são as reais. Trilha e efeitos próprios, em código (`cena/trilha.py`); a música da série e do filme não é usada.

**Gerar de novo (o MP4 não vai para o Git), dentro de `cena/`:**

    npm i --no-save three@0.188.0 esbuild@0.28.2
    npx esbuild cena.js --bundle --format=iife --outfile=pacote.js
    ABAS=4 node render.cjs quadros 1 12 0-50.4
    python3 trilha.py trilha.wav
    ffmpeg -framerate 12 -i quadros/%04d.jpg -i ../../../../docs/marca-seboreando/assinatura/camada-9x16-fundo-escuro.png -i trilha.wav -filter_complex "[0][1]overlay=0:0:enable='lt(t,47.4)'[v]" -map "[v]" -map 2:a -af loudnorm=I=-14.6:TP=-1.5,aresample=48000 -r 24 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart ../midia/mochileiro.mp4
