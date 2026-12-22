# Roteiro: Estante de 2012

- **Postagem:** `p-2026-12-22-nostalgia-2012` · terça, 22/12/2026, 19h · Reels e TikTok
- **Status:** v2 aprovada no roteiro e entregue em 21/12: 77,8 s, -13,9 LUFS, já no layout fixo 9:16 (Regra 10), render na RTX com NVENC. Arquivo em `Videos\Estudio\02_finalizados\2026-12-22_sebolinhas-estante-2012_silhueta-v2\` (cópia local em `midia/`, fora do git) e folha em `midia/folha-v2.jpg`. Aguardando a aprovação final do Thiago.
- **Formato:** 9:16, 1080×1920, 30 fps, cerca de 78 s (cada rodada: pista de 4 a 5 s + 3 s de cronômetro + 2 s de resposta)
- **Ideia (pedido do Thiago, 21/12):** um **jogo de adivinhação** em seis rodadas. Em cada uma: a pista, o cronômetro de 3 s com tique-taque e, **logo em seguida, a resposta** ("Se você falou Crepúsculo, acertou!"). Depois da sexta, a pergunta "E aí, quantos livros você acertou?" e o fechamento no sebo.
- **Livros:** `L028` Crepúsculo · `L033` Fallen · `L111` Sussurro · `L037` Para Sempre · `L047` Academia de Vampiros · `L046` 16 Luas

## Narração

> Se você foi adolescente em 2012, essa estante é sua. Tenta adivinhar os seis!
>
> Uma cidade sempre nublada. E uma família que some quando faz sol.
> *(cronômetro: 3 s de tique-taque)*
> Se você falou Crepúsculo, acertou!
>
> Um reformatório cheio de sombras. E um garoto que ela jura já conhecer.
> *(cronômetro)*
> Se você falou Fallen, acertou!
>
> Uma dupla nova na aula de biologia. E ele sabe coisas demais sobre ela.
> *(cronômetro)*
> Se você falou Sussurro, acertou!
>
> Ela ouve o pensamento de todo mundo. Menos o dele.
> *(cronômetro)*
> Se você falou Para Sempre, acertou!
>
> Uma escola escondida nas montanhas. E uma garota treinada para proteger a melhor amiga.
> *(cronômetro)*
> Se você falou Academia de Vampiros, acertou!
>
> Uma garota que, aos dezesseis anos, vai ser escolhida pela luz ou pelas trevas.
> *(cronômetro)*
> Se você falou Dezesseis Luas, acertou!
>
> E aí, quantos livros você acertou?
>
> Você cresceu. Mas eles continuam aqui, no nosso sebo!

## O jogo na tela

- **Placar:** um cartão no alto, a cerca de 320 px do topo (abaixo da barra do Reels), com **"LIVRO 1/6"** e seis bolinhas embaixo. A cada pista o número sobe e uma bolinha acende em verde broto. O cartão é tinta translúcido com DM Sans gelo, como o selo "ADIVINHE A SAGA" da capa do Percy.
- **Cronômetro de resposta:** assim que a pista termina, um cronômetro circular de **3 s** aparece ao lado do placar e gira esvaziando (3, 2, 1), com **tique-taque rápido** (mais rápido no último segundo). A cena continua viva por trás, sem fala.
- **Resposta na hora:** no zero, toca um "plim" e entra a resposta. Uma lombada com o título e a cor do livro sobe até o centro da cena, com um "certo" em verde e o som de acerto, enquanto a voz diz "Se você falou …, acertou!". A bolinha da rodada no placar acende.
- **Virada de rodada:** com a resposta dita, o número do placar desliza para o seguinte (2/6, 3/6…) e a cena troca (cerca de 0,3 s).
- **Fim do jogo:** depois da sexta resposta, o placar vai para o centro com as seis bolinhas acesas e as seis lombadas lado a lado embaixo, e a voz pergunta quantos a pessoa acertou.

## Storyboard (2.5D em código, silhuetas com contorno de luz)

| # | Tempo | Fala | O que aparece | Momento-chave | Luz |
|---|---|---|---|---|---|
| 1 | 0–6 s | Se você foi adolescente em 2012… | Quarto à noite: garota lendo na cama, celular de flip, fones com fio e seis livros na prateleira | "2012" acende grande na janela; em "os seis", as lombadas brilham sem título | Lilás |
| 2 · 1/6 | 6–16 s | Uma cidade sempre nublada… → Se você falou Crepúsculo, acertou! | Floresta de pinheiros com chuva; cinco silhuetas entre as árvores | Em "faz sol", um raio corta a neblina e elas somem. Resposta: lombada cinza-prata "Crepúsculo" | Verde-azulado |
| 3 · 2/6 | 16–26 s | Um reformatório cheio de sombras… → Fallen | Portão de ferro e prédio antigo; ela de um lado, ele do outro | Em "já conhecer", as sombras dos dois se tocam. Resposta: lombada lilás "Fallen" | Violeta |
| 4 · 3/6 | 26–36 s | Uma dupla nova na aula… → Sussurro | Bancada de laboratório, dois de costas na contraluz da janela | Em "demais", a sombra dele na parede ganha asas e uma pena cai. Resposta: lombada azul "Sussurro" | Azul frio |
| 5 · 4/6 | 36–45 s | Ela ouve o pensamento… → Para Sempre | Corredor cheio de silhuetas, com ondas de luz saindo das cabeças | Em "menos o dele", tudo se apaga e só ele fica, com uma tulipa vermelha. Resposta: lombada vermelha "Para Sempre" | Vermelho |
| 6 · 5/6 | 45–56 s | Uma escola escondida nas montanhas… → Academia de Vampiros | Internato de pedra entre montanhas nevadas; duas garotas no pátio | Em "proteger a melhor amiga", a da frente abre o braço e uma estaca de prata brilha. Resposta: lombada branca "Academia de Vampiros" | Branco-neve e carmim |
| 7 · 6/6 | 56–66 s | Uma garota que, aos dezesseis… → Dezesseis Luas | Casarão sulista, árvores com musgo e uma lua enorme; ela no centro | Em "luz ou trevas", a lua se divide ao meio. Resposta: lombada dourada "16 Luas" | Dourado e azul |
| 8 | 66–70 s | E aí, quantos livros você acertou? | Placar no centro com as seis bolinhas acesas e as seis lombadas lado a lado | A música para por 1 s depois da pergunta | Preto e verde broto |
| 9 | 70–78 s | Você cresceu. Mas eles continuam aqui… | A câmera recua: o quarto virou o sebo, e a garota, já adulta, está diante da mesma estante | Ela pega um livro; entram logo, @sebolinhas_ e "os seis estão no site" | Quente, depois gelo |

**Lombadas:** desenhadas em código, com título e cor próprios. Não copiam as capas das editoras e não usam imagem de IA.

## Legendas, voz e som
- **Legendas:** até 3 palavras por vez, a 64% da altura, com a palavra-chave em verde. Nas respostas, a legenda mostra a frase e o título fica em verde. A legenda fica a 64% da altura e o placar no alto: os dois nunca se cruzam.
- **Voz:** Edge `pt-BR-AntonioNeural`, mais rápida e aguda que a do Percy (+12 a +18% e +3 a +8 Hz), escolha do Thiago em 21/12 porque a chave da ElevenLabs (Maven) está vazia neste PC. Sem licença comercial explícita. Prévia em `midia/voz-previa.mp3`.
- **Trilha:** original, com clima de pop eletrônico de 2012 (sintetizador e bateria leve). Não usa música famosa da época, que tem direitos autorais. Na v1 foi usada "Upbeat Happy Corporate" (kornevmusic, Pixabay). Fica mais baixa durante o cronômetro, para o tique-taque aparecer, e para por 1 s depois da pergunta final.
- **Efeitos:** chuva, portão, giz, vozes abafadas, vento na neve e grilos. Do jogo: tique-taque rápido em cada cronômetro (mais rápido no último segundo), um "plim" no zero e um som de acerto em cada resposta.

## Publicação
- **Legenda:** a do Dashboard, com uma pergunta para puxar comentários: "Quantos você acertou? Conta aqui nos comentários."
- **Capa do Reels:** cena 1, com o texto "Você foi adolescente em 2012?"
- **Stories:** enquete "Time Edward ou Time Jacob?", já prevista no Dashboard.

## Antes de publicar
- [ ] Confirmar no Dashboard que os 6 livros continuam disponíveis (última leitura: 17/12)
- [ ] Checar as pistas com os exemplares, para nenhuma entregar o final
