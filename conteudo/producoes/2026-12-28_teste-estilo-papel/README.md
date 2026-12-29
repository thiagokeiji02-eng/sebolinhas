# Teste de estilo: animação de recortes de papel

**Estado: versão 4 aprovada pelo Thiago em 29/12/2026 como estilo padrão dos vídeos** (por Claude Code (nuvem)). Modelo para os próximos: `conteudo/modelos/video-papel/`. Não é peça para publicar.
Ele quer que os vídeos tenham sempre este estilo (referência: diorama de papel em camadas, com bonecos articulados por colchetes).
A Regra 10 do `AGENTS.md` já foi trocada.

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

## Versão 2: caixa de luz em camadas (28/12/2026)

O Thiago achou que a versão 1 tinha pouca profundidade, textura e sombra, e mandou cinco referências (as imagens dele não entram no repositório). O que mudou em `cena-v2.js`:

- **Profundidade:** quatro molduras de papel, uma dentro da outra, do papel claro ao vinho, com a luz saindo do fundo. A câmera anda de leve de um lado para o outro e o que está longe do ônibus desfoca um pouco.
- **Textura:** relevo de polpa e fibra no papel, sem linhas desenhadas; folhas com dobra no meio.
- **Sombra:** 16 luzes somadas por quadro (metade direta, metade difusa), por isso a sombra é larga e macia.
- **Corte limpo**, sem borda rasgada.
- 12,5 s, sem som. Só a versão stop motion (12 poses por segundo).

    npx esbuild cena-v2.js --bundle --format=iife --outfile=pacote2.js
    PAC=pacote2.js ABAS=2 node render.cjs quadros-v2 1 12 0-12.5
    ffmpeg -framerate 12 -i quadros-v2/%04d.jpg -r 24 -c:v libx264 -crf 18 -pix_fmt yuv420p v2.mp4

Nesta nuvem, cada quadro levou cerca de 10 segundos.

## Versão 3: sem moldura (28/12/2026)

O Thiago **não gostou da moldura de papel** da versão 2: não usar moldura em volta da cena. Em `cena-v3.js` a cena vai até as bordas e a profundidade vem do cenário: céu em ondas de papel, nuvens penduradas em alturas diferentes, duas fileiras de prédios, árvores, ônibus e cinco canteiros que passam mais depressa quanto mais perto. A luz, o relevo do papel e a sombra são os da versão 2. Mesmos comandos, com `cena-v3.js`.

## Versão 4: versão 3 + a aula "The Paper Cutout Look" (29/12/2026) — é a versão atual

O Thiago mandou a [aula do Jake Bartlett](https://www.skillshare.com/en/classes/the-paper-cutout-look-in-adobe-after-effects/239727349) como referência e pediu a versão 3 como base. O site não abre por aqui; a referência vista foi o GIF público da abertura. O que entrou em `cena-v4.js`:

- **Palavras recortadas em papel**, com a letra da marca (Square Peg), descendo uma a uma por um fio e balançando até parar. `letras.json` guarda o contorno das letras usadas; frase nova com letra que não está nele precisa gerar de novo a partir da fonte em `docs/marca-seboreando/fontes/`.
- **Sombra mais afastada:** luz mais inclinada e concentrada.
- **Câmera que se aproxima** devagar do começo ao fim.
- **Árvores grandes perto da câmera**, que passam mais rápido que o resto.
- Prédios maiores com menos janelas, menos plantas; frases sempre no céu livre.
- 13,5 s, sem som, 12 poses por segundo: `node render.cjs quadros-v4 1 12 0-13.5`.
