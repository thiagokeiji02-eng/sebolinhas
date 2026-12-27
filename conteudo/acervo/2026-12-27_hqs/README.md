# Cadastro das HQs — 27/12/2026

Feito por Claude Code (nuvem), a pedido do Thiago ("Quero cadastrar todos esses HQs. Ainda tem mais"). As fotos não ficam no repositório.

- `hqs.csv`: lista das HQs (abre no Excel), com as colunas `estado` e `preco` em branco para o Thiago preencher.
- `01-hqs-lote-1.sql`: cadastra as 90 HQs do lote 1 (20 fotos), códigos `HQ001` a `HQ090`.
- `02-hqs-lote-2.sql`: cadastra as 29 HQs do lote 2 (8 fotos novas; as outras 6 enviadas eram repetidas do lote 1), códigos entre `HQ091` e `HQ123`.

**Situação:** `[ ]` os 2 SQL ainda **não foram rodados** no Supabase (este ambiente não tem acesso ao banco). Testados num banco local, em qualquer ordem: entram 90 e 29 linhas; rodar de novo não duplica nem altera nada.

**Ao rodar, as HQs aparecem na loja na hora**, sem foto de capa, com preço "A combinar" (`preco = 0`, não dá para pagar pelo site) e estado provisório "Bom, a conferir". Como são as mais novas, ocupam a estante "Chegaram agora" da home (até 12).

**Como foi preenchido:** só o que se lê na capa. Autor sem nome na capa ficou "A definir"; ano, só quando a data está impressa e legível. O número da edição vai no título (o cadastro não tem campo próprio). Séries usam "Saga: ...", que junta os volumes no site. Faixa de idade: juvenil; adulto só em Preacher, Vertigo e Marvel MAX.

**Estado provisório do lote 2:** "Bom, a conferir", menos `HQ094`, `HQ114` e `HQ119`, que entram como "Regular" porque o rasgo na lombada aparece na foto.

**Códigos reservados:** `HQ096`, `HQ097`, `HQ104` e `HQ105` para X-Men 2099 nº 2, 3, 10 e 11 (o site ordena a série pelo código).

**Escondidas nas pilhas do lote 2, a fotografar:** uma de capa preta embaixo de Homem-Aranha 2099 nº 1 (parece X-Men 2099) e uma de capa rosa embaixo de X-Men 2099 nº 12.

**A conferir:** `HQ045` (Preacher, parte 2: editora não aparece na capa; parece nº 10).

**Séries completas nas fotos:** Homem de Ferro 1 a 12, Batman versus Predador III 1 a 4, Faces 1 a 3, Morcego Humano 1 a 3, X-Men (minissérie) 1 a 3, Homem-Aranha: Vingança 1 e 2, Hulk: Futuro Imperfeito 1 e 2, Preacher: Viagem pro Texas 1 e 2.
**Faltam para completar:** Marvels 4, Ângela 1, Estufa 1, Anos Perdidos 1 e 2, Batman versus Predador II 1 a 3, X-Men 2099 nº 2, 3, 10 e 11 (a série vai até o 29, que traz "último número" na capa).

**Próximo lote:** continuar em `HQ124` (ou nos códigos reservados), com `03-hqs-lote-3.sql` e as novas linhas no `hqs.csv`.
