<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Seboreando — contexto compartilhado (fonte única de verdade)

Este arquivo vale para **todos os agentes** que trabalham no projeto (Claude Code, Antigravity e outros).
Regras do projeto ficam **só aqui**. O bloco acima, entre `BEGIN/END:nextjs-agent-rules`, é gerado pelo
`next dev`: não edite nem apague.

## Visão geral
**Seboreando** (*de sebo* + *saborear*) é um sebo online (livros usados) com duas partes no mesmo app Next.js:
- **Site da loja** (`/`, `/acervo`): vitrine com a estante de novidades, acervo completo com filtros,
  ficha do livro com prévia folheável, sacola e chat de atendimento (SAC).
- **Dashboard de gestão** (`/dashboard/**`): visão geral, acervo, pedidos, clientes, relatórios,
  conteúdo das redes sociais (estilo Notion) e caixa de atendimento do SAC.

Estado atual: **site no ar, com backend parcial.** A loja é pública; só o `/dashboard` exige login.
- **No Supabase (banco e login):** livros, postagens do Conteúdo, "Procuram-se", pedidos feitos no site
  e perfis da equipe.
- **No servidor do app (`src/app/api/`):** frete (Melhor Envio) e pagamento (Mercado Pago), este ainda
  em testes.
- **Ainda sem dados reais:** a Visão geral usa exemplos de `src/data/` (menos o cartão de pedidos); Clientes e
  Relatórios estão vazias; as conversas do SAC ficam no `localStorage` e só sincronizam no mesmo
  navegador.
- **Publicação:** Vercel, a cada push na `marca-sebolinhas`.

O andamento de cada parte está em `docs/STATUS.md`; em caso de diferença, o STATUS vence.

## Stack
| Item | Versão |
|---|---|
| Next.js (App Router, Turbopack, `cacheComponents`) | 16.4.6 |
| React / React DOM | 19.3.0 |
| TypeScript | 5 |
| Tailwind CSS (via `@tailwindcss/turbopack`) | 4.3.3 |
| motion (animações) | 14 |
| lenis (rolagem suave do site) | 1.3 |
| lucide-react (ícones) | 1.92 |
| @dnd-kit/core (arrastar e soltar no dashboard) | 6.3 |
| react-pageflip (prévia folheável) | 2.0 |

