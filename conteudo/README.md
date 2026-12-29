# Conteúdo e redes sociais — Seboreando

Pasta oficial de produção de vídeos e postagens das redes sociais do **Seboreando** no formato **canal dark (sem mostrar o rosto)**.

Este espaço foi criado para ser compartilhado entre **Thiago**, **Antigravity** e **Claude Code** no mesmo repositório do site e do dashboard.

---

## Mapa da pasta

| Caminho | Para quê |
|---|---|
| `conteudo/LISTA-CONTEUDO.md` | **Passagem de bastão e fila única** entre Antigravity (PC Thiago), Claude Code (PC Thiago) e Claude Code (PC Esposa): cronograma de 16 posts + banco de ideias dark. |
| `conteudo/acervo/` | Espelho atualizado dos livros disponíveis, reservados e vendidos, cruzando site e dashboard (`DISPONIVEIS.md` e `disponiveis.json`). |
| `conteudo/PIPELINE.md` | Divisão oficial de papéis (Roteiro, Vídeo, Animações, Voz e Texto da publicação) e protocolo de passagem de bastão. |
| `conteudo/CALENDARIO.md` | Calendário editorial semanal/mensal ligado às pastas de `producoes/` e ao dashboard. |
| `conteudo/biblioteca/` | Guia visual e sonoro do canal dark (`identidade-dark.md`) e referências compartilhadas. |
| `conteudo/modelos/` | Modelos prontos para copiar ao iniciar qualquer vídeo novo. |
| `conteudo/producoes/` | Uma subpasta por vídeo/postagem, no formato `AAAA-MM-DD_slug-do-livro_formato/`. |

---

## Integração direta com o Dashboard (Supabase) e o site

Esta pasta é sincronizada diretamente com os dados ao vivo do **Dashboard (`/dashboard/conteudo` e `/dashboard/acervo`)** no Supabase (`public.postagens` e `public.livros`):

- **Uma atualização manual por comando:**
  ```bash
  npm run conteudo:sincronizar
  ```
- **Modo vigia em tempo real (atualiza este diretório segundos após qualquer edição no painel):**
  ```bash
  npm run conteudo:vigiar
  ```
- **Para agentes com MCP do Supabase sem login no `.env.local`:** exportar `postagens` + `livros` para um JSON e rodar `node scripts/sincronizar-dashboard-conteudo.mjs --entrada <arquivo.json>`.

A sincronização regenera automaticamente:
- A Seção 2 de `conteudo/LISTA-CONTEUDO.md` e a tabela de `conteudo/CALENDARIO.md` (datas, livros escolhidos, etapa, responsável, legenda, blocos e checklist)
- `conteudo/acervo/dashboard-ao-vivo.json` (snapshot completo do painel com livros resolvidos)
- `conteudo/acervo/DISPONIVEIS.md` e `conteudo/acervo/disponiveis.json` (estoque real `Disponível` / `Reservado` / `Vendido`)

**O repositório é público (pacote 1 da auditoria, 21/12/2026).** Por isso o script só copia uma lista fixa de
campos, também dentro dos blocos, checklist e prazos. As observações internas dos livros não saem: viram só
`saga` e `conferir`. "Última edição" mostra só a data, sem quem editou. Antes de gravar, o script procura
e-mail, telefone, CPF e links com `token=` nos textos. Se achar, **não grava nada** e diz em qual postagem ou
livro e em qual campo está. Tire o dado do painel (ou troque o link por um sem token) e rode de novo.
Números longos, como um ISBN sem hífen, podem disparar a trava: escreva com hífens.

---

## Como iniciar uma nova produção

1. Rode `npm run conteudo:sincronizar` e escolha um livro em `conteudo/acervo/DISPONIVEIS.md` (priorize livros **Chegaram agora** e confirmados em **site + dashboard**).
2. Copie os arquivos de `conteudo/modelos/` para `conteudo/producoes/AAAA-MM-DD_slug-do-livro_formato/` (incluindo uma subpasta `midia/`).
3. Preencha `ficha.json` com os IDs do livro (`idSite`, `idDashboard`), a etapa inicial e os responsáveis definidos em `PIPELINE.md`.
4. Registre a nova linha em `conteudo/CALENDARIO.md`.
5. Execute as etapas em ordem (`01-roteiro.md` → `02-video-e-animacoes.md` → `03-voz.md` → `04-publicacao.md`), atualizando `statusEtapas` na `ficha.json` a cada entrega.

---

## Regras de ouro

1. **Estoque vivo antes de gravar:** nunca produzir roteiro ou vídeo para livro marcado como `Reservado` ou `Vendido` em `acervo/DISPONIVEIS.md`.
2. **100% canal dark (sem rosto):** usar narração em off, planos atmosféricos (B-roll/IA), POV de mãos folheando o exemplar ou zoom na página real, encerrando com a capa física do sebo.
3. **Gancho sem spoiler:** em vídeos de sinopse, curiosidade ou trecho de plot, abrir com o conflito e cortar no auge da tensão (loop aberto) sem entregar o final do livro.
4. **Identidade da marca:** seguir `biblioteca/identidade-dark.md` — posts e vídeos em **recortes de papel** (modelos em `modelos/post-papel/` e `modelos/video-papel/`), com `@seboreando`, xícara e logo como manda a Regra 12 do `AGENTS.md`, com as cores e letras do Seboreando (`docs/marca-seboreando/`) e tom acolhedor e simples.
5. **Arquivos pesados ficam locais:** renderizações finais (`.mp4`), áudios (`.mp3`, `.wav`) e arquivos de projeto de edição vão dentro da subpasta `midia/` de cada produção (ignorados pelo `.gitignore` de `conteudo/` para não pesar o Git).

---

## Como sincronizar os 2 computadores (GitHub privado)

Para que o **Antigravity (PC Thiago)**, o **Claude Code (PC Thiago)** e o **Claude Code (PC Esposa)** leiam e atualizem a mesma `LISTA-CONTEUDO.md`:

1. **Uma única vez no PC do Thiago:**
   - Crie um repositório **privado** no GitHub (vazio, sem README).
   - Conecte o remoto e envie a branch atual:
     ```bash
     git remote add origin <URL_DO_REPO_PRIVADO>
     git push -u origin marca-sebolinhas
     ```
2. **Uma única vez no PC da esposa:**
   - Clone o mesmo repositório:
     ```bash
     git clone <URL_DO_REPO_PRIVADO> c:\Projetos\Sebo
     ```
3. **No dia a dia (nos 2 PCs):** os agentes seguem a **Regra 8 do `AGENTS.md`** — puxam com `git pull --rebase` antes de começar, travam a pauta como `[~]` indicando agente + PC e enviam apenas a pasta `conteudo/` com `git push` ao terminar.
