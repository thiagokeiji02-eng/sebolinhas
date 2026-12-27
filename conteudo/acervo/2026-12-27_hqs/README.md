# Cadastro das HQs — 27/12/2026

Feito por Claude Code (nuvem), a pedido do Thiago ("Quero cadastrar todos esses HQs. Ainda tem mais"). As fotos não ficam no repositório.

- `hqs.csv`: lista das HQs (abre no Excel), com as colunas `estado` e `preco` em branco para o Thiago preencher.
- `01-hqs-lote-1.sql`: cadastra as 90 HQs do lote 1 (20 fotos), códigos `HQ001` a `HQ090`.

**Situação:** `[ ]` o SQL ainda **não foi rodado** no Supabase (este ambiente não tem acesso ao banco). Testado num banco local: entram 90 linhas; rodar de novo não duplica nem altera nada.

**Ao rodar, as HQs aparecem na loja na hora**, sem foto de capa, com preço "A combinar" (`preco = 0`, não dá para pagar pelo site) e estado provisório "Bom, a conferir". Como são as mais novas, ocupam a estante "Chegaram agora" da home (até 12).

**Como foi preenchido:** só o que se lê na capa. Autor sem nome na capa ficou "A definir"; ano, só quando a data está impressa e legível. O número da edição vai no título (o cadastro não tem campo próprio). Séries usam "Saga: ...", que junta os volumes no site. Faixa de idade: juvenil; adulto só em Preacher, Vertigo e Marvel MAX.

**A conferir:** `HQ045` (Preacher, parte 2: editora não aparece na capa; parece nº 10).

**Séries completas nas fotos:** Homem de Ferro 1 a 12, Batman versus Predador III 1 a 4, Faces 1 a 3, Morcego Humano 1 a 3, X-Men (minissérie) 1 a 3, Homem-Aranha: Vingança 1 e 2, Hulk: Futuro Imperfeito 1 e 2, Preacher: Viagem pro Texas 1 e 2.
**Faltam para completar:** Marvels 4, Ângela 1, Estufa 1, Anos Perdidos 1 e 2, Batman versus Predador II 1 a 3.

**Próximo lote:** continuar em `HQ091`, com `02-hqs-lote-2.sql` e as novas linhas no `hqs.csv`.
