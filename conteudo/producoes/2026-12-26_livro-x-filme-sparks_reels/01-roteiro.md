# Livro × filme: Diário de uma Paixão e Um Amor para Recordar

Vídeo 9:16 · 51 s · Reels e TikTok · 26/12/2026 às 19h · **aguardando aprovação do Thiago**. Feito por Claude Code (nuvem).

**Estilo:** livro pop-up em colagem de papel liso, na paleta enviada pelo Thiago (marrom, petróleo, azul-céu, oliva-claro, cinza-gelo). Sem estampas nem trama de tecido, a pedido dele. É exceção à silhueta da Regra 10, só para este vídeo.
**Ideia:** no filme, uma foto plana e sem cor; no livro, a cena se levanta das páginas; na vida real, um álbum de fotos. Pilar 1 da Regra 11.

| Tempo | Cena | Na tela |
|---|---|---|
| 0 a 2,4 s | A televisão chora | O filme te fez chorar? |
| 2,4 a 4,5 s | O livro cai em cima e vira enchente | O livro faz pior. |
| 4,5 a 8,6 s | O beijo na chuva, em película | No filme · Você vê o beijo na chuva. |
| 8,6 a 12,7 s | O beijo se levanta do livro, com lago e chuva | No livro · Você sente quase 14 anos de espera. |
| 12,7 a 16,8 s | Quarto com bilhetes no travesseiro e no casaco | No livro · E Noah esconde poemas no travesseiro dela. |
| 16,8 a 22,9 s | Avós no sofá, noivos ao lado | Na vida real · Os avós da noiva não puderam ir ao casamento do autor. · Os noivos foram até eles e ouviram esta história. |
| 22,9 a 27 s | Casal e igreja à noite, em película | Um Amor para Recordar · No filme · Você vê o amor acontecer. |
| 27 a 31,1 s | A mesma cena no livro, com Landon mais velho no banco | No livro · Landon tem 57 anos e lembra de cada detalhe dos 17. |
| 31,1 a 35,2 s | Árvore de Natal e neve | No livro · Ele se apaixona na véspera de Natal, num orfanato. |
| 35,2 a 39,3 s | Landon lendo, estrelas saem do livro | No livro · E avisa: você vai sorrir. Depois, vai chorar. |
| 39,3 a 43,4 s | Dois irmãos vendo o sol | Na vida real · O autor criou Jamie pensando na irmã dele. |
| 43,4 a 47,5 s | Os dois livros e a caixa de lenços | Qual te fez chorar mais? |
| 47,5 a 51 s | A capa se fecha | O livro é melhor que o filme? Comenta aqui. |

**Legenda:** O filme mostra o beijo. O livro conta os anos de espera antes dele. Nicholas Sparks ouviu a história de Diário de uma Paixão dos avós da noiva, no dia em que foi visitá-los com ela, e criou a Jamie de Um Amor para Recordar pensando na própria irmã. Qual dos dois te fez chorar mais?

**Fatos e fontes (lidos pelo resumo da busca; os sites não abrem nesta nuvem):**
- Quase 14 anos sem contato; bilhetes e poemas debaixo do travesseiro e nos bolsos do casaco: SuperSummary e LitCharts, The Notebook.
- Avós da esposa, mais de 60 anos juntos, sem saúde para ir ao casamento; os noivos os visitaram e ouviram como eles se conheceram: nicholassparks.com/work/the-notebook. Só partes da história entraram no livro.
- Landon narra aos 57 o que viveu aos 17 e avisa que o leitor vai sorrir e depois chorar: prólogo, trecho em nicholassparks.com. A frase na tela é tradução livre.
- Ele se apaixona no orfanato, na véspera de Natal: SuperSummary, A Walk to Remember (prólogo ao cap. 5 e resumo).
- Jamie inspirada na irmã do autor: nicholassparks.com, "A Walk to Remember Writing Notes".
- Deixado de fora por ser spoiler: o que acontece com Allie e com Jamie. Número de cartas de Noah não usado porque as fontes divergem.

**Arte e som:** tudo desenhado em código; capas dos livros ilustradas (não são as edições reais) e nenhuma imagem dos filmes. Trilha: Gymnopédie nº 1, de Erik Satie (1888, domínio público), arranjo próprio; efeitos sintetizados.

**Gerar de novo (o MP4 não vai para o Git), dentro desta pasta:**
1. `node cena/render-popup.cjs <pasta>` (com `capa` no fim, gera só a capa)
2. `python3 cena/trilha-popup.py trilha.wav`
3. `ffmpeg -framerate 24 -i <pasta>/%04d.jpg -i trilha.wav -af loudnorm=I=-14.6:TP=-1.5:LRA=9,aresample=48000 -r 30 -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest midia/livro-x-filme-sparks-popup.mp4`

A primeira versão, em papel recortado, não foi aprovada: `cena/cena.js`, `cena/trilha.py`, `midia/capa-reel.jpg`, `midia/folha.jpg`.
