# Conferência das estantes por foto — 27/12/2026

Feita por Claude Code (nuvem), a pedido do Thiago: 9 fotos das estantes comparadas com o acervo publicado no site em 27/12/2026 (127 livros). As fotos não ficam no repositório.

- `conferencia.csv`: livro a livro (abre no Excel). Resultado: 109 cadastrados (3 deles com o título provavelmente trocado: `L076`, `L093`, `L101`), 31 exemplares a cadastrar, 5 não identificados e 18 cadastrados que não aparecem nas fotos.
- `01-editoras.sql`: preenche ou corrige a editora de 58 livros.
- `02-titulos-autores.sql`: corrige título ou autor de 10 livros.

**Situação:** `[ ]` os dois SQL ainda **não foram rodados** no Supabase (este ambiente não tem acesso ao banco). Testados num banco local: 58 e 10 linhas; rodar de novo não muda nada; preço não é alterado.

**Limites:** a lombada mostra a editora, mas não o ano nem o número da edição, que ficam na folha da ficha catalográfica. Editoras marcadas como "logotipo na lombada" foram reconhecidas pelo símbolo, não pelo nome escrito. Nada foi preenchido por suposição.

**Não usar `scripts/importar-registro.mjs` para isto:** ele regrava a ficha inteira (preço, foto e situação).
