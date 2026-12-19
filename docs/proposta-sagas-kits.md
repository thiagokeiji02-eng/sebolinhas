# Proposta: destaque de sagas e kits completos na loja

Situação: **aprovada pelo Thiago em 19/12/2026** (implementação autorizada). Frente **A1** da Rodada 1, executada em paralelo com a Frente B do Claude Code (sem sobreposição de arquivos).

---

## 1. Objetivo

As **sagas e coleções completas** são o maior diferencial de venda do acervo atual do **sebolinhas**. Hoje os 126 livros reais já trazem a informação de qual saga ou coleção pertencem na coluna `observacoes` do Supabase, mas essa informação não aparece para quem visita `/` ou `/acervo`.

Esta proposta destaca as sagas e coleções com **2 ou mais volumes disponíveis**:
- na **ficha do livro** (`LivroAberto.tsx`), mostrando os outros volumes da mesma série e um botão opcional para adicionar o conjunto inteiro à sacola em 1 clique;
- no **`/acervo`**, com filtro por saga/coleção e links compartilháveis prontos para usar nos Stories e Reels do `@sebolinhas_`.

Não exige fotos novas nem alteração de schema/migration no Supabase.

---

## 2. Como as sagas são identificadas (dados reais já no banco)

No adaptador (`src/lib/acervo/adaptador.ts`), lemos a coluna `observacoes` procurando dois padrões já existentes no estoque:
- `Saga: <Nome>` (ex.: `Saga: Percy Jackson e os Olimpianos · ...`)
- `Coleção <Nome>` (ex.: `Coleção Jorge Amado · ...`)

Regra de exibição: só são tratadas como saga/coleção na vitrine e nos filtros as séries com **2 ou mais exemplares disponíveis** (para evitar um "kit de 1 livro"). Se alguém comprar um volume e restar apenas 1 disponível, o conjunto deixa de aparecer automaticamente até entrar outro exemplar.

### 14 sagas e coleções reais detectadas hoje no Supabase (62 livros)

| Saga / Coleção | Volumes disponíveis | Códigos |
|---|---|---|
| Coleção Jorge Amado | 8 | `L092`–`L099` |
| Os Instrumentos Mortais | 6 | `L116`–`L121` |
| Os Imortais | 6 | `L037`–`L042` |
| Crepúsculo | 5 | `L028`–`L032` |
| Percy Jackson e os Olimpianos | 5 | `L122`–`L126` |
| Os Heróis do Olimpo | 5 | `L053`, `L112`–`L115` |
| O Guia do Mochileiro das Galáxias | 5 | `L061`–`L065` |
| Fallen | 4 | `L033`–`L036` |
| Harry Potter | 4 | `L083`–`L086` |
| Hush, Hush | 4 | `L108`–`L111` |
| A Seleção | 3 | `L043`–`L045` |
| Jogos Vorazes | 3 | `L058`–`L060` |
| As Crônicas dos Kane | 2 | `L102`–`L103` |
| Coleção José Mauro de Vasconcelos | 2 | `L100`–`L101` |

*(Os 4 títulos avulsos de série única — `L047`, `L057`, `L104`, `L105` — não aparecem como kit até terem 2+ volumes disponíveis.)*

---

## 3. Experiência na ficha do livro (`LivroAberto.tsx`, em `/` e `/acervo`)

- **Selo discreto acima do título:** quando o livro faz parte de uma saga/coleção com 2+ volumes disponíveis, exibe um selo suave na paleta da marca (ex.: `Saga · Percy Jackson e os Olimpianos · 5 volumes`).
- **Faixa dedicada `"Faz parte da saga [Nome]"`** (logo abaixo dos detalhes do livro e antes de *"Você também pode gostar"*):
  - **Cabeçalho:** nome da série + quantidade de volumes disponíveis no acervo.
  - **Botão de ação rápida para kit** *(sujeito à decisão 1 abaixo)*:
    - Nenhum volume na sacola: **"Adicionar os 5 volumes à sacola"** (usa a função `adicionar` já existente, chamando-a para cada ID ausente — sem precisar mexer em `src/lib/sacola.ts`).
    - Parte já na sacola: **"Adicionar os X restantes à sacola"**.
    - Todos na sacola: selo **"Todos os 5 volumes na sacola"** + atalho **"Ver sacola"**.
  - **Link para o acervo filtrado:** `"Ver só esta saga no acervo"` → `/acervo?saga=<slug>`.
  - **Grade/lista de volumes da série:** mostra os outros volumes disponíveis com miniatura da capa (real ou `/api/capa`), título, estado e preço (ou `"A combinar"`), e indicação sutil *"Na sacola"* se já estiver incluído. Clicar em um volume troca a ficha diretamente para ele (sem empilhar dois modais).
- **Sem repetição:** a seção *"Você também pode gostar"* exclui os livros que já aparecem na faixa da saga.

---

