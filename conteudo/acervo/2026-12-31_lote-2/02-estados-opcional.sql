-- OPCIONAL (só com o ok do Thiago): baixa o estado dos exemplares em que a foto mostra mais desgaste do que o cadastro diz.
-- Só muda quem ainda estiver com o estado de 31/12/2026. Preço não muda. Pode rodar de novo.
update public.livros l set estado = n.estado, conservacao = n.conservacao
from (values
  ('L005', 'Ótimo', 'Bom', 'bom'),
  ('L012', 'Ótimo', 'Bom', 'bom'),
  ('L027', 'Bom', 'Regular', 'regular'),
  ('L071', 'Bom', 'Regular', 'regular'),
  ('L075', 'Bom', 'Regular', 'regular'),
  ('L080', 'Ótimo', 'Bom', 'bom'),
  ('L081', 'Ótimo', 'Bom', 'bom'),
  ('L136', 'Bom', 'Regular', 'regular'),
  ('L138', 'Bom', 'Regular', 'regular'),
  ('HQ005', 'Bom', 'Regular', 'regular'),
  ('HQ007', 'Bom', 'Regular', 'regular'),
  ('HQ044', 'Bom', 'Regular', 'regular'),
  ('HQ046', 'Bom', 'Regular', 'regular'),
  ('HQ065', 'Bom', 'Regular', 'regular'),
  ('HQ095', 'Bom', 'Regular', 'regular'),
  ('HQ108', 'Bom', 'Regular', 'regular'),
  ('HQ109', 'Bom', 'Regular', 'regular'),
  ('HQ111', 'Bom', 'Regular', 'regular'),
  ('HQ112', 'Bom', 'Regular', 'regular'),
  ('HQ117', 'Bom', 'Regular', 'regular'),
  ('HQ118', 'Bom', 'Regular', 'regular'),
  ('HQ122', 'Bom', 'Regular', 'regular')
) as n(id, antes, estado, conservacao)
where l.id = n.id and l.estado = n.antes and l.situacao = 'Disponível';

-- Conferência: 22 linhas.
select id, titulo, estado from public.livros where id in ('HQ005', 'HQ007', 'HQ044', 'HQ046', 'HQ065', 'HQ095', 'HQ108', 'HQ109', 'HQ111', 'HQ112', 'HQ117', 'HQ118', 'HQ122', 'L005', 'L012', 'L027', 'L071', 'L075', 'L080', 'L081', 'L136', 'L138') order by id;
