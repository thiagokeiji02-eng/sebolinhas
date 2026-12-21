# Storyboard: "Adivinha a saga" em 2.5D com silhuetas

**Status (20/12/2026, Claude Code, PC Thiago):** storyboard **aprovado pelo Thiago**; 7 quadros de prévia prontos em
`midia/previa-silhueta/` (`folha.jpg` reúne todos), **aguardando a aprovação do visual**. O vídeo não foi renderizado.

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
| 1 | 0–5,7 s | Neblina azul; as palavras da pergunta acendem, garoto minúsculo ao fundo | Cada palavra acende ao ser falada; depois a câmera atravessa as letras | Prévia pronta |
| 2 | 5,7–10,5 s | Rua fria em camadas, garoto de costas | Em "extraordinária", luz dourada no fim da rua | Prévia pronta |
| 3 | 10,5–14,5 s | Colina ao pôr do sol, entram os dois amigos | Em "impossível", a neblina revela uma montanha gigante | A construir |
| 4 | 14,5–17,8 s | Salão com luz vermelha e pedestal vazio | Em "roubado", sobra só o contorno de luz do objeto | A construir |
| 5 | 17,8–24,7 s | Torre com dez janelas acesas e "10 DIAS" | As janelas se apagam; em "guerra", céu vermelho | A construir |
| 6 | 24,7–37,7 s | Estrada: enfeites, camas e parque | Cada lugar acende ao ser citado; em "nenhuma delas", olhos verdes no escuro | Prévia pronta (2 quadros) |
| 7 | 37,7–45,2 s | Corredor verde, sombras compridas dos três | Ganchos em "armadilhas"; depois, uma rede cai | A construir |
| 8 | 45,2–51,7 s | Floresta e lua: cavalo alado e fera | Em "o bem e o mal", luz âmbar contra luz azul | Prévia pronta |
| 9 | 51,7–57,1 s | Fogueira com os três | Em "perto", janela acende com um vulto | Prévia pronta |
| 10 | 57,1–65,9 s | A câmera recua: a cena estava na luz de um livro aberto | Em "destino", a luz quase some; escuro em "Já descobriu?" | A construir |
| 11 | 65,9–74 s | Jovem de costas com a espada, tridente aceso sobre o mar | Acende em "Percy Jackson"; recua até a prateleira do sebo | Prévia pronta (falta a prateleira) |
| 12 | 74–80,3 s | Arte esmaecida, logo, slogan, @sebolinhas_, "a saga inteira no site" | Acorde final sobre a logo; sem capas | A construir |

## Próximas etapas (depois do ok do visual)
1. Construir as cenas 3, 4, 5, 7, 10 e 12 e a prateleira da 11.
2. Trocar os efeitos de papel por vento, passos, zumbido de luz e mar; mixar a -14 LUFS.
3. Renderizar na RTX 4050 e conferir folha de quadros, duração, legendas e áudio.
