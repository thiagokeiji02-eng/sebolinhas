# Proposta: trocar "sebolinhas" por "Seboreando" no site, no Dashboard e nas redes

**Estado: Etapa 1 aprovada pelo Thiago, com o Dashboard junto, e entregue ao Antigravity.** A Etapa 2 não está aprovada.
Escrita em 28/12/2026 por Claude Code (nuvem). Nenhum código foi alterado ainda. A marca em si já está aprovada: veja `docs/marca-seboreando/README.md`.

## O que muda para quem visita

- Logo, favicon, cores, letras e nome novos em todas as telas, nos e-mails, no chat e nas mensagens de WhatsApp.
- A abertura do site passa a ser em vinho, com "não leia no ônibus. você vai passar do ponto." e o botão para o acervo.
- Uma seção nova, "Avisos de quem já leu", com um recado por livro.
- Uma seção nova, "hoje eu quero...", em que a pessoa circula um sentimento e vê os livros.
- "Procurando um livro? conta pra gente." substitui o convite atual, com a mesma função.

Referência visual: `docs/marca-seboreando/previas/site.png` e `previas/redes.png`.

## Partes

Dá para publicar em duas etapas. **Sugestão: fazer a 1 inteira e só depois a 2.**

**Etapa 1. Troca da marca (sem função nova)**

| O quê | Onde |
|---|---|
| Logo e símbolo | `src/components/Logo.tsx`, `src/components/dashboard/LogoProvisorio.tsx`, `public/marca/` |
| Favicon | `src/app/icon.svg` |
| Cores | `src/app/globals.css` e `src/app/dashboard/dashboard.css` (hoje em verde e gelo) |
| Letras | `src/app/layout.tsx` e o layout do Dashboard (Fraunces e DM Sans viram Square Peg e Hanken Grotesk) |
| Títulos das páginas | `src/app/layout.tsx`, `acervo`, `entrar`, `auth/redefinir`, `pedido/[codigo]`, `not-found`, `dashboard/layout.tsx` |
| Textos do site | `Secoes.tsx`, `Cabecalho.tsx`, `VoltamosJa.tsx`, `SacolaGaveta.tsx`, `PecaProcura.tsx`, `src/lib/sacola.ts` |
| Chat | `src/lib/sac/intencoes.ts`, `AtendimentoSite.tsx`, `MensagemChat.tsx`, `respostasProntas.ts` |
| E-mails e avisos | `src/lib/avisos/` (`modelos.ts`, `enviar.ts`, `fila.ts`) |
| Mensagens da equipe | `ProcuramSeTela.tsx`, `pedidos/textos.ts`, `ContadorPedidos.tsx`, `Painel.tsx` |
| Capa provisória | `src/app/api/capa/route.ts` (escreve o nome antigo e usa as cores antigas) |
| Link do Instagram | `Secoes.tsx`, `SacolaGaveta.tsx`, `fila.ts` e `intencoes.ts` (só quando o perfil novo existir) |
| Regras | `AGENTS.md` (nome, "UI e marca" e Regra 10) e modelos de `conteudo/` |

A abertura em vinho e o convite "procurando um livro? conta pra gente." entram na Etapa 1: trocam texto e visual de
seções que já existem, com a mesma função.

**Arquivos que faltavam na tabela** (conferidos no código por Claude Code (PC Thiago); também são da Etapa 1):

| Arquivo | O que a pessoa vê |
|---|---|
| `src/lib/pagamento/mercadoPago.ts` | Só o texto de `description` ("Pedido ... · sebolinhas") |
| `src/components/auth/FormularioEntrar.tsx` e `FormularioRedefinir.tsx` | Textos e o exemplo `voce@sebolinhas.com.br` |
| `src/app/dashboard/clientes/page.tsx` | Descrição da página |
| `src/components/dashboard/AcervoTela.tsx` e `conteudo/ConteudoTela.tsx` | Nome dos arquivos exportados (`.csv` e `.ics`) |
| `src/components/dashboard/conteudo/google.ts` | Só o texto "Painel sebolinhas · Conteúdo" |

**Etapa 2. Seções novas:** "Avisos de quem já leu" e "hoje eu quero...". Precisam de um lugar para guardar o aviso e o
sentimento de cada livro (hoje não existe), então pedem uma proposta própria.

## Cuidado: o que NÃO pode ser renomeado

**Não use "localizar e substituir" no projeto inteiro.** Estes nomes são internos, ninguém vê, e trocar quebra coisas:

- **Chaves `sebolinhas:...`** guardadas no navegador (sacola, pedido aberto, conversas do chat, "procuram-se", conteúdo,
  avisos já vistos). Trocar esvazia a sacola e o histórico de quem já usa o site.
- **`sebolinhasId` e `UID:...@sebolinhas`** em `src/components/dashboard/conteudo/google.ts`. Trocar duplica as
  postagens no Google Agenda.
- **Outros códigos internos:** `sebolinhasFicha` (`useFicha.ts`), `PRODID:-//sebolinhas//` (`google.ts`), as chaves
  `X-Idempotency-Key` `sebolinhas-...` (`mercadoPago.ts`; trocar pode repetir uma cobrança ou um cancelamento), os canais
  `sebolinhas-sac...` (`canal.ts`, `ContadorAtendimento.tsx`), os canais `sebolinhas:...` do Supabase e o `User-Agent` e o
  contato `.invalid` em `melhorEnvio.ts`.
- **`https://sebolinhas.invalid`** em `src/lib/supabase/config.ts` (endereço interno).
- **Migrações antigas** em `supabase/migrations/`, nome do repositório, da branch e do projeto na Vercel. Mudar endereço ou
  branch mexe com a publicação; se um dia for feito, é tarefa separada.
- **Histórico** em `docs/` e `conteudo/`: fica como foi escrito.

## Pontos de atenção

- O verde de ação vira vinho; verde de sucesso, vermelho de erro e amarelo de aviso continuam com cores próprias. A mostarda
  não pode ser confundida com o amarelo de aviso no Dashboard.
- Square Peg só em título grande. Preço, estado, filtros, formulários e o Dashboard ficam em Hanken Grotesk.
- Conferir em 375 px e 1440 px, foco do teclado visível sobre o vinho e contraste AA (tabela no README da marca).
- Regra 3: bombardeio de testes antes de publicar.

## O Thiago precisa decidir

1. ~~Aprovar esta proposta (tudo, ou só a Etapa 1).~~ **Etapa 1 aprovada.**
2. ~~O @ do Instagram novo.~~ **`@seboreando`, trocado em 29/12/2026, com os links do site.** (O domínio `seboreando.com.br` já está registrado no Registro.br, informado pelo Thiago em
   28/12/2026; falta ligá-lo ao projeto na Vercel e atualizar `SITE_URL` quando a troca for publicada.)
3. ~~Se o Dashboard muda junto ou depois.~~ **Muda junto.**
4. O que fazer com as peças prontas que levam a marca antiga e ainda não foram publicadas, como o Reel da Marian Keyes.
