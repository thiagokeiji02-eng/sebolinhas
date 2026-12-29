with g(estado, preco, ids) as (values
('Bom',10,'L026 L027 L050 L066 L067 L069 L073 L093'),
('Bom',11,'L068'),
('Bom',12,'L077 L078'),
('Bom',15,'L055 L056 L070'),
('Bom',20,'L037 L038 L039 L041 L052 L072 L082 L090'),
('Bom',25,'L033 L034 L040 L043 L044 L045 L046 L047 L048 L049 L051 L071 L089 L116'),
('Bom',30,'L042 L088 L094'),
('Bom',35,'L035 L036 L053 L054 L057 L061 L062 L063 L064 L065 L075'),
('Bom',40,'L058 L059 L060 L083 L084 L085 L086 L095 L096'),
('Bom',90,'L028 L029 L030 L031 L032'),
('Novo',20,'L105'),
('Novo',25,'L079'),
('Novo',35,'L115 L121'),
('Regular',15,'L107'),
('Regular',20,'L100 L101'),
('Regular',30,'L097 L098'),
('Regular',35,'L099'),
('Ótimo',10,'L005 L011'),
('Ótimo',18,'L015'),
('Ótimo',20,'L003 L008 L020 L021 L114'),
('Ótimo',25,'L001 L002 L006 L007 L010 L013 L014 L017 L018 L019 L023 L024 L025 L080 L081 L104 L111 L117 L118'),
('Ótimo',30,'L004 L009 L022 L102 L106 L108 L109 L112 L120 L122 L123 L124 L126'),
('Ótimo',35,'L103 L110 L113 L119 L125'),
('Ótimo',40,'mulherzinhas-yesi'),
('Ótimo',60,'L012')
), n as (
select unnest(string_to_array(ids, ' ')) as id, preco, estado from g
), m as (
update public.livros l set preco = n.preco,
estado = case when l.estado ilike n.estado || '%' then l.estado else n.estado end,
conservacao = case n.estado when 'Regular' then 'regular' when 'Bom' then 'bom' else 'otimo' end
from n where l.id = n.id and l.situacao = 'Disponível'
and coalesce(btrim(l.reservado_para), '') = ''
returning l.id, l.preco
)
select count(*) as livros, sum(preco) as soma,
(select string_agg(id, ', ') from n where id not in (select id from m)) as nao_mudou
from m;
