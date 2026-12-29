# Preços aprovados em 29/12/2026

Feito por Claude Code (nuvem), a partir da planilha online de preços.

| Arquivo | O que faz | Situação |
|---|---|---|
| `1-precos-116-livros.sql` | Preço, estado e conservação de **116 livros aprovados** (soma R$ 3.048), com os Harry Potter `L083` a `L086` a R$ 40 cada | `[x]` no site desde 29/12 |
| `2-crepusculo.sql` | Crepúsculo `L028` a `L032` a R$ 90 cada (soma R$ 450) | `[x]` no site desde 29/12 |

- **Rodado pelo usuário em 29/12/2026** (com o `3-tudo-em-um.sql`) e conferido no site por Claude Code (nuvem): os 121 livros estão com preço, estado e conservação iguais aos aprovados.
- **Mais fácil:** `3-tudo-em-um.sql` faz o mesmo que os dois arquivos acima de uma vez (121 livros, soma R$ 3.498). Rodar **um** caminho só: ou o 3, ou o 1 e o 2.
- **Como rodar:** Supabase → SQL Editor → colar o arquivo inteiro → Run. O resultado mostra uma linha por livro; os que não mudaram aparecem primeiro. O `total_atualizado` esperado é 116 no primeiro e 5 no segundo.
- **Proteções:** não toca em livro vendido, reservado ou de pedido. Rodar de novo não muda nada. Testado num banco local.
- **Harry Potter:** edição de capa branca, R$ 40 cada (decisão do usuário em 29/12). Vale também para os volumes 5, 6 e 7, que ainda faltam cadastrar (falta o estado). Falta confirmar se os volumes 2, 3 e 4 são da mesma edição.
- **Crepúsculo:** a pesquisa de 21/12 tinha só a faixa do conjunto (R$ 420 a R$ 480); o avulso nunca foi definido. A loja soma os volumes e não tem preço de conjunto, por isso R$ 90 cada, **aprovado pelo usuário em 29/12, por enquanto**. **Se vender um volume, rever o preço dos outros.**
- **Continuam a R$ 2,00 no site:** `L074`, `L076`, `L087`, `L091` e `L092`, até o usuário confirmar o preço. `L016` (A Hospedeira) foi excluída no Dashboard em 29/12.
