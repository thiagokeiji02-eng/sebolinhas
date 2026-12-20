# Proposta: lista "Procuram-se" no dashboard

**Status:** aprovada pelo Thiago em 20/12/2026 e implementada por Claude Code no mesmo dia (veja `docs/STATUS.md`, Frente B3). Frente B3, por Claude Code.

## O que já está pronto, sem tela nova
- Os pedidos do "Não achou? A gente procura para você" (`/acervo`) agora vão para a tabela `procuram_se` do Supabase. O SQL está em `supabase/migrations/20261219120000_criar_procuram_se.sql` e **ainda precisa ser aplicado**.
- Quem visita o site só consegue criar pedidos. Ler, marcar e apagar é só para a equipe logada.
- Se a rede cair, o pedido fica guardado no navegador e é reenviado depois.
- `src/lib/procuramSe.ts` já tem o que a tela vai usar: `listarProcuramSe()`, `marcarProcuraSe()` e `ouvirProcuramSe()` (tempo real).

## A tela proposta
**Onde:** um item novo no menu do painel, **"Procuram-se"**, logo abaixo de "Acervo". A rota é `/dashboard/procuram-se`. Ao lado do nome aparece um contador com os pedidos ainda não avisados, igual ao do Atendimento.

**Desktop (1440 px):**
- Cabeçalho: "Procuram-se" e o texto "Livros que clientes pediram e ainda não temos".
- Abas: **Novos** (padrão), **Avisados** e **Todos**, cada uma com o número de pedidos.
- Busca por nome do livro.
- Tabela com as colunas Livro, WhatsApp (com máscara), Pedido em (ex.: "há 2 dias, 17/12") e Ações.
- Ações de cada linha:
  - **"Chamar no WhatsApp"**: abre `wa.me` com a mensagem pronta "Oi! Aqui é da sebolinhas. Você pediu *[livro]*: ...".
  - **"Marcar como avisado"**, que pode ser desfeito.
  - Menu "…" com **"Apagar"**, que pede confirmação.
- **"Temos no acervo?":** se o nome do pedido bate com um livro cadastrado (mesma busca tolerante do site), aparece um selo de cobre **"Chegou: L0xx"** com um link para o livro. Assim dá para ver na hora quem avisar quando um lote novo entra.

**Celular (375 px):**
- Cartões empilhados em vez da tabela, mostrando o livro, o WhatsApp e a data.
- Os botões "WhatsApp" e "Avisado" ocupam a largura toda, com 44 px de altura.
- As abas viram chips que rolam na horizontal.

**Tempo real:** um pedido novo feito no site aparece sozinho na lista, nos dois aparelhos.

**Estados:**
- Carregando: esqueleto.
- Lista vazia: "Nenhum pedido por aqui. Quando alguém pedir um livro no acervo, ele aparece nesta lista."
- Sem conexão: aviso discreto, mantendo a última lista na tela.

## Fora desta proposta (para depois)
- Juntar pedidos repetidos do mesmo livro ("3 pessoas procuram *Duna*").
- Avisar automaticamente quando o livro for cadastrado.
- Editar os "Procurados agora" do site (`src/data/procurados.ts`) por esta tela.

## Arquivos que seriam criados (exclusivos da Frente B)
- `src/app/dashboard/procuram-se/page.tsx`
- `src/components/dashboard/procuram-se/ProcuramSeTela.tsx`
- `src/components/dashboard/procuram-se/procuram-se.css` (prefixo `ps-`, escopado em `.painel`)

Também seria preciso acrescentar 1 linha no menu do `Painel.tsx`. Ele não é exclusivo de nenhuma das duas frentes, então eu combinaria com o Antigravity pelo `docs/STATUS.md` antes.
