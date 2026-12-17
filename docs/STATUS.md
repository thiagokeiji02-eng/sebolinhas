# Status do projeto

Última atualização: **17/12/2026**, branch `marca-sebolinhas`, por Antigravity.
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
  - Projeto Vercel **`sebolinhas`** publicado em produção (**`https://sebolinhas-theta.vercel.app`** — time `sebolinhas`, Hobby gratuito; deploy atual `dpl_BxPzcRFxZNk2HnACVwjkNBvnJtMV` pronto), com `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `NEXT_PUBLIC_WHATSAPP_LOJA` configuradas e `.vercelignore` corrigido (ancorado na raiz `/conteudo` para não ignorar `src/app/dashboard/conteudo` e `src/components/dashboard/conteudo`).
  - **Validações após a última edição (17/12, por Antigravity):** `npm.cmd run build` concluído sem erros e deploy `dpl_BxPzcRFxZNk2HnACVwjkNBvnJtMV` pronto em `https://sebolinhas-theta.vercel.app` já com `NEXT_PUBLIC_WHATSAPP_LOJA` (`(18) 99135-1731`) ativa para o botão **"Pedir pelo WhatsApp"**. Em `public.postagens`, todas as **16 postagens reais do plano de conteúdo (17/12/2026 a 12/01/2027)** às 19h estão sincronizadas com `126` livros reais + `2` perfis.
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
- Validações: `npm run conteudo:sincronizar`, `npx tsc --noEmit` e `npm run lint` executados com 0 erros após as alterações de código.

## Próximos passos aprovados

*(Regra 7 do `AGENTS.md` — aguardando aprovação do Thiago para a fila sugerida em 17/12/2026. Legenda: `[ ]` pendente · `[~]` em andamento com agente e arquivos · `[x]` concluído com data e agente.)*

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
