---
trigger: always_on
---

# Atualizar `docs/STATUS.md` em toda alteração

Regra complementar à Regra 6 de `AGENTS.md` (que é a fonte única de regras do projeto e só muda quando o Thiago decidir uma regra nova). `docs/STATUS.md` é o **único** arquivo de status do projeto: **não crie outro** (`STATUS.md` na raiz, `CHANGELOG`, `NOTAS` ou similares).

1. **Ao começar qualquer tarefa**, leia primeiro:
   - `docs/STATUS.md`, para saber o que o Claude Code fez, o que está em andamento e em quais arquivos ele está mexendo (**não mexa nesses arquivos**);
   - `AGENTS.md`, que tem as regras do projeto.
2. **Sempre que alterar qualquer coisa** — código do site ou do dashboard, documentos em `docs/`, propostas, decisões de conceito ou de regras — **atualize `docs/STATUS.md` antes de encerrar a tarefa**, mesmo que a tarefa tenha ficado pela metade.
3. **No `docs/STATUS.md`, registre:**
   - a data em **"Última atualização"** e quem atualizou (`por Antigravity`);
   - o que ficou pronto e o que foi alterado ou decidido;
   - o que está em andamento e em quais arquivos;
   - bugs novos;
   - próximos passos.
   Edite as seções que já existem mantendo o formato do arquivo, e **não apague o que o Claude Code escreveu** (se algo dele ficou desatualizado por causa do seu trabalho, corrija e diga que foi você).
4. **Confirmação:** uma tarefa só termina depois que o `docs/STATUS.md` estiver atualizado. Ao final de cada resposta, confirme em uma linha: `docs/STATUS.md atualizado`.
5. **Próximos passos aprovados (Regra 7 do `AGENTS.md`):** sugestões só entram na seção **"Próximos passos aprovados"** de `docs/STATUS.md` após aprovação explícita do Thiago, em ordem de prioridade com `[ ]` pendente, `[~]` em andamento (informando agente e arquivos) ou `[x]` concluído (com data e agente).
