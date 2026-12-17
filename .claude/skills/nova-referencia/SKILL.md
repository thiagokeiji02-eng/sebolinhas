---
name: nova-referencia
description: Adiciona um vídeo de referência de estilo ao estúdio (link do Instagram/TikTok/YouTube ou arquivo), com download, transcrição, folha de quadros e descrição do estilo. Use quando o Thiago mandar um link de reels e disser "salva como referência", "quero esse estilo", "adiciona nas referências".
---

# Nova referência

> **Pasta base:** todos os caminhos e scripts abaixo (`_scripts\`, `0X_...`, `PROCESSO.md`) ficam em `C:\Users\thiag\Videos\Estudio`. Se a sessão estiver em outro projeto, use os caminhos completos a partir dessa pasta (e leia o `CLAUDE.md` dela antes).

1. Rode `_scripts\adicionar-referencia.ps1 "<link ou arquivo>"` (com `-Nome perfil_assunto` se for arquivo). Se o Instagram pedir login, tente de novo com `yt-dlp --cookies-from-browser chrome` e avise. **Threads** (`threads.com/share/...`): o yt-dlp não lê. Resolva o link (`curl -sIL`), abra o post no navegador do app, pegue `document.querySelector('video').currentSrc`, baixe com `curl` para `00_entrada\perfil_codigo.mp4` e rode o script com o arquivo e `-Nome perfil_codigo`.
2. Olhe a folha de quadros em `03_referencias\_frames\<nome>_sheet.jpg` e leia a transcrição em `03_referencias\_transcricoes\<nome>.txt`.
2b. Se o post mostrar **antes e depois** (bruto e editado lado a lado), descreva só o editado e gere uma folha recortada do card editado (`ffmpeg ... -vf "fps=24/DUR,crop=W:H:X:Y,scale=258:-2,tile=6x4"` em `_frames/<nome>_editado_sheet.jpg`).
3. Acrescente uma seção numerada em `03_referencias\LEIA-ME_referencias.md`, no mesmo formato das outras: `## N. @perfil: "assunto" (duração, formato)`, depois **Estilo de edição** (fundo, tipografia, cards, legenda, cores em hex quando der), **Ritmo** e **Mencionados** (ferramentas citadas).
3b. Encaixe o @ numa família do `GUIA_DE_ESTILOS.md` (ou crie uma família nova): acrescente as palavras-gatilho no índice rápido, a referência na família e a linha no índice por criador.
4. Atualize a lista de perfis do campo "Referência de estilo" em `03_referencias\PROMPT_BASE_video.md`.
5. Responda com o nome da referência e duas linhas sobre o estilo.
