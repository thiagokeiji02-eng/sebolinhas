-- Terceiro lote de fotos e marca das HQs (01/01/2027).
-- Rode DEPOIS que o código novo estiver no ar. Cole o arquivo inteiro e rode uma vez só.
-- Ele faz tudo ou não muda nada, e pode ser rodado de novo sem repetir nada.
-- Partes 1 a 3: cria o campo "marcas" e marca as 163 HQs (o mesmo que supabase/migrations/20270101120000_marcas_das_hqs.sql;
-- rodando este, não precisa rodar aquele). Partes 4 e 5: fotos e condição das 45 HQs que faltavam.
-- Não mexe em título, autor, editora, preço, situação nem estado.

begin;

-- 1. O campo novo, vazio nos livros, e a lista do que ele aceita (a mesma de src/data/marcas.ts).
alter table public.livros add column if not exists marcas text[] not null default '{}'::text[];

alter table public.livros drop constraint if exists livros_marcas_validas;
alter table public.livros add constraint livros_marcas_validas
  check (marcas <@ array['marvel', 'dc', 'vertigo', 'image', 'dark-horse']::text[]);

comment on column public.livros.marcas is
  'Marcas da HQ (dona dos personagens ou selo da capa). Vazio nos livros e nas HQs ainda sem marca.';

-- 2. A lista pública que o site lê: igual à de 19/12/2026 (20261219200000), com "marcas" no fim.
create or replace view public.livros_vitrine as
select
  l.id,
  l.titulo,
  l.autor,
  l.editora,
  l.ano,
  l.categoria,
  l.genero,
  l.idade,
  l.estado,
  l.conservacao,
  l.preco,
  l.situacao,
  l.entrada,
  l.capa_url,
  l.paginas,
  l.tem_foto,
  l.altura,
  l.reserva_ate,
  null::text as reservado_para,
  case
    when btrim(split_part(coalesce(l.observacoes, ''), '·', 1)) ~* '^(saga\s*:|cole[cç][aã]o\s)'
      then btrim(split_part(l.observacoes, '·', 1))
    else null
  end as observacoes,
  l.marcas
from public.livros l
where l.situacao <> 'Vendido';

comment on view public.livros_vitrine is
  'Livros à venda para o site público (sem reservado_para e sem observações internas).';

revoke all on public.livros_vitrine from public, anon, authenticated;
grant select on public.livros_vitrine to anon, authenticated;

