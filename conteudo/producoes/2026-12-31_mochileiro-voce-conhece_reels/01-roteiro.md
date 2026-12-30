# Você conhece essa saga? · O Guia do Mochileiro das Galáxias

Vídeo animado 9:16 · 84 s · com narração · Reels e TikTok · 31/12/2026 às 19h · **voz aprovada; animação em renderização, depois aguarda aprovação**. Feito por Claude Code (nuvem).

**Narração:** gravada pelo usuário no ElevenLabs com o texto de `03-voz-elevenlabs.md`. A primeira versão acelerada (25%) ficou robotizada; agora a aceleração é leve e por igual (`cena/voz.py`), **sem cortar nenhuma pausa**, para não perder a entonação (pedido de 30/12/2026). Voz escolhida: 15% mais rápida (78 s).

**Pedido (30/12/2026):** no lugar de "Uma saga inteira para começar 2027", perguntar se a pessoa conhece a saga e resumir a história do Mochileiro, para situar o leitor antes de começar. Animação, não carrossel, com as cores próximas da saga.

**Cores:** tiradas das lombadas dos cinco exemplares do acervo: fundo de espaço (azul-noite e violeta) e uma cor por livro, verde-limão (1), azul-céu (2), âmbar (3), rosa (4) e laranja (5). O fechamento volta ao vinho da marca. Estilo de papel da Regra 10.

| Tempo | Cena | Falas (texto completo em `02-narracao-v2.md`) |
|---|---|---|
| 0 a 5 s | Arthur flutua, pedindo carona; a nave passa direto | Você conhece a saga... |
| 5 a 20,6 s | Casa e trator: em pé, deitado, e o amigo chega (uma cena só) | Esse é o Arthur... duas notícias. |
| 20,6 a 26,5 s | Os dois amigos no bar | A primeira... alguns minutos. |
| 26,5 a 34 s | As naves chegam e a Terra some | E acabou mesmo... um problema. |
| 34 a 38,9 s | Os dois pendurados na nave | Os dois só escaparam... |
| 38,9 a 43,8 s | Arthur com a toalha e o guia | Agora o Arthur está perdido... |
| 43,8 a 48,4 s | A capa do guia e o Arthur em pânico | Na capa do guia... Tarde demais. |
| 48,4 a 59,6 s | Zaphod, Marvin e Trillian | E a companhia não ajuda... Coitada. |
| 59,6 a 72,2 s | O computador pensa e imprime a resposta | É com essa turma... em nada. |
| 72,2 a 77,1 s | Os livros caem na estante, de 1 a 5 | São cinco livros... numa quinta-feira. |
| 77,1 a 81 s | Arthur e quatro naves | Imagina a sexta. (na tela: Já leu ou vai começar agora?) |
| 81 a 84 s | Fechamento | logo e @seboreando |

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
    AM=10 ABAS=4 node render.cjs quadros 1 12 0-84
    python3 voz.py <gravação do ElevenLabs>.mp3 1.15 voz.wav  # pip install praat-parselmouth        # a gravação não vai para o Git
    python3 trilha.py trilha.wav && bash mistura.sh voz.wav trilha.wav som.wav
    ffmpeg -framerate 12 -i quadros/%04d.jpg -i ../../../../docs/marca-seboreando/assinatura/camada-9x16-fundo-escuro.png -i som.wav -filter_complex "[0][1]overlay=0:0:enable='lt(t,81)'[v]" -map "[v]" -map 2:a -r 24 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart ../midia/mochileiro.mp4