## 4. Experiência no `/acervo`

- **Filtros em `filtrosAcervo.ts`, `PainelFiltros.tsx` e `FolhaFiltros.tsx`:**
  - Novo parâmetro de endereço **`?saga=<slug>`** (ou **`?saga=todas`** para mostrar só livros que fazem parte de alguma saga/coleção com 2+ volumes).
  - Links curtos e prontos para colar em Stories/Reels, por exemplo: `/acervo?saga=percy-jackson-e-os-olimpianos`, `/acervo?saga=hush-hush`, `/acervo?saga=colecao-jorge-amado`.
  - Novo grupo **"Sagas e coleções"** na coluna lateral (desktop) e na folha de filtros (celular), com contagem dinâmica de exemplares por série.
- **Atalho rápido no topo do `/acervo`** *(sujeito à decisão 2 abaixo)*:
  - Chip/botão discreto **"Sagas e kits (14)"** perto da barra de filtros/procurados que ativa `?saga=todas` em 1 clique (e permite voltar para todos os livros com 1 clique).
- **Cartão na grade (`GradeLivros.tsx`)** *(sujeito à decisão 2 abaixo)*:
  - Quando o livro pertence a uma saga/coleção com 2+ volumes, exibe uma linha curta e discreta com o nome da série (ex.: `Percy Jackson e os Olimpianos`) sem aumentar demais a altura do cartão nem usar cores berrantes.

---

## 5. Celular, acessibilidade, movimento e erros

- **Celular (`375 px`):** todos os botões e opções de filtro têm alvo de toque `>= 44 px`; na ficha, os outros volumes aparecem em grade de 2 colunas sem rolagem lateral escondida.
- **Acessibilidade:** foco visível em todos os controles, `fieldset`/`legend` nativos no grupo de filtros, contraste AA com tokens da marca (`globals.css`), sem emojis na interface.
- **Movimento:** apenas fades e transições suaves na curva `--ease-marca` (`cubic-bezier(0.2, 0, 0, 1)`), respeitando `prefers-reduced-motion`.
- **Casos de borda:** se `?saga=` na URL tiver um slug desconhecido ou de uma saga que acabou de esgotar, o filtro ignora o valor inválido ou mostra o estado vazio acolhedor normal do acervo sem quebrar a página.
- **Preços ainda `"A combinar"`:** enquanto os livros estiverem com preço `0`, os cartões da saga mostram o texto já padrão do site (`formatarPreco`), e a sacola já soma e monta a mensagem no WhatsApp normalmente com `"A combinar"`.

---

## 6. Fronteira de arquivos (zero conflito com a Frente B do Claude Code)

Arquivos que serão editados nesta Frente A1:
- `src/data/livros.ts` (tipo opcional `saga?: string`, helpers puros `slugSaga`, `sagasDisponiveis`, `livrosDaSaga`, ajuste em `parecidos` para excluir a mesma saga)
- `src/lib/acervo/adaptador.ts` (extrair `saga` de `observacoes`)
- `src/lib/filtrosAcervo.ts` (suporte a `saga` na URL, filtros, contagens e chips)
- `src/components/LivroAberto.tsx` (selo da saga, faixa `"Faz parte da saga"` e botão de adicionar volumes)
- `src/components/Vitrine.tsx` (passar `todosLivros` / `idsSacola` / `onAdicionarVarios` para `LivroAberto`)
- `src/components/acervo/Acervo.tsx` (atalho `"Sagas e kits"`, passagem de props ao `LivroAberto` e `GradeLivros`)
- `src/components/acervo/PainelFiltros.tsx` (grupo **"Sagas e coleções"**)
- `src/components/acervo/FolhaFiltros.tsx` (repassar lista de sagas disponíveis para `PainelFiltros`)
- `src/components/acervo/GradeLivros.tsx` (rótulo discreto da saga no cartão)

**Não tocamos** em nenhum arquivo exclusivo da Frente B (`src/lib/sac/*`, `src/components/sac/*`, `src/lib/procuramSe.ts`, `src/components/acervo/PecaProcura.tsx`, `src/lib/acervo/servidor.ts`, `src/components/SacolaGaveta.tsx`, `src/lib/sacola.ts`, `src/components/Cabecalho.tsx`, `src/components/BotaoSacola.tsx`).

---

## 7. Decisões aprovadas pelo Thiago (19/12/2026)

1. **Botão de kit na ficha:** incluir **os dois** — botão de 1 clique **"Adicionar os N volumes à sacola"** e lista dos outros volumes para abrir/adicionar individualmente. *(Pendência futura: Thiago vai confirmar quais séries são box fechado, que não serão vendidos separadamente.)*
2. **Destaque no `/acervo`:** incluir atalho rápido **"Sagas e kits"** no topo do acervo, grupo **"Sagas e coleções"** nos filtros e rótulo discreto com o nome da saga em cada cartão da grade.
