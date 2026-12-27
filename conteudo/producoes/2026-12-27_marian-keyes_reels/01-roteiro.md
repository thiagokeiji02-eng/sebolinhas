# Reel: A vida delas desabou. E você vai rir. (Marian Keyes)

- **Pauta:** `p-2026-12-27-carrossel-praia`, 27/12/2026 às 19h. Virou Reel a pedido do Thiago (27/12); o carrossel de base está em `../2026-12-27_marian-keyes-carrossel/`.
- **Estilo:** colagem de tecido aveludado (mesma textura do carrossel), pedido direto do Thiago para esta peça.
- **Cores:** cada história usa a paleta e as listras da capa brasileira do livro (capas enviadas pelo Thiago). O livrinho na toalha é um desenho, não a capa oficial.
- **Tela:** legenda pequena segue a fala, palavra por palavra; em tamanho grande, só os trechos dos livros.
- **Som:** narração com voz neural (Edge, Thalita e Francisca; serviço sem licença comercial explícita, igual ao vídeo de 2012). Música e efeitos originais, feitos em código.

## Narração com os tempos
- `0.1s` Largada no dia do parto.
- `1.6s` Internada, achando que é um spa.
- `3.3s` E você ainda vai rir.
- `4.9s` É que a Marian Keyes conta o pior dia da vida de uma mulher de um jeito que faz rir.
- `9.0s` Em Melancia, a Claire acabou de ter uma filha.
- `11.4s` E o marido avisa que vai embora.
- `13.2s` Ela volta pra casa dos pais com um bebê no colo e o coração partido.
- `16.9s` **(trecho, grande na tela)** Eu sabia, eu simplesmente sabia! A pessoa que escrevia os diálogos da minha vida trabalhava numa telenovela de péssima qualidade.
- `24.2s` Em Férias, a irmã dela, a Rachel, perde o emprego, o namorado e, por causa das drogas, quase a vida.
- `29.3s` A família interna a Rachel
- `30.9s` Ela acha que vai pra um spa.
- `32.7s` **(trecho, grande na tela)** Depois de pensar bem no assunto, um centro de reabilitação me pareceu uma boa ideia. Uma ótima ideia.
- `38.7s` Em Tem Alguém Aí, a Anna, outra irmã, sofre um acidente e volta pra casa dos pais toda quebrada.
- `43.8s` E o Aidan, o amor dela, não responde.
- `46.6s` **(trecho, grande na tela)** Liguei para minha mãe para agradecer por ter me dado à luz, e ela disse:
- `50.3s` **(trecho, grande na tela)** Que escolha eu tinha? Você estava lá dentro, de que outro jeito ia sair?
- `54.7s` E em Sushi, que não é das irmãs, três mulheres dão conta de tudo.
- `58.1s` Por fora.
- `59.1s` Por dentro, cada uma está desabando.
- `61.4s` **(trecho, grande na tela)** Talvez a tristeza de um divórcio não desapareça de verdade, ela percebeu. Em vez disso, é preciso incorporá-la, aprender a conviver com ela.
- `69.5s` Está tudo um caos. E mesmo assim você ri.
- `72.2s` Guarde este vídeo para o dia em que precisar rir.

## Gancho (0 a 4,6 s)
Bebê cai do céu no colo da Claire enquanto o marido foge e o chapéu fica no ar; Rachel brinda no "spa", a placa cai e aparece "clínica"; as três debaixo de chuva caem na risada.

## Legenda do post
Tem livro que faz companhia num dia ruim. Os da Marian Keyes ainda fazem rir no meio dele.

Claire é deixada no dia em que a filha nasce. Rachel vai parar numa clínica achando que é um spa. Anna volta para a casa dos pais em pedaços, à espera de uma resposta que não chega. As três são irmãs, e nenhuma perde o humor.

Guarde este vídeo para o dia em que precisar rir.

Páginas de livro (foto editada): Wystan, via Flickr, CC BY 2.0

#sebolinhas #mariankeyes #irmaswalsh #dicadelivro #leiturasdeferias

## Trechos
Os mesmos do carrossel; origem de cada um em `../2026-12-27_marian-keyes-carrossel/01-copy.md`. Nenhum foi conferido no livro impresso. Os de Tem Alguém Aí? e Sushi são tradução nossa.

## Como refazer
Na pasta `cena/`: `python3 voz.py <pasta>` (copie o `voz.json` gerado para cá), `python3 trilha.py <pasta> som.wav`, `node render.cjs <quadros>` (capa: `node render.cjs <quadros> -1`) e junte com ffmpeg a 24 fps. O MP4 não vai para o GitHub.
