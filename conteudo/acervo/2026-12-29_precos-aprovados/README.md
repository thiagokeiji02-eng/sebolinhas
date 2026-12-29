# Preços aprovados em 29/12/2026

`precos.sql` muda preço, estado e conservação de **112 livros** aprovados pelo usuário na planilha online (soma R$ 2.888). Feito por Claude Code (nuvem).

- **Situação:** `[ ]` ainda **não foi rodado** no Supabase (este ambiente não tem acesso ao banco).
- **Como rodar:** Supabase → SQL Editor → colar o arquivo inteiro → Run. O resultado mostra uma linha por livro; os que não mudaram aparecem primeiro. O esperado é `total_atualizado` = 112.
- **Proteções:** não toca em livro vendido, reservado ou de pedido. Rodar de novo não muda nada. Testado num banco local.
- **Ficaram de fora:** Harry Potter (`L083` a `L086`), para o usuário rever; box Crepúsculo (`L028` a `L032`), `L074`, `L076`, `L087`, `L091` e `L092`, sem preço; e `L016`, para apagar no Dashboard. **Esses 15 continuam a R$ 2,00 no site.**
