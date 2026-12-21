# Storyboard: "Adivinha a saga" em 2.5D com silhuetas

**Status (20/12/2026, Claude Code, PC Thiago):** visual aprovado pelo Thiago; **vídeo completo v1 renderizado** (80,3 s,
1080×1920, 30 fps, -13,9 LUFS, pico -1,8 dBFS), **aprovado pelo Thiago e entregue** em `Videos/Estudio/02_finalizados/2026-12-20_sebolinhas-adivinha-percy_silhueta-v1.mp4` (com `_legenda.srt`,
`_CREDITOS.txt` e folha). **Falta publicar.** Cópia local (fora do Git):
`midia/percy-silhueta_v1.mp4`; folha de quadros em `midia/folha-v1.jpg`.

Substitui os frames de 19/12 (ComfyUI, em `midia/frames/`), que não seguem a Regra 10 do `AGENTS.md`. O roteiro também
mudou: vale a narração de 20/12, que começa com "Você consegue adivinhar que saga de livros é essa". O `01-roteiro.md`
é o texto antigo.

## Estilo
- **2.5D em código:** camadas com paralaxe, neblina, raios de luz e câmera lenta. Nenhuma imagem de IA.
- **Silhuetas com contorno de luz**, sem rosto. Garoto com mochila, amigo de gorro que manca, amiga de rabo de cavalo.
- **Cor da luz:** azul = comum, dourado = descoberta, vermelho = guerra, verde = ameaça, azul elétrico = revelação.
- **Legendas:** até 3 palavras, a 64% da altura, DM Sans gelo com a palavra-chave em verde. Sem legenda na abertura.

## Onde está
- **Código:** `Videos/Estudio/01_projetos/2026-12_sebolinhas-percy/silhueta/` (PC Thiago). Prévia: `bash previa.sh <prefixo> <tempos>`.
- **Voz, tempos e trilha:** reaproveitados da pasta `lantern3` do mesmo projeto (80,3 s, voz Antonio, escolhida pelo Thiago neste vídeo).

## Cena a cena (tempo do vídeo; a voz começa em 0,8 s)
| # | Tempo | O que aparece | Momento-chave | Situação |
|---|---|---|---|---|
| 1 | 0–5,7 s | Neblina azul; as palavras da pergunta acendem, garoto minúsculo ao fundo | Cada palavra acende ao ser falada; depois a câmera atravessa as letras | Pronta |
| 2 | 5,7–10,5 s | Rua fria em camadas, garoto de costas | Em "extraordinária", luz dourada no fim da rua | Pronta |
| 3 | 10,5–14,5 s | Colina ao pôr do sol, entram os dois amigos | Em "impossível", a neblina revela uma montanha gigante | Pronta |
| 4 | 14,5–17,8 s | Salão com luz vermelha e pedestal vazio | Em "roubado", sobra só o contorno de luz do objeto | Pronta |
| 5 | 17,8–24,7 s | Torre com dez janelas acesas e "10 DIAS" | As janelas se apagam; em "guerra", céu vermelho | Pronta |
| 6 | 24,7–37,7 s | Estrada: enfeites, camas e parque | Cada lugar acende ao ser citado; em "nenhuma delas", olhos verdes no escuro | Pronta |
| 7 | 37,7–45,2 s | Corredor verde, sombras compridas dos três | Ganchos em "armadilhas"; depois, uma rede cai | Pronta |
| 8 | 45,2–51,7 s | Floresta e lua: cavalo alado e fera | Em "o bem e o mal", luz âmbar contra luz azul | Pronta |
| 9 | 51,7–57,1 s | Fogueira com os três | Em "perto", janela acende com um vulto | Pronta |
| 10 | 57,1–65,9 s | A câmera recua: a cena estava na luz de um livro aberto | Em "destino", a luz quase some; escuro em "Já descobriu?" | Pronta |
| 11 | 65,9–74 s | Jovem de costas com a espada, tridente aceso sobre o mar | Acende em "Percy Jackson"; recua até a prateleira do sebo | Pronta |
| 12 | 74–80,3 s | Arte esmaecida, logo, slogan, @sebolinhas_, "a saga inteira no site" | Acorde final sobre a logo; sem capas | Pronta |

## Próximas etapas
1. Definir a nova data de publicação no Dashboard (a prevista era 20/12, 19h) e publicar (Thiago).
2. Decidir se a voz fica (Antonio, Edge TTS, sem licença comercial explícita).
Para refazer: render com `core/render/video.mjs` (lemo-opuscar) em `out/mudo.mp4`, depois `bash finaliza.sh`.