## Comandos
| Para | Comando |
|---|---|
| Instalar | `npm install` |
| Desenvolvimento (http://localhost:3000) | `npm run dev` |
| Build de produção | `npm run build` |
| Rodar o build | `npm start` |
| Lint | `npm run lint` |
| Checar tipos | `npx tsc --noEmit` |
| Testes automatizados | ainda não há; a validação é lint + tipos + build + teste no navegador (veja "Testes") |

## Mapa de pastas
| Pasta | Papel |
|---|---|
| `src/app/` | Rotas do App Router: site (`page.tsx`, `acervo/`) e dashboard (`dashboard/**`, com layout próprio). |
| `src/app/globals.css` | Tokens da marca (cores, raios, sombras, fontes) e estilos globais do site. |
| `src/app/dashboard/dashboard.css` | Estilos do dashboard, todos escopados em `.painel`. |
| `src/components/` | Componentes do site (estante, ficha do livro, cabeçalho, seções da home). |
| `src/components/acervo/` | Grade, filtros e sugestões da página `/acervo`. |
| `src/components/categorias/` | Seção "Escolha por onde começar" (CSS próprio com prefixo `cat-`). |
| `src/components/sac/` | Chat de atendimento do site. |
| `src/components/dashboard/` | Componentes do dashboard; subpastas `conteudo/` e `atendimento/` por tela. |
| `src/data/` | Dados de exemplo e contratos de tipos (livros, categorias, pedidos, postagens, procurados). |
| `src/lib/` | Lógica sem interface: sacola, "procuram-se" e o motor do SAC (`lib/sac/`). |
| `public/` | Imagens servidas: capas e páginas de exemplo (`livros/`), símbolos da marca (`marca/`). |
| `scripts/` | Scripts auxiliares (`gerar-exemplo.mjs` gera as imagens de exemplo dos livros). |
| `fotos-originais/` | Fotos originais dos exemplares, antes do tratamento para `public/livros/`. |
| `conteudo/` | Produção de vídeos e conteúdo das redes sociais (canal dark), com a lista compartilhada `conteudo/LISTA-CONTEUDO.md`. |
| `docs/` | Documentação e passagem de bastão entre agentes (veja abaixo). |
| `.claude/` | Configuração específica do Claude Code (launch do dev server, skills do projeto). |

## Documentação (`docs/`)
| Arquivo | Para quê |
|---|---|
| `docs/STATUS.md` | O que está pronto, em andamento, bugs conhecidos e próximos passos. **Atualize ao terminar uma tarefa.** |
| `docs/ARQUITETURA.md` | Modelo de dados, rotas, armazenamento e decisões técnicas. |
| `docs/proposta-*.md` | Propostas de funcionalidades aprovadas pelo Thiago (a especificação a seguir). |
| `docs/sac.md` | Documento técnico do protótipo do SAC. |
| `docs/marca-seboreando/` | **Guia oficial da marca:** cores, letras, logos, assinatura (`@seboreando`), favicon e gerador. |
| `docs/referencias/` | Material antigo de consulta (marca anterior). Não usar em peça nova. |
| `docs/historico/` | Registros antigos (comparações de antes/depois). |

## Regras de trabalho
1. **Proposta antes do código.** Antes de alterar o código de uma funcionalidade nova, descreva em
   detalhe como ela vai funcionar (telas, comportamento, textos, regras, erros, celular e desktop) num
   arquivo `docs/proposta-*.md` e espere a aprovação do Thiago.
2. **Partes separadas.** Trabalho com várias partes é dividido por área (site, dashboard, dados), com
   arquivos que não se sobrepõem. Quem coordena confere o resultado e mostra no navegador.
3. **Bombardeio de testes em toda funcionalidade nova** (site e dashboard). Antes de dar como pronta,
   ela é testada por vários agentes em paralelo, cada um no papel de uma pessoa diferente usando o
   produto de verdade no navegador:
   - **Site:** quem chega pela primeira vez sem saber o que é um sebo; quem já sabe o livro e vai
     direto à busca; quem compra presente para criança; idoso com pouca intimidade com internet; quem
     só usa o celular, com tela pequena e conexão lenta; quem navega só pelo teclado ou com leitor de
     tela; quem tem pressa e clica rápido em tudo; cliente irritado com pedido atrasado; quem tenta
     quebrar o site (campos vazios, textos enormes, caracteres estranhos, voltar e avançar).
   - **Dashboard:** dono cadastrando livros no fim do dia; atendente com várias conversas abertas;
     quem organiza as postagens da semana; quem só abre no celular; quem usa só o teclado; quem tenta
     quebrar (datas inválidas, arrastar para fora, apagar tudo, duas abas abertas).
   - Cada um testa em 1440 px e 375 px, lê o console e relata **bugs** (com passo a passo),
     **pontos fracos** e **sugestões**. Bugs são corrigidos; sugestões vão ao Thiago antes de aplicar.
4. **Git.** Commit só quando o Thiago pedir. Não troque de branch nem use `stash`, `checkout` ou
   `reset` para desfazer o trabalho de outro agente. Mensagens de commit em português. (Única
   exceção: sincronização da pasta `conteudo/` prevista na Regra 8 quando o remoto GitHub estiver
   configurado.)
   - **Sincronização entre computadores (decidida pelo Thiago em 20/12/2026):** o GitHub
     (`origin`, branch `marca-sebolinhas`) é o ponto de encontro do PC Thiago e do PC Esposa.
     **Ao começar qualquer tarefa**, rode `git pull --rebase` antes de ler o `docs/STATUS.md`.
     **Status e conteúdo vão na hora:** ao assumir, pausar ou terminar uma tarefa, faça commit e
     `git push` só de `docs/STATUS.md`, `docs/` e `conteudo/`, para o outro PC saber o que está em
     andamento (`[~]`), o que foi feito e o que falta. **Código só com aprovação:** como todo push na
     `marca-sebolinhas` publica o site, mudanças em `src/`, `public/`, `supabase/` ou configuração
     só sobem depois do ok do Thiago; até lá, registre no STATUS quais arquivos estão alterados e
     ainda não enviados. Se o pull der conflito, mescle preservando os dois lados (sem `reset`,
     `checkout` ou `push --force`).
   - **Ciclo de cada etapa (decidido pelo Thiago em 20/12/2026), para todos os agentes de todos os
     computadores:**
     1. **Puxar:** `git pull --rebase` (ou `git pull --ff-only`, se houver arquivos de outro agente
        ainda não enviados) e ler `docs/STATUS.md` antes de escolher o que fazer.
     2. **Conferir quem está fazendo o quê:** nunca pegue uma etapa marcada `[~]` por outro agente ou
        computador; escolha outra ou pergunte ao Thiago.
     3. **Marcar antes de começar:** registre a etapa como `[~]` no `docs/STATUS.md`, com agente +
        computador (ex.: `Claude Code (PC Thiago)`, `Claude Code (PC Esposa)`,
        `Antigravity (PC Thiago)`) e os arquivos em que vai mexer, e faça commit e `git push` do
        STATUS **antes** de mexer em qualquer outro arquivo.
     4. **Finalizar e avisar:** ao concluir a etapa, troque para `[x]` (com data, agente + computador e
        o que ficou pronto) e faça commit e `git push` do STATUS na hora. Se parar no meio, deixe `[~]`
        com o que falta, ou volte para `[ ]` se outro agente puder assumir.
     5. **Repetir** o ciclo para a etapa seguinte: uma etapa por vez, sempre puxando antes e enviando
        depois, para que o GitHub mostre o tempo todo o que está em andamento e o que já terminou.
5. **Conferir antes de entregar:** `npx tsc --noEmit`, `npm run lint` e o fluxo no navegador.
6. **`docs/STATUS.md` é a passagem de bastão** entre o Claude Code, o Antigravity e qualquer outro
   agente. É o **único** arquivo de status do projeto: não crie outro (nada de STATUS na raiz,
   CHANGELOG, NOTAS ou parecidos).
   - **Ao começar qualquer tarefa**, leia primeiro o `docs/STATUS.md` (o que o outro agente fez, o que
     está em andamento e em quais arquivos ele está mexendo; não mexa nesses arquivos) e este
     `AGENTS.md`.
   - **Sempre que alterar qualquer coisa** (código do site ou do dashboard, documentos em `docs/`,
     propostas, decisões de conceito ou de regras), atualize o `docs/STATUS.md` antes de encerrar a
     tarefa, mesmo que ela tenha ficado pela metade.
   - **O que registrar:** a data em "Última atualização" e quem atualizou (`por Claude Code`,
     `por Antigravity` ou `por Codex`); o que ficou pronto e o que foi alterado ou decidido; o que está
     em andamento e em quais arquivos; bugs novos; próximos passos.
   - Edite as seções que já existem, mantendo o formato. Não apague o que o outro agente escreveu; se
     algo dele ficou desatualizado por causa do seu trabalho, corrija e diga que foi você.
   - Este `AGENTS.md` é a fonte única das regras e só muda quando o Thiago decidir uma regra nova.
     A regra em `.agents/rules/atualizar-status.md` complementa esta e não a substitui.
   - Uma tarefa só termina depois que o `docs/STATUS.md` estiver atualizado. No fim de cada resposta,
     confirme em uma linha: "docs/STATUS.md atualizado".
7. **Próximos passos aprovados ficam no `docs/STATUS.md`.**
   - Ideias e sugestões de próximos passos devem ser apresentadas ao Thiago primeiro; só entram na
     seção **"Próximos passos aprovados"** de `docs/STATUS.md` **depois da aprovação dele**.
   - Assim que o Thiago aprovar, registre a lista em ordem de prioridade com estado explícito:
     `[ ]` pendente, `[~]` em andamento (informando qual agente e em quais arquivos está mexendo) ou
     `[x]` concluído (com data e agente).
   - Todo agente (Claude Code, Antigravity ou outro) consulta essa seção ao iniciar para saber
     exatamente o que está aprovado, o que já está ocupado e o que pode puxar em seguida.
8. **`conteudo/LISTA-CONTEUDO.md` é a passagem de bastão de conteúdo entre agentes e computadores**
   (Antigravity no PC do Thiago, Claude Code no PC do Thiago e Claude Code no PC da esposa). É o
   **único** arquivo de lista e fila de conteúdo: não crie cópias ou listas paralelas.
   - **Ao começar qualquer tarefa de conteúdo**, rodar `git pull --rebase` (quando o remoto `origin`
     estiver configurado), **sincronizar os dados reais do Dashboard (Supabase)** executando
     `npm run conteudo:sincronizar` (ou via `supabase_mcp` →
     `node scripts/sincronizar-dashboard-conteudo.mjs --entrada <arquivo>`) e ler
     `conteudo/LISTA-CONTEUDO.md` + `conteudo/acervo/dashboard-ao-vivo.json` para ver o que já foi
     feito, o que mudou no painel e em quais pautas outro PC ou agente está mexendo (`[~]`). **Se
     houver diferença entre texto antigo e o Dashboard (livros escolhidos, datas, etapa, legenda ou
     estoque), o Dashboard sempre vence.** **Nunca pegue uma pauta já marcada como `[~]` por outro
     PC/agente.**
   - **Ao assumir uma pauta**, marcar como `[~]` indicando sempre **agente + computador**
     (`Antigravity (PC Thiago)`, `Claude Code (PC Thiago)` ou `Claude Code (PC Esposa)`) e a pasta
     ou arquivos em `conteudo/producoes/`; registrar na seção "Em andamento agora" e sincronizar
     `conteudo/` no GitHub antes de produzir.
   - **Ao encerrar qualquer tarefa de conteúdo (mesmo pela metade)**, atualizar
     `conteudo/LISTA-CONTEUDO.md` (data em "Última atualização", autoria com agente + PC, status
     `[ ]` / `[~]` / `[A]` / `[x]` / `[!]`, linha no "Registro rápido de atualizações") sem apagar o
     que outro PC ou agente escreveu. Quando o remoto `origin` estiver configurado, fazer
     `git add conteudo/`, commit em português apenas dos arquivos de `conteudo/` e `git push`
     (nunca incluir alterações de `src/` ou outras pastas nesse commit automático).
   - **Conflito no pull:** nunca use `git reset`, `checkout` ou `push --force` para sobrescrever o
     outro PC; resolva preservando as atualizações dos dois computadores.
   - **Confirmação:** ao fim de toda resposta que envolver a lista ou criação de conteúdo, confirme em
     uma linha: `conteudo/LISTA-CONTEUDO.md atualizado`.
9. **Fluxo do time de IAs (Antigravity, Claude Code, Codex e Gemini) e passagem de bastão ao Thiago.**
   - **Papéis sugeridos para aproveitar o melhor de cada IA:**
     - **Antigravity:** UI/UX visual, animações suaves, navegador integrado, MCPs (Vercel e Supabase),
       build/deploy e coordenação das rodadas.
     - **Claude Code:** arquitetura, regras de negócio complexas, propostas detalhadas
       (`docs/proposta-*.md`), fluxos ponta a ponta e bombardeios com Playwright.
     - **Codex:** revisão cruzada (*code review* / QA do `git diff` antes ou depois das rodadas),
       SQL/migrations/RLS, scripts utilitários, testes automatizados e correções cirúrgicas de bugs.
     - **Gemini:** geração visual e criativa para marketing (`conteudo/`, capas provisórias
       ilustradas, ideias de carrosséis e ganchos para o `@seboreando`), sempre dentro das Regras 10 e 12.
   - **Execução coordenada:** frentes paralelas sempre em **arquivos exclusivos** (Regra 2). Apenas
     **1 agente por vez** executa `npm run build` ou `vercel deploy --prod` (nunca dois buildando ou
     publicando ao mesmo tempo). Toda atualização em `docs/STATUS.md` leva autoria explícita
     (`por Antigravity`, `por Claude Code` ou `por Codex`).
   - **Passagem de bastão explícita para o Thiago (obrigatória):** sempre que uma IA terminar sua
     parte ou precisar passar o trabalho para outra IA, deve entregar no fim da resposta um bloco
     curto e direto dizendo **exatamente o que fazer**. O prompt deve estar completo e pronto para
     copiar, dentro de uma caixa Markdown separada (bloco de código), sem depender de instruções
     espalhadas pelo restante da resposta:
     1. **Qual IA abrir** (Antigravity, Claude Code, Codex ou Gemini);
     2. **O prompt pronto para copiar e colar**, em bloco de código próprio, citando `AGENTS.md`,
        `docs/STATUS.md`, o escopo e os arquivos envolvidos;
     3. **Qualquer ação manual do Thiago** antes ou depois (ex.: aprovar proposta, rodar SQL no
        Supabase ou testar uma tela no navegador).
10. **Identidade fixa dos posts, carrosséis e vídeos: recortes de papel (decidida pelo Thiago em
    29/12/2026; substitui as silhuetas escuras de 20/12/2026 e os posts verdes da marca antiga).** Vale para
    todo conteúdo do Seboreando, em qualquer agente e computador. Modelos prontos para começar:
    `conteudo/modelos/post-papel/` (post e carrossel) e `conteudo/modelos/video-papel/` (Reels). Detalhes em
    `conteudo/PIPELINE.md` (seção 4) e `conteudo/biblioteca/identidade-dark.md` (seção 6).
    - **Estilo:** **recortes de papel em camadas**, feitos em código (Three.js; no vídeo, quadro a
      quadro + FFmpeg). O post usa o mesmo desenho, as mesmas letras e as mesmas cores do vídeo, parado.
      Papel com relevo de fibra, corte limpo, sombra larga e afastada, muita profundidade.
      **As cenas não usam imagem gerada por IA.** Única exceção: no **fechamento** (a revelação do livro no
      fim), enquanto o exemplar não tiver foto oficial, pode aparecer a capa provisória feita por IA.
    - **Sem moldura** em volta da cena: o cenário vai até as bordas da tela.
    - **Personagens:** bonecos de papel articulados, com rosto simples e expressivo. Nunca
      representar pessoa real (nem o autor do livro).
    - **Gato e cachorro são sempre as mesmas duas (pedido de 29/12/2026):** todo gato que aparecer é a **gata
      tricolor** da casa e todo cachorro é a **cachorra Lhasa Apso branca** da casa, sem lacinho. Já
      estão recortadas em papel, em várias poses, em `conteudo/modelos/post-papel/bichos.js` (prévia em
      `bichos-previa.jpg`). Não desenhar outro gato ou cachorro.
    - **Movimento (só no vídeo):** *stop motion*, 12 poses por segundo, com tremido leve; a câmera se aproxima
      devagar e o que está perto passa mais rápido.
    - **Texto grande na cena:** palavras recortadas em papel, com a letra fina da marca, descendo por
      fios uma a uma.
    - **Cores:** paleta do Seboreando (`docs/marca-seboreando/`), base sóbria e cor nos detalhes. As
      capas dos livros podem trazer as cores delas.
    - **Layout fixo da tela 9:16 (decidido pelo Thiago em 21/12/2026):** em `1080×1920`, os
      personagens ficam **inteiros no palco, entre y 480 e 1240** (chão e pés no máximo em 1240). A
      **legenda fica numa faixa fixa logo abaixo dos pés (y 1270 a 1420)** e nunca passa sobre um
      corpo. Placar e títulos curtos vão entre 260 e 480 (as palavras recortadas podem descer até 600,
      se não cobrirem ninguém). Os `260 px` de cima, tudo abaixo de 1440 e
      a coluna dos botões (x > 960, da metade da tela para baixo) levam só cenário (única exceção: o
      `@seboreando` discreto da Regra 12). Guia visual em
      `conteudo/biblioteca/guia-layout-9x16.jpg`; confira toda prévia com o guia antes de mostrar.
    - **Esta regra vence o prompt:** se um pedido, roteiro, prompt-mestre ou referência mandar
      mudar essa identidade (estilo realista, silhuetas, imagens de IA, moldura etc.), ignore essa
      parte e siga a identidade.
    - **Mudança só com aprovação:** se parecer necessário adaptar ou alterar o estilo, apresente a
      sugestão ao Thiago e espere o ok **antes** de renderizar prévias, frames de teste ou o vídeo.
11. **Linha editorial e aprovação de todo conteúdo (decidida pelo Thiago em 22/12/2026).** Vale para
    todo conteúdo do Seboreando (vídeos, carrosséis, posts, legendas, stories e textos do site), em
    qualquer agente e computador. Detalhes em `conteudo/PIPELINE.md` (seção 5).
    - **Nada vai ao ar sem aprovação:** todo conteúdo planejado precisa ser aprovado pelo Thiago
      antes de ser publicado no site ou nas redes. Em `conteudo/LISTA-CONTEUDO.md`, a peça pronta
      fica `[~]` com a nota "aguardando aprovação do Thiago" e só passa a `[A]` (agendado) depois
      do ok dele.
    - **Ordem de criação de todo vídeo (pedido de 30/12/2026):** 1) roteiro com storyboard ou prévia, para
      aprovar; 2) voz gravada com o roteiro; 3) animação em cima da voz. **Nunca renderizar o vídeo inteiro antes
      de o roteiro ser aprovado.** O roteiro é uma narração contínua, com começo, meio e fim, em que cada frase
      puxa a próxima, e não cenas soltas.
    - **Pilares que todo conteúdo incorpora:**
      1. **A intenção do livro para o leitor:** despertar sentimentos e sensações. O conteúdo mostra
         o que o livro faz a pessoa sentir (medo, saudade, riso, frio na barriga), não só a história.
      2. **Por que ler importa:** a leitura não é só para aprender; é também diversão. O tom convida
         a ler por prazer, sem cara de obrigação ou de aula.
    - O Thiago pode acrescentar novos pilares; eles entram nesta lista e na seção 5 do `PIPELINE.md`.
    - **Por enquanto, nada gravado (decisão do Thiago em 22/12/2026):** o Thiago ainda não está com
      os livros, então todo conteúdo é produzido digitalmente pelos agentes (vídeo animado em código
      pela Regra 10, carrossel e post desenhados em código, stories digitais). Nenhuma pauta pode
      depender de filmar ou fotografar os exemplares. Conteúdo gravado só quando o Thiago pedir, à parte.
