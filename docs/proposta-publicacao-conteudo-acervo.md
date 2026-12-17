# Proposta: publicação gratuita, login da equipe, Conteúdo 100% funcional e Acervo real

Data: **16/12/2026** · Autor: Antigravity · Status: **aprovada pelo Thiago em 16/12/2026**

> Baseada nas decisões do Thiago (16/12): hospedagem **100% gratuita** (**Vercel Hobby + Supabase Free**), **todo o aplicativo protegido por login** enquanto o site não abre ao público, e **2 contas individuais** (uma para o Thiago e uma para a esposa).

---

## 1. Objetivo

Permitir que o Thiago (no computador dele) e a esposa (no computador ou celular dela) acessem o mesmo endereço publicado em HTTPS, com contas separadas, usando a tela **Conteúdo** e o **Acervo** sincronizados em tempo real pelo banco de dados — substituindo o `localStorage` isolado de cada aparelho.

### Limites do plano gratuito (R\$ 0/mês, sem cartão)
- **Vercel Hobby:** hospedagem Next.js com HTTPS automático, 100 GB de banda/mês e deploy contínuo (uso pessoal/não comercial nesta fase fechada de testes da equipe).
- **Supabase Free:** 500 MB de Postgres, Auth para até 50.000 usuários/mês, Storage de 1 GB e Realtime incluso.
  - **Ponto de atenção:** projetos gratuitos do Supabase entram em pausa se ficarem **7 dias seguidos sem nenhuma requisição**. Basta abrir o dashboard uma vez por semana ou acordar com 1 clique no painel do Supabase.

---

## 2. Telas novas e mudanças na interface (1440 px e 375 px)

