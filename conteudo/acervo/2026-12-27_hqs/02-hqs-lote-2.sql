-- NÃO RODAR: substituído em 30/12/2026 por ../2026-12-30_precos-hqs/cadastro-119-hqs.sql (preços e estados aprovados).
-- Cadastra as 29 HQs do lote 2 (8 fotos novas do Thiago, 27/12/2026).
-- Colar no SQL Editor do Supabase e clicar em Run. Deve devolver 29 linhas.
-- Pode rodar de novo sem duplicar: código que já existe é ignorado e nada é alterado.
-- ATENÇÃO: ao rodar, as HQs aparecem na loja na hora, com o preço "A combinar" (preco = 0)
-- e estado provisório: "Bom, a conferir", ou "Regular" nas 3 com rasgo visível na capa.
-- HQ096, HQ097, HQ104 e HQ105 ficam reservados para X-Men 2099 nº 2, 3, 10 e 11.
insert into public.livros
  (id, titulo, autor, editora, ano, categoria, genero, idade, estado, conservacao, preco,
   situacao, entrada, capa_url, paginas, tem_foto, altura, observacoes)
select n.id, n.titulo, 'A definir', 'Abril Jovem', null::int, 'HQ e mangá', 'hq', 'juvenil', n.estado, n.conservacao, 0,
   'Disponível', '2026-12-27', null,
   (select l.paginas from public.livros l where l.id = 'L001'), false, 0.92, n.observacoes
from (values
  ('HQ091', 'O Novo Incrível Hulk nº 143', 'Bom, a conferir', 'bom', '© 1995 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ092', 'X-Men nº 76 (Abril)', 'Bom, a conferir', 'bom', 'Colossus está de volta; © 1995 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ093', 'Grandes Heróis Marvel nº 52: 100 Páginas de X-Men', 'Bom, a conferir', 'bom', 'Temporada de Caça aos Mutantes!; © 1996 na capa; capa amarelada · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ094', 'Homem-Aranha 2099 nº 1', 'Regular, capa rasgada na lombada, a conferir', 'regular', 'Edição de colecionador; © 1993 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ095', 'X-Men 2099 nº 1', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · © 1994 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ098', 'X-Men 2099 nº 4', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · A Volta dos Deuses, fase dois · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ099', 'X-Men 2099 nº 5', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Os Degenerados · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ100', 'X-Men 2099 nº 6', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Estreia do Motoqueiro Fantasma 2099; © 1995 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ101', 'X-Men 2099 nº 7', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · O Lado Negro de Xian; © 1995 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ102', 'X-Men 2099 nº 8', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · O Dínamo e a Lunática! · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ103', 'X-Men 2099 nº 9', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · O Mistério do Condutor!; © 1995 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ106', 'X-Men 2099 nº 12', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · A Volta de Metálico; © 1995 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ107', 'X-Men 2099 nº 13', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Halloween Jack; © 1995 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ108', 'X-Men 2099 nº 14', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Destino 2099: quem é ele?; © 1995 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ109', 'X-Men 2099 nº 15', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Os Radicais Livres!; © 1995 na capa; capa com manchas · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ110', 'X-Men 2099 nº 16', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · O Vencedor Leva Tudo!; © 1995 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ111', 'X-Men 2099 nº 17', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Começa a Invasão!; capa com vinco vertical · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ112', 'X-Men 2099 nº 18', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Justiceiro 2099, Agente da Shield; © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ113', 'X-Men 2099 nº 19', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ114', 'X-Men 2099 nº 20', 'Regular, capa rasgada na lombada, a conferir', 'regular', 'Saga: X-Men 2099 · Sucata, Agente da Shield; © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ115', 'X-Men 2099 nº 21', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Reunificação; © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ116', 'X-Men 2099 nº 22', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Quem voltou dos mortos?; © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ117', 'X-Men 2099 nº 23', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · O fim da saga Após Destino; © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ118', 'X-Men 2099 nº 24', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ119', 'X-Men 2099 nº 25', 'Regular, capa rasgada na lombada, a conferir', 'regular', 'Saga: X-Men 2099 · E o futuro traz novos heróis!; © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ120', 'X-Men 2099 nº 26', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Os Novos Mutantes!; © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ121', 'X-Men 2099 nº 27', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Ao Resgate!; © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ122', 'X-Men 2099 nº 28', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · Massacre em Halo City!; © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026'),
  ('HQ123', 'X-Men 2099 nº 29', 'Bom, a conferir', 'bom', 'Saga: X-Men 2099 · O Fim do Mundo!; último número; © 1996 na capa · Lote 2 de HQs, por foto, 27/12/2026')
) as n (id, titulo, estado, conservacao, observacoes)
on conflict (id) do nothing
returning id, titulo, editora;
