# Status do projeto

Última atualização: **19/12/2026**, branch `marca-sebolinhas`, por Antigravity (commit das correções da revisão Codex, Regra 9 e produções de conteúdo).
**Regra (AGENTS.md, regra 6):** leia este arquivo ao começar e atualize-o ao terminar qualquer tarefa.

**Equipe de agentes:** por decisão do Thiago em 19/12/2026, o Codex também passa a fazer parte do time que trabalha neste projeto, junto com Claude Code e Antigravity. O Codex leu as regras e a documentação principal e revisou o commit `734b15f`; nesta tarefa, não alterou código de produto.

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
- **Regra 6 do `AGENTS.md` reescrita** (16/12): `docs/STATUS.md` é o único arquivo de status; ler ao começar, atualizar a cada alteração, não apagar o que o outro agente escreveu e confirmar "docs/STATUS.md atualizado" no fim de cada resposta.
- **Aguardando o Thiago:** as demais sugestões do bombardeio (seção "Sugestões" de `docs/bombardeio-2026-12-16.md`); a sacola de verdade (`docs/proposta-sacola.md`) já foi aprovada e implementada em 17/12.
- **Ainda não testado:** teclado virtual num celular de verdade (só simulado); ações da equipe no chat testadas pelo localStorage.
- Utilitários novos compartilhados: `src/lib/travaRolagem.ts` (trava de rolagem com contador) e `src/lib/whatsapp.ts` (validação de WhatsApp).
- Pontos já conhecidos: no celular, voltar do navegador não fecha a ficha. *(Corrigido por Antigravity em 16/12: texto `"Passe o mouse"` agora só aparece com mouse em `>= 768 px`, e a estante usa carrossel horizontal com zoom no scroll também em janelas estreitas.)*
- **Polimento UI, movimento suave e acessibilidade (16/12, por Antigravity — sem commit):**
  - Rodadas 1, 2 e 3 aplicadas em `/`, `/acervo` e SAC (`globals.css`, `Estante.tsx`, `RolagemSuave.tsx`, `SeletorCategorias.tsx`, `Broto.tsx`, `LivroAberto.tsx`, `Previa.tsx`, `BotaoSacola.tsx`, `Secoes.tsx`, `Revelar.tsx`, `Vitrine.tsx`, `Cabecalho.tsx`, `Acervo.tsx`, `CascaAcervo.tsx`, `CampoBusca.tsx`, `FolhaFiltros.tsx`, `GradeLivros.tsx`, `PecaProcura.tsx`, `sac.css`, `AtendimentoSite.tsx`, `MensagemChat.tsx`).
  - Destaques: expansão de categorias por `grid-template-rows`, Lenis pausado em modais e desligado em telas de toque, troca limpa no `LivroAberto` + `data-livro-titulo` (evita registrar `"Prévia de ..."` no SAC), preços alinhados e `<select>` centralizado no `/acervo`, quebra de palavra longa em `PecaProcura`, tokens/alvos de `44 px` no SAC, link `"Pular para o conteúdo"` e links do rodapé (`/#sobre`, `/acervo`).
  - **Bombardeio no navegador + revalidação (16/12, por Antigravity):** testado em `1440×900` e `375×812` com 0 erros de console; bugs encontrados na rodada inicial corrigidos e revalidados (`npx tsc --noEmit` e `npm run lint` limpos).
- **Bug corrigido (17/12, por Claude Code — sem commit e sem deploy):** com os livros do Supabase, nenhum livro abria a ficha (nem "Folhear"). `useFicha()` procurava o livro na lista de exemplo de `src/data/livros.ts`, onde os ids `L001`–`L126` não existem. Agora `Acervo.tsx` e `Vitrine.tsx` chamam `useFicha(livros)` com a lista real. tsc e lint limpos; conferido no navegador logado (página inicial e `/acervo`: a ficha abre com preço e detalhes, e "Folhear o livro" funciona). **Publicado na Vercel em 17/12** (deploy `sebolinhas-bq201jnwi`, em `https://sebolinhas-theta.vercel.app`); `.vercelignore` passou a ignorar os PDFs da raiz (`/*.pdf`). Conferido no site publicado, logado: a ficha abre e "Folhear" funciona. Commitado em `4f49e66`.
- **Atenção (17/12, por Claude Code):** a porta 3000 está rodando `next start` (build de produção antigo, aberto à 01h18), não o `npm run dev`; por isso correções não aparecem nela. Para testar, use `sebo-dev-3001` em `.claude/launch.json` (`next dev -p 3001`). No modo dev aparece o aviso do Next "Date.now() while prerendering" em `/` e `/acervo` (vem da carga dos livros do Supabase); a página funciona, mas vale investigar. *(Atualizado por Antigravity em 17/12: `next start` da porta 3000 foi reiniciado com o build mais recente após a implementação da sacola.)*
- **Ponto aberto:** o robô do SAC (`src/lib/sac/consultas.ts`) ainda recomenda livros da lista de exemplo, não os do Supabase.
- **Integração com Supabase e trava de acesso (16/12, por Antigravity — sem commit):** `src/app/page.tsx`, `src/app/acervo/page.tsx` e `src/components/Secoes.tsx` agora carregam exemplares disponíveis (`situacao != 'Vendido'`) via `src/lib/acervo/servidor.ts` dentro de `<Suspense>` (compatível com `cacheComponents: true`). Enquanto o site não abre ao público, `src/proxy.ts` protege `/` e `/acervo`, redirecionando visitantes anônimos para `/entrar`. `AtendimentoSite.tsx` oculta o SAC em `/entrar` e `/auth/*`.
- **Sacola de verdade com fechamento pelo WhatsApp (17/12, por Antigravity — sem commit, proposta aprovada em `docs/proposta-sacola.md`):**
  - `src/lib/sacola.ts`: adicionadas ações `remover`, `restaurar` ("Desfazer"), `limpar` e `sincronizarDisponiveis` (remove exemplares vendidos do cálculo), além de `formatarCep`, `formatarPrecoSacola`, `resumoPrecosSacola`, `montarMensagemSacola` e `linkWhatsappSacola` lendo `NEXT_PUBLIC_WHATSAPP_LOJA` (configurada em 17/12 com `(18) 99135-1731` no local e na Vercel).
  - `src/components/SacolaGaveta.tsx`: `ProvedorSacola` + gaveta lateral no desktop (`440 px`) e folha inferior no celular (`90dvh`), com `useModal` (`inert`, `Esc`, `Tab`), sem focar `<input>` ao abrir (evita teclado automático no celular), CEP opcional, subtotal (incl. misto com `"A combinar"`), botão **"Pedir pelo WhatsApp"** mantendo os itens na sacola (com *fallback* automático de copiar lista caso `NEXT_PUBLIC_WHATSAPP_LOJA` ainda não esteja configurado), **"Copiar lista do pedido"** e **"Limpar sacola"** em 2 cliques.
  - `Cabecalho.tsx`, `BotaoSacola.tsx`, `LivroAberto.tsx`, `Previa.tsx`, `Vitrine.tsx`, `CascaAcervo.tsx` e `Acervo.tsx`: contador do cabeçalho agora abre a sacola e a ficha ganhou atalhos **"Ver sacola"** e **"Tirar"**. **Próximo passo nesta funcionalidade:** rodar o bombardeio no navegador (desktop e celular).
