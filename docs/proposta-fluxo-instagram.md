# Proposta: fluxo automatizado de posts do Instagram (Claude Code → Gemini → Antigravity)

> **Mudou em 29/12/2026:** post novo é feito em recortes de papel, a partir de `conteudo/modelos/post-papel/` (Regras 10 e 12 do
> `AGENTS.md`). O `post:montar` e os layouts descritos aqui são da marca antiga. São **3 hashtags** por post, não 5.

Data: **17/12/2026** · Autor: Claude Code (PC Thiago) · Status: **aguardando aprovação do Thiago**

## 1. Objetivo
Cada pessoa ou agente que chega a uma postagem descobre, com **um comando**, em que etapa ela está,
**quem** é o próximo e **o que exatamente** fazer, com os arquivos já no lugar. Ninguém precisa ler
a conversa anterior nem perguntar.

## 2. Decisões já tomadas pelo Thiago (17/12/2026)
- **Gemini (Nano Banana) substitui o ComfyUI** na geração de imagens.
- **5 hashtags** por post, sempre.
- **Emoji permitido na legenda** do Instagram (na interface do site continua proibido).
- As capas dos livros vêm da biblioteca `conteudo/biblioteca/capas/`, que o Thiago vai completando aos
  poucos.

## 3. Quem faz o quê
| Etapa no Dashboard | Quem | Recebe | Entrega | Pronto quando |
|---|---|---|---|---|
| `ideia` | Thiago ou esposa | — | Postagem no Dashboard com data, formato e livros | Livros escolhidos e `Disponível` |
| `roteiro` | **Claude Code** | Pasta criada por `post:novo` | `01-copy.md`, `02-prompts-gemini.md`, `laminas.json` | `post:conferir` sem erro de texto |
| `captacao` | **Thiago no Gemini** | `02-prompts-gemini.md` | Imagens salvas em `imagens/` com o nome pedido | Todas as imagens da lista existem |
| `edicao` | **Antigravity** | `laminas.json` + `imagens/` + capas | `laminas/*.png` (1080×1350) e `capa-reels.png` (1080×1920) | `post:conferir` sem erro de arte |
| `revisao` | Thiago | Lâminas e legenda | Aprovação ou pedido de ajuste anotado em `ficha.json` | Checklist do Thiago marcado |
| `agendado` / `publicado` | Thiago ou esposa | Lâminas + `01-copy.md` | Post agendado | Link conferido |

Regra fixa do Gemini: **ele nunca desenha o livro do sebo.** Ele faz fundos, cenários e ilustrações
de clima (sem texto, sem pessoas e sem livros com título legível). A capa real ou a de divulgação entra
por cima, no layout.

## 4. A pasta de cada post
`conteudo/producoes/AAAA-MM-DD_slug/`
| Arquivo | Quem escreve | Conteúdo |
|---|---|---|
| `ficha.json` | `post:novo` e todos | Livros (ID, preço, estado, link, capa), etapa, **próximo passo** (`quem`, `tarefa`, `arquivo`), notas |
| `01-copy.md` | Claude | Texto de cada lâmina (≤ 25 palavras), legenda com emoji e CTA, 5 hashtags, Stories, texto alternativo |
| `02-prompts-gemini.md` | Claude | Um bloco por imagem: **nome do arquivo a salvar**, proporção, prompt em inglês pronto para colar |
| `laminas.json` | Claude (texto) e Antigravity (ajustes) | Lista das lâminas: modelo de layout, textos, imagem de fundo, capa do livro |
| `imagens/` | Thiago | Saídas do Gemini, já com o nome pedido |
| `laminas/` | Antigravity | PNGs finais para subir |

