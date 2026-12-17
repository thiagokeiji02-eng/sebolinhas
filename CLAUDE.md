@AGENTS.md

# Só para o Claude Code

As regras do projeto estão no `AGENTS.md` (importado acima). Aqui fica apenas o que é exclusivo do
Claude Code.

- **Subagentes:** cada parte do trabalho vai para um subagente (ferramenta Agent) com escopo de
  arquivos próprio e sem sobreposição; a sessão principal coordena, confere e mostra no navegador.
- **Bombardeio de testes:** rode as personas do `AGENTS.md` como subagentes em paralelo (ou um
  workflow, se o Thiago pedir), cada um com a própria aba no painel do navegador; junte os relatos,
  tire as duplicatas e ordene por gravidade.
- **Dev server:** use o painel do navegador (`.claude/launch.json`) em vez de abrir outro `npm run dev`
  se já houver um rodando na porta 3000. CSS que parece velho costuma ser cache do Turbopack: salve o
  arquivo de novo ou recarregue a página.
- **`docs/STATUS.md`:** siga a regra 6 do `AGENTS.md` (ler ao começar, atualizar ao terminar).
- **`conteudo/LISTA-CONTEUDO.md`:** siga a regra 8 do `AGENTS.md` (rodar `git pull --rebase` e `npm run conteudo:sincronizar` — ou sincronizar via Supabase — ao começar, respeitar o que foi editado no Dashboard como fonte de verdade, travar a pauta com `[~]` indicando o PC, atualizar ao terminar e sincronizar somente `conteudo/` via `git push` quando o remoto `origin` estiver configurado).
- **Outro computador / skills:** em um PC novo (ex.: PC da esposa), leia `docs/SETUP-OUTRO-PC.md` para conferir as 66 skills já incluídas em `.claude/skills/` e verificar quais dependências locais (FFmpeg, Python/Whisper, `.env.local`) precisam ser instaladas.
