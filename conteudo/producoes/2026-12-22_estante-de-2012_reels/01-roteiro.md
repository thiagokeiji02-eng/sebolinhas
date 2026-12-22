# Roteiro: Estante de 2012

- **Postagem:** `p-2026-12-22-nostalgia-2012` · terça, 22/12/2026, 19h · Reels e TikTok
- **Status:** aguardando a aprovação do Thiago. Nada foi gravado nem renderizado.
- **Formato:** 9:16, 1080×1920, 30 fps, cerca de 55 s (a duração exata sai da voz)
- **Ideia (pedido do Thiago, 21/12):** um **jogo de adivinhação**. Cada pista é uma rodada, com o placar **1/6 … 6/6** no alto da tela. No fim vem a pergunta "E aí, quantos livros você acertou?" e depois o **gabarito**, antes do fechamento no sebo.
- **Livros:** `L028` Crepúsculo · `L033` Fallen · `L111` Sussurro · `L037` Para Sempre · `L047` Academia de Vampiros · `L046` 16 Luas

## Narração

> Se você foi adolescente em 2012, essa estante é sua. Tenta adivinhar os seis.
>
> Uma cidade sempre nublada. E uma família que some quando faz sol.
>
> Um reformatório cheio de sombras. E um garoto que ela jura já conhecer.
>
> Uma dupla nova na aula de biologia. E ele sabe coisas demais sobre ela.
>
> Ela ouve o pensamento de todo mundo. Menos o dele.
>
> Uma escola escondida nas montanhas. E uma garota treinada para proteger a melhor amiga.
>
> Uma garota que, aos dezesseis anos, vai ser escolhida pela luz ou pelas trevas.
>
> E aí, quantos livros você acertou?
>
> Gabarito: Crepúsculo. Fallen. Sussurro. Para Sempre. Academia de Vampiros. Dezesseis Luas.
>
> Você cresceu. Mas eles continuam aqui, no nosso sebo.

## O jogo na tela

- **Placar:** um cartão no alto, a cerca de 320 px do topo (abaixo da barra do Reels), com **"LIVRO 1/6"** e seis bolinhas embaixo. A cada pista o número sobe e uma bolinha acende em verde broto. O cartão é tinta translúcido com DM Sans gelo, como o selo "ADIVINHE A SAGA" da capa do Percy.
- **Virada de rodada:** em cada troca de pista, o número desliza para cima e entra o seguinte (2/6, 3/6…), com um "plim" curto e uma transição rápida de cena (cerca de 0,3 s).
- **Tempo para pensar:** depois de cada pista fica cerca de 1 s de cena sem fala, com uma barrinha de tempo esvaziando sob o placar, para a pessoa chutar antes da próxima.
- **Gabarito:** no fim, um quadro de respostas com as seis linhas numeradas. Cada título acende com um "certo" na hora em que a voz fala, enquanto a lombada correspondente brilha na prateleira.

## Storyboard (2.5D em código, silhuetas com contorno de luz)

| # | Tempo | Fala | O que aparece | Momento-chave | Luz |
|---|---|---|---|---|---|
| 1 | 0–6 s | Se você foi adolescente em 2012… | Quarto à noite: garota lendo na cama, celular de flip, fones com fio e seis livros na prateleira | "2012" acende grande na janela; em "os seis", as lombadas brilham sem título | Lilás |
| 2 · 1/6 | 6–11 s | Uma cidade sempre nublada… | Floresta de pinheiros com chuva; cinco silhuetas entre as árvores | Em "faz sol", um raio corta a neblina e elas somem | Verde-azulado |
| 3 · 2/6 | 11–16 s | Um reformatório cheio de sombras… | Portão de ferro e prédio antigo; ela de um lado, ele do outro | Em "já conhecer", as sombras dos dois se tocam antes deles | Violeta |
| 4 · 3/6 | 16–21 s | Uma dupla nova na aula… | Bancada de laboratório, dois de costas na contraluz da janela | Em "demais", a sombra dele na parede tem asas e uma pena cai | Azul frio |
| 5 · 4/6 | 21–25 s | Ela ouve o pensamento… | Corredor cheio de silhuetas, com ondas de luz saindo das cabeças | Em "menos o dele", tudo se apaga e só ele fica sem onda, com uma tulipa vermelha | Vermelho |
| 6 · 5/6 | 25–30 s | Uma escola escondida nas montanhas… | Internato de pedra entre montanhas nevadas; duas garotas no pátio, uma um passo à frente da outra | Em "proteger a melhor amiga", a da frente abre o braço diante da amiga e uma estaca de prata brilha na mão dela | Branco-neve e carmim |
| 7 · 6/6 | 30–36 s | Uma garota que, aos dezesseis… | Casarão sulista, árvores com musgo e uma lua enorme; ela no centro | Em "luz ou trevas", a lua se divide em metade clara, metade escura | Dourado e azul |
| 8 | 36–40 s | E aí, quantos livros você acertou? | O placar cresce até o centro, com as seis bolinhas acesas, e a pergunta logo embaixo | A música para; um contador de 3 s gira em volta do placar | Preto e verde broto |
| 9 | 40–48 s | Gabarito: Crepúsculo. Fallen… | Quadro de respostas numerado (1 a 6) sobre a prateleira do quarto | Cada linha acende com um "certo" e a lombada brilha junto | Uma cor por livro |
| 10 | 48–55 s | Você cresceu. Mas eles continuam aqui… | A câmera recua: o quarto virou o sebo, e a garota, já adulta, está diante da mesma estante | Ela pega um livro; entram logo, @sebolinhas_ e "os seis estão no site" | Quente, depois gelo |

**Lombadas:** desenhadas em código, com título e cor próprios. Não copiam as capas das editoras e não usam imagem de IA.

## Legendas, voz e som
- **Legendas:** até 3 palavras por vez, a 64% da altura, com a palavra-chave em verde. Na cena 9, o quadro de respostas já mostra os títulos, então não há legenda. A legenda fica a 64% da altura e o placar no alto: os dois nunca se cruzam.
- **Voz:** Maven (ElevenLabs), a oficial do `PIPELINE.md`.
- **Trilha:** original, com clima de pop eletrônico de 2012 (sintetizador e bateria leve). Não usa música famosa da época, que tem direitos autorais. Tem um pulso de "relógio" leve durante as rodadas, para na pergunta da cena 8 e volta aberta no gabarito.
- **Efeitos:** chuva, portão, giz, vozes abafadas, vento na neve e grilos. Do jogo: um "plim" a cada rodada, um tique no contador e um acerto por resposta do gabarito.

## Publicação
- **Legenda:** a do Dashboard, com uma pergunta para puxar comentários: "Quantos você acertou? Conta aqui nos comentários."
- **Capa do Reels:** cena 1, com o texto "Você foi adolescente em 2012?"
- **Stories:** enquete "Time Edward ou Time Jacob?", já prevista no Dashboard.

## Antes de publicar
- [ ] Confirmar no Dashboard que os 6 livros continuam disponíveis (última leitura: 17/12)
- [ ] Checar as pistas com os exemplares, para nenhuma entregar o final
