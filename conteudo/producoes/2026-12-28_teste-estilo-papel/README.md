# Teste de estilo: animação de recortes de papel

**Estado: aguardando a aprovação do Thiago (28/12/2026, por Claude Code (nuvem), a pedido dele).** Não é peça para publicar.
Ele quer que os vídeos tenham sempre este estilo (referência: diorama de papel em camadas, com bonecos articulados por colchetes).
Se aprovar, a Regra 10 do `AGENTS.md` (silhuetas escuras) precisa ser trocada.

Cena de 12 s, 1080×1920, sem som: a leitora não vê o ponto passar, anoitece, e ela só levanta os olhos no "ponto final".

- **A. Stop motion:** 12 poses por segundo, com tremido leve de papel mexido à mão.
- **B. Suave:** 24 quadros por segundo, movimento contínuo.

**Motor:** Three.js 0.188.0 (papel com espessura, luz e sombra reais), sem IA, quadro a quadro no Chromium; FFmpeg monta o vídeo.

**Para refazer**, nesta pasta e com o Playwright instalado (os MP4 não vão para o GitHub):

    npm i --no-save three@0.188.0 esbuild@0.28.2
    npx esbuild cena.js --bundle --format=iife --outfile=pacote.js
    node render.cjs quadros-a 1 12 0-12
    ffmpeg -framerate 12 -i quadros-a/%04d.jpg -r 24 -c:v libx264 -crf 19 -pix_fmt yuv420p A.mp4

Para a versão B: `node render.cjs quadros-b 0 24 0-12` e `-framerate 24`. Nesta nuvem, cada quadro levou cerca de 2 segundos.