- **Sagas e Kits completos na loja — Frente A1 (19/12, por Antigravity — sem commit, proposta aprovada em `docs/proposta-sagas-kits.md`):**
  - `src/data/livros.ts` e `src/lib/acervo/adaptador.ts`: extração automática de `saga` a partir de `observacoes` (`Saga:` / `Coleção `), helpers `slugSaga`, `sagasDisponiveis` (só séries com 2+ volumes disponíveis — 14 séries / 62 livros reais hoje) e `livrosDaSaga`; `parecidos` agora evita repetir livros da mesma saga.
  - `src/components/LivroAberto.tsx` e `Vitrine.tsx`: selo da saga acima do título + faixa **"Faz parte da saga ..."** com botão de 1 clique **"Adicionar os N volumes à sacola"** (ou volumes restantes / *"Ver sacola"*), link `/acervo?saga=<slug>` e grade dos outros volumes para abrir/escolher individualmente.
  - `src/lib/filtrosAcervo.ts`, `PainelFiltros.tsx`, `FolhaFiltros.tsx`, `GradeLivros.tsx` e `Acervo.tsx`: filtro `?saga=todas` e `?saga=<slug>` com contagens e chip removível, atalho rápido **"Sagas e kits (14)"** no topo do acervo e rótulo discreto da saga no cartão da grade.
  - **Validação (19/12):** `npx.cmd tsc --noEmit` e `npm.cmd run lint` com 0 erros e 0 avisos. **Build/deploy pendente:** segurado intencionalmente para não colidir com a Frente B em andamento do Claude Code; subir junto ao concluir a Rodada 1. **Pendência do Thiago:** confirmar quais séries são box fechado (vendido somente junto).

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

**Polimento UI, movimento suave e acessibilidade (16/12, por Antigravity — sem commit)**
- Rodadas 1, 2 e 3 aplicadas em `dashboard.css`, `movimento.ts`, `Painel.tsx`, `Abas.tsx`, `Numeros.tsx`, `CartaoSemana.tsx`, `GraficoCategorias.tsx`, `GraficoVendasMes.tsx`, `ListasAcervo.tsx`, `PedidosAcao.tsx`, `PedidosTela.tsx`, `TabelaAcervo.tsx`, `conteudo/*`, `postagem/page.tsx` e `atendimento/*`.
- Destaques: contagem dos números (`0 → valor` em `550 ms` na entrada de tela/aba e `320 ms` do valor atual ao novo ao trocar filtro/período, usando `useLayoutEffect` sem flash de 1 quadro) e animações de entrada dos gráficos (`linha__serie`, `barras__barra`, `mini-barras__barra`) mantidas em toda entrada de tela e troca de aba/visão (removido o *cooldown* de 30 min a pedido do Thiago em 16/12); sidebar sincronizada sem `layout="position"` + `role="dialog"`/`inert` no celular e fechamento automático ao cruzar `768 px`; faixa de alertas sem célula vazia; tokens `--serie-2`..`--serie-6` e limpeza de hexes soltos; Fraunces restrito ao título da página; ícones em todos os chips; `CartaoSemana` e `GraficoCategorias` com tooltip e *"Ver como tabela"* no semanal; KPI e gráfico de dezembro alinhados (`R$ 4.872`); `TabelaAcervo` com paginação real (`10/página`) e cabeçalho fixo; `PedidosTela` corrigido em `1000–1199 px` e sem pré-seleção visual no celular fechado; `ConteudoTela`/`VisaoLista`/`PainelLateral` sem `mode="wait"` nem quique + foco visível em `.ct-bloco__texto`; `Flutuante` limitado à largura da tela no celular; `CaixaAtendimento` com 3 abas em 1 linha (`1440 px`), crossfade rápido, composer `64 px` no celular e botão único *"Assumir"*.
- **Bombardeio no navegador + revalidação (16/12, por Antigravity):** testado em `1440×900`, `1120/1160×800` e `375×812` com 0 erros de console; bugs encontrados corrigidos e revalidados (`npx tsc --noEmit` e `npm run lint` limpos). Sugestões não-bug aguardam decisão do Thiago.
- **Conteúdo Realtime, Acervo unificado e Conta real (16/12, por Antigravity — sem commit):**
  - `src/components/dashboard/conteudo/loja.ts` e `IndicadorSincronizacao.tsx` integrados ao **Supabase Postgres + Realtime**, com *debounce* de `450 ms` na digitação, salvamento imediato em arraste/etapas/checklist, fila *offline* (`sebolinhas:conteudo:pendentes`), indicador *"Salvando..."* / *"Salvo"* / *"Sem conexão"* / *"Banco acordando"* e mesclagem segura com aviso *"Atualizado por [Nome] agora há pouco."*.
  - `src/lib/acervo/adaptador.ts` e `loja.ts` unificaram o catálogo na tabela `livros`; `AcervoTela.tsx`, `TabelaAcervo.tsx` e `EditorLivro.tsx` agora criam, editam, excluem e exportam CSV de verdade, refletindo no site e no seletor de `PostagemDetalhe.tsx`.
  - `Painel.tsx` exibe nome, e-mail e inicial reais da tabela `perfis`, com menu acessível contendo `"Ver a loja"` e `"Sair"`.
  - Criado script idempotente `scripts/importar-registro.mjs` (`npm run acervo:importar`) para carregar em lote o acervo e o cronograma reais (`.json` ou `.csv`).
