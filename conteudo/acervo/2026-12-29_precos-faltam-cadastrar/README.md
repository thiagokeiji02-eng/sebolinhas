# Preços e cadastro: livros que faltavam no site (29/12/2026)

Por Claude Code (nuvem). **Os 27 preços foram aprovados pelo usuário, todos em estado Bom.** A tabela completa está em `precos-sugeridos.csv` (28 linhas; os 3 Harry Potter que completam os 31 já têm R$ 40,00 aprovado).

## Fontes
- **Usado:** Enjoei, primeira página da busca de cada título, em 29/12. Mediana dos anúncios do mesmo livro, sem kits, boxes, DVDs, quadrinhos nem outros títulos. Sem frete.
- **Novo:** editora ou livraria (Livraria da Vila, Travessa, Hedra, Companhia das Letras, Record, Novo Conceito, Amazon). É quase sempre o preço de capa.
- Buscapé não foi usado (o site não permite robôs de IA).

## Conta
Regra de 26/12: meio-termo entre o usado comum e 60% do novo, no máximo 1,6 vez o usado e 65% do novo, mínimo de R$ 10,00. Como aqui o novo é preço de capa (mais alto que o das promoções usadas em 26/12), o resultado foi arredondado **para baixo**, de 5 em 5. Sem novo da mesma edição, vale só o usado.

Ajustes feitos à mão (`Ajustado` no CSV): os 2 da saga do Tigre seguem o volume 1 (R$ 25,00); A Moreninha, Negrinha e Dom Casmurro ficaram no mínimo por estarem gastos na foto; Romeu e Julieta (Objetivo) é edição barata em sebo; Ursinho, A Crise Contemporânea da Educação e How the Dead Live quase não têm referência.

## Achado
**Caetés não é outro livro:** na foto, a lombada mostra que é o outro lado do São Bernardo (`L077`, edição 2 em 1), já no site por R$ 12,00. Não cadastrar. Ao editar o acervo, o título de `L077` pode virar "S. Bernardo / Caetés".

## Cadastro
`[x]` `cadastro-30-livros.sql` cria os 27 livros e os Harry Potter 5 a 7 (`L127` a `L156`, soma R$ 665,00). **Rodado pelo usuário em 30/12 e conferido no site: 30 livros certos, 156 no total.** Testado num banco local: entram 30; rodar de novo não duplica nem altera nada. Ao rodar, os livros aparecem na loja na hora, com capa provisória.

**A conferir com o livro na mão:** título do Ursinho (`L133`) e volume de Os Pensadores (`L152`; na lombada só se lê "DES"). Editora "A confirmar" onde a foto não mostra.
