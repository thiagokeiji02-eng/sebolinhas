# Vídeo e animações: Feliz Natal, o presente que coloriu o mundo

**Status (22/12/2026, Claude Code, PC Esposa):** prévia em 6 quadros pronta (`midia/previa/folha.jpg` e `midia/previa/t*.png`), **aguardando a aprovação do visual pelo Thiago**. Nada de vídeo renderizado ainda.

## Como é feito
- **Código:** `cena/natal.html` desenha qualquer instante do vídeo em canvas 1080×1920 (`draw(t)`, t em segundos). Abrir no navegador com `#t=11.5` mostra o instante 11,5 s; `&guia` acrescenta as faixas do layout por cima.
- **Prévia:** `node conteudo/producoes/2026-12-24_feliz-natal-livro-colorido_reels/cena/previa.mjs [tempos] [--guia]` (Chrome sem janela + sharp).
- **Mundo cinza → colorido:** a cena é sempre desenhada colorida; a composição aplica um filtro cinza e revela a versão colorida por uma máscara radial que cresce a partir do livro (9 a 14,5 s).
- **Silhuetas:** cada figura é feita de partes (círculos, elipses, "tubos"); o contorno de luz é um traço com brilho desenhado antes do preenchimento escuro, então só aparece a borda de fora.
- **Layout (Regra 10):** títulos na faixa 260–480; personagens no palco até a linha 1240; faixa da legenda e área da rede só com chão; nada importante na coluna dos botões (x > 960, abaixo de y 900). Conferido com `midia/previa/t19_5_guia.png`.
- **Criaturas:** figuras de mito e conto, sem copiar personagens de filmes ou ilustrações protegidas.

## Próximos passos
1. Aprovação do visual pelo Thiago (com notas por quadro, se houver).
2. Render completo (30 fps). **Este PC não tem placa de vídeo NVIDIA:** o render vai pela CPU.
3. Som: trilha instrumental de Natal com licença livre e efeitos de gravações reais (vento, papel, sinos, página), conferidos antes da entrega; mix em -14 LUFS.
4. Entrega: MP4 H.264 + AAC, folha de quadros e créditos; marcar a pauta na `LISTA-CONTEUDO.md` como "aguardando aprovação do Thiago" (Regra 11).

## Versão em papel recortado (24/12/2026, Claude Code (nuvem))
O Thiago viu a versão em silhuetas, pediu outro estilo de desenho e gostou do papel recortado, igual ao do carrossel de Natal. É uma exceção à silhueta da Regra 10, só neste vídeo. **Aprovado pelo Thiago em 24/12/2026.** Folha de quadros: `midia/folha-papel-recortado.jpg`.

- **Animação:** `cena/papel/cena.js` (bonecos articulados, 12 poses por segundo, como stop motion). Mesma história e mesmos textos do roteiro; a cor entra como papel rasgado e o vídeo fecha com o logo provisório.
- **Som:** `cena/papel/trilha.py`, todo sintetizado em código. "Noite Feliz" (1818) e "Jingle Bells" (1857) são de domínio público, com arranjo próprio: não há crédito a dar. Diferença do plano: os efeitos não são gravações reais.
- **Gerar de novo (o MP4 não vai para o Git), dentro de `cena/papel/`:**
  1. `node render.cjs <pasta>` gera os 900 quadros (precisa do Playwright com Chromium).
  2. `python3 trilha.py trilha.wav` gera o som (precisa do numpy).
  3. `ffmpeg -framerate 30 -i <pasta>/%04d.jpg -i trilha.wav -af loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t 30 feliz-natal.mp4`
- **Capa do Reel:** `midia/capa-reel.jpg`. Gerar de novo: `node render.cjs <pasta> capa`.
