-- Fotos reais dos livros (30/12/2026): liga cada livro à foto principal e às fotos de detalhe.
-- Rode DEPOIS que o código novo estiver no ar: os arquivos ficam em public/livros/<código>/.
-- Só mexe em tem_foto, capa_url e paginas; preço, situação e o resto ficam como estão. Pode rodar de novo.
-- Em "paginas", cada detalhe é "endereço#legenda". As antigas páginas de exemplo saem de todos os livros.

begin;

update public.livros set paginas = '{}'::text[]
where exists (select 1 from unnest(paginas) p where p like '/livros/paginas-exemplo/%');

update public.livros l
set tem_foto = true, capa_url = '/livros/' || l.id || '/capa.webp', paginas = f.detalhes
from (values
  ('L001', array[]::text[]),
  ('L004', array['/livros/L004/detalhe-1.webp#Dobra e canto de baixo gasto', '/livros/L004/detalhe-2.webp#Borda gasta e mancha no alto']::text[]),
  ('L006', array[]::text[]),
  ('L007', array[]::text[]),
  ('L009', array['/livros/L009/detalhe-1.webp#Vinco no pé da capa']::text[]),
  ('L011', array['/livros/L011/detalhe-1.webp#Vincos e canto de baixo gasto', '/livros/L011/detalhe-2.webp#Vincos e canto de cima gasto', '/livros/L011/detalhe-3.webp#Vincos e rasgo no alto']::text[]),
  ('L014', array['/livros/L014/detalhe-1.webp#Borda gasta perto da lombada', '/livros/L014/detalhe-2.webp#Canto de baixo gasto']::text[]),
  ('L021', array['/livros/L021/detalhe-1.webp#Borda gasta perto da lombada', '/livros/L021/detalhe-2.webp#Canto e borda de cima gastos', '/livros/L021/detalhe-3.webp#Vincos na borda direita']::text[]),
  ('L024', array['/livros/L024/detalhe-1.webp#Mancha no alto da capa']::text[]),
  ('L028', array['/livros/L028/detalhe-1.webp#Mancha no alto da capa']::text[]),
  ('L029', array[]::text[]),
  ('L030', array[]::text[]),
  ('L031', array[]::text[]),
  ('L032', array['/livros/L032/detalhe-1.webp#Manchas perto da lombada', '/livros/L032/detalhe-2.webp#Canto de cima gasto']::text[]),
  ('L033', array['/livros/L033/detalhe-1.webp#Canto e borda de baixo gastos', '/livros/L033/detalhe-2.webp#Riscos no alto da capa']::text[]),
  ('L034', array['/livros/L034/detalhe-1.webp#Canto de baixo gasto']::text[]),
  ('L035', array['/livros/L035/detalhe-1.webp#Vinco perto da lombada']::text[]),
  ('L036', array[]::text[]),
  ('L037', array['/livros/L037/detalhe-1.webp#Borda gasta perto da lombada']::text[]),
  ('L038', array['/livros/L038/detalhe-1.webp#Canto de cima gasto', '/livros/L038/detalhe-2.webp#Vinco perto da lombada']::text[]),
  ('L039', array[]::text[]),
  ('L040', array[]::text[]),
  ('L043', array[]::text[]),
  ('L044', array[]::text[]),
  ('L045', array[]::text[]),
  ('L046', array['/livros/L046/detalhe-1.webp#Vincos no canto de baixo', '/livros/L046/detalhe-2.webp#Dobra marcada perto da lombada']::text[]),
  ('L047', array[]::text[]),
  ('L050', array[]::text[]),
  ('L053', array['/livros/L053/detalhe-1.webp#Canto de baixo amassado', '/livros/L053/detalhe-2.webp#Borda gasta no alto da capa']::text[]),
  ('L054', array[]::text[]),
  ('L057', array['/livros/L057/detalhe-1.webp#Dobra marcada no canto de cima']::text[]),
  ('L058', array['/livros/L058/detalhe-1.webp#Canto de cima e borda gastos', '/livros/L058/detalhe-2.webp#Borda gasta no pé da capa']::text[]),
  ('L059', array[]::text[]),
  ('L060', array['/livros/L060/detalhe-1.webp#Mancha na borda direita']::text[]),
  ('L061', array[]::text[]),
  ('L062', array[]::text[]),
  ('L063', array[]::text[]),
  ('L064', array[]::text[]),
  ('L065', array['/livros/L065/detalhe-1.webp#Vincos no plástico, canto de baixo']::text[]),
  ('L069', array['/livros/L069/detalhe-1.webp#Vincos no meio da capa', '/livros/L069/detalhe-2.webp#Borda gasta perto da lombada', '/livros/L069/detalhe-3.webp#Canto de baixo gasto']::text[]),
  ('L083', array['/livros/L083/detalhe-1.webp#Mancha no canto de cima']::text[]),
  ('L087', array[]::text[]),
  ('L088', array[]::text[]),
  ('L089', array[]::text[]),
  ('L090', array[]::text[]),
  ('L102', array[]::text[]),
  ('L103', array['/livros/L103/detalhe-1.webp#Canto de baixo amassado']::text[]),
  ('L104', array['/livros/L104/detalhe-1.webp#Canto de cima amassado']::text[]),
  ('L105', array['/livros/L105/detalhe-1.webp#Dobra marcada no canto de baixo']::text[]),
  ('L106', array['/livros/L106/detalhe-1.webp#Vinco perto da lombada']::text[]),
  ('L107', array['/livros/L107/detalhe-1.webp#Vincos perto da lombada', '/livros/L107/detalhe-2.webp#Canto de baixo amassado']::text[]),
  ('L108', array['/livros/L108/detalhe-1.webp#Canto de cima gasto']::text[]),
  ('L109', array['/livros/L109/detalhe-1.webp#Canto de baixo gasto']::text[]),
  ('L110', array['/livros/L110/detalhe-1.webp#Canto de baixo gasto']::text[]),
  ('L111', array[]::text[]),
  ('L112', array['/livros/L112/detalhe-1.webp#Canto de baixo gasto']::text[]),
  ('L113', array['/livros/L113/detalhe-1.webp#Canto de cima gasto']::text[]),
  ('L114', array[]::text[]),
  ('L115', array[]::text[]),
  ('L116', array['/livros/L116/detalhe-1.webp#Vincos no canto de baixo', '/livros/L116/detalhe-2.webp#Dobra marcada perto da lombada']::text[]),
  ('L117', array['/livros/L117/detalhe-1.webp#Vincos e canto de baixo gasto', '/livros/L117/detalhe-2.webp#Vincos perto da lombada']::text[]),
  ('L118', array['/livros/L118/detalhe-1.webp#Vinco e canto de baixo gasto']::text[]),
  ('L119', array['/livros/L119/detalhe-1.webp#Vincos no canto de baixo']::text[]),
  ('L120', array['/livros/L120/detalhe-1.webp#Vincos e canto de baixo gasto', '/livros/L120/detalhe-2.webp#Vinco gasto perto da lombada', '/livros/L120/detalhe-3.webp#Borda direita gasta']::text[]),
  ('L121', array['/livros/L121/detalhe-1.webp#Dobra marcada no canto de baixo']::text[]),
  ('L122', array[]::text[]),
  ('L123', array[]::text[]),
  ('L124', array[]::text[]),
  ('L125', array[]::text[]),
  ('L126', array[]::text[]),
  ('L127', array['/livros/L127/detalhe-1.webp#Riscos e borda direita gasta']::text[]),
  ('L128', array[]::text[]),
  ('L129', array['/livros/L129/detalhe-1.webp#Riscos no pé da capa']::text[]),
  ('L130', array[]::text[]),
  ('L131', array[]::text[]),
  ('L132', array[]::text[]),
  ('L139', array['/livros/L139/detalhe-1.webp#Manchas no canto de baixo', '/livros/L139/detalhe-2.webp#Vinco perto da lombada']::text[]),
  ('L143', array['/livros/L143/detalhe-1.webp#Etiqueta colada na capa']::text[]),
  ('L145', array['/livros/L145/detalhe-1.webp#Riscos no meio da capa', '/livros/L145/detalhe-2.webp#Dobra marcada perto da lombada']::text[]),
  ('L147', array['/livros/L147/detalhe-1.webp#Etiqueta colada na capa']::text[])
) as f(id, detalhes)
where l.id = f.id;

commit;

-- Conferência: deve responder 80 livros com foto e 43 com fotos de detalhe.
select count(*) filter (where tem_foto) as com_foto, count(*) filter (where cardinality(paginas) > 0) as com_detalhes
from public.livros;
