# Arquitetura

Visão concisa. Para regras e convenções, veja `AGENTS.md`; para o andamento, `docs/STATUS.md`.

> **22/12/2026:** este arquivo descreve o código do pacote 2 da auditoria (venda de ponta a ponta), publicado em
> 22/12 e com o SQL já rodado no Supabase (veja `docs/STATUS.md`).

## Visão geral
Um único app **Next.js 16 (App Router, `cacheComponents`)**, publicado na Vercel. As páginas são
renderizadas no servidor quando possível; a interatividade fica em Client Components.

```
Navegador ──► Next.js (src/app)
               ├─ Loja:      /   /acervo   /pedido/[codigo]
               ├─ Painel:    /dashboard/** (login; layout próprio, sem o chat da loja)
               ├─ Login:     /entrar   /auth/*
               └─ API:       /api/frete   /api/pagamento/*   /api/pedidos/*   /api/capa
                       │
   Supabase (banco, login, tempo real)  +  Melhor Envio (frete)  +  Mercado Pago (pagamento)  +  Gmail da loja (e-mails)
                       │
   localStorage: sacola, chat da loja, fila do "Procuram-se" e rascunhos
```

- **No Supabase:** livros, postagens do Conteúdo, "Procuram-se", pedidos feitos no site e perfis da
  equipe. A loja lê os livros pela view pública `livros_vitrine` (tudo, menos os vendidos).
- **Ainda de exemplo** (módulos em `src/data/`): parte da Visão geral (o cartão de pedidos já é real) e as conversas da tela Atendimento.
  Essas telas mostram a faixa "Dados de exemplo" (`FaixaExemplo.tsx`).
- **Banco fora do ar:** a loja mostra "Voltamos já" (`VoltamosJa.tsx`) e nunca põe livros de exemplo à
  venda. Os livros de exemplo só aparecem no desenvolvimento sem Supabase configurado. Acervo vazio (`[]`) é
  outra coisa: "A estante está vazia por enquanto". A sacola nunca perde livros por falha do banco nem por um
  catálogo velho de outra aba; ela guarda o último catálogo bom.
- **Foto da capa:** a loja só usa a foto quando `tem_foto` está marcado e o endereço é um arquivo do site em
  `/livros/` (`ehFotoPermitida`, `lib/acervo/adaptador.ts`; é o único caminho de capa liberado em
  `images.localPatterns`). Fora disso, fica a capa provisória de `/api/capa`, com o selo "Capa ilustrativa". Para
  usar fotos do Supabase Storage, é preciso liberar o domínio em `images.remotePatterns` e mudar essa função.
- **Fotos do exemplar:** cada livro tem uma pasta em `public/livros/<código>/`: `capa.webp` (1400 px, para ampliar), `capa-p.webp`
  (celular e miniaturas), `recorte.webp` (só o livro, para a estante e as listas), `compartilhar.jpg` (redes) e
  `detalhe-N.webp`. Os nomes e medidas ficam em `src/lib/fotos.ts`. A coluna `livros.paginas` guarda os detalhes, um
  por item, no formato `endereço#legenda`.

## Rotas
| Rota | O que é |
|---|---|
| `/` | Home: abertura, estante de novidades, categorias, seções institucionais. |
| `/acervo` | Acervo completo em grade. Filtros e busca na URL (`?genero=`, `?idade=`, `?q=`…). |
| `/livro/<título>-<código>` | Página de um livro (ex.: `/livro/vidas-secas-L069`), com galeria, dados, saga e botão de compartilhar. Só o código no fim conta (`acharLivro`, `lib/linkLivro.ts`); os links antigos `/?livro=<id>` e `/acervo?livro=<id>` são levados para cá por `src/proxy.ts` (308). A prévia para redes usa `compartilhar.jpg` (1200×630). |
| `/pedido/[codigo]` | Situação de um pedido pago pelo site. |
| `/entrar`, `/auth/confirmar`, `/auth/redefinir`, `/auth/sair` | Login da equipe e redefinição de senha. |
| `/dashboard` | Visão geral (dados de exemplo, menos o cartão de pedidos). |
| `/dashboard/acervo`, `/pedidos`, `/procuram-se`, `/conteudo` | Telas com dados reais do Supabase. |
| `/dashboard/atendimento` | Tela com dados de exemplo. |
| `/dashboard/clientes`, `/relatorios`, `/configuracoes` | Ainda vazias. |
| `/dashboard/conteudo/postagem?id=…` | Página cheia de uma postagem. O id vai na busca porque uma rota `[id]` com `cacheComponents` quebrava o `usePathname` do layout. |
| `/api/frete` | Cotação de frete (Melhor Envio). |
| `/api/pagamento/criar`, `/api/pagamento/aviso` | Cria o pedido e abre o pagamento; recebe o aviso do Mercado Pago. |
| `/api/pedidos/avisos`, `/api/pedidos/cancelar` | Só para a equipe logada: envia os e-mails da fila; cancela o pedido e a cobrança. |
| `/api/pedidos/conferir` | Chamada diária da Vercel (`vercel.json`, 8h de Brasília), protegida por `CRON_SECRET`: confere pagamentos, solta reservas, manda a fila e apaga CPF antigo. |
| `/api/capa` | Capa provisória (SVG) para livro sem foto. |

