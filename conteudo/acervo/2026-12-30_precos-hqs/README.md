# Preços sugeridos para as 119 HQs (30/12/2026, Claude Code (nuvem))

**Situação:** preços e estados **aprovados em 30/12/2026** (Bom em todas; Regular em `HQ094`, `HQ114` e `HQ119`, com rasgo na lombada). `cadastro-119-hqs.sql` **rodado pelo usuário em 30/12 e conferido no site: 119 HQs certas, 275 itens no total.** Testado num banco local: 119 na primeira vez, 0 na segunda, sem mexer em livro já cadastrado.

- `precos-sugeridos.csv`: preço, as duas referências e o motivo de cada HQ. Soma: R$ 1.625 (de R$ 10 a R$ 50).

## Conta usada
Só preço de usado (gibi antigo não tem "novo"). Meio do caminho entre:
- **loja**: Excelsior Comic Shop, loja de quadrinhos usados, mesmo número da revista. Muitos itens estão esgotados lá; vale o último preço. Exceções: Asa Noturna (Sebo Curumim e Rika), Flash: Epidemia (K Comics e Casa do Colecionador) e Odisséia Cósmica (Sebo do Messias);
- **anúncios**: valor comum de exemplares avulsos no Enjoei; quando faltou, valores vistos na busca (Mercado Livre, Estante Virtual). São preços pedidos, não vendas.

Arredondado para baixo, de 5 em 5, com mínimo de R$ 10.

## Preços que não saíram da conta
Morcego Humano 1 a 3, Vingança 1 e 2, X-Men nº 1 (Panini) e Homem-Aranha 2099 nº 1 (descontado pelo rasgo). O motivo está no CSV.

## Referência fraca
Estufa parte 2, X-Men nº 76, Ângela 2 e 3, Guerra Civil nº 2, Hulk nº 143, X-Men nº 1 (Panini) e Vingança 1 e 2.

## Não rodar os SQL antigos
Os 2 SQL de `../2026-12-27_hqs/` têm preço 0 e estado provisório. Este os substitui.