12. **Assinatura da marca em todo conteúdo: `@seboreando`, xícara e logo (decidida pelo Thiago em
    29/12/2026).** Vale para todas as IAs e computadores. Peças prontas e medidas em
    `docs/marca-seboreando/assinatura/` (veja `guia-de-posicao.png`); não redesenhar.
    - **Post e carrossel:** `@seboreando` no **canto inferior esquerdo de todas as lâminas**.
    - **Carrossel:** a **marca da xícara** aparece, de alguma forma, na **primeira ou na última lâmina**
      (a mancha solta, o símbolo com o S ou o logo).
    - **Reels e outros vídeos:** `@seboreando` visível e **discreto o vídeo todo** (embaixo, à esquerda, logo
      depois da faixa de legenda) e, **no final, o logo com o `@seboreando`**.
    - Nada da marca antiga (`sebolinhas`, `@sebolinhas_`, verde, Fraunces, DM Sans) em peça nova.
    - **Exceção, só com ordem do Thiago:** o carrossel de apresentação "não siga este perfil."
      (`conteudo/producoes/2026-12-29_apresentacao-seboreando-carrossel/`) sai sem o arroba, porque o nome novo
      é a surpresa da lâmina 5. Nenhuma outra peça herda essa exceção.

## Código
- **Next 16 não é o Next do treinamento:** leia `node_modules/next/dist/docs/` antes de usar APIs de
  rota, busca, cache ou Suspense. Com `cacheComponents`, hooks de URL (`usePathname`,
  `useSearchParams`) em Client Components precisam de `<Suspense>`.
