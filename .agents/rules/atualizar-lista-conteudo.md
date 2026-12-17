---
trigger: always_on
---

# Atualizar `conteudo/LISTA-CONTEUDO.md` em toda tarefa de conteúdo

Regra complementar à Regra 8 de `AGENTS.md` (fonte única de regras do projeto). `conteudo/LISTA-CONTEUDO.md` é o **único** arquivo de fila e controle de conteúdo entre os 3 agentes nos 2 PCs (**Antigravity (PC Thiago)**, **Claude Code (PC Thiago)** e **Claude Code (PC Esposa)**): **não crie cópias nem listas paralelas**.

1. **Ao começar qualquer tarefa de conteúdo:**
   - Quando o remoto `origin` (GitHub privado) estiver configurado, rode `git pull --rebase` antes de ler ou editar.
   - **Sincronize obrigatoriamente com o Dashboard (Supabase)** executando `npm run conteudo:sincronizar` (ou consultando `public.postagens` + `public.livros` via `supabase_mcp` e aplicando com `node scripts/sincronizar-dashboard-conteudo.mjs --entrada <arquivo>`) antes de ler ou gerar qualquer roteiro/vídeo/postagem.
   - **O Dashboard sempre vence:** se o Thiago ou a esposa trocou livros, datas, etapa, responsável ou legenda no `/dashboard/conteudo`, a sincronização atualiza `conteudo/LISTA-CONTEUDO.md`, `conteudo/CALENDARIO.md` e `conteudo/acervo/dashboard-ao-vivo.json` automaticamente — use sempre esses dados atualizados.
   - Leia `conteudo/LISTA-CONTEUDO.md` para ver o que já foi feito, o que está agendado (`[A]`) e o que outro PC/agente já assumiu (`[~]`). **Nunca pegue uma pauta marcada como `[~]` por outro PC ou agente.**
2. **Ao assumir uma pauta:**
   - Marque o item como `[~]` indicando sempre **agente + computador** (`Antigravity (PC Thiago)`, `Claude Code (PC Thiago)` ou `Claude Code (PC Esposa)`) e a pasta em `conteudo/producoes/`, preenchendo também a seção **"1. Em andamento agora"**.
   - Se o remoto `origin` estiver configurado, faça `git add conteudo/`, commit em português e `git push` para travar a pauta no outro PC antes de produzir.
3. **Ao encerrar qualquer tarefa de conteúdo (mesmo pela metade):**
   - Atualize `conteudo/LISTA-CONTEUDO.md` (data em "Última atualização", autoria com agente + PC, status `[ ]` / `[~]` / `[A]` / `[x]` / `[!]` e uma linha no **"5. Registro rápido de atualizações"**) **sem apagar o que outro PC/agente escreveu**.
   - Quando o remoto `origin` estiver configurado, faça `git add conteudo/`, commit em português **somente** dos arquivos de `conteudo/` e `git push` (nunca misture alterações de `src/` ou outras pastas nesse commit automático).
   - Em caso de conflito no `git pull --rebase`, nunca use `git reset`, `checkout` ou `push --force`: mescle preservando as entradas dos dois computadores.
4. **Confirmação:** ao final de toda resposta que envolver a lista ou criação de conteúdo, confirme em uma linha: `conteudo/LISTA-CONTEUDO.md atualizado`.
