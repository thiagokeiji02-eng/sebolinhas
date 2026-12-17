---
name: entregar-video
description: Finaliza e entrega um vídeo do estúdio, com áudio a -14 LUFS, MP4 H.264 + AAC, nome padrão em 02_finalizados, folha de quadros e registro no PROJETO.md. Use quando um vídeo for aprovado, ou quando o Thiago disser "finaliza", "exporta", "entrega" ou "manda o final".
---

# Entregar vídeo

> **Pasta base:** todos os caminhos e scripts abaixo (`_scripts\`, `0X_...`, `PROCESSO.md`) ficam em `C:\Users\thiag\Videos\Estudio`. Se a sessão estiver em outro projeto, use os caminhos completos a partir dessa pasta (e leia o `CLAUDE.md` dela antes).

1. Confirme qual render em `01_projetos\<projeto>\saida\` é o aprovado e o nome da versão (ex.: `reels`, `intro-10s`, `v2`).
2. Rode `_scripts\finalizar.ps1 "<render>" -Projeto <slug> -Versao <versao>`.
3. Confira o relatório: resolução e fps certos para o formato, duração esperada, loudness integrado perto de -14 LUFS e pico abaixo de -1 dBTP. Abra a folha de quadros gerada e olhe se não há quadro preto, corte errado ou legenda fora da área segura.
4. Se houve sons CC BY, copie `saida\_CREDITOS.txt` para `02_finalizados\<mesmo nome do mp4>_CREDITOS.txt`.
5. No `PROJETO.md`: Status → entregue e uma linha nova em "Versões entregues" (data, arquivo, o que mudou).
6. Responda com o caminho do arquivo final, a folha de quadros e os números do relatório.