- **Capas genéricas com título + UX do Calendário em Conteúdo (17/12, por Antigravity — sem commit):**
  - Criado endpoint SVG `src/app/api/capa/route.ts` (`/api/capa`) e integrado via `urlCapaGenerica()` em `adaptador.ts`, `CapaMini.tsx`, `Capa.tsx`, `Previa.tsx`, `CampoBusca.tsx`, `LivroAberto.tsx`, `PilhaCapas.tsx` e `next.config.ts`: todos os 126 livros agora mostram uma capa genérica provisória na paleta da marca com o código, categoria, título e autor para visualização prévia (tanto no site quanto no dashboard).
  - Limpos os 11 posts fictícios de exemplo em `public.postagens` (mantendo apenas o real aprovado `p-hush-hush-trailer`, aguardando o documento separado com o plano completo de 16 posts).
  - Adicionado `JanelaDia.tsx` em `VisaoCalendario.tsx` + `conteudo.css`: clicar numa data no calendário abre a janela detalhada com postagens, prazos e eventos do dia (sem criar evento automaticamente); criação nova só pelo botão explícito dentro da janela ou pelos botões dedicados.
  - Corrigido o posicionamento de `Flutuante.tsx` (medição real do menu no `useLayoutEffect` e limite `100dvh - 24px`) + `scrollIntoView` no `MenuMover.tsx`, evitando que *"Excluir postagem"* fique cortado fora da tela.
- **Simplificação do editor e da tela de Conteúdo para equipe de 2 pessoas (17/12, por Antigravity — sem commit):**
  - `PostagemDetalhe.tsx`: reduzida a dobra principal para os campos de uso diário (Título, Etapa, Publicação, Redes, **Quem faz** em pílulas com nomes reais de `perfis` carregados via `useEquipe()` em `loja.ts` + `"Os dois"`, Livros, Legenda + Hashtags, Roteiro e Checklist); selo `"Sem pendências"` só aparece quando há alteração/pausa; **Formato**, **Situação**, **Prazos por etapa** e **Google Agenda** foram movidos para a seção recolhida **"Mais opções"** (sem apagar nenhum dado salvo).
  - `ConteudoTela.tsx`: descrição do cabeçalho enxugada, botão do Google Agenda exibido apenas quando `NEXT_PUBLIC_GOOGLE_CLIENT_ID` está configurado e chips de filtro *"Atrasadas"* / *"Alterações"* ocultos quando zerados.
  - `conteudo.css`: corrigido o corte vertical no seletor `+ Livro do acervo` (`select.ct-prop-campo--pequeno` com `min-height: 36px; height: auto`) e adicionados estilos acessíveis (`.ct-quem-faz`, `.ct-pessoa`, `.ct-mais-opcoes*`) respeitando `prefers-reduced-motion`.
  - **Foco sem abrir teclado no celular (17/12, por Antigravity — sem commit):** `PainelLateral.tsx` agora foca o contêiner do diálogo (`role="dialog"`) em vez do `<textarea>` do título ao abrir uma postagem, e `Flutuante.tsx` não foca `<input>` automaticamente ao abrir menus/popovers — o teclado virtual no celular só abre quando o usuário tocar deliberadamente em uma caixa de texto. `JanelaDia.tsx` também passou a exibir `ChipStatus` apenas quando `status !== "em-dia"`.

## Backend / banco

- **Supabase + Vercel provisionados e integrados (16/12, por Antigravity — proposta aprovada em `docs/proposta-publicacao-conteudo-acervo.md`):**
  - Projeto Supabase **`sebolinhas`** criado (`sa-east-1`, plano Free): migrations `criar_esquema_inicial_sebolinhas` e `adicionar_indices_atualizado_por` aplicadas com tabelas `perfis`, `etapas_conteudo`, `postagens` e `livros`, *triggers*, RLS estrito (`TO authenticated` + vínculo em `perfis`), Realtime habilitado e acervo real importado (**126 livros reais `L001`–`L126`** com preços em `0`/a definir e 6 marcados `Conferir título` em observações + postagem aprovada **`p-hush-hush-trailer`** em `postagens`, além de cópia canônica em `conteudo/acervo/inventario-real-2026-12-16.json`). *Advisors* de segurança com 0 alertas e leitura REST anônima bloqueada (`HTTP 401`).
  - Camada de autenticação em `src/lib/supabase/` (`config.ts`, `cliente.ts`, `servidor.ts`, `sessao.ts`, `proxy.ts`), Next.js 16 `src/proxy.ts` protegendo todo o app para equipe logada, e telas `/entrar`, `/auth/redefinir`, `/auth/confirmar` e `/auth/sair`.
  - Projeto Vercel **`sebolinhas`** publicado em produção (**`https://sebolinhas-theta.vercel.app`** — time `sebolinhas`, Hobby gratuito; deploy atual `dpl_5Asrf6n9EvTrbjYUUSCQqWMxBZ4z` pronto), com `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `NEXT_PUBLIC_WHATSAPP_LOJA` configuradas e `.vercelignore` corrigido (ancorado na raiz `/conteudo` para não ignorar `src/app/dashboard/conteudo` e `src/components/dashboard/conteudo`).
  - **Validações após a última edição (19/12, por Antigravity):** `npx.cmd tsc --noEmit`, `npm.cmd run lint` e `npm.cmd run build` da **Rodada 1 conjunta (Frente A1 + Frente B, commit `734b15f`)** concluídos com 0 erros e 0 avisos; servidor local (`http://localhost:3000`) reiniciado com o build novo. Após o Thiago conectar a conta GitHub `thiagokeiji02-eng` à Vercel, o deploy **`dpl_5Asrf6n9EvTrbjYUUSCQqWMxBZ4z`** foi **publicado com sucesso (`READY`)** em `https://sebolinhas-theta.vercel.app`.
  - **Falta apenas:** configurar `https://sebolinhas-theta.vercel.app` em **Authentication → URL Configuration** no Supabase (`Site URL` e *Redirect URLs* com `/auth/confirmar`) + confirmar *"Allow new users to sign up"* desligado, e testar edição simultânea nos dois aparelhos (PC do Thiago + celular/PC da esposa).
