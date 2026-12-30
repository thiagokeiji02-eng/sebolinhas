insert into public.livros (id, titulo, autor, editora, categoria, genero, idade, preco, observacoes,
estado, conservacao, situacao, entrada, paginas, tem_foto, altura)
select n.*, 'Bom', 'bom', 'Disponível', (now() at time zone 'America/Sao_Paulo')::date,
(select l.paginas from public.livros l where l.id = 'L001'), false, 0.94
from (values
('L127','Apaixonados','Lauren Kate','Galera Record','Fantasia','fantasia','juvenil',30,'Saga: Fallen · Cadastro por foto'),
('L128','O Resgate do Tigre','Colleen Houck','Arqueiro','Fantasia','fantasia','juvenil',25,'Saga: A Maldição do Tigre · Cadastro por foto'),
('L129','A Viagem do Tigre','Colleen Houck','Arqueiro','Fantasia','fantasia','juvenil',25,'Saga: A Maldição do Tigre · Cadastro por foto'),
('L130','Harry Potter e a Ordem da Fênix','J. K. Rowling','Rocco','Fantasia','fantasia','juvenil',40,'Saga: Harry Potter · Capa branca'),
('L131','Harry Potter e o Enigma do Príncipe','J. K. Rowling','Rocco','Fantasia','fantasia','juvenil',40,'Saga: Harry Potter · Capa branca'),
('L132','Harry Potter e as Relíquias da Morte','J. K. Rowling','Rocco','Fantasia','fantasia','juvenil',40,'Saga: Harry Potter · Capa branca'),
('L133','Você Não Consegue Dormir, Ursinho?','Martin Waddell','A confirmar','Infantil','fantasia','infantil',20,'Conferir título na capa'),
('L134','Pra Você Eu Conto','Moacyr Scliar','Atual','Juvenil','romance','juvenil',15,'Cadastro por foto'),
('L135','A Moreninha','Joaquim Manuel de Macedo','A confirmar','Clássicos brasileiros','classicos','adulto',10,'Cadastro por foto'),
('L136','Negrinha','Monteiro Lobato','A confirmar','Clássicos brasileiros','classicos','adulto',10,'Cadastro por foto'),
('L137','Contos Clássicos de Vampiro','Byron, Stoker e outros','Hedra','Suspense e policial','suspense','adulto',30,'Cadastro por foto'),
('L138','Dom Casmurro','Machado de Assis','A confirmar','Clássicos brasileiros','classicos','adulto',10,'Cadastro por foto'),
('L139','É Agora… ou Nunca','Marian Keyes','Bertrand Brasil','Romance','romance','adulto',30,'Cadastro por foto'),
('L140','Poemas para Ler na Escola','João Cabral de Melo Neto','Objetiva','Poesia','poesia','juvenil',25,'Cadastro por foto'),
('L141','O Conto da Aia','Margaret Atwood','Rocco','Romance','romance','adulto',35,'Cadastro por foto'),
('L142','365 Dias do Ano','Demi Lovato','BestSeller','Autoajuda e bem-estar','autoajuda','juvenil',20,'Cadastro por foto'),
('L143','A Princesa que Enganou a Morte e Outros Contos','Sonia Salerno Forjaz','A confirmar','Juvenil','romance','juvenil',15,'Exemplar 1'),
('L144','A Princesa que Enganou a Morte e Outros Contos','Sonia Salerno Forjaz','A confirmar','Juvenil','romance','juvenil',15,'Exemplar 2'),
('L145','Charlie St. Cloud','Ben Sherwood','Novo Conceito','Romance','romance','adulto',20,'Cadastro por foto'),
('L146','A Crise Contemporânea da Educação','Sólon Borges dos Reis','A confirmar','Não ficção e ensaios','nao-ficcao','adulto',15,'Cadastro por foto'),
('L147','Antologia Poética','Cecília Meireles','Nova Fronteira','Poesia','poesia','adulto',15,'Cadastro por foto'),
('L148','Poemas Antológicos','Solano Trindade','A confirmar','Poesia','poesia','adulto',25,'Cadastro por foto'),
('L149','Quem Tem Medo de Vampiro?','Dalton Trevisan','Ática','Clássicos brasileiros','classicos','adulto',15,'Cadastro por foto'),
('L150','Asas Partidas','Gibran Khalil Gibran','A confirmar','Romance','romance','adulto',15,'Cadastro por foto'),
('L151','Romeu e Julieta','William Shakespeare','Objetivo','Clássicos brasileiros','classicos','adulto',10,'Cadastro por foto'),
('L152','Os Pensadores: Descartes','René Descartes','A confirmar','Não ficção e ensaios','nao-ficcao','adulto',30,'Confirmar o volume na capa'),
('L153','O Coruja','Aluísio Azevedo','Global','Clássicos brasileiros','classicos','adulto',20,'Cadastro por foto'),
('L154','Senhora','José de Alencar','Estadão','Clássicos brasileiros','classicos','adulto',15,'Cadastro por foto'),
('L155','How the Dead Live (em inglês)','Will Self','A confirmar','Romance','romance','adulto',20,'Cadastro por foto'),
('L156','Eu Sou Malala','Malala Yousafzai com Patricia McCormick','Seguinte','Biografias','biografias','juvenil',30,'Cadastro por foto')
) as n (id, titulo, autor, editora, categoria, genero, idade, preco, observacoes)
on conflict (id) do nothing
returning id, titulo, preco;