- TypeScript estrito, componentes funcionais, nomes de arquivos, componentes e variáveis **em
  português** (`LivroAberto`, `useAutoEsconder`, `linkAcervo`).
- Contratos compartilhados ficam em `src/data/` (ex.: `categorias.ts` com `linkAcervo()`); não
  duplique listas de categorias, gêneros ou etapas em componentes.
- **CSS Modules não funcionam** neste projeto: a regra de turbopack em `next.config.ts` trata todo
  `*.css` como CSS global. Use Tailwind ou um `.css` comum com prefixo próprio (`cat-`, `ct-`…).
- Estilos do dashboard sempre escopados em `.painel`. Cuidado com nomes de classe genéricos no
  `globals.css`, que vazam para o dashboard.
- Dados no `localStorage` usam chaves com o prefixo `sebolinhas:` e versão de esquema quando o
  formato puder mudar.

## UI e marca
- Guia oficial: `docs/marca-seboreando/README.md` (e `cores.css`, `logo/`, `favicon/`, `previas/`).
  Em caso de dúvida, o guia vence.
- Nome: **Seboreando** (no masculino, "o Seboreando") em texto corrido; no logo, `seboreando` em minúsculas.
  Os arquivos oficiais ficam em `public/marca/` (copiados de `docs/marca-seboreando/`): use
  `seboreando-pequeno-*.svg` abaixo de 160 px de largura e `favicon.svg` até ~64 px.
