-- Vitrine pública: visitantes sem login passam a ver os livros à venda.
-- Decisão do Thiago em 19/12/2026: site (/ e /acervo) aberto sem login; só o dashboard exige login.
--
-- A tabela public.livros continua fechada para visitantes. Eles leem só esta vista, que:
--   - mostra apenas livros não vendidos (o mesmo filtro que o site já usava);
--   - nunca expõe reservado_para (nome/contato de cliente);
--   - de observacoes, expõe só o trecho "Saga: ..." ou "Coleção ..." (antes do primeiro "·"),
--     que o site usa para agrupar sagas; anotações internas ficam de fora.
-- A vista roda com os direitos do dono (padrão do Postgres), por isso funciona sem dar
-- acesso à tabela. Ela é somente leitura.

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
  end as observacoes
from public.livros l
where l.situacao <> 'Vendido';

comment on view public.livros_vitrine is
  'Livros à venda para o site público (sem reservado_para e sem observações internas).';

revoke all on public.livros_vitrine from public, anon, authenticated;
grant select on public.livros_vitrine to anon, authenticated;
