---
name: novo-video
description: Começa um vídeo novo no estúdio do Thiago, da pauta à entrega, nos formatos dark (histórias e mistérios) e como funciona (explicativo). Use quando ele disser "novo vídeo", "quero fazer um vídeo", "faz um vídeo sobre…", "edita esse bruto", pedir pauta/ideias de vídeo, ou soltar arquivos em 00_entrada.
---

# Novo vídeo

> **Pasta base:** todos os caminhos e scripts abaixo (`_scripts\`, `0X_...`, `PROCESSO.md`) ficam em `C:\Users\thiag\Videos\Estudio`. Se a sessão estiver em outro projeto, use os caminhos completos a partir dessa pasta (e leia o `CLAUDE.md` dela antes).

Siga o `PROCESSO.md`. Mensagens curtas; o trabalho fica nos arquivos. **Nunca renderize nada antes da aprovação do roteiro.**

0. **Pauta (se ele não trouxe o tema).** Sugira 5 ideias no formato pedido, cada uma com o gancho dos primeiros 5 s e uma linha sobre por que prende. Espere a escolha.
1. **Briefing.** Rode `_scripts\painel.ps1`. Pergunte só o que faltar: formato (dark ou como funciona), proporção e duração (Shorts/Reels 9:16 até 60 s, ou YouTube 16:9 longo), história real ou ficção, voz. Traduza a descrição dele para uma família do `GUIA_DE_ESTILOS.md` e sugira 1 ou 2 referências (@) dessa família.
2. **Projeto.** `_scripts\novo-projeto.ps1 "<nome>" -Ferramenta <motor> -Formato "<f>" -Referencia "<@perfil>"` (+ `-PuxarEntrada` se houver brutos). Abra a folha de quadros da referência e diga em uma linha qual referência está seguindo e o que pega dela.
3. **Roteiro + storyboard (aprovação 1).** Preencha o `ROTEIRO.md` do projeto pela receita do formato no `PROCESSO.md`: o texto exato da narração cena a cena, a imagem, o texto na tela, o som, a duração estimada pelo número de palavras e as fontes (ou a marca **[ficção]**). Mostre o roteiro em tabela no chat e **pare**. Status → storyboard. Aplique notas só nas cenas apontadas e mostre de novo apenas o que mudou.
4. **Narração.** Com o roteiro aprovado, salve o texto da narração em `trabalho\narracao.txt` e rode `_scripts\narrar.ps1` com a voz do briefing (padrão no `PROCESSO.md`). Ofereça os primeiros 20 s para ele ouvir. A duração da voz define o tempo das cenas. Para legendas use o .srt do Edge ou `_scripts\transcrever.ps1` no áudio.
5. **Prévia visual (aprovação 2).** Carregue a skill do motor (`hyperframes`, `lemo-opuscar`, `remotion`, `motion-design`) e gere só de 3 a 6 quadros-chave estáticos das cenas marcadas no roteiro. Mostre e **pare**. Status → construção.
6. **Render completo.** Renders em `saida\`. Acima de 2 min, renderize por blocos. Revise com `_scripts\folha-de-quadros.ps1` antes de mostrar. Notas vêm com cena ou tempo; refaça só aquele trecho. Status → render.
7. **Som.** Com a imagem travada: `/real-sound` (trilha completa) ou `/real-sfx` com efeitos de **duas fontes**: a biblioteca `04_biblioteca\sfx` e os sons do `/earshot` (`earshot make`/`sfx`/`kit`/`build`), escolhendo o melhor para cada momento (conferir com `earshot realness` e `earshot match`); `/openverse-sfx` para o que faltar e `/earshot` para validar a mixagem com a voz. Créditos CC BY em `saida\_CREDITOS.txt`. Status → som.
8. **Entrega (aprovação 3).** Skill `entregar-video`.
