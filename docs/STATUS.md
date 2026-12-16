# Status do projeto

Última atualização: **16/12/2026**, branch `marca-sebolinhas`, por Antigravity.
**Regra (AGENTS.md, regra 6):** leia este arquivo ao começar e atualize-o ao terminar qualquer tarefa.

## Site da loja

**Pronto (no commit `10852a0`)**
- Marca sebolinhas aplicada: tokens, fontes Fraunces e DM Sans, logo provisório, favicon.
- Seções da home: Abertura, Quem está por trás, Como funciona, Convite e Rodapé.
- Ficha do livro em modal: a capa "voa" até o modal, há prévia folheável das 4 primeiras páginas e o botão
  de sacola.
- Detalhes em cobre: contador da sacola, selo "Chegou agora", números do "Como funciona", fita da
  prévia e rodapé.
- Cabeçalho que some ao rolar para baixo e volta ao subir.
- Rolagem suave com Lenis.

**Em teste (sem commit; proposta aprovada em `docs/proposta-acervo-categorias-sac.md`)**
- Implementados: categorias novas, estante "Chegaram agora", `/acervo` com filtros e sugestões, "A gente procura para você" e chat do SAC.
- **Bombardeio de testes feito** (7 personas): 35 bugs e 12 sugestões em `docs/bombardeio-2026-12-16.md`.
- **Bugs do bombardeio corrigidos e commitados** (16/12) pelos 4 agentes: [A] ficha e modais (livro na URL `?livro=`, foco preso, `src/lib/useModal.ts`, 404 em português), [B] acervo, busca e categorias (filtros com estado próprio, busca tolerante a erro, "Você quis dizer"), [C] chat e robô do SAC (fila que lê mensagens, nota em histórico, limite de 1000 caracteres), [D] caixa de atendimento (rascunho por conversa, `?c=` na URL, contadores iguais). tsc, lint e build limpos; conferido no navegador em 375.
- **Aguardando o Thiago:** as sugestões do bombardeio (seção "Sugestões" de `docs/bombardeio-2026-12-16.md`), principalmente a sacola de verdade, que precisa de proposta própria.
- **Ainda não testado:** teclado virtual num celular de verdade (só simulado); ações da equipe no chat testadas pelo localStorage.
- Utilitários novos compartilhados: `src/lib/travaRolagem.ts` (trava de rolagem com contador) e `src/lib/whatsapp.ts` (validação de WhatsApp).
- Pontos já conhecidos: no celular, voltar do navegador não fecha a ficha; texto "Passe o mouse" não serve no celular.

## Dashboard

**Pronto (no commit `10852a0`)**
- Telas Visão geral, Acervo, Pedidos, Clientes, Relatórios e Configurações, com dados de exemplo
  ("hoje" fixo em 15/12/2026).
- Animações ao trocar de tela, de aba e de período: texto, cartões, gráficos e contadores.
- Tela **Conteúdo**: calendário, quadro por etapa, lista e linha do tempo das postagens; página da
  postagem com editor de blocos estilo Notion; Google Agenda por link, por arquivo `.ics` e por OAuth
  opcional.

**Em andamento**
- Caixa de **Atendimento** do SAC, com filas, assumir conversa, respostas prontas e notas internas.
  O item já está no menu. **Implementada, em teste no bombardeio.**

## Backend / banco

- **Não existe ainda.** Os dados de exemplo vêm de `src/data/` e as edições ficam no `localStorage` de
  cada navegador.
- O SAC sincroniza o site e o dashboard só no mesmo navegador (`localStorage` + `BroadcastChannel`),
  por trás da interface `CanalAtendimento`, que pode ser trocada por um backend real.
- Sem login no dashboard, sem pagamento e sem cálculo de frete.

## Bugs e pontos conhecidos

- O logo é provisório, porque os arquivos oficiais ("sebolinhas-logo") não estão neste PC.
- Todas as capas de livro são variações de uma mesma imagem de exemplo.
- A sincronização com o Google Agenda nunca foi testada com uma conta real. O token fica só em memória,
  então é preciso conectar de novo depois de recarregar a página.
- No dev server, a primeira visita a uma rota mostra o esqueleto de carregamento por cerca de 250 ms
  (compilação). Às vezes o Turbopack serve CSS velho.
- Não há testes automatizados.

## Próximos passos

1. Terminar o acervo e o SAC. Depois, rodar o **bombardeio de testes** (regra 3 do `AGENTS.md`) nas
   novidades, corrigir os bugs e levar as sugestões ao Thiago.
2. Commit das novidades, quando o Thiago pedir.
3. Colocar no dashboard a lista "Procuram-se" (pedidos do "A gente procura para você") e a edição dos
   "Procurados agora".
4. Definir o horário real do SAC e o caminho de produção do chat: próprio com Supabase, Crisp/Tawk ou
   WhatsApp.
5. Escolher o backend (banco, autenticação do dashboard, pagamento, frete) e trocar os dados de
   exemplo.
6. Trocar o logo provisório e as capas de exemplo pelos arquivos reais.

## Documentação e regras

- Regra 6 do `AGENTS.md` reforçada para cobrir qualquer alteração em documentos, código (site ou dashboard) ou conceito dos dois, espelhada para o Antigravity em `.agents/rules/atualizar-status.md` (e regra global local da máquina).
