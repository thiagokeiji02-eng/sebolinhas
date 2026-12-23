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
