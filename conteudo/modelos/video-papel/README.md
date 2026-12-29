# Modelo de vídeo em recortes de papel

Estilo padrão dos vídeos do Seboreando, **aprovado pelo Thiago em 29/12/2026** (Regra 10 do `AGENTS.md`). A `cena-base.js` é a cena aprovada: ônibus, 13,5 s, 1080×1920. O que faz o estilo e o que não fazer está em `conteudo/biblioteca/identidade-dark.md`, seção 6.

## Como começar um vídeo

1. Copiar esta pasta para `conteudo/producoes/<data>_<nome>/cena/`. Os caminhos se ajustam sozinhos.
2. Trocar o cenário, os personagens e a história. **Não repetir o ônibus:** cada vídeo tem a sua cena.
3. Se houver frase nova: `python gera-letras.py "todas as frases do vídeo"`.
4. Renderizar dois ou três quadros, conferir com `conteudo/biblioteca/guia-layout-9x16.jpg` e só então o vídeo todo.
5. Mandar ao Thiago e esperar o ok (Regra 11).

## Comandos

Precisa do Node com o Playwright (Chromium) e do FFmpeg.

    npm i --no-save three@0.188.0 esbuild@0.28.2
    npx esbuild cena-base.js --bundle --format=iife --outfile=pacote.js
    node render.cjs prova 1 12 2.9,13.2
    ABAS=2 node render.cjs quadros 1 12 0-13.5
    ffmpeg -framerate 12 -i quadros/%04d.jpg -i arroba.png -filter_complex "overlay=0:0" -r 24 -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart video.mp4

`arroba.png` é a cópia de `docs/marca-seboreando/assinatura/camada-9x16-fundo-escuro.png` (letra clara) ou `-claro.png` (letra vinho): escolher a que se lê melhor sobre o chão da cena.

No PowerShell, a variável vai antes, em outra linha: `$env:ABAS=2`. Sem placa de vídeo, cada quadro leva cerca de 8 segundos (13,5 s de vídeo = uns 20 minutos). Quadro que já existe na pasta é pulado: para refazer um trecho, usar pasta nova e copiar só o que continua igual.

## Assinatura (Regra 12)

- **O vídeo todo:** `@seboreando` discreto, embaixo à esquerda (y 1466), pelo comando acima. Deixar esse canto do chão sem planta clara por trás.
- **No final:** logo com `@seboreando`. A `cena-base.js` já traz a plaquinha com os dois; em outra cena, usar `assinatura/fechamento-9x16-*`.

## O que tem dentro da cena

| Parte | O que faz |
|---|---|
| `peca(forma, cor, {z, e, furos})` | Recorta uma folha de papel: `z` é a distância, `e` a grossura, `furos` as aberturas |
| `ret`, `circ`, `F`, `galho`, `folhinha` | Formas prontas |
| `colchete`, `fio` | Junta articulada e fio de pendurar |
| `linha([palavras], tamanho, cor, y, z)` | Frase recortada, uma palavra por fio; `desce(...)` faz cair e balançar |
| `faixa`, `tufo`, `planta`, `perto` | Canteiros, plantas e a árvore grande perto da câmera |
| `quadro(t, passo)` | A animação inteira em função do tempo `t`, em segundos |
| `pinta(...)` | Soma 16 luzes por quadro (sombra macia); `PX` aproxima a câmera |

## Gato e cachorro (Regra 10)

São sempre a gata tricolor e a cachorra Lhasa Apso da casa. Copiar `../post-papel/bichos.js` para a pasta da cena e usar:

    import {criaBichos} from './bichos.js';
    const {gata, cachorra} = criaBichos({THREE, peca, F, circ, ret, galho});
    const g = gata(cena, x, y, z, tamanho, {pose:'sentada'});   // animar g.cb (cabeça) e g.rabo

As poses e as opções estão no README do `post-papel`.

## O que já deu errado

- Palavra que passa do lugar ao cair se esconde atrás do que está perto: usar `pousa`, não `mola`.
- Frase sobre prédio não se lê: deixar no céu livre.
- Peça com `z` maior que a camada da frente aparece solta: a base da planta fica sempre atrás do canteiro que a esconde.
- Faixa que rola precisa sobrar no fim: conferir também o último quadro.