- O SAC sincroniza o site e o dashboard só no mesmo navegador (`localStorage` + `BroadcastChannel`),
  por trás da interface `CanalAtendimento`, que pode ser trocada por um backend real.
- Pedidos, clientes, relatórios e frete continuam com dados de exemplo (sem pagamento).

## Bugs e pontos conhecidos

- O logo é provisório, porque os arquivos oficiais ("sebolinhas-logo") não estão neste PC.
- Todas as capas de livro são variações de uma mesma imagem de exemplo.
- A sincronização com o Google Agenda nunca foi testada com uma conta real. O token fica só em memória,
  então é preciso conectar de novo depois de recarregar a página.
- No dev server, a primeira visita a uma rota mostra o esqueleto de carregamento por cerca de 250 ms
  (compilação). Às vezes o Turbopack serve CSS velho.
- Não há testes automatizados.

### Revisão cruzada do commit `734b15f` (19/12/2026, por Codex)

Escopo: Frente A1 (Sagas/Kits) e Frente B (Sacola, catálogo do SAC, Procuram-se e `connection()`), migration RLS e scripts de post. Revisão somente; nenhum código de produto foi alterado.

**Bugs / prioridade alta**
- `[P1]` **A fila offline de Procuram-se pode perder um pedido recém-salvo.** `reenviarProcuramSePendentes()` lê a fila uma vez, aguarda vários envios e depois grava `restantes`. Se `adicionarProcuraSe()` falhar no banco nesse intervalo, ele acrescenta um novo pedido ao `localStorage`, mas a gravação final do reenvio pode sobrescrever esse pedido. Arquivo: `src/lib/procuramSe.ts` (`reenviarProcuramSePendentes` / `adicionarProcuraSe`). Proteger a atualização da fila contra concorrência (e entre abas) antes de considerar concluída a garantia de não perder pedidos.

**Ajustes recomendados**
- `[P2]` **O reenvio pode criar pedidos duplicados.** Se o Supabase inserir o registro mas a resposta se perder, o cliente interpreta como falha e conserva o item para reenvio; a tabela não tem chave de idempotência. Considere incluir um ID estável do cliente e impor unicidade no banco.
- `[P2]` **A rota anônima de inserção não tem limite de frequência.** As policies restringem campos e situação, e bloqueiam leitura/edição para visitantes, mas qualquer cliente anônimo pode enviar registros válidos repetidamente. Adicionar limitação de taxa/abuso antes de expor o formulário publicamente.
- `[P2]` **O gerador local de lâminas interpola conteúdo diretamente em HTML.** `scripts/post/montar.mjs` insere título, autor, legenda e textos de `laminas.json`/acervo sem escape (`linhas 98–171`) e abre o HTML pelo Chrome com `--allow-file-access-from-files`. Conteúdo editável no Dashboard ou nos arquivos pode injetar marcação/script no render local; escapar texto e atributos antes de gerar HTML e evitar habilitar acesso a arquivos locais.
- `[P2]` **Catálogo vazio no Supabase cai silenciosamente para livros de exemplo.** Em `src/lib/sac/catalogo.ts`, `!data || data.length === 0` mantém `origem = "exemplo"`. Se o banco estiver acessível, mas não houver livros não vendidos, o robô pode recomendar exemplares fictícios como se fossem do catálogo real. Distinguir falha de consulta de resultado vazio e tratar vazio como catálogo real vazio.

**Correções (`[x]` 19/12/2026, por Claude Code; commitado em 19/12/2026 por Antigravity):**
- `[P1]` Fila offline (`src/lib/procuramSe.ts`): toda alteração da fila agora relê o `localStorage`, aplica a mudança e grava dentro de uma trava `navigator.locks` (`sebolinhas:procuram-se:fila`), o que vale também entre abas. O reenvio usa uma segunda trava com `ifAvailable`, então só uma aba reenvia por vez, e cada envio que dá certo remove só o seu id. A lista antiga `sebolinhas:procuram-se` é migrada dentro da trava. Teste no Chrome com Supabase falso: a versão `734b15f` perde o pedido B (bug reproduzido); a versão nova mantém o pedido.
- `[P2]` Idempotência: cada pedido ganha um `cliente_id` (UUID gerado no navegador) que segue com ele na fila. A resposta 23505 (já existe) conta como enviado. Na migration nova há uma coluna com índice único. Teste: uma resposta perdida não duplica o pedido.
- `[P2]` Limite de envios: um trigger `before insert` (`procuram_se_limitar_envios`, `security definer`, com `pg_advisory_xact_lock`) aceita no máximo 5 pedidos por WhatsApp a cada 24 h e 30 pedidos no total a cada 10 min. A equipe (quem está em `perfis`) fica isenta. Quando o limite é atingido, o formulário (`PecaProcura.tsx`, no mesmo visual) mostra uma mensagem própria e o pedido **não** vai para a fila.
- `[P2]` `scripts/post/montar.mjs`:
  - todo texto e todo atributo passam por escape, e a CTA e o texto aceitam só `<b>`;
  - números do CSS são validados;
  - foi incluída uma meta CSP sem scripts;
  - saiu o `--allow-file-access-from-files`.
  O render de teste do carrossel de Natal saiu idêntico, e um título malicioso aparece como texto.
