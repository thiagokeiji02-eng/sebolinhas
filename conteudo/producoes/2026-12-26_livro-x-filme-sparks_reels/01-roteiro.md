# Diário de uma Paixão: o livro faz sentir mais

Vídeo 9:16 · 51 s · Reels e TikTok · 26/12/2026 às 19h · **em andamento: falta o vídeo que o Thiago vai mandar para a abertura; depois, aprovação dele**. Feito por Claude Code (nuvem).

**Mudança pedida pelo Thiago (25/12/2026):** sai a comparação de dois livros. Fica só Diário de uma Paixão, com a abertura sobre o vídeo dele e, no resto, só informações e curiosidades do livro.
**Estilo:** livro pop-up em papel liso, na paleta enviada por ele, sem estampas. Exceção à silhueta da Regra 10, só para este vídeo.

| Tempo | Cena | Na tela |
|---|---|---|
| 0 a 4,5 s | **Vídeo do Thiago** (na prévia, uma televisão desenhada) | Você se emocionou com esse filme? |
| 4,5 a 8,6 s | O livro cai e vira enchente | O livro te fará sentir muito mais. |
| 8,6 a 12,7 s | Noah idoso lê para uma mulher | No livro · O livro começa com Noah aos 80, lendo para alguém. |
| 12,7 a 16,8 s | Casa reformada e jornal | Ele reforma uma casa velha. Allie vê a notícia no jornal. |
| 16,8 a 20,9 s | Vestido de noiva, calendário e mala | E vai atrás dele, a três semanas de se casar. |
| 20,9 a 25 s | O beijo na chuva | São quase 14 anos de espera até este reencontro. |
| 25 a 29,1 s | Quarto com bilhetes | E Noah esconde poemas no travesseiro dela. |
| 29,1 a 35,2 s | Avós e noivos | Na vida real · Os avós da noiva não puderam ir ao casamento do autor. Os noivos foram até eles e ouviram esta história. |
| 35,2 a 43,4 s | O autor à noite; os livros se empilham | O autor escreveu aos 28, à noite, depois do trabalho. E ficou 56 semanas entre os mais vendidos dos EUA. |
| 43,4 a 51 s | Livro, lenços e fechamento | Já separa os lencinhos. · Você já leu o livro? Comenta aqui. |

**Legenda:** Se o filme já te emocionou, espere até ler o livro. São quase 14 anos de espera, poemas escondidos e uma história que nasceu de um casal de verdade: os avós da esposa do autor. Você já leu Diário de uma Paixão?

**Fatos e fontes (lidos pelo resumo da busca; os sites não abrem nesta nuvem):**
- Noah aos 80 lendo para uma mulher; casa comprada e reformada por quase um ano; notícia no jornal; casamento em três semanas; quase 14 anos: LitCharts e SuperSummary, The Notebook.
- Poemas no travesseiro e nos bolsos: SuperSummary, caps. 11 e 12.
- Avós da esposa, visita dos noivos: nicholassparks.com/work/the-notebook. Só partes da história entraram no livro.
- Escrito aos 28 anos, em seis meses, à noite e num dia do fim de semana; 56 semanas na lista do New York Times: nicholassparks.com, "The Notebook Writing Notes", e Wikipedia.
- Deixado de fora por ser spoiler: por que Noah lê para ela.

**Arte e som:** cenas desenhadas em código; capa do livro ilustrada (não é a edição real). Trilha: Gymnopédie nº 1, de Erik Satie (1888, domínio público), arranjo próprio.

**Gerar de novo (o MP4 não vai para o Git), dentro desta pasta:**
1. `CENA=diario.js node cena/render-popup.cjs <pasta>` (com `capa` no fim, gera só a capa)
2. `python3 cena/trilha-diario.py trilha.wav`
3. `ffmpeg -framerate 24 -i <pasta>/%04d.jpg -i trilha.wav -af loudnorm=I=-14.6:TP=-1.5:LRA=9,aresample=48000 -r 30 -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest midia/diario-de-uma-paixao_previa.mp4`

**Versões anteriores, fora de uso:** papel recortado (`cena/cena.js`, `cena/trilha.py`, `midia/capa-reel.jpg`) e pop-up com dois livros (`cena/popup.js`, `cena/trilha-popup.py`, `midia/capa-reel-popup.jpg`). `trilha-diario.py` usa os instrumentos de `trilha.py`; não apague.
