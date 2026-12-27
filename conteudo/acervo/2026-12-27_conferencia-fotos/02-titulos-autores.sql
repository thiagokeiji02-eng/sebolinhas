-- Corrige título e autor que estavam incompletos ou trocados, conforme as lombadas (27/12/2026).
-- Só muda o livro se o título ainda for o antigo.
with nova (id, titulo_antes, titulo, autor) as (values
  ('L046', '16 Luas', 'Dezesseis Luas', 'Kami Garcia e Margaret Stohl'),
  ('L047', 'Academia de Vampiros — volume 1', 'O Beijo das Sombras (Academia de Vampiros 1)', 'Richelle Mead'),
  ('L050', 'Biografia de Amy Winehouse', 'Amy Winehouse: Biografia', 'Chas Newkey-Burden'),
  ('L057', 'O Arqueiro — volume 1', 'Rangers — Ordem dos Arqueiros 1', 'John Flanagan'),
  ('L066', 'One Direction: Uma Biografia', 'One Direction: A Biografia', 'Danny White'),
  ('L072', 'Dias Gomes — O Pagador de Promessas', 'O Pagador de Promessas', 'Dias Gomes'),
  ('L074', 'Amores de Azavedo', 'Lira dos Vinte Anos', 'Álvares de Azevedo'),
  ('L077', 'Graciliano Ramos — São Bernardo', 'S. Bernardo', 'Graciliano Ramos'),
  ('L087', 'Mitologia', 'O Livro de Ouro da Mitologia', 'Thomas Bulfinch'),
  ('L090', 'Homem de Sorte', 'Um Homem de Sorte', 'Nicholas Sparks')
)
update public.livros l set titulo = nova.titulo, autor = nova.autor
from nova where l.id = nova.id and l.titulo = nova.titulo_antes
returning l.id, l.titulo, l.autor;