-- 3. As marcas das 163 HQs, só onde ainda não há nenhuma.
update public.livros l
set marcas = m.marcas
from (values
  -- Marvel (132)
  (array['marvel'], array[
    'HQ001', 'HQ002', 'HQ003', 'HQ004', 'HQ005', 'HQ006', 'HQ007', 'HQ008', 'HQ009', 'HQ010', 'HQ011',
    'HQ012', 'HQ013', 'HQ014', 'HQ015', 'HQ016', 'HQ017', 'HQ018', 'HQ019', 'HQ050', 'HQ051', 'HQ052',
    'HQ053', 'HQ054', 'HQ055', 'HQ056', 'HQ057', 'HQ058', 'HQ059', 'HQ060', 'HQ061', 'HQ062', 'HQ063',
    'HQ064', 'HQ065', 'HQ066', 'HQ067', 'HQ068', 'HQ069', 'HQ070', 'HQ071', 'HQ072', 'HQ073', 'HQ074',
    'HQ075', 'HQ076', 'HQ077', 'HQ078', 'HQ079', 'HQ080', 'HQ081', 'HQ082', 'HQ083', 'HQ084', 'HQ085',
    'HQ086', 'HQ087', 'HQ088', 'HQ089', 'HQ090', 'HQ091', 'HQ092', 'HQ093', 'HQ094', 'HQ095', 'HQ096',
    'HQ098', 'HQ099', 'HQ100', 'HQ101', 'HQ102', 'HQ103', 'HQ104', 'HQ105', 'HQ106', 'HQ107', 'HQ108',
    'HQ109', 'HQ110', 'HQ111', 'HQ112', 'HQ113', 'HQ114', 'HQ115', 'HQ116', 'HQ117', 'HQ118', 'HQ119',
    'HQ120', 'HQ121', 'HQ122', 'HQ123', 'HQ124', 'HQ125', 'HQ126', 'HQ127', 'HQ128', 'HQ129', 'HQ130',
    'HQ131', 'HQ134', 'HQ135', 'HQ136', 'HQ137', 'HQ138', 'HQ139', 'HQ140', 'HQ141', 'HQ142', 'HQ143',
    'HQ144', 'HQ145', 'HQ146', 'HQ147', 'HQ148', 'HQ149', 'HQ150', 'HQ151', 'HQ152', 'HQ153', 'HQ154',
    'HQ155', 'HQ156', 'HQ157', 'HQ158', 'HQ159', 'HQ160', 'HQ161', 'HQ162', 'HQ163', 'HQ164', 'HQ165'
  ]),
  -- DC (16)
  (array['dc'], array[
    'HQ025', 'HQ026', 'HQ027', 'HQ028', 'HQ029', 'HQ030', 'HQ031', 'HQ032', 'HQ033', 'HQ036', 'HQ037',
    'HQ038', 'HQ039', 'HQ040', 'HQ041', 'HQ043'
  ]),
  -- DC (Vertigo): Preacher e Vertigo (4)
  (array['dc', 'vertigo'], array[
    'HQ044', 'HQ045', 'HQ046', 'HQ047'
  ]),
  -- DC e Dark Horse: Batman versus Predador (5)
  (array['dc', 'dark-horse'], array[
    'HQ020', 'HQ021', 'HQ022', 'HQ023', 'HQ024'
  ]),
  -- Marvel e DC: Batman/Justiceiro, Lanterna Verde/Surfista Prateado e Grandes Encontros (3)
  (array['marvel', 'dc'], array[
    'HQ034', 'HQ042', 'HQ166'
  ]),
  -- Image: Ângela (2)
  (array['image'], array[
    'HQ048', 'HQ049'
  ]),
  -- DC e Image: Batman/Spawn (1)
  (array['dc', 'image'], array[
    'HQ035'
  ])
) as m(marcas, ids)
where l.id = any(m.ids) and l.genero = 'hq' and l.marcas = '{}'::text[];

-- 4. Observações internas: entra "Condição: ..." (o que se vê na foto). O resto do texto fica como está.
update public.livros l
set observacoes = array_to_string(
  array(
    select btrim(t.p) from regexp_split_to_table(coalesce(l.observacoes, ''), '·') with ordinality as t(p, n)
    where btrim(t.p) <> '' and btrim(t.p) !~* '^condição\s*:'
    order by t.n
  ) || array['Condição: ' || c.texto], ' · ')
from (values
  ('HQ003', 'Canto de baixo gasto e vincos perto da lombada'),
  ('HQ004', 'Risco no meio da capa e canto de baixo gasto'),
  ('HQ009', 'Marcas de uso nas bordas e perto da lombada'),
  ('HQ010', 'Marcas de uso nas bordas e nos cantos'),
  ('HQ011', 'Canto de baixo gasto e marcas de uso nas bordas'),
  ('HQ017', 'Vincos perto da lombada e um vinco no alto da capa'),
  ('HQ020', 'Marcas no canto de baixo perto da lombada'),
  ('HQ022', 'Etiqueta de segurança do Carrefour colada no alto da capa'),
  ('HQ025', 'Borda muito gasta perto da lombada e riscos no alto da capa'),
  ('HQ026', 'Borda gasta perto da lombada e canto de baixo gasto'),
  ('HQ027', 'Capa bem gasta: borda perto da lombada e canto de baixo'),
  ('HQ028', 'Vincos perto da lombada e canto de baixo gasto'),
  ('HQ029', 'Canto de baixo gasto perto da lombada'),
  ('HQ030', 'Vincos perto da lombada e marcas de uso nas bordas'),
  ('HQ031', 'Vinco no canto de baixo e vincos perto da lombada'),
  ('HQ032', 'Vinco no canto de cima e borda gasta perto da lombada'),
  ('HQ033', 'Canto de baixo gasto perto da lombada'),
  ('HQ034', 'Vincos no canto de cima e um vinco no alto da capa'),
  ('HQ035', 'Círculo branco no alto da capa e marcas de uso nas bordas'),
  ('HQ037', 'Vincos no canto de baixo'),
  ('HQ038', 'Borda perto da lombada com vincos e marcas brancas'),
  ('HQ039', 'Vincos na borda direita e bordas gastas'),
  ('HQ041', 'Fita adesiva no canto de baixo e marcas de uso perto da lombada'),
  ('HQ042', 'Marcas de uso nas bordas e perto da lombada'),
  ('HQ048', 'Vinco no canto de cima e marcas de uso perto da lombada'),
  ('HQ049', 'Pequenas manchas no alto da capa'),
  ('HQ050', 'Borda junto da lombada gasta, com vincos'),
  ('HQ051', 'Vincos no alto da capa e bordas gastas'),
  ('HQ052', 'Vincos no alto da capa e bordas gastas'),
  ('HQ053', 'Vincos perto da lombada, mais no alto, e cantos um pouco gastos'),
  ('HQ054', 'Vincos na faixa junto da lombada'),
  ('HQ055', 'Borda junto da lombada gasta e um vinco no alto'),
  ('HQ056', 'Canto de cima rasgado junto da lombada'),
  ('HQ057', 'Pequenas falhas junto à lombada'),
  ('HQ058', 'Pequenas marcas na borda junto da lombada'),
  ('HQ059', 'Capa bem gasta, com vincos perto da lombada e no pé'),
  ('HQ060', 'Canto de baixo rasgado, com fita adesiva, e capa muito gasta'),
  ('HQ071', 'Pequenas marcas de uso na borda da lombada'),
  ('HQ086', 'Pequeno vinco no alto e marcas no pé da lombada'),
  ('HQ087', 'Vincos perto da lombada e canto de cima gasto'),
  ('HQ088', 'Pequenas marcas na borda junto da lombada')
) as c(id, texto)
where l.id = c.id and l.situacao <> 'Vendido';