- `[P2]` `src/lib/sac/catalogo.ts`: a lista de exemplo só é usada quando a consulta falha. Um resultado vazio vira catálogo real vazio.
- **Ação pendente (Thiago):** aplicar `supabase/migrations/20261219150000_procuram_se_idempotencia_limite.sql` no SQL Editor **antes do próximo deploy**. Sem ela, o insert com `cliente_id` falha, o pedido fica na fila do navegador e só chega ao banco depois que a migration existir.
- **Não feito / riscos:**
  - não há limite por IP; antes de abrir ao público, recomendo um CAPTCHA (Cloudflare Turnstile);
  - durante um ataque, o teto geral de 30 pedidos a cada 10 min também bloqueia clientes de verdade;
  - `src/lib/acervo/servidor.ts` (vitrine, área da A1) também troca um resultado vazio pela lista de exemplo e não foi alterado.
- Validação: `npx tsc --noEmit` ok, `npm run lint` ok, 6 cenários da fila passaram. Sem build nem deploy.

**Pontos ok / validação**
- Migration `procuram_se`: RLS ativado; visitantes têm apenas `INSERT` nas colunas `livro`, `whatsapp`, `filtros` e policy exige `situacao = 'novo'` + `atualizado_por IS NULL`; leitura, atualização de situação e exclusão exigem usuário autenticado com linha em `perfis`. Não encontrei, na leitura estática, caminho de leitura anônima ou alteração de outros campos.
- `npx tsc --noEmit` (via `node_modules/.bin/tsc.cmd`): passou. ESLint nos arquivos TS/TSX alterados: passou sem mensagens. Não rodei `npm run build` nem deploy durante esta revisão, conforme pedido; a validação anterior do commit está registrada acima.
- Sacola: o commit já registra bombardeio prévio em `1440×900` e `375×812` para a Frente B, com segunda rodada sem bugs. Nesta revisão não fiz nova sessão visual em 375 px; análise responsiva da Frente A1 foi estática, sem identificar overflow horizontal evidente nas classes alteradas. Falta validar a UI de sagas em navegador a 375 px como parte do bombardeio conjunto.

## Conteúdo e redes sociais (pasta `conteudo/`, em 16/12 por Antigravity — sem commit)

- Criada a pasta `conteudo/` dedicada à produção de vídeos (formato canal dark / sem rosto) e postagens das redes sociais, compartilhada entre Thiago, Antigravity e Claude Code:
  - `conteudo/README.md`, `conteudo/PIPELINE.md` (papéis a definir para Roteiro, Vídeo, Animações, Voz e Texto da publicação), `conteudo/CALENDARIO.md`, `conteudo/biblioteca/identidade-dark.md` e `conteudo/.gitignore` (ignora `.mp4`, `.wav`, `.mp3`, projetos de edição).
  - `conteudo/modelos/`: 5 templates (`ficha-producao.json`, `roteiro-dark.md`, `animacoes-e-video.md`, `voz-e-audio.md`, `publicacao.md`).
  - `conteudo/producoes/_exemplo-memorias-postumas/`: produção completa de referência usando `memorias-postumas` / `b02`.