- **Cores:** **vinho-terra** `#4C1B17` (base: fundos grandes e textos), **papel** `#FBFAF7` (fundo de leitura
  e texto sobre vinho), **linho** `#E9E4DA` (separa seções), **mostarda** `#E3B23C` (xícara, botões e
  destaques sobre vinho; blocos cheios com texto em vinho) e **ocre** `#8F6200` (caneta, círculos e xícara
  em fundo claro). Verde de sucesso, vermelho de erro e amarelo de aviso continuam com cores próprias (a
  mostarda da marca não se confunde com o amarelo de aviso no Dashboard).
- **Tipos:** **Square Peg** só em títulos grandes e em minúsculas no site (nunca em texto corrido, preço,
  formulários ou no Dashboard). **Hanken Grotesk** (300, 400 e 500) em todo o resto e no Dashboard inteiro.
  Raios 6 / 10 / 16 / 999 px.
- **Movimento:** fluido e calmo. Anime só `transform`, `opacity`, `clip-path` e traço de SVG, com
  `cubic-bezier(0.2, 0, 0, 1)` ou springs sem quique. Sempre respeite `prefers-reduced-motion`
  (só fades curtos).
- **Celular primeiro:** a maioria acessa pelo celular. Alvos de toque ≥ 44 px, nada de rolagem
  lateral escondida para achar conteúdo importante, sempre testar em 375 px.
- **Acessibilidade:** foco visível (mostarda sobre vinho, vinho sobre fundo claro), navegação por teclado,
  `aria-*` corretos, contraste AA.
- **Textos:** português do Brasil, tom simples, acolhedor e com humor leve, sem emoji na interface.

## Variáveis de ambiente
Copie `.env.example` para `.env.local`. Nunca versione valores reais.
| Nome | Uso |
|---|---|
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Opcional. ID do cliente OAuth do Google para sincronizar a tela Conteúdo com o Google Agenda. |
| `EMAIL_LOJA_USUARIO`, `EMAIL_LOJA_SENHA_APP` | Gmail da loja e a senha de app que mandam os e-mails dos pedidos. Sem elas, os e-mails ficam na fila. |
| `AVISO_EMAILS` | Quem da equipe recebe "Venda nova" e os alertas, separados por vírgula. |
| `SITE_URL` | Endereço público usado nos links dos e-mails. |
| `CRON_SECRET` | Protege a conferência diária dos pagamentos (`vercel.json`). |
