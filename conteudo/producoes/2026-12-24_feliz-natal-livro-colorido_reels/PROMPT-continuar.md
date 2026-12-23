# Prompt para continuar o vídeo de Natal em outro computador

Deixado em 22/12/2026 pelo Claude Code (PC Esposa), a pedido do Thiago, para ele puxar do GitHub e continuar em outro PC (de preferência o PC Thiago, que tem placa NVIDIA e o estúdio de render).

## Antes de colar o prompt

1. No outro PC, na pasta do projeto: `git pull --rebase`.
2. Abrir o Claude Code nessa pasta e colar o prompt abaixo.

## Prompt (copiar tudo)

```text
Leia o AGENTS.md (principalmente as Regras 4, 10 e 11) e o docs/STATUS.md. Faça git pull --rebase.

Vou continuar aqui o vídeo de Natal de 24/12, "Feliz Natal: o presente que coloriu o mundo", que o Claude Code do PC Esposa começou. Assuma a pauta: marque [~] com o seu agente e computador no docs/STATUS.md e na seção "Em andamento agora" de conteudo/LISTA-CONTEUDO.md, e envie ao GitHub antes de mexer em qualquer outro arquivo.

Tudo está em conteudo/producoes/2026-12-24_feliz-natal-livro-colorido_reels/:
- 01-roteiro.md: roteiro aprovado por mim (cenas, textos, legenda, stories).
- 02-video-e-animacoes.md: como a cena foi feita e os próximos passos.
- cena/natal.html: a animação inteira em canvas 1080x1920; draw(t) desenha qualquer instante (abra com #t=11.5; &guia mostra as faixas do layout).
- cena/previa.mjs: gera quadros de prévia e a folha (Chrome sem janela + sharp).
- midia/previa/folha.jpg e t*.png: a prévia em 6 quadros, já com as cores de Natal vivas que eu pedi.

Etapa atual: a prévia está esperando a minha aprovação do visual. Me mostre a folha midia/previa/folha.jpg e espere o meu ok (ou ajuste só o quadro que eu apontar). Depois do ok:
1. Render completo, 30 fps, 30 s, 1080x1920, na GPU: capture draw(t) quadro a quadro (t = n/30) e monte o MP4 (pode usar o mesmo motor de render dos vídeos em silhueta do Percy e da Estante de 2012, ou capturar com o Chrome e montar com FFmpeg h264_nvenc). Revise pela folha de quadros e me mostre.
2. Som: trilha instrumental de Natal com licença livre (sem voz) e efeitos de gravações reais (vento abafado no começo, papel rasgando em 6 a 7 s, sinos quando a cor entra em 9 s, página virando no fechamento), escolhidos e conferidos com o earshot; a trilha termina no final de verdade dela sobre o fechamento; -14 LUFS, true peak -1,5 dB.
3. Entrega: MP4 H.264 + AAC, folha de quadros e _CREDITOS.txt (trilha e efeitos com licença). Pela Regra 11, nada vai ao ar sem o meu ok: na LISTA-CONTEUDO.md deixe a pauta [~] "aguardando aprovação do Thiago".
Mantenha a identidade da Regra 10 (silhuetas com contorno de luz, layout fixo, sem imagem de IA). Ao terminar cada etapa, atualize docs/STATUS.md e conteudo/LISTA-CONTEUDO.md e envie ao GitHub.
```

## Referências

| O quê | Onde |
|---|---|
| Roteiro aprovado | `01-roteiro.md` (nesta pasta) |
| Como foi feito e próximos passos | `02-video-e-animacoes.md` |
| Código da animação | `cena/natal.html` |
| Gerador de prévia | `cena/previa.mjs` |
| Prévia em 6 quadros (2 s, 6,8 s, 11,5 s, 19,5 s, 25,5 s, 29 s) | `midia/previa/folha.jpg` e `midia/previa/t*.png` |
| Quadro com as faixas do layout | `midia/previa/t19_5_guia.png` |
| Proposta das pautas (com o 24/12) | `docs/proposta-pautas-pilares.md` |
| Regras de vídeo do sebo | `AGENTS.md` (Regras 10 e 11), `conteudo/PIPELINE.md` (seções 4 e 5) |
| Guia de layout 9:16 | `conteudo/biblioteca/guia-layout-9x16.jpg` |
| Estilo de referência (silhuetas do Percy) | `conteudo/producoes/2026-12-20_percy-jackson-adivinha-a-saga_reels/midia/previa-silhueta/folha.jpg` |
