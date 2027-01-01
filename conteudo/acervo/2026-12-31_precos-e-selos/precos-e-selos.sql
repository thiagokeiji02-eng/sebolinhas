-- 31/12/2026, pedido do Thiago.
-- 1) Preços: Marvels partes 1 a 3 a R$ 25, Especial Justiceiro 2099 a R$ 20, Clube da Luta a R$ 45.
-- 2) Livros com selo "Venda proibida" (7) ou "Distribuição gratuita" (11) ficam como Reservado, sem prazo, por enquanto.
--    L144 é o segundo exemplar do L143 e ainda não tem foto: conferir o selo no livro.
-- Não toca em livro vendido, já reservado ou de pedido. Rodar de novo não muda nada.
-- Para voltar atrás: no Dashboard, trocar a situação do livro para Disponível.
with nova (id, preco, fora) as (values
  ('HQ070', 25.00, false),
  ('HQ071', 25.00, false),
  ('HQ072', 25.00, false),
  ('HQ165', 20.00, false),
  ('L012',  45.00, false),
  ('L049',  null,  true),
  ('L052',  null,  true),
  ('L077',  null,  true),
  ('L143',  null,  true),
  ('L144',  null,  true),
  ('L148',  null,  true),
  ('L156',  null,  true),
  ('L055',  null,  true),
  ('L056',  null,  true),
  ('L072',  null,  true),
  ('L078',  null,  true),
  ('L134',  null,  true),
  ('L137',  null,  true),
  ('L140',  null,  true),
  ('L147',  null,  true),
  ('L149',  null,  true),
  ('L153',  null,  true),
  ('L159',  null,  true)
), mudou as (
  update public.livros l
     set preco          = case when nova.fora then l.preco else nova.preco end,
         situacao       = case when nova.fora then 'Reservado' else l.situacao end,
         reserva_ate    = case when nova.fora then null else l.reserva_ate end,
         reservado_para = case when nova.fora then 'Fora da venda: selo do governo' else l.reservado_para end
    from nova
   where l.id = nova.id
     and l.situacao = 'Disponível'
     and coalesce(btrim(l.reservado_para), '') = ''
     and (nova.fora or l.preco is distinct from nova.preco)
  returning l.id, l.preco, l.situacao
)
select case
         when m.id is not null then 'ok'
         when l.id is null then 'NÃO EXISTE: conferir'
         when nova.fora and l.reservado_para = 'Fora da venda: selo do governo' then 'já estava assim'
         when not nova.fora and l.preco = nova.preco then 'já estava assim'
         else 'NÃO MUDOU: conferir'
       end as resultado,
       nova.id, l.titulo,
       l.preco as preco_antes, coalesce(m.preco, l.preco) as preco_agora,
       coalesce(m.situacao, l.situacao) as situacao_agora,
       count(m.id) over () as total_atualizado
  from nova
  left join public.livros l on l.id = nova.id
  left join mudou m on m.id = nova.id
 order by nova.fora, nova.id;