-- 5. Fotos: principal e detalhes ("endereço#legenda").
update public.livros l
set tem_foto = true, capa_url = '/livros/' || l.id || '/capa.webp', paginas = f.detalhes
from (values
  ('HQ003', array['/livros/HQ003/detalhe-1.webp#Canto de baixo gasto']::text[]),
  ('HQ004', array['/livros/HQ004/detalhe-1.webp#Riscos no meio da capa', '/livros/HQ004/detalhe-2.webp#Canto de baixo gasto']::text[]),
  ('HQ009', array[]::text[]),
  ('HQ010', array[]::text[]),
  ('HQ011', array['/livros/HQ011/detalhe-1.webp#Canto de baixo gasto']::text[]),
  ('HQ017', array['/livros/HQ017/detalhe-1.webp#Vincos perto da lombada', '/livros/HQ017/detalhe-2.webp#Vinco no alto da capa']::text[]),
  ('HQ020', array['/livros/HQ020/detalhe-1.webp#Borda gasta no canto de baixo']::text[]),
  ('HQ021', array[]::text[]),
  ('HQ022', array['/livros/HQ022/detalhe-1.webp#Etiqueta colada na capa']::text[]),
  ('HQ023', array[]::text[]),
  ('HQ024', array[]::text[]),
  ('HQ025', array['/livros/HQ025/detalhe-1.webp#Borda gasta perto da lombada', '/livros/HQ025/detalhe-2.webp#Riscos no alto da capa']::text[]),
  ('HQ026', array['/livros/HQ026/detalhe-1.webp#Borda gasta perto da lombada', '/livros/HQ026/detalhe-2.webp#Canto de baixo gasto']::text[]),
  ('HQ027', array['/livros/HQ027/detalhe-1.webp#Borda gasta perto da lombada', '/livros/HQ027/detalhe-2.webp#Canto de baixo gasto']::text[]),
  ('HQ028', array['/livros/HQ028/detalhe-1.webp#Vincos e canto de baixo gasto']::text[]),
  ('HQ029', array['/livros/HQ029/detalhe-1.webp#Borda gasta no canto de baixo']::text[]),
  ('HQ030', array[]::text[]),
  ('HQ031', array['/livros/HQ031/detalhe-1.webp#Vinco no canto de baixo']::text[]),
  ('HQ032', array['/livros/HQ032/detalhe-1.webp#Vinco no canto de cima', '/livros/HQ032/detalhe-2.webp#Borda gasta perto da lombada']::text[]),
  ('HQ033', array['/livros/HQ033/detalhe-1.webp#Canto de baixo gasto']::text[]),
  ('HQ034', array['/livros/HQ034/detalhe-1.webp#Vincos no canto de cima', '/livros/HQ034/detalhe-2.webp#Vinco no alto da capa']::text[]),
  ('HQ035', array['/livros/HQ035/detalhe-1.webp#Círculo branco no alto da capa']::text[]),
  ('HQ036', array[]::text[]),
  ('HQ037', array['/livros/HQ037/detalhe-1.webp#Vincos no canto de baixo']::text[]),
  ('HQ038', array['/livros/HQ038/detalhe-1.webp#Borda gasta perto da lombada']::text[]),
  ('HQ039', array['/livros/HQ039/detalhe-1.webp#Vincos na borda direita', '/livros/HQ039/detalhe-2.webp#Borda gasta no canto de baixo']::text[]),
  ('HQ041', array['/livros/HQ041/detalhe-1.webp#Fita adesiva no canto de baixo']::text[]),
  ('HQ042', array[]::text[]),
  ('HQ048', array['/livros/HQ048/detalhe-1.webp#Vinco no canto de cima']::text[]),
  ('HQ049', array['/livros/HQ049/detalhe-1.webp#Manchas no alto da capa']::text[]),
  ('HQ050', array['/livros/HQ050/detalhe-1.webp#Borda gasta perto da lombada']::text[]),
  ('HQ051', array['/livros/HQ051/detalhe-1.webp#Vincos no alto da capa']::text[]),
  ('HQ052', array['/livros/HQ052/detalhe-1.webp#Vincos no canto de cima']::text[]),
  ('HQ053', array['/livros/HQ053/detalhe-1.webp#Vincos no canto de cima']::text[]),
  ('HQ054', array['/livros/HQ054/detalhe-1.webp#Vincos perto da lombada']::text[]),
  ('HQ055', array['/livros/HQ055/detalhe-1.webp#Borda gasta perto da lombada', '/livros/HQ055/detalhe-2.webp#Vinco no alto da capa']::text[]),
  ('HQ056', array['/livros/HQ056/detalhe-1.webp#Rasgo no canto de cima']::text[]),
  ('HQ057', array['/livros/HQ057/detalhe-1.webp#Lombada gasta no alto da capa']::text[]),
  ('HQ058', array[]::text[]),
  ('HQ059', array['/livros/HQ059/detalhe-1.webp#Borda gasta no canto de baixo', '/livros/HQ059/detalhe-2.webp#Lombada gasta no alto da capa']::text[]),
  ('HQ060', array['/livros/HQ060/detalhe-1.webp#Rasgo com fita no canto de baixo', '/livros/HQ060/detalhe-2.webp#Vincos no canto de baixo']::text[]),
  ('HQ071', array[]::text[]),
  ('HQ086', array['/livros/HQ086/detalhe-1.webp#Vinco no alto da capa', '/livros/HQ086/detalhe-2.webp#Lombada gasta no canto de baixo']::text[]),
  ('HQ087', array['/livros/HQ087/detalhe-1.webp#Vincos perto da lombada', '/livros/HQ087/detalhe-2.webp#Canto gasto no alto da capa']::text[]),
  ('HQ088', array[]::text[])
) as f(id, detalhes)
where l.id = f.id;

-- Avisa a API do Supabase que há um campo novo.
notify pgrst, 'reload schema';

commit;

-- Conferência. Deve responder uma linha:
-- itens 321, com_foto 300, sem_foto 21, hqs_sem_foto 0, marvel 135, dc 29, vertigo 4, image 3, dark_horse 5, hqs_sem_marca 0.
-- (Se você cadastrou ou apagou algum item depois de 31/12, os totais mudam junto.)
select
  count(*) as itens,
  count(*) filter (where tem_foto) as com_foto,
  count(*) filter (where not tem_foto) as sem_foto,
  count(*) filter (where genero = 'hq' and not tem_foto) as hqs_sem_foto,
  count(*) filter (where 'marvel' = any(marcas)) as marvel,
  count(*) filter (where 'dc' = any(marcas)) as dc,
  count(*) filter (where 'vertigo' = any(marcas)) as vertigo,
  count(*) filter (where 'image' = any(marcas)) as image,
  count(*) filter (where 'dark-horse' = any(marcas)) as dark_horse,
  count(*) filter (where genero = 'hq' and marcas = '{}'::text[]) as hqs_sem_marca
from public.livros;
