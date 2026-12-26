# Diário de uma Paixão: o livro faz sentir mais

Vídeo 9:16 · 57 s · Reels e TikTok · 26/12/2026 às 19h · **aprovado pelo Thiago em 25/12/2026, versão com a trilha**. Feito por Claude Code (nuvem).

**Mudança pedida pelo Thiago (25/12/2026):** sai a comparação de dois livros. Fica só Diário de uma Paixão, com a abertura sobre o vídeo dele e, no resto, só informações e curiosidades do livro, contadas como uma narração contínua.
**Estilo:** livro pop-up em papel liso, na paleta enviada por ele, sem estampas. Exceção à silhueta da Regra 10, só para este vídeo.

| Tempo | Cena | Na tela |
|---|---|---|
| 0 a 4,5 s | Cena do beijo na chuva, do filme, em película (trecho enviado pelo Thiago, sem o som original) | Você se emocionou com esse filme? |
| 4,5 a 8,6 s | O livro cai e vira enchente | O livro te fará sentir muito mais. |
| 8,6 a 12,7 s | Noah idoso ao lado de uma mulher | Todo dia, um homem de 80 anos se senta ao lado de uma mulher. |
| 12,7 a 16,8 s | Corações sobem do caderno | Abre um caderno e lê para ela uma história de amor. |
| 16,8 a 20,9 s | A casa | É sobre um rapaz que nunca esqueceu um amor de verão. |
| 20,9 a 25 s | O jornal aparece | Quase 14 anos depois, ela vê uma notícia dele no jornal. |
| 25 a 29,1 s | Vestido de noiva, calendário e mala | Só que faltam três semanas para o casamento dela. |
| 29,1 a 33,2 s | Tempestade na canoa | Mesmo assim, ela vai. E a chuva alcança os dois. |
| 33,2 a 37,3 s | Os dois perto do fogo | Mas o beijo só acontece depois, perto da lareira. |
| 37,3 a 41,4 s | De volta à leitura | A leitura termina. Amanhã, ele vai começar de novo. |
| 41,4 a 45,5 s | Quarto à noite, com poemas | E, enquanto ela dorme, deixa um poema no travesseiro. |
| 45,5 a 49,6 s | Avós e noivos, em foto de álbum | Na vida real · A inspiração foi um casal real, mais de 60 anos juntos. |
| 49,6 a 53,7 s | Livro e lenços | Quem é ela? O livro te conta. |
| 53,7 a 57,2 s | Fechamento | Você já leu o livro? Comenta aqui. |

**Legenda:** Todo dia, ele senta ao lado dela, abre um caderno e lê a mesma história de amor. Quem é ela? Se o filme já te emocionou, espere até ler o livro. Você já leu Diário de uma Paixão?

**Fatos e fontes (lidos pelo resumo da busca; os sites não abrem nesta nuvem):**
- Noah aos 80 lendo para uma mulher; casa comprada e reformada por quase um ano; notícia no jornal; casamento em três semanas; quase 14 anos: LitCharts e SuperSummary, The Notebook.
- Tempestade no passeio de canoa e beijo só depois, em casa, perto do fogo (no filme, o beijo é na chuva): apontado pelo Thiago e conferido no LitCharts, cap. 7.
- Poemas no travesseiro e nos bolsos: SuperSummary, caps. 11 e 12.
- Avós da esposa, visita dos noivos: nicholassparks.com/work/the-notebook. Só partes da história entraram no livro.
- Escrito aos 28 anos, em seis meses, à noite e num dia do fim de semana; 56 semanas na lista do New York Times: nicholassparks.com, "The Notebook Writing Notes", e Wikipedia.
- Deixado de fora por ser spoiler: por que Noah lê para ela.

**Direitos:** os 4 primeiros segundos são do filme, a pedido do Thiago, avisado de que a rede pode bloquear. O trecho não está no repositório, que é público.

**Arte e som:** fora a abertura, cenas desenhadas em código; capa do livro ilustrada (não é a edição real). Trilha: Gymnopédie nº 1, de Erik Satie (1888, domínio público), arranjo próprio.

**Gerar de novo (o MP4 não vai para o Git), dentro desta pasta:**
1. `CLIPE=<pasta com os quadros do trecho> CENA=diario.js QUADROS=1372 node cena/render-popup.cjs <pasta>` (sem `CLIPE`, a abertura usa a televisão desenhada; com `capa` no fim, gera só a capa)
2. `python3 cena/trilha-diario.py trilha.wav`
3. `ffmpeg -framerate 24 -i <pasta>/%04d.jpg -i trilha.wav -af loudnorm=I=-14.6:TP=-1.5:LRA=9,aresample=48000 -r 30 -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest midia/diario-de-uma-paixao.mp4`

**Versões anteriores, fora de uso:** papel recortado (`cena/cena.js`, `cena/trilha.py`, `midia/capa-reel.jpg`) e pop-up com dois livros (`cena/popup.js`, `cena/trilha-popup.py`, `midia/capa-reel-popup.jpg`). `trilha-diario.py` usa os instrumentos de `trilha.py`; não apague.
