# Capas provisórias e arte das lâminas

As capas são **provisórias** e foram geradas por IA, porque ainda não há fotos dos exemplares (`tem_foto: false`). Troque-as pelas fotos reais assim que o lote for fotografado. A regra está em `conteudo/biblioteca/referencias-capas/README.md`.

## Onde está cada arquivo
| Pasta | Conteúdo |
|---|---|
| `laminas/` | As 7 lâminas finais, `1080×1350`, prontas para subir (`lamina-01-capa.png` … `lamina-07-fechamento.png`). |
| `capas/` | As 5 capas com título e autor, `800×1200`, para usar em Stories e Reels. |
| `arte/ilustracoes/` | As ilustrações escolhidas, sem texto (`832×1216`). |
| `arte/montar.mjs` | Gera de novo as lâminas e as capas. |

## Como preencher os preços
1. Em `arte/montar.mjs`, preencha `PRECOS` (ex.: `L048: "R$ 24,90"`).
2. Na raiz do projeto, rode `node conteudo/producoes/2026-12-19_presentes-natal-carrossel/arte/montar.mjs`.

O script usa o Chrome sem janela, com GPU. As fontes Fraunces e DM Sans vêm do Google Fonts, então o computador precisa estar com internet.

## Desenho da capa
- Título em Fraunces no alto, sobre cor lisa.
- Ilustração numa "janela" de cantos arredondados no meio, sem nenhum texto gerado pela IA.
- Autor em DM Sans, em caixa alta, embaixo.

| Livro | Fundo | Texto |
|---|---|---|
| Extraordinário | `#EEF1EE` | `#1C2B22` |
| A Menina que Roubava Livros | `#1C2B22` | `#EEF1EE` |
| As Crônicas de Nárnia | `#DDEBD8` | `#1C2B22` |
| A Invenção de Hugo Cabret | `#2E4744` | `#EEF1EE` |
| Mulherzinhas | `#F6E8DC` | `#8E4F26` |

## Geração (ComfyUI local, RTX 4050)
- **Modelo:** SDXL base 1.0 (`sd_xl_base_1.0.safetensors`), licença CreativeML Open RAIL++-M.
- **Parâmetros:** `832×1216`, 30 passos, CFG 6, dpmpp_2m/karras, 2 variações por livro.

**Estilo comum (vai no fim de cada prompt):**
> flat editorial book cover illustration, minimalist, matte finish, subtle gouache texture, soft muted palette of pale sage green, ice white, deep ink green and a small touch of copper, generous negative space, simple, elegant, calm, centered composition

**Negativo:**
> text, letters, words, typography, title, watermark, signature, logo, 3d render, glossy, plastic, neon, bright red, busy, cluttered, photorealistic, photo, sepia, old paper texture, wood, people, face, person, frame, border

| Livro | Prompt (antes do estilo comum) | Seed | Arquivo escolhido |
|---|---|---|---|
| Extraordinário | a small white astronaut helmet resting on soft grass, a few tiny minimalist stars and a small crescent moon, pale mint background *(nesta, o estilo pedia ainda "children's" e o terço de cima vazio)* | 11 (2ª do lote) | `extraordinario.png` |
| A Menina que Roubava Livros | minimalist night silhouette, an open book with small leaves and tiny accordion music notes floating up from its pages into the sky, deep ink green and dark teal night background, a few small pale stars | 21 (1ª) | `menina.png` |
| As Crônicas de Nárnia | classic botanical literary illustration, a single snowy fir tree with delicate leaves, a lone old victorian street lamppost glowing softly in the snow, falling snow, pale sage background | 31 (2ª) | `narnia.png` |
| A Invenção de Hugo Cabret | flat editorial illustration, one delicate brass clockwork gear and an antique heart shaped key, a serene full moon in the background, pale blue grey night sky, rooftops of paris silhouette small at the bottom | 41 (2ª) | `hugo.png` |
| Mulherzinhas | light gouache illustration, a cozy winter window with warm soft glow, green pine sprigs, four small books stacked and tied with a copper ribbon on the windowsill, pale ice background, snow outside | 51 (1ª) | `mulherzinhas.png` |

As variações descartadas ficam em `arte/ilustracoes/teste/`, que não vai para o git. Uma delas, de *A Menina que Roubava Livros*, foi descartada porque mostrava uma pessoa.
