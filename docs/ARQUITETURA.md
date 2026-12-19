# Arquitetura

Visão concisa. Para regras e convenções, veja `AGENTS.md`.

## Visão geral
Um único app **Next.js 16 (App Router)**, ainda sem backend. As páginas são renderizadas no servidor
quando possível; a interatividade fica em Client Components. Os dados de exemplo são módulos
TypeScript em `src/data/`. O que o usuário cria ou edita fica no `localStorage`.

```
Navegador ──► Next.js (src/app)
               ├─ Site:      /            /acervo
               └─ Dashboard: /dashboard/** (layout próprio, sem o chat do site)
                       │
          src/data/*.ts (dados de exemplo)  +  localStorage (edições)
```

## Rotas
| Rota | O que é |
|---|---|
| `/` | Home: abertura, estante "Chegaram agora", categorias, seções institucionais. |
| `/acervo` | Acervo completo em grade. Filtros na URL: `?genero=`, `?idade=` e outros. |
| `/dashboard` | Visão geral (KPIs, vendas por mês, categorias, pedidos que precisam de ação). |
| `/dashboard/acervo`, `/pedidos`, `/clientes`, `/relatorios`, `/configuracoes` | Telas de gestão. |
| `/dashboard/conteudo` | Postagens das redes: calendário, quadro, lista e linha do tempo. |
| `/dashboard/conteudo/postagem?id=…` | Página cheia de uma postagem. O id vai na busca da URL porque uma rota `[id]` com `cacheComponents` quebrava o `usePathname` do layout. |
| `/dashboard/atendimento` | Caixa de atendimento do SAC. |

Não há rotas de API (`route.ts`) ainda. O Google Agenda é chamado direto do navegador, pelo Google
Identity Services e pela API REST do Calendar.

## Modelo de dados
| Tipo | Arquivo | Campos principais |
|---|---|---|
| `Livro` (loja) | `src/data/livros.ts` | id, titulo, autor, editora, ano, estado (texto), conservacao (`otimo`/`bom`/`regular`), genero, idade, chegouEm, preco, capa, paginas[4], novidade (calculada: até 15 dias) |
| `Genero`, `Idade` | `src/data/categorias.ts` | 14 gêneros e 4 faixas de idade; `linkAcervo()` monta os links filtrados |
| `Procurado` | `src/data/procurados.ts` | buscas de "Procurados agora" (exemplo, depois virá do dashboard) |
| `Livro`, `Pedido` (gestão) | `src/data/dashboard.ts` | acervo e pedidos de exemplo do dashboard. **Ainda separados do `Livro` da loja**: unificar quando houver banco |
| `Postagem`, `Etapa`, `Bloco` | `src/data/conteudo.ts` | postagens das redes, 7 etapas (ideia → publicado), blocos do editor, checklist, prazos |
| `Conversa`, `Mensagem` | `src/lib/sac/tipos.ts` | conversas do SAC; estados `robo` / `esperando` / `atendendo` / `encerrada` |

## Armazenamento no navegador (`localStorage`)
| Chave | Conteúdo |
|---|---|
| `sebolinhas:sacola` | itens da sacola (`src/lib/sacola.ts`) |
| `sebolinhas:procuram-se:pendentes` | fila de pedidos do "A gente procura para você" que ainda não chegaram à tabela `procuram_se` do Supabase (`src/lib/procuramSe.ts`) |
| `sebolinhas:conteudo` | postagens editadas no dashboard, com versão de esquema |
| `sebolinhas:sac:*` | conversas e preferências do SAC (`src/lib/sac/`) |

## SAC
- `src/lib/sac/intencoes.ts`: os assuntos, os gatilhos (palavras-chave sem acento) e as respostas.
- `src/lib/sac/robo.ts`: decide a resposta, a desambiguação e quando a conversa passa para uma pessoa.
- `src/lib/sac/config.ts`: horário de atendimento (num lugar só).
- `src/lib/sac/canal.ts`: interface `CanalAtendimento` (listar, obter, criar, atualizar, assinar). A
  implementação atual usa `localStorage` + `BroadcastChannel`. Para produção, troque só esta
  implementação por um backend em tempo real. Detalhes em `docs/sac.md`.

## Decisões técnicas
- **`cacheComponents` ligado:** hooks de URL em Client Components ficam dentro de `<Suspense>`.
- **Next 16 guarda telas visitadas escondidas** e as mostra de novo ao voltar. As animações de entrada
  do dashboard são em CSS para reiniciarem sozinhas, e `src/app/dashboard/template.tsx` é só um
  wrapper.
- **CSS:** Tailwind 4 com tokens em `globals.css`. A regra de turbopack em `next.config.ts` processa
  todo `*.css` como CSS global, por isso **CSS Modules não funcionam**: use prefixos de classe.
- **Animações:** motion (`layoutId` para a capa voar até a ficha e dentro dos filtros, springs sem
  quique) e CSS para entradas. Só `transform`, `opacity`, `clip-path` e traço de SVG.
- **Rolagem:** Lenis no site, desligado com `prefers-reduced-motion` e em telas de toque.
- **Sem backend por enquanto:** cada funcionalidade que guarda dados isola o armazenamento numa
  interface pequena, para trocar por API depois sem mexer na interface do usuário.