O Google Agenda da tela Conteúdo é chamado direto do navegador (Google Identity Services + API do Calendar).

## Acesso ao painel
- `src/proxy.ts` (com `src/lib/supabase/proxy.ts`) é a barreira principal: sem sessão, `/dashboard/**` vai
  para `/entrar?proximo=…`. `sanitizarDestino` (`lib/supabase/config.ts`) só aceita voltar para o painel ou
  para a redefinição de senha.
- O layout do painel confere de novo no servidor (`obterSessaoServidor`, `lib/supabase/sessao.ts`):
  sem sessão vai para `/entrar`; conta sem linha em `perfis` vê "Sua conta não tem acesso ao painel"; banco
  fora mostra "O banco está acordando". **Toda conta da equipe precisa de uma linha em `perfis`.**
- Os dados ficam protegidos pela RLS do Supabase. Uma tela que passar a ler dados reais no servidor deve
  chamar `obterSessaoServidor` perto da leitura.
- Em produção, sem as variáveis do Supabase, o painel fica fechado (503 no proxy e a tela "O painel não
  está configurado").
- "Esqueci a senha" mostra a mesma mensagem para qualquer resposta do servidor (só falta de conexão tem
  texto próprio) e espera 1 minuto entre pedidos.
- Cabeçalhos de segurança em `next.config.ts`. A `Permissions-Policy` desliga câmera e microfone, entre
  outros: se um leitor de código de barras for criado, tire `camera` da lista.

## Pagamento pelo site
- Chave `PAGAMENTO_ONLINE` (`src/data/loja.ts`), ligada só com `NEXT_PUBLIC_PAGAMENTO_ONLINE=ligado`.
  **Desligada (padrão):** a sacola leva o pedido para o WhatsApp e `/api/pagamento/criar` responde 503.
  **Ligada:** a sacola vai ao frete e ao Mercado Pago; pedido com livro "A combinar" ou com mais de
  `LIVROS_POR_PEDIDO` (12) livros segue pelo WhatsApp.
- As funções do banco ficam nas migrations `20261220120000_pedidos_pagamento.sql` e
  `20261221120000_pedidos_prazo_e_limites.sql`. A segunda completa a primeira e roda **depois do código
  publicado** (o código novo funciona com o banco antigo; o contrário não, com mais de 12 livros). A de 20/12
  não deve ser rodada de novo depois dela.
- O prazo da reserva conta da criação do pedido e não renova: 30 min para começar a pagar, 60 min com Pix
  ou forma desconhecida, 3 dias com pagamento em análise (decidido pela forma do aviso atual). Boleto não é
  mais oferecido; o prazo antigo dele continua no banco.
  Pagamento recusado volta ao prazo de 30/60 min. Cobrança vencida ou cancelada devolve os livros na hora.
- Limites: 12 livros por pedido e 3 pedidos em aberto por WhatsApp, sempre; na Vercel, também limites por
  origem do acesso.
- **Compra repetida:** o navegador manda uma `tentativa` (uuid) com o pedido. A mesma tentativa devolve o mesmo
  pedido e a mesma cobrança, então uma resposta perdida na internet não cria dois pedidos.
- `pedidos_consultar` devolve `conflito`: pagamento aprovado com algum livro já vendido. A página do pedido
  mostra "Pagamento recebido" e pede contato para a devolução do dinheiro.
- Reservas vencidas são soltas por `pedidos_liberar_vencidos()`: pelo pg_cron (se ligado), ao criar um
  pedido e, depois da resposta, quando a loja vê uma reserva vencida (`lib/acervo/servidor.ts`).
- A tabela privada `privado.pedidos_origem` guarda só um resumo (não o endereço) de onde veio cada pedido,
  para os limites por origem; a linha é apagada na primeira limpeza depois que o pedido fecha e passa de
  24 horas. Fora da Vercel o pedido vai sem origem.

## Pedidos, e-mails e trava dos livros (pacote 2)
Migration `20261222120000_venda_ponta_a_ponta.sql`. Roda **antes** do código novo; o código antigo funciona com
ela. Se a de 20/12 ou a de 21/12 for rodada de novo, rode esta logo em seguida.
- **Mudança de situação só por função do banco.** A equipe usa `equipe_pedido_*` (enviar, saiu, entregar,
  rastreio, anotar, resolver, desfazer), que conferem `perfis`; não há gravação direta em `pedidos`. Elas
  recebem o que a pessoa estava vendo e recusam com `valor_mudou` ou `situacao_mudou` se outra pessoa mudou
  antes. "Desfazer" só vale para a última mudança.
- **Problemas do pedido** (`problema`): valor diferente, livro já vendido, reembolso parcial, contestação. O
  painel pede confirmação para "Marcar como resolvido"; se há outro problema, ele assume o lugar.
- **Fila de e-mails** (`pedidos_avisos`): o aviso nasce na mesma transação da mudança; o servidor pega, envia
  (`src/lib/avisos/`, nodemailer pelo Gmail da loja) e anota o resultado. "Enviado", "saiu para entrega" e
  semelhantes esperam 10 s, para dar tempo de desfazer. Falha geral do Gmail adia 10 min sem gastar tentativa;
  aviso parado vence em 3 dias. A fila anda após cada mudança, ao abrir o painel, quando a loja ou uma compra
  solta reserva vencida, e na chamada diária.
- **Trava:** livro de pedido em aberto ou pago não muda de situação, preço nem é excluído fora do pedido
  (gatilho `livros_travar_de_pedido`, vale também para `service_role`).
- **CPF:** pedido só no envio (a transportadora exige), escondido no painel e apagado 6 meses depois da entrega,
  do cancelamento ou da devolução; sem esses, conta do envio, ou do pagamento.
- **Edição por duas pessoas:** acervo e conteúdo gravam só o que mudou, comparando `atualizado_em`. Se os dois
  mudaram o mesmo campo, a tela mostra as duas versões.
- **Livro sem autor** grava "A definir" (`src/lib/autor.ts`); "A confirmar", de antes, aparece igual. Nenhum dos
  dois entra na busca por autor, na capa ou nos e-mails. Na loja, HQ sem autor não mostra essa linha
  (`autorNaVitrine()`).
- **Livros e HQs:** não há coluna nova. É HQ quem tem gênero `hq` (`tipoDe()` em `src/data/categorias.ts`); no endereço,
  `?tipo=livros` ou `?tipo=hq`, e o antigo `?genero=hq` continua valendo. Gênero sem livro não aparece na loja.
- **Marca das HQs:** coluna `livros.marcas` (texto, várias por HQ), publicada na view `livros_vitrine`. Não é editora nem autor.
  No endereço, `?tipo=hq&marca=marvel,dc`. A linha embaixo do título vem de `creditoNaVitrine()` (marca e, se conhecido, autor).
- **Saga no acervo:** com uma saga escolhida, a lista abre em "Número do volume" (`ordemDaLista()`). Na página do livro, o botão
  da saga leva um exemplar de cada número (`umDeCadaVolume()`); o repetido aparece na fileira, mas fica fora da conta.
- **Acervo:** 50 por vez (`LIVROS_POR_PAGINA`), e os seguintes só com o clique em "Carregar mais".

## Modelo de dados
| Tipo | Arquivo | Campos principais |
|---|---|---|
| `Livro` (loja) | `src/data/livros.ts` | id, titulo, autor, editora, **ano (`null` = não conferido; a loja esconde)**, estado, conservacao, genero, idade, chegouEm, **preco (0 = "A combinar", via `formatarPrecoLivro`)**, **reservado**, capa + **capaReal**, **fotos** (`FotoLivro`: src, largura, altura, legenda; vazio = sem foto do exemplar), novidade (até 15 dias), **marcas** (só HQ; vazia nos livros), saga |
| `Genero`, `Idade` | `src/data/categorias.ts` | livros ou HQs, gêneros e faixas de idade; `linkAcervo()` monta os links filtrados e `contarItens()`, as contagens |
| `Marca` | `src/data/marcas.ts` | marcas das HQs (Marvel, DC, Vertigo, Image, Dark Horse), iguais às da coluna `livros.marcas`; `escreverMarcas()` monta "DC (Vertigo)", "DC e Image". Enquanto o banco não tem a coluna, o site mostra só o que havia antes e o painel esconde o campo |
| `Livro`, `Pedido` (gestão) | `src/data/dashboard.ts` | acervo do painel (ano também pode ser `null`) e pedidos de exemplo |
| `Postagem`, `Etapa`, `Bloco` | `src/data/conteudo.ts` | postagens das redes, etapas, blocos do editor, checklist, prazos |
| `Conversa`, `Mensagem` | `src/lib/sac/tipos.ts` | conversas do chat da loja |

Tabelas do Supabase: `livros` (com `situacao` Disponível / Reservado / Vendido e `reserva_ate`),
`livros_vitrine` (view pública), `postagens`, `etapas_conteudo`, `procuram_se`, `pedidos`, `pedido_itens`, `pedidos_avisos`,
`perfis` e o esquema `privado` (sem acesso pela API).

## Armazenamento no navegador (`localStorage`)
| Chave | Conteúdo |
|---|---|
| `sebolinhas:sacola` | ids dos livros da sacola (`src/lib/sacola.ts`). Nunca é esvaziada sozinha por falha do banco. |
| `sebolinhas:dados-compra` | nome, WhatsApp e e-mail digitados no checkout, para a próxima compra |
| `sebolinhas:pedido-aberto:v1` | código, link da página, prazo e ids dos livros do último pedido pago pelo site ainda esperando pagamento. A sacola mostra "Continuar o pagamento" enquanto o prazo vale e algum livro dele está reservado; a chave sai sozinha quando o pedido é pago, cancelado ou vence. |
| `sebolinhas:pedido-link:v1` (`sessionStorage`) | hora do último pedido de link de nova senha nesta aba (espera de 1 minuto) |
| `sebolinhas:procuram-se:*` | fila do "A gente procura para você" e do "avise quando chegar" que ainda não chegou ao Supabase |
| `sebolinhas:tentativa:v1` | identificador da compra em andamento e ids dos livros; muda com a sacola |
| `sebolinhas:conteudo`, `sebolinhas:conteudo:pendentes:v2` | postagens editadas no painel e o que ainda não chegou ao banco (a chave sem versão é migrada) |
| `sebolinhas:vendas-avisadas:v1`, `sebolinhas:pedidos-conferidos:v1` | vendas que este aparelho já avisou no painel; hora da última conferência de pagamentos |
| `sebolinhas:sac:conversas:v2`, `:minha:v2`, `:lidas:v2` | conversa do visitante no chat da loja. As chaves v1 e sem versão são apagadas na primeira carga. |
| `sebolinhas:sac:exemplos:v1` | conversas de exemplo da tela Atendimento (só o painel cria) |
| `sebolinhas:atd:*:v1` | rascunhos e leitura da tela Atendimento |

## Chat da loja (SAC)
- Hoje é **só atendimento automático** (`EQUIPE_NO_CHAT = false` em `src/lib/sac/config.ts`): responde o
  que sabe, acha livros no acervo (`buscarLivros`, com a busca de `src/lib/busca.ts`) e, quando o assunto
  precisa de uma pessoa, mostra o botão para o WhatsApp da loja com a mensagem pronta (sem número
  configurado, o Instagram).
- O "avise quando chegar" grava na tabela `procuram_se`.
- `src/lib/sac/intencoes.ts`: assuntos, gatilhos e respostas. `robo.ts`: decide a resposta. `canal.ts`:
  interface `CanalAtendimento`, hoje com `localStorage`. Detalhes e o que falta para ligar a equipe no chat em
  `docs/sac.md`.

## Decisões técnicas
- **`cacheComponents` ligado:** dado de pedido (cookies, banco, data de hoje) só dentro de `<Suspense>`;
  hooks de URL em Client Components também.
- **Next 16 guarda telas visitadas escondidas** e as mostra de novo ao voltar. As animações de entrada do
  dashboard são em CSS para reiniciarem sozinhas, e `src/app/dashboard/template.tsx` é só um wrapper. Por
  isso, evite `id` fixo em componentes que aparecem em várias telas do painel.
- **CSS:** Tailwind 4 com tokens em `globals.css`. A regra de turbopack em `next.config.ts` processa todo
  `*.css` como CSS global, por isso **CSS Modules não funcionam**: use prefixos de classe.
- **Animações:** motion (`layoutId` dentro dos filtros, springs sem quique) e
  CSS para entradas. Só `transform`, `opacity`, `clip-path` e traço de SVG.
- **Rolagem:** Lenis no site, desligado com `prefers-reduced-motion` e em telas de toque.
- **Repositório público:** `scripts/sincronizar-dashboard-conteudo.mjs` copia para `conteudo/` só uma lista
  de colunas permitidas (sem observações internas nem logins).
