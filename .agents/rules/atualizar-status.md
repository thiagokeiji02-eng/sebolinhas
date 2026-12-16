---
trigger: always_on
---

# Atualizar `docs/STATUS.md` em toda alteração

Regra complementar à Regra 6 de `AGENTS.md` para o projeto **sebolinhas** (`c:\Projetos\Sebo`):

1. **Ao começar qualquer tarefa**, leia `docs/STATUS.md` primeiro para saber o que o outro agente (Claude Code ou Antigravity) fez ou está mexendo.
2. **Sempre que mexer em qualquer coisa** — em documentos (`docs/`, `AGENTS.md`, propostas, referências), no código de qualquer parte do **site** ou do **dashboard**, ou no **conceito e nas decisões** dos dois — **atualize `docs/STATUS.md` antes de encerrar a tarefa** (mesmo que tenha ficado pela metade).
3. **O que atualizar em `docs/STATUS.md`:**
   - Data de **Última atualização** e quem atualizou (`por Antigravity`);
   - O que ficou pronto, o que foi alterado ou decidido (inclusive mudanças de conceito/regras);
   - O que está em andamento (e em quais arquivos), bugs novos e próximos passos.

Uma tarefa só está concluída depois que `docs/STATUS.md` estiver atualizado.
