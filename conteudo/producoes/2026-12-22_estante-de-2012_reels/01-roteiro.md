# Roteiro: Estante de 2012

- **Postagem:** `p-2026-12-22-nostalgia-2012` · terça, 22/12/2026, 19h · Reels e TikTok
- **Status:** vídeo v1 entregue em 21/12 (70,9 s, -13,9 LUFS, render na RTX 4050 com NVENC), aguardando a aprovação final do Thiago. Arquivo em `Videos\Estudio\02_finalizados\2026-12-22_sebolinhas-estante-2012_silhueta-v1.mp4` (cópia local em `midia/`, fora do git) e folha em `midia/folha-v1.jpg`. Trilha: "Upbeat Happy Corporate" (kornevmusic, Pixabay).
- **Formato:** 9:16, 1080×1920, 30 fps, cerca de 72 s (cada rodada: pista de 4 a 5 s + 3 s de cronômetro) (a duração exata sai da voz)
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
- **Virada de rodada:** no fim do cronômetro, o número desliza para cima e entra o seguinte (2/6, 3/6…), com uma transição rápida de cena (cerca de 0,3 s).
- **Cronômetro de resposta (pedido do Thiago, 21/12):** assim que a pista termina, um cronômetro circular de **3 s** aparece ao lado do placar e gira esvaziando (3, 2, 1), com **tique-taque rápido**. A cena continua viva por trás, sem fala. No zero, um "plim" curto e entra a rodada seguinte.
- **Gabarito:** no fim, um quadro de respostas com as seis linhas numeradas. Cada título acende com um "certo" na hora em que a voz fala, enquanto a lombada correspondente brilha na prateleira.

## Storyboard (2.5D em código, silhuetas com contorno de luz)

| # | Tempo | Fala | O que aparece | Momento-chave | Luz |
|---|---|---|---|---|---|
| 1 | 0–6 s | Se você foi adolescente em 2012… | Quarto à noite: garota lendo na cama, celular de flip, fones com fio e seis livros na prateleira | "2012" acende grande na janela; em "os seis", as lombadas brilham sem título | Lilás |
| 2 · 1/6 | 6–14 s | Uma cidade sempre nublada… | Floresta de pinheiros com chuva; cinco silhuetas entre as árvores | Em "faz sol", um raio corta a neblina e elas somem | Verde-azulado |
| 3 · 2/6 | 14–22 s | Um reformatório cheio de sombras… | Portão de ferro e prédio antigo; ela de um lado, ele do outro | Em "já conhecer", as sombras dos dois se tocam antes deles | Violeta |
| 4 · 3/6 | 22–30 s | Uma dupla nova na aula… | Bancada de laboratório, dois de costas na contraluz da janela | Em "demais", a sombra dele na parede tem asas e uma pena cai | Azul frio |
| 5 · 4/6 | 30–37 s | Ela ouve o pensamento… | Corredor cheio de silhuetas, com ondas de luz saindo das cabeças | Em "menos o dele", tudo se apaga e só ele fica sem onda, com uma tulipa vermelha | Vermelho |
| 6 · 5/6 | 37–45 s | Uma escola escondida nas montanhas… | Internato de pedra entre montanhas nevadas; duas garotas no pátio, uma um passo à frente da outra | Em "proteger a melhor amiga", a da frente abre o braço diante da amiga e uma estaca de prata brilha na mão dela | Branco-neve e carmim |
| 7 · 6/6 | 45–53 s | Uma garota que, aos dezesseis… | Casarão sulista, árvores com musgo e uma lua enorme; ela no centro | Em "luz ou trevas", a lua se divide em metade clara, metade escura | Dourado e azul |
| 8 | 53–57 s | E aí, quantos livros você acertou? | O placar cresce até o centro, com as seis bolinhas acesas, e a pergunta logo embaixo | A música e o tique-taque param: 1 s de silêncio antes do gabarito | Preto e verde broto |
| 9 | 57–65 s | Gabarito: Crepúsculo. Fallen… | Quadro de respostas numerado (1 a 6) sobre a prateleira do quarto | Cada linha acende com um "certo" e a lombada brilha junto | Uma cor por livro |
| 10 | 65–72 s | Você cresceu. Mas eles continuam aqui… | A câmera recua: o quarto virou o sebo, e a garota, já adulta, está diante da mesma estante | Ela pega um livro; entram logo, @sebolinhas_ e "os seis estão no site" | Quente, depois gelo |

**Lombadas:** desenhadas em código, com título e cor próprios. Não copiam as capas das editoras e não usam imagem de IA.

## Legendas, voz e som
- **Legendas:** até 3 palavras por vez, a 64% da altura, com a palavra-chave em verde. Na cena 9, o quadro de respostas já mostra os títulos, então não há legenda. A legenda fica a 64% da altura e o placar no alto: os dois nunca se cruzam.
- **Voz:** Edge `pt-BR-AntonioNeural`, mais rápida e aguda que a do Percy (+12 a +18% e +3 a +8 Hz), escolha do Thiago em 21/12 porque a chave da ElevenLabs (Maven) está vazia neste PC. Sem licença comercial explícita. Prévia em `midia/voz-previa.mp3`.
- **Trilha:** original, com clima de pop eletrônico de 2012 (sintetizador e bateria leve). Não usa música famosa da época, que tem direitos autorais. Fica mais baixa durante o cronômetro, para o tique-taque aparecer, para na pergunta da cena 8 e volta aberta no gabarito.
- **Efeitos:** chuva, portão, giz, vozes abafadas, vento na neve e grilos. Do jogo: tique-taque rápido em cada cronômetro (mais rápido no último segundo), um "plim" no zero e um acerto por resposta do gabarito.

## Publicação
- **Legenda:** a do Dashboard, com uma pergunta para puxar comentários: "Quantos você acertou? Conta aqui nos comentários."
- **Capa do Reels:** cena 1, com o texto "Você foi adolescente em 2012?"
- **Stories:** enquete "Time Edward ou Time Jacob?", já prevista no Dashboard.

## Antes de publicar
- [ ] Confirmar no Dashboard que os 6 livros continuam disponíveis (última leitura: 17/12)
- [ ] Checar as pistas com os exemplares, para nenhuma entregar o final
