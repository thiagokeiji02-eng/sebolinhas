-- Corrige 4 cadastros conforme a capa de cada exemplar (30/12/2026, aprovado pelo Thiago).
-- Só mexe em título e autor; preço, estado, fotos e situação ficam como estão. Pode rodar de novo.
-- Só muda o livro se o cadastro ainda estiver como antes: o que alguém já corrigiu no Dashboard fica.
update public.livros l
set titulo = n.titulo, autor = n.autor
from (values
  ('L050', 'Biografia de Amy Winehouse', 'Biografia de Amy Winehouse', 'Chas Newkey-Burden'),
  ('L057', 'O Arqueiro — volume 1', 'Rangers: Ordem dos Arqueiros, Livro 1, Ruínas de Gorlan', 'John Flanagan'),
  ('L087', 'Mitologia', 'O Livro de Ouro da Mitologia', 'Thomas Bulfinch'),
  ('L090', 'Homem de Sorte', 'Um Homem de Sorte', 'Nicholas Sparks')
) as n(id, titulo_antes, titulo, autor)
where l.id = n.id and l.titulo = n.titulo_antes;

-- Conferência: devem aparecer 4 linhas, com os títulos e autores acima.
select id, titulo, autor from public.livros where id in ('L050', 'L057', 'L087', 'L090') order by id;
