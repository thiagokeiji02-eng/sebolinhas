-- OPCIONAL (só com o ok do Thiago): baixa o estado das HQs em que a foto mostra mais desgaste do que o cadastro diz.
-- Só muda quem ainda estiver com o estado de 01/01/2027. Preço não muda. Pode rodar de novo.
update public.livros l set estado = n.estado, conservacao = n.conservacao
from (values
  ('HQ025', 'Bom', 'Regular', 'regular'),
  ('HQ027', 'Bom', 'Regular', 'regular'),
  ('HQ056', 'Bom', 'Regular', 'regular'),
  ('HQ059', 'Bom', 'Regular', 'regular'),
  ('HQ060', 'Bom', 'Regular', 'regular')
) as n(id, antes, estado, conservacao)
where l.id = n.id and l.estado = n.antes and l.situacao = 'Disponível';

-- Conferência: 5 linhas.
select id, titulo, estado from public.livros where id in ('HQ025', 'HQ027', 'HQ056', 'HQ059', 'HQ060') order by id;
