-- SUGESTÃO, rodar só se aprovar: Crepúsculo a R$ 90 cada volume (os 5 somam R$ 450).
-- Só mexe em preço, estado e conservação (a conservação acompanha o estado no site).
-- Não toca em livro vendido, reservado ou de pedido. Rodar de novo não muda nada.
with nova (id, preco, estado) as (values
  ('L028', 90.00, 'Bom'),
  ('L029', 90.00, 'Bom'),
  ('L030', 90.00, 'Bom'),
  ('L031', 90.00, 'Bom'),
  ('L032', 90.00, 'Bom')
), mudou as (
  update public.livros l
     set preco = nova.preco,
         -- mantém o texto mais completo, como "Ótimo, sem marcas de uso"
         estado = case when l.estado ilike nova.estado || '%' then l.estado else nova.estado end,
         conservacao = case nova.estado when 'Regular' then 'regular' when 'Bom' then 'bom' else 'otimo' end
    from nova
   where l.id = nova.id and l.situacao = 'Disponível' and coalesce(btrim(l.reservado_para), '') = ''
  returning l.id, l.titulo, l.preco, l.estado
)
select case when m.id is null then 'NÃO MUDOU: conferir' else 'ok' end as resultado,
       nova.id, m.titulo, m.preco, m.estado,
       count(m.id) over () as total_atualizado
  from nova left join mudou m on m.id = nova.id
 order by (m.id is null) desc, nova.id;
