# Livro × filme: Diário de uma Paixão e Um Amor para Recordar

Vídeo 9:16 · 28,5 s · Reels e TikTok · 26/12/2026 às 19h · **em revisão: a versão em papel recortado não foi aprovada; o Thiago quer textura de colagem com visual próprio e vai escolher entre os dois estilos de `midia/dois-estilos-colagem.jpg`**. Feito por Claude Code (nuvem).

**Estilo:** papel recortado, o mesmo do vídeo de Natal, a pedido do Thiago (25/12/2026). É exceção à silhueta da Regra 10, só para este vídeo.
**Ideia:** no filme você vê (cinza, com tiras de película); no livro você sente (o papel rasga e entra a cor). Pilar 1 da Regra 11.

| Tempo | Cena | Na tela |
|---|---|---|
| 0 a 2,4 s | Moça chora em frente à TV | O filme te fez chorar? |
| 2,4 a 4,5 s | O livro cai no colo e a sala ganha cor | O livro faz pior. |
| 4,5 a 8,6 s | Casal na canoa, sob a chuva | Diário de uma Paixão · No filme · Você vê o beijo na chuva. |
| 8,6 a 12,7 s | A chuva vira cartas | No livro · Você sente quase 14 anos de espera. |
| 12,7 a 16,8 s | Casal vendo as estrelas | Um Amor para Recordar · No filme · Você vê o amor acontecer. |
| 16,8 a 20,9 s | Landon, já de cabelo branco, lê ao lado deles | No livro · Landon ainda sente tudo, 40 anos depois. |
| 20,9 a 25 s | A moça lendo, com lágrimas, e os dois livros | Qual te fez chorar mais? |
| 25 a 28,5 s | Fechamento | O livro é melhor que o filme? Comenta aqui. |

**Legenda:** No livro, você sente tudo por dentro dos personagens. O livro é melhor que o filme? Comenta qual te fez chorar mais.

**Fatos conferidos:** quase 14 anos sem contato no livro (SuperSummary, The Notebook); Landon narra aos 57 anos o que viveu aos 17 (trecho do livro no site do autor, nicholassparks.com).

**Arte e som:** tudo desenhado em código; capas dos livros ilustradas (não são as edições reais) e nenhuma imagem dos filmes. Trilha: Cânone em ré, de Pachelbel (domínio público), arranjo próprio; efeitos sintetizados.

**Gerar de novo (o MP4 não vai para o Git), dentro desta pasta:**
1. `CENA=$PWD/cena/cena.js SEG=28.5 node ../2026-12-24_feliz-natal-livro-colorido_reels/cena/papel/render.cjs <pasta>` (com `capa` no fim, gera só a capa)
2. `python3 cena/trilha.py trilha.wav`
3. `ffmpeg -framerate 30 -i <pasta>/%04d.jpg -i trilha.wav -af loudnorm=I=-15.1:TP=-1.5:LRA=11,aresample=48000 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t 28.5 midia/livro-x-filme-sparks.mp4`