## 5. Os comandos (a automação)
| Comando | O que faz |
|---|---|
| `npm run post:status` | Lê todas as `ficha.json` e mostra, por pessoa, o que está esperando por ela. Ex.: *"Thiago — gerar 3 imagens no Gemini para `2026-12-19_presentes-natal` (abra `02-prompts-gemini.md`)"*. |
| `npm run post:novo -- <idPostagem>` | Cria a pasta a partir do Dashboard e do acervo: livros com preço, estado, link e `tem_foto`, e a capa achada na biblioteca. Lista o que falta (preço, capa, cadastro). |
| `npm run post:montar -- <pasta>` | Gera as lâminas e a capa do Reels a partir de `laminas.json`, com os layouts padrão da marca (Fraunces + DM Sans, paleta oficial). É a versão genérica do `montar.mjs` do carrossel de Natal. |
| `npm run post:conferir -- <pasta>` | Checa: livros ainda `Disponível`, preço preenchido, ≤ 25 palavras por lâmina, exatamente 5 hashtags, imagens do Gemini presentes, PNGs no tamanho certo, link `/?livro=ID` em cada livro. Se tudo passar, **avança a etapa** e grava o próximo passo na `ficha.json`. |
| `npm run capas:organizar` | Move o que estiver em `biblioteca/capas/_entrada/` para a biblioteca, com o nome `ID-titulo.jpg` achado no acervo, e atualiza a tabela do README. |

Cada agente, ao chegar, roda `post:status` e segue a tarefa que estiver no nome dele. Ao terminar,
roda `post:conferir`, que passa o bastão.

## 6. Instruções por papel (`conteudo/papeis/`)
- `claude.md` — o prompt de estrategista e copywriter, reescrito a partir do rascunho do Thiago, já com o
  contexto do sebolinhas: livro real e exemplar único, estoque vivo, sem spoiler, tom acolhedor, emoji na
  legenda, 5 hashtags, CTA "comente QUERO" e link da bio, e o formato de `02-prompts-gemini.md`.
- `gemini.md` — passo a passo do Thiago: abrir o Gemini, colar cada prompt, conferir a lista do que não
  pode aparecer (texto, marca d'água, pessoas, livro com título) e salvar com o nome exato.
- `antigravity.md` — montar a partir de `laminas.json`, áreas seguras (Reels: 250 px em cima e 360 px
  embaixo), regras de cor e tipo, quando mexer no layout e quando só rodar `post:montar`.
- `thiago.md` — checklist de revisão e de publicação.

O rascunho de prompt que o Thiago mandou vira a base de `claude.md`, com estas mudanças:
- a parte de "fotos" sai;
- o 4:5 vira "4:5 no feed, 9:16 na capa do Reels";
- "criar cronogramas" passa a ser "ler o Dashboard";
- a entrega passa a ser feita nos arquivos da pasta.

## 7. O que muda em documentos existentes
- `conteudo/biblioteca/identidade-dark.md` (seção 5) e `biblioteca/referencias-capas/README.md`: troca
  ComfyUI por Gemini e põe a ordem das capas (foto real → capa da editora → ilustração).
- `conteudo/PIPELINE.md`: preenche a tabela de responsáveis com a seção 3 e fixa as 5 hashtags.
- `conteudo/modelos/`: novo modelo de carrossel (`01-copy.md`, `02-prompts-gemini.md`, `laminas.json`).
- `AGENTS.md`, regra 8: uma linha dizendo "rode `npm run post:status` ao começar". *(Só com o seu ok,
  porque o `AGENTS.md` muda apenas por decisão sua.)*

## 8. Ordem de implementação (depois da aprovação)
1. `papeis/` e modelos novos (os papéis já funcionam à mão, sem script).
2. `post:status` e `post:conferir`.
3. `post:montar` genérico, testado refazendo o carrossel de Natal com as capas de divulgação.
4. `post:novo` e `capas:organizar`.
5. Bombardeio: uma pessoa de cada papel percorre um post do início ao fim seguindo só os arquivos.

## 9. Perguntas em aberto
1. **Quem escreve os scripts?** Sugestão: o Claude Code escreve uma vez, e o Antigravity opera e ajusta os
   layouts. Isso contradiz a linha "não escreva scripts" do rascunho.
2. **Natal: 5º livro.** O Dashboard ainda tem *O Pequeno Príncipe* (`L026`), e você tinha escolhido
   *Mulherzinhas* (fora do acervo). Agora as duas capas chegaram: fica qual, ou viram 6 livros?
3. **Quem publica:** você, a esposa, ou "os dois", como no Dashboard?