Toda a interface segue os tokens de [globals.css](file:///c:/Projetos/Sebo/src/app/globals.css), [dashboard.css](file:///c:/Projetos/Sebo/src/app/dashboard/dashboard.css) e o guia da marca: gelo `#EEF1EE`, branco `#FFFFFF`, tinta `#1C2B22`, verde ação `#2F6B2B`, Fraunces 500 só em títulos, DM Sans no resto, raios `6/10/16/999 px`, alvos de toque `≥ 44 px` e foco visível `--foco`.

### 2.1 Tela de entrada (`/entrar`)
- **Desktop (1440 px):** cartão branco (`--superficie`, raio `16 px`, sombra `--sombra-1`, `padding: 32 px`, largura máxima `420 px`) centralizado sobre fundo gelo (`--fundo`).
- **Celular (375 px):** mesmo cartão ocupando `100%` da largura útil com margem lateral de `16 px` e `padding: 24 px 20 px`.
- **Conteúdo de cima para baixo:**
  1. Logo oficial/provisório da `sebolinhas` (`28 px` de altura).
  2. Título (`Fraunces 500`, `24 px`): *"Entrar no painel"* e subtítulo curto em `--texto-2`: *"Área reservada para a equipe do sebolinhas."*
  3. Campo **E-mail** (`48 px` de altura, rótulo visível acima, `type="email"`, `autoComplete="email"`).
  4. Campo **Senha** (`48 px` de altura, rótulo visível acima, botão de mostrar/ocultar senha com `44×44 px` de alvo e `aria-label`, `autoComplete="current-password"`).
  5. Botão principal (`48 px`, `--verde-acao`): **"Entrar"** (durante envio: *"Entrando..."* com estado `disabled` + `aria-busy="true"`).
  6. Link discreto abaixo do formulário (`min-height: 44 px`): **"Esqueci minha senha"** — abre etapa simples pedindo só o e-mail para enviar o link de redefinição do Supabase Auth.
- **Não haverá botão "Criar conta":** cadastro aberto fica desligado no Supabase Auth; apenas as 2 contas da equipe existem.

### 2.2 Tela de redefinição de senha (`/auth/redefinir`)
- Usada quando o usuário clica no link recebido por e-mail via *"Esqueci minha senha"* (ou no primeiro acesso para definir sua senha).
- Campos **Nova senha** e **Confirmar senha** (`48 px`), botão **"Salvar nova senha"** e redirecionamento automático para `/dashboard` após salvar.

### 2.3 Conta ativa e botão "Sair" no Dashboard (`Painel.tsx`)
- Na barra superior (`.barra__conta`), substitui o texto fixo pelo **nome e inicial reais** do usuário autenticado (lidos da tabela `perfis`).
- Ao clicar na conta, abre um menu acessível (`Escape` fecha, foco controlado) com:
  - Identificação da conta (`Nome` + `E-mail`);
  - Link rápido para abrir o site da loja (`/` em nova aba);
  - Botão **"Sair"** (chama `supabase.auth.signOut()` e redireciona para `/entrar`).

### 2.4 Tela Conteúdo 100% funcional e sincronizada (`/dashboard/conteudo` e `/dashboard/conteudo/postagem`)
- **Fonte única na nuvem:** todas as ações (`criar`, `atualizar`, `moverData`, `moverEtapa`, `excluir`, `reinserir`, `renomearEtapa`, edição de blocos, checklist e vínculo de livros) passam a persistir no **Supabase Postgres** e sincronizam em tempo real (Supabase Realtime) entre o PC do Thiago e o celular/PC da esposa.
- **Indicador discreto de salvamento (`aria-live="polite"`):**
  - No topo da tela Conteúdo e no cabeçalho do `PainelLateral` / `PaginaPostagem`: selo discreto com ícone e texto mostrando **"Salvo"** (padrão), **"Salvando..."** (enquanto envia debounce/alteração) ou **"Sem conexão — tentando de novo"** (em `--aviso`, com botão *"Tentar agora"*).
- **Edição contínua nos blocos estilo Notion:**
  - Atualização otimista imediata na tela + *debounce* curto (`450 ms`) para gravar `blocos`, `titulo` e `legenda` no banco sem travar a digitação.
  - Drag-and-drop de etapa/data, checklist e renomear etapa salvam imediatamente ao soltar/clicar.
- **Compatibilidade com Google Agenda:** mantém a integração existente (link, `.ics` e OAuth opcional) usando os dados reais das postagens do banco.

### 2.5 Acervo real no Dashboard (`/dashboard/acervo`) e no Site (`/`, `/acervo`)
- **Banco único de livros:** substitui a duplicação atual (`src/data/livros.ts` no site e `src/data/dashboard.ts` no painel) pela tabela única `livros` no Supabase.
- **Importação inicial automática:** script `scripts/importar-registro.mjs` para carregar de forma idempotente o registro completo de acervo + cronograma de conteúdo enviado pelo Thiago.
- **Gestão pelo dashboard (`/dashboard/acervo`):** além de filtrar, paginar e buscar os exemplares reais, ganha botão **"Novo exemplar"** e ação **"Editar"** funcional em cada linha (gaveta/modal seguindo o guia de marca para cadastrar/atualizar título, autor, editora, ano, categoria/gênero, faixa etária, estado, conservação, preço, situação `Disponível`/`Reservado`/`Vendido` e observações), refletindo na hora no site e no seletor de livros de **Conteúdo**.

---

## 3. Modelo de dados no Supabase (Postgres + RLS)

### Tabelas
1. **`perfis`**
   - `id` `uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
   - `nome` `text NOT NULL` (ex.: `"Thiago"`, nome da esposa)
   - `email` `text NOT NULL`
   - `papel` `text NOT NULL DEFAULT 'equipe'`
2. **`etapas_conteudo`**
   - `id` `text PRIMARY KEY` (`ideia`, `roteiro`, `captacao`, `edicao`, `revisao`, `agendado`, `publicado`)
   - `nome` `text NOT NULL`
   - `ordem` `integer NOT NULL`
3. **`postagens`**
   - `id` `text PRIMARY KEY`
   - `titulo` `text NOT NULL DEFAULT ''`
   - `redes` `text[] NOT NULL DEFAULT '{ig-reels}'`
   - `formato` `text NOT NULL DEFAULT 'Vídeo 9:16 · até 60 s'`
   - `publicacao` `text NOT NULL` (`AAAA-MM-DDTHH:mm`)
   - `prazos` `jsonb NOT NULL DEFAULT '{}'::jsonb`
   - `etapa` `text NOT NULL REFERENCES etapas_conteudo(id)`
   - `status` `text NOT NULL DEFAULT 'em-dia'` (`em-dia` | `alteracoes` | `pausada`)
   - `responsavel` `text`
   - `livros` `text[] NOT NULL DEFAULT '{}'`
   - `legenda` `text NOT NULL DEFAULT ''`
   - `hashtags` `text[] NOT NULL DEFAULT '{}'`
   - `blocos` `jsonb NOT NULL DEFAULT '[]'::jsonb`
   - `checklist` `jsonb NOT NULL DEFAULT '[]'::jsonb`
   - `google_event_id` `text`
   - `atualizado_em` `timestamptz NOT NULL DEFAULT now()`
   - `atualizado_por` `uuid REFERENCES auth.users(id)`
4. **`livros`** (contrato único para Site + Dashboard)
   - `id` `text PRIMARY KEY`
   - `titulo` `text NOT NULL`
   - `autor` `text NOT NULL`
   - `editora` `text NOT NULL DEFAULT ''`
   - `ano` `integer`
   - `categoria` `text NOT NULL` (ex.: `Romance`, `Clássicos brasileiros`, `Infantil`, `Juvenil`, `Poesia`, `Fantasia` + mapeamento para `genero` do site)
   - `genero` `text NOT NULL` (slug de `src/data/categorias.ts`)
   - `idade` `text NOT NULL DEFAULT 'adulto'` (slug de `src/data/categorias.ts`)
   - `estado` `text NOT NULL` (`Novo` | `Ótimo` | `Bom` | `Regular` ou descrição completa do exemplar)
   - `conservacao` `text NOT NULL` (`otimo` | `bom` | `regular`)
   - `preco` `numeric(10,2) NOT NULL`
   - `situacao` `text NOT NULL DEFAULT 'Disponível'` (`Disponível` | `Reservado` | `Vendido`)
   - `entrada` `date NOT NULL DEFAULT CURRENT_DATE`
   - `capa_url` `text`
   - `paginas` `text[] NOT NULL DEFAULT '{}'`
   - `tem_foto` `boolean NOT NULL DEFAULT false`
   - `altura` `numeric(3,2) NOT NULL DEFAULT 0.94`
   - `reserva_ate` `date`
   - `reservado_para` `text`
   - `observacoes` `text`
   - `atualizado_em` `timestamptz NOT NULL DEFAULT now()`

### Segurança (Row Level Security + Auth)
- **Cadastro público desligado** (*Disable signups* no Supabase Auth); as 2 contas da equipe são criadas diretamente pelo painel/script administrativo.
- **RLS ativado em todas as tabelas:** `ENABLE ROW LEVEL SECURITY`, com política permitindo `SELECT`, `INSERT`, `UPDATE`, `DELETE` apenas quando `auth.uid() IS NOT NULL`.
- Quando o site público abrir para clientes no futuro, basta criar uma policy pública de `SELECT` apenas nos `livros` com `situacao != 'Vendido'` (ou disponíveis/recentes) e remover `/` e `/acervo` da trava em `src/proxy.ts`.

---

## 4. Arquitetura no Next.js 16 (`cacheComponents: true`)

Seguindo a documentação local de `node_modules/next/dist/docs/` (`16-proxy.md` e `authentication-with-cache-components.md`):
- **`src/proxy.ts`:** intercepta todas as rotas (exceto `/entrar`, `/auth/*`, `/_next/*`, `favicon.ico` e assets de `/public`), atualiza o cookie de sessão via `@supabase/ssr` e redireciona quem não está logado para `/entrar?proximo=<rota>`.
- **Compatibilidade com `cacheComponents: true`:** leituras de sessão (`cookies()`) ficam isoladas no `src/proxy.ts` e atrás de `<Suspense>` nas rotas/layouts autenticados, evitando erros de prerender estático no `npm run build`.
- **Camada Supabase (`src/lib/supabase/`):**
  - `cliente.ts`: `createBrowserClient` (usado pelo `loja.ts` do Conteúdo, login e Realtime).
  - `servidor.ts`: `createServerClient` (usado em Server Components / Actions / Route Handlers).
  - `sessao.ts`: leitor da sessão + perfil atual para exibir na barra do dashboard.
- **Fallback em dev sem chaves:** se `NEXT_PUBLIC_SUPABASE_URL` não estiver configurado localmente, a loja continua funcionando com os dados de exemplo no navegador para não quebrar quem abrir sem `.env.local`.

---

## 5. Regras, textos e tratamento de erros (voz da sebolinhas)

| Situação | Comportamento | Texto na interface |
|---|---|---|
| Visitante sem login acessa qualquer URL | Redireciona para `/entrar?proximo=...` | *(tela de login)* |
| E-mail ou senha inválidos | Mantém e-mail, limpa/foca senha com `aria-invalid="true"` | *"E-mail ou senha não conferem. Confira e tente de novo."* |
| Campos vazios no login | Foca primeiro campo vazio | *"Preencha seu e-mail."* / *"Digite sua senha."* |
| Esqueci minha senha enviado | Mostra confirmação sem revelar se e-mail existe | *"Se esse e-mail estiver cadastrado, enviamos um link para redefinir sua senha."* |
| Sessão expirada durante uso | Redireciona para `/entrar` | *"Sua sessão expirou. Entre de novo para continuar."* |
| Sem internet ao editar postagem | Mantém alterações pendentes em memória/rascunho e reenvia ao reconectar | *"Sem conexão. Suas alterações serão salvas assim que a internet voltar."* |
| Outra pessoa atualizou a mesma postagem | Mescla campos não editados e avisa de forma discreta (sem sobrescrever o texto que está sendo digitado) | *"Atualizado por [Nome] agora há pouco."* |
| Banco pausado (7 dias sem uso) | Mostra cartão claro de aviso com botão de tentar de novo | *"O banco de dados está acordando. Aguarde alguns segundos e tente de novo."* |

---

## 6. Variáveis de ambiente e publicação gratuita na Vercel

### `.env.example` / Vercel Environment Variables
| Variável | Onde | Uso |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel + local | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Vercel + local | Chave pública (`anon` / `publishable`) do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | **Somente local** (nunca na Vercel client) | Rodar script inicial de criação das 2 contas e importação em lote |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Opcional | OAuth do Google Agenda na tela Conteúdo |

### Passos de validação antes de entregar (Regras 3 e 5 do `AGENTS.md`)
1. `npx tsc --noEmit`, `npm run lint` e `npm run build` com **0 erros**.
2. Teste de duas sessões simultâneas (simulação Thiago + esposa em contextos separados) editando **Conteúdo** e **Acervo** e vendo a atualização aparecer no outro aparelho em tempo real.
3. Bombardeio de testes no navegador em `1440 px` e `375 px` (login, erros de login, proteção de rota anônima, Conteúdo no celular, Acervo real, logout).
