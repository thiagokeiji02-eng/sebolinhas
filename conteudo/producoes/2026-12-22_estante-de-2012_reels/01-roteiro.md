# Roteiro: Estante de 2012

- **Postagem:** `p-2026-12-22-nostalgia-2012` · terça, 22/12/2026, 19h · Reels e TikTok
- **Status:** v3 entregue em 21/12: **Sussurro saiu, a pedido do Thiago** (agora são cinco livros), braço extra corrigido na cena da Academia e resposta com uma capa simples feita em código, com o título dentro. 67,4 s, -13,9 LUFS, layout fixo 9:16, render na RTX com NVENC. Arquivo em `Videos\Estudio\02_finalizados\2026-12-22_sebolinhas-estante-2012_silhueta-v3\` e folha em `midia/folha-v3.jpg`. Aguardando a aprovação final.
- **v4 entregue em 22/12:** gancho A (as sombras saem do livro) com letreiro grande no estilo do Percy, margens laterais de cerca de 135 px, e abertura corrigida (fio solto e livro). 66,9 s, -13,9 LUFS, render na RTX. Arquivo em `Videos\Estudio\02_finalizados\2026-12-22_sebolinhas-estante-2012_silhueta-v4\` e folha em `midia/folha-v4.jpg`. **Aprovada pelo Thiago em 22/12**; falta publicar.
- **Formato:** 9:16, 1080×1920, 30 fps, cerca de 78 s (cada rodada: pista de 4 a 5 s + 3 s de cronômetro + 2 s de resposta)
- **Ideia (pedido do Thiago, 21/12):** um **jogo de adivinhação** em seis rodadas. Em cada uma: a pista, o cronômetro de 3 s com tique-taque e, **logo em seguida, a resposta** ("Se você falou Crepúsculo, acertou!"). Depois da sexta, a pergunta "E aí, quantos livros você acertou?" e o fechamento no sebo.
- **Livros:** `L028` Crepúsculo · `L033` Fallen · `L037` Para Sempre · `L047` Academia de Vampiros · `L046` 16 Luas

## Narração

> Em 2012, um desses livros tirou o seu sono. Tenta adivinhar os cinco!
>
> Uma cidade sempre nublada. E uma família que some quando faz sol.
> *(cronômetro: 3 s de tique-taque)*
> Se você falou Crepúsculo, acertou!
>
> Um reformatório cheio de sombras. E um garoto que ela jura já conhecer.
> *(cronômetro)*
> Se você falou Fallen, acertou!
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

## Gancho novo (v4): três opções (escolhida: A)

Troca só os primeiros 5 s (trechos 1 e 2). Da primeira pista em diante, nada muda.

### A · As sombras saem do livro (recomendada)
> Em 2012, um desses livros tirou o seu sono. Tenta adivinhar os cinco!

| Tempo | Fala | O que aparece | Som |
|---|---|---|---|
| 0,0–0,4 s | (nada) | Quarto quase preto. O livro se abre e um clarão ilumina o rosto dela em silhueta | Impacto grave e página virando |
| 0,4–2,0 s | Em 2012, um desses livros | A luz do livro joga sombras gigantes na parede (árvores, um portão, uma torre), crescendo na direção da câmera; "2012" acende na janela | Sopro subindo |
| 2,0–3,2 s | tirou o seu sono. | As sombras tomam a parede inteira e o relógio da mesinha marca 03:12 | Corte seco para silêncio |
| 3,2–5,0 s | Tenta adivinhar os cinco! | As sombras voltam de uma vez para a prateleira e acendem as cinco lombadas, uma por batida | Cinco batidas e entra a música |

**Lettering (pedido do Thiago, 22/12):** no gancho, a fala vira letreiro grande em Fraunces, como na abertura do Percy. As palavras já aparecem apagadas na parede e acendem uma a uma com a voz. Tela 1: "EM 2012, / UM DESSES LIVROS / TIROU O SEU / SONO". Tela 2: "TENTA / ADIVINHAR / OS CINCO!". Sem a legenda pequena nesses 5 s; ela volta na primeira pista. Quadros em `midia/previa/gancho-lettering.jpg` (aprovado em 22/12, com margens laterais maiores).

### B · Desafio direto
> Aposto que você não acerta os cinco. Todos são de 2012!

Cinco lombadas sem título caem uma a uma na frente da câmera, com um baque cada, e param em pé com um "?" aceso. O cronômetro dá uma volta rápida e tudo recua para a prateleira do quarto.

### C · Voltando no tempo
> Volta comigo para 2012. Qual livro estava na sua cama?

A mulher adulta, de costas no sebo, toca uma lombada. Os anos correm para trás (2026 a 2012), as estantes viram as paredes do quarto e ela volta a ser a garota lendo na cama. Conversa com o final ("Você cresceu").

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
- [ ] Confirmar no Dashboard que os 5 livros continuam disponíveis (última leitura: 17/12)
- [ ] Checar as pistas com os exemplares, para nenhuma entregar o final