- Criado `scripts/sincronizar-acervo-conteudo.mjs` e o script `npm run conteudo:sincronizar` em `package.json`, que lê diretamente `src/data/livros.ts`, `src/data/dashboard.ts`, `src/data/categorias.ts` e `src/data/conteudo.ts` e gera `conteudo/acervo/DISPONIVEIS.md` e `conteudo/acervo/disponiveis.json` (44 disponíveis, 8 em site+dashboard, 7 novidades, 3 reservados, 13 vendidos, 11 postagens do painel).
- **Acervo real + regras oficiais de vídeo (16/12, por Antigravity):** gravado `conteudo/acervo/inventario-real-2026-12-16.json` com os 126 livros reais (`L001`–`L126`) e a produção v2 aprovada de *Sussurro (Hush, Hush)* (`p-hush-hush-trailer`) importados no Supabase; atualizada a seção 4 de `conteudo/PIPELINE.md` com ordem oficial (voz → roteiro e frames → render), voz Maven (ElevenLabs + Whisper), áudio -14 LUFS e cartão final `@sebolinhas_`.
- **Cronograma completo de 4 semanas importado (17/12, por Antigravity):** lido `Sebolinhas — Plano de conteúdo e cronograma de postagens.pdf`, gravado espelho canônico em `conteudo/cronograma-real-2026-12-17.json`, atualizado `conteudo/CALENDARIO.md` (grade 17/12–12/01, rotina de Stories, datas de 2027 e checklist de pendências do inventário) e sincronizadas as **16 postagens reais** em `public.postagens` no Supabase (refletindo ao vivo em `/dashboard/conteudo`).
- **Lista compartilhada de conteúdo entre 2 PCs e 3 agentes (17/12, por Antigravity — sem commit):** criado `conteudo/LISTA-CONTEUDO.md` (preenchido com os 16 posts do cronograma oficial + 25 ideias e 1 bônus levantadas do inventário real `L001`–`L126`), adicionada a **Regra 8** em `AGENTS.md`, a regra complementar `.agents/rules/atualizar-lista-conteudo.md`, o lembrete em `CLAUDE.md` e o guia de sincronização em `conteudo/README.md` (protocolo `git pull --rebase` / commit restrito a `conteudo/` / `git push` para Antigravity (PC Thiago), Claude Code (PC Thiago) e Claude Code (PC Esposa)). Falta apenas conectar o remoto privado do GitHub (`origin`) e clonar no PC da esposa para ativar a sincronização entre máquinas.
- **Sincronização automática Dashboard (Supabase) → documentos de conteúdo (17/12, por Antigravity — sem commit):** criado `scripts/sincronizar-dashboard-conteudo.mjs` (`npm run conteudo:sincronizar`, `npm run conteudo:vigiar` via Supabase Realtime e `--entrada` para snapshot via MCP) e adicionadas variáveis opcionais `SUPABASE_SYNC_EMAIL`/`SUPABASE_SYNC_PASSWORD` no `.env.example`. O script regenera `conteudo/acervo/dashboard-ao-vivo.json`, `conteudo/acervo/DISPONIVEIS.md` / `disponiveis.json` e atualiza entre marcadores `<!-- BEGIN/END:DASHBOARD_POSTAGENS -->` a Seção 2 de `conteudo/LISTA-CONTEUDO.md` e a tabela de `conteudo/CALENDARIO.md`, resolvendo títulos e situação real (`Disponível`/`Reservado`/`Vendido`) dos livros escolhidos no painel. Primeira sincronização real executada (16 postagens + 126 livros, já captando `p-hush-hush-trailer` marcado como `publicado` hoje); Regra 8 reforçada em `AGENTS.md`, `.agents/rules/atualizar-lista-conteudo.md`, `CLAUDE.md` e `conteudo/README.md` para o Dashboard sempre prevalecer como fonte de verdade antes de qualquer geração de conteúdo. `npx tsc --noEmit` e `npm run lint` limpos após as edições.
- **Skills no projeto + guia de setup do outro PC + GitHub privado (17/12, por Antigravity):** copiadas todas as 66 skills (`C:\Users\thiag\.claude\skills\`, preservando `frontend-design` e excluindo `.trash`, `.env*`, caches e `node_modules`) para `.claude/skills/`; adicionada exclusão de `.claude` em `tsconfig.json` e `eslint.config.mjs`; criado `docs/SETUP-OUTRO-PC.md` (referenciado em `CLAUDE.md`) com o inventário das 66 skills e o checklist de dependências locais para o PC da esposa (Node.js, `.env.local`, FFmpeg, Python/Whisper, ElevenLabs); `npx tsc --noEmit` e `npm run lint` limpos; repositório privado conectado no GitHub (`https://github.com/thiagokeiji02-eng/sebolinhas.git`, branch `marca-sebolinhas`).
- **Regra provisória de capas ilustradas por IA (17/12, por Antigravity):** atualizados `conteudo/PIPELINE.md`, `conteudo/biblioteca/identidade-dark.md`, `conteudo/modelos/animacoes-e-video.md` e `conteudo/LISTA-CONTEUDO.md` para permitir capas ilustradas provisórias por IA (estilo simples, leve, editorial e *aesthetic*) enquanto os exemplares estiverem sem foto oficial (`tem_foto: false`), com 4 referências visuais salvas em `conteudo/biblioteca/referencias-capas/`. `conteudo/` sincronizado no GitHub pela Regra 8.
- Validações: `npm run conteudo:sincronizar`, `npx tsc --noEmit` e `npm run lint` executados com 0 erros após as alterações de código.
- **Carrossel de presentes de Natal (17/12, por Claude Code — commit `9f7e18c`, só em `conteudo/`):** `p-2026-12-19-presentes-natal` produzido em `conteudo/producoes/2026-12-19_presentes-natal-carrossel/`, com 7 lâminas, 5 capas provisórias geradas por IA no ComfyUI local (SDXL base, RTX 4050), copy, legenda e Stories. Está `[!]` na `LISTA-CONTEUDO.md` até definir os preços, cadastrar *Mulherzinhas* no acervo (escolha do Thiago no lugar de `L026`) e trocar o livro no Dashboard. Observação: `npm run conteudo:sincronizar` falha neste PC sem `SUPABASE_SYNC_EMAIL`/`SUPABASE_SYNC_PASSWORD` no `.env.local`.

- **Capas de divulgação + proposta do fluxo do Instagram (17/12, por Claude Code):** as 6 capas que o Thiago pôs na raiz foram movidas e renomeadas para `conteudo/biblioteca/capas/` (`ID-titulo.jpg`, com a pasta `_entrada/` para as próximas e uma tabela no `README.md`). Decisões do Thiago: **Gemini substitui o ComfyUI**, **5 hashtags**, **emoji permitido na legenda**. Escrita `docs/proposta-fluxo-instagram.md` (papéis Claude → Gemini → Antigravity, comandos `post:status`, `post:novo`, `post:montar`, `post:conferir`, `capas:organizar`), **aguardando aprovação**; nenhum script foi criado. O carrossel de Natal ainda usa as ilustrações SDXL e segue `[!]`.

## Próximos passos aprovados

*(Regra 7 do `AGENTS.md` — aprovado pelo Thiago em **19/12/2026**. Legenda: `[ ]` pendente · `[~]` em andamento com agente e arquivos · `[x]` concluído com data e agente.)*

### Rodada 1 — Em paralelo agora (fronteiras separadas, Regra 2)

1. `[x]` **Frente A1 — Antigravity (Site: Sagas e Kits completos na loja)** *(código implementado e validado com `tsc` + `lint` em **19/12/2026** por Antigravity; `build`/`deploy` segurados para rodar junto ao fim da Frente B do Claude Code)*
   - Proposta aprovada em `docs/proposta-sagas-kits.md` (14 sagas/coleções reais, 62 livros). Inclui botão de 1 clique para adicionar todos os volumes à sacola, lista dos volumes individuais, filtro `?saga=`, atalho rápido **"Sagas e kits (14)"** no `/acervo` e rótulo discreto nos cartões.
   - *Pendente depois:* bombardeio no navegador (Regra 3) após deploy conjunto e confirmação do Thiago sobre quais séries são box fechado.
   - *Arquivos exclusivos:* `docs/proposta-sagas-kits.md`, `src/data/livros.ts`, `src/lib/acervo/adaptador.ts`, `src/lib/filtrosAcervo.ts`, `src/components/LivroAberto.tsx`, `src/components/Vitrine.tsx`, `src/components/acervo/Acervo.tsx`, `src/components/acervo/PainelFiltros.tsx`, `src/components/acervo/FolhaFiltros.tsx`, `src/components/acervo/GradeLivros.tsx`.

2. `[~]` **Frente B — Claude Code (Site + SAC + Supabase + Testes da Sacola)** *(19/12, Claude Code no PC Thiago: B1, B2 e B4 `[x]`; B3 `[~]` com a tabela aplicada; falta só aprovar a proposta da tela. Tudo sem commit.)*
   - `[x]` **B1.** *(19/12, Claude Code)* Rodar o bombardeio de testes na Sacola nova (`1440 px` e `375 px`, Regra 3) e corrigir eventuais bugs encontrados.
   - `[x]` **B2.** *(19/12, Claude Code)* Ligar o robô do SAC (`src/lib/sac/consultas.ts`) aos 126 livros reais do Supabase (em vez dos dados de exemplo).
   - `[~]` **B3.** *(19/12, Claude Code: código pronto e tabela `procuram_se` aplicada; falta aprovar a tela)* Persistir os pedidos de *"A gente procura para você"* (`src/lib/procuramSe.ts` + `PecaProcura.tsx`) em tabela real `procuram_se` no Supabase e criar a visualização dessa lista no dashboard (proposta rápida antes se incluir nova tela no painel).
   - `[x]` **B4.** *(19/12, Claude Code)* Investigar e corrigir o aviso `"Date.now() while prerendering"` em `/` e `/acervo` no `next dev` (`src/lib/acervo/servidor.ts`).
   - *Arquivos exclusivos (Antigravity não mexer):* `src/lib/sac/*`, `src/components/sac/*`, `src/lib/procuramSe.ts`, `src/components/acervo/PecaProcura.tsx`, `src/lib/acervo/servidor.ts`, `src/components/SacolaGaveta.tsx`, `src/lib/sacola.ts`, `src/components/Cabecalho.tsx`, `src/components/BotaoSacola.tsx`, migration/tabela `procuram_se` no Supabase e novos arquivos dedicados de "Procuram-se" no dashboard.
   - *Coordenação:* validar com `npx tsc --noEmit` e `npm run lint` e avisar no `docs/STATUS.md`; evitar rodar `npm run build` / `vercel deploy` ao mesmo tempo que o outro agente.
   - **Resultado da Frente B (19/12, por Claude Code — sem commit):**
     - **B4:** `carregarLivrosSiteServidor()` agora chama `await connection()` (`next/server`) antes do Supabase. O cliente do Supabase lê `Date.now()` para validar a sessão antes de qualquer `fetch`, e o `new Date()` do "hoje" também saía na pré-renderização com `cacheComponents`. Sem Supabase, `/` e `/acervo` abrem sem aviso no `next dev`. **Com o Supabase logado não deu para conferir** (falta login neste agente): vale abrir o `next dev` logado e ver se o aviso sumiu.
     - **B2:** novo `src/lib/sac/catalogo.ts`. O chat carrega os livros reais pelo navegador quando a página fica ociosa (mesma consulta do site: tudo que não está `Vendido`, convertido por `bancoParaLivroSite`). `buscarLivros()` em `consultas.ts` usa `livrosDoCatalogo()`. Sem Supabase ou sem permissão, continua com a lista de exemplo. Testado no navegador no caminho da lista de exemplo ("vocês têm dom casmurro?" sugere o livro, 0 erros). **Atenção no lançamento ao público:** hoje a RLS de `livros` só deixa `authenticated` ler; ao abrir o site, liberar leitura de `anon`, senão o robô cai na lista de exemplo.
     - **B3:** SQL em `supabase/migrations/20261219120000_criar_procuram_se.sql` (tabela `procuram_se`; `anon`/`authenticated` só inserem com `situacao = 'novo'`; ler, marcar e apagar só a equipe com linha em `perfis`; Realtime ligado). **Aplicado pelo Thiago no SQL Editor em 19/12.** Conferido por Claude Code: leitura anônima via REST bloqueada (`401 permission denied`). **Testes de Claude Code em 19/12, a pedido do Thiago:** na API como visitante anônimo, 8 de 8 passaram. O pedido válido entra (`201`). São barrados: pedido já `avisado`, WhatsApp inválido, livro com 1 ou com 200 letras, ler, marcar e apagar. **Ficou 1 linha de teste na tabela** (`livro = 'TESTE Claude Code - pode apagar'`), que só a equipe consegue apagar. No navegador (`next dev` sem Supabase, 1440 e 375 px), o WhatsApp inválido é barrado, "Pedido anotado!" aparece, o pedido vai para a fila `sebolinhas:procuram-se:pendentes` e a lista antiga migra para ela, com 0 erros no console. Não testado: o formulário enviando direto ao Supabase com o site logado (exige login); o equivalente pela API passou. `src/lib/procuramSe.ts` foi reescrito: `adicionarProcuraSe()` agora é `async` e grava no Supabase; se falhar, guarda em `sebolinhas:procuram-se:pendentes` e reenvia depois. A lista antiga `sebolinhas:procuram-se` migra para essa fila. `listarProcuramSe`, `marcarProcuraSe` e `ouvirProcuramSe` (Realtime) ficaram prontos para o dashboard. `PecaProcura.tsx` mostra "Anotando..." enquanto envia. **Tela do dashboard:** proposta em `docs/proposta-procuram-se.md`, aguardando aprovação. Ela precisa de 1 linha no menu do `Painel.tsx` (arquivo não exclusivo; combinar antes).
     - **B1 (bombardeio da sacola):** personas primeira vez, direto ao livro, pressa, só teclado, tentar quebrar, duas abas e celular lento, em `1440×900` e `375×812` (toque), com Playwright no Chrome e `next dev` sem Supabase (livros de exemplo). 1ª rodada: 15 achados. Corrigidos em `SacolaGaveta.tsx`:
       1. CEP colado era cortado antes da máscara (`maxLength=9`: "CEP: 01310-100" virava "0131"). Agora a máscara limita sozinha.
       2. O cabeçalho contava livros vendidos ou fora do estoque até abrir a sacola. Agora a sacola sincroniza assim que o catálogo chega, e o aviso aparece na próxima abertura.
       3. "Confirmar limpeza" ficava armado para sempre. Agora desarma em 4 s.
       4. "Desfazer" só devolvia o último livro quando se removiam vários. Agora devolve todos dos últimos 5 s, nas posições de antes ("Removidos: 2 livros").
       5. Alvos de toque menores que 44 px no celular ("Ok" do aviso, título do livro, "Desfazer").
       6. CEP incompleto sumia da mensagem sem avisar. Agora aparece a dica "Falta completar o CEP (8 números)…".
       2ª rodada: 0 bugs. **Ponto em aberto:** em conexão muito lenta (50 KB/s), o toque na sacola antes do JS carregar não faz nada. Medido no `next dev` (bundle sem minificar); vale repetir no build de produção. **Combinado com a Frente A1:** `Acervo.tsx` precisa continuar passando a lista **completa** para `registrarCatalogo()`. Uma lista filtrada faria a sacola tirar livros fora do filtro.
     - Validações: `npx tsc --noEmit` e `npm run lint` limpos. Não rodei `npm run build` nem deploy.
   - **Publicação (19/12, por Claude Code, a pedido do Thiago):** as frentes A1 e B e o conteúdo pendente foram commitados e enviados ao GitHub (`734b15f`), com `tsc` e `lint` limpos. **Deploy em produção bloqueado pela Vercel** (`TEAM_ACCESS_REQUIRED`): a CLI deste PC está logada como `sdiaslu01`, e o autor do commit (e-mail do Thiago) não é membro do time `sebolinhas` no plano Hobby. O site no ar não mudou. **Próximo passo:** o Thiago entra na CLI com a conta dona do time ou decide como dar acesso. Depois, rodar `npx vercel deploy --prod` (o build roda na Vercel, sem mexer no `.next` local que serve a porta 3000).

### Rodada 2 — Próxima fila (aguardando conclusão da Rodada 1)

3. `[ ]` **Dashboard: Edição rápida de preços/status em lote no Acervo** (facilitar a precificação dos 126 livros e conferência das 6 lombadas).
4. `[ ]` **Dashboard: Pedidos e reservas reais no Supabase** (substituir dados fictícios da aba Pedidos, com baixa automática no acervo).
5. `[ ]` **Dashboard: Upload de fotos reais das capas pelo celular (Supabase Storage)** — assim que as fotos começarem a ser tiradas.
6. `[ ]` **Lançamento ao público:** configurar `Site URL` e *Redirect URLs* no Supabase Auth, liberar leitura pública de `/` e `/acervo` mantendo `/dashboard/**` privado, revisar nomes de exibição em `perfis` (`thiago.keiji02` / `sdiaslu01`) e trocar o logo provisório.

## Próximos passos (histórico anterior à Regra 7)

1. **Finalizar URL no Supabase + testar em 2 aparelhos:** abrir `Authentication → URL Configuration` no Supabase e adicionar `https://sebolinhas-theta.vercel.app` (`Site URL`) e `https://sebolinhas-theta.vercel.app/auth/confirmar` (*Redirect URLs*), confirmar *Allow new users to sign up* desligado e testar em 2 sessões simultâneas (PC do Thiago + celular/PC da esposa) a edição em tempo real em **Conteúdo** e **Acervo**.
2. **Resolver pendências do inventário antes dos posts com preço:** definir preços de livros e kits na aba **Acervo**, conferir as 6 lombadas duvidosas (`L056`, `L072`, `L074`, `L075`, `L076`, `L100`/`L101`), confirmar autores faltantes (`L050`, `L057`, `L066`, `L087`), volumes de *A Maldição do Tigre* e fotografar as capas para carrosséis/Stories (checklist completo em `conteudo/CALENDARIO.md`).
3. **Executar os posts da semana no novo cronograma:** definir responsáveis nas postagens já carregadas em **Conteúdo** (e opcionalmente atualizar os nomes de exibição em `public.perfis`, hoje `thiago.keiji02` e `sdiaslu01`).
4. Terminar o acervo e o SAC. Depois, rodar o **bombardeio de testes** (regra 3 do `AGENTS.md`) nas
   novidades, corrigir os bugs e levar as sugestões ao Thiago.
3. Commit das novidades (incluindo as melhorias de UI, movimento suave e acessibilidade de 16/12 por Antigravity), quando o Thiago pedir.
   - Avaliar com o Thiago as sugestões não-bug do bombardeio (ex.: `sacola` interativa quando vazia, cópia de *"Alterações"* vs *"Alterações pedidas"*, e ajustes finos de largura intermediária `~1265 px`).
4. Colocar no dashboard a lista "Procuram-se" (pedidos do "A gente procura para você") e a edição dos
   "Procurados agora".
5. Definir o horário real do SAC e o caminho de produção do chat: próprio com Supabase, Crisp/Tawk ou
   WhatsApp.
6. Escolher o backend (banco, autenticação do dashboard, pagamento, frete) e trocar os dados de
   exemplo.
7. Trocar o logo provisório e as capas de exemplo pelos arquivos reais.

## Documentação e regras

- Regra complementar para o Antigravity alinhada em `.agents/rules/atualizar-status.md` (e regra global local da máquina) seguindo o protocolo de 5 pontos de `docs/STATUS.md`, sem alterar o `AGENTS.md` (fonte única das regras).
- **Regra 7 adicionada em `AGENTS.md` (17/12/2026, decidida pelo Thiago, registrada por Antigravity):** próximos passos sugeridos só entram na seção **"Próximos passos aprovados"** de `docs/STATUS.md` após aprovação do Thiago, ordenados por prioridade com estado (`[ ]`, `[~]` + agente/arquivos, `[x]` + data/agente) para orientar Claude Code, Antigravity e qualquer outro agente. Regra complementar alinhada em `.agents/rules/atualizar-status.md`.
- **Regra 8 adicionada em `AGENTS.md` (17/12/2026, decidida pelo Thiago, registrada por Antigravity):** `conteudo/LISTA-CONTEUDO.md` é a passagem de bastão única de conteúdo entre Antigravity (PC Thiago), Claude Code (PC Thiago) e Claude Code (PC Esposa), com trava `[~]` por agente + PC, **sincronização obrigatória com o Dashboard (Supabase)** antes de gerar conteúdo (o Dashboard sempre vence em datas, livros, etapa e legenda) e sincronização da pasta `conteudo/` via GitHub privado (`git pull --rebase` ao começar e commit/push apenas de `conteudo/` ao encerrar). Regra complementar alinhada em `.agents/rules/atualizar-lista-conteudo.md`.
- **Regra 9 atualizada em `AGENTS.md` (19/12/2026, decisão do Thiago registrada por Codex):** quando houver passagem de bastão, o prompt completo deve vir em um bloco de código Markdown separado, pronto para copiar e enviar; a resposta também informa qual IA abrir e ações manuais necessárias. Regra complementar alinhada em `.agents/rules/atualizar-status.md`.
