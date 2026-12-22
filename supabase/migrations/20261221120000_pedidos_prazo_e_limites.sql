-- Pedidos online: prazo das reservas e limites por pedido. Completa a 20261220120000_pedidos_pagamento.sql.
--
-- O que muda:
--   - O prazo da reserva conta da criação do pedido e não renova a cada consulta: 30 minutos para começar
--     a pagar; 60 minutos com Pix gerado; 3 dias enquanto o último aviso do Mercado Pago for de boleto ou
--     de pagamento em análise. Cartão recusado volta ao prazo normal.
--   - Cobrança vencida ou cancelada no Mercado Pago fecha o pedido e devolve os livros na hora.
--   - Até 12 livros por pedido; no máximo 3 pedidos em aberto por WhatsApp, e limites por origem (ver
--     pedidos_criar).
--   - A consulta do pedido avisa quando o pagamento chegou, mas algum livro já tinha sido vendido.
--
-- Ordem: publique primeiro o código do site que acompanha esta migration e só depois rode este arquivo.
-- O código novo funciona com o banco antigo; o código anterior não funciona direito com o banco novo.
--
-- Como rodar: no Supabase, SQL Editor > New query, cole este arquivo inteiro e clique em Run. Pode rodar
-- mais de uma vez. Os pedidos e os livros ficam como estão; só as reservas online já vencidas são soltas.
-- O editor pode avisar que há uma operação destrutiva: é a limpeza das origens antigas dentro da função
-- pedidos_liberar_vencidos. Pode confirmar.
--
-- Como conferir: o resultado no fim é uma linha. "regras novas valendo" precisa ser true e "reservas
-- vencidas presas", 0. Para conferir outro dia, rode só o último comando do arquivo (aí as presas podem
-- passar de 0 por um tempo, até a próxima visita à loja ou o pg_cron soltar).
--
-- Se a 20261220120000 for rodada de novo, rode esta logo depois: a outra recria as funções na versão antiga.

-- ---------- Origem dos pedidos (só para os limites) ----------
-- Um resumo do endereço de internet de quem fez o pedido, calculado pelo servidor do site; o endereço em
-- si nunca chega aqui. Fica fora da API e é apagado na primeira limpeza depois que o pedido fecha e passa
-- de 24 horas (ver pedidos_liberar_vencidos).
create table if not exists privado.pedidos_origem (
  pedido_id uuid primary key references public.pedidos (id) on delete cascade,
  origem    text not null check (origem ~ '^[0-9a-f]{64}$')
);
create index if not exists pedidos_origem_origem_idx on privado.pedidos_origem (origem);
revoke all on privado.pedidos_origem from public, anon, authenticated;
alter table privado.pedidos_origem enable row level security;

-- ---------- Liberar reservas vencidas ----------
-- Cancela pedidos "Aguardando pagamento" com reserva vencida e devolve os livros à vitrine.
-- Seguro para qualquer um chamar: só mexe no que já venceu.
create or replace function public.pedidos_liberar_vencidos()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_qtd integer := 0;
  r record;
begin
  for r in
    select id, codigo from public.pedidos
    where situacao = 'Aguardando pagamento' and reserva_ate < now()
    for update skip locked
  loop
    update public.livros l
       set situacao = 'Disponível', reserva_ate = null, reservado_para = null
     where l.id in (select i.livro_id from public.pedido_itens i where i.pedido_id = r.id)
       and l.situacao = 'Reservado'
       and l.reservado_para = 'Pedido ' || r.codigo || ' (online)';
    update public.pedidos set situacao = 'Cancelado', cancelado_em = now() where id = r.id;
    v_qtd := v_qtd + 1;
  end loop;

  -- Apaga a origem dos pedidos já fechados e com mais de 24 horas: ela só serve para os limites.
  delete from privado.pedidos_origem
   where pedido_id in (
     select o.pedido_id
       from privado.pedidos_origem o
       join public.pedidos p on p.id = o.pedido_id
      where p.situacao <> 'Aguardando pagamento' and p.criado_em < now() - interval '24 hours'
      for update of o skip locked
   );
  return v_qtd;
end;
$$;
revoke all on function public.pedidos_liberar_vencidos() from public;
grant execute on function public.pedidos_liberar_vencidos() to anon, authenticated;

-- ---------- Criar pedido reservando os livros (só o servidor) ----------
-- p_cliente: { nome, whatsapp, email?, origem? }
-- p_entrega: { tipo: 'retirada' } ou
--            { tipo: 'envio', endereco: {...}, frete: 18.40, servico_id: 1, servico: 'PAC', prazo: '6 a 9 dias úteis' }
-- O frete já vem calculado e conferido pelo servidor (Melhor Envio); preços dos livros vêm daqui.
-- Erros (P0001): segredo_invalido · sacola_invalida · livro_indisponivel:<ids> · livro_sem_preco:<ids>
--                · dados_invalidos · muitos_pedidos_abertos
create or replace function public.pedidos_criar(
  p_segredo text,
  p_livros  text[],
  p_cliente jsonb,
  p_entrega jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids        text[];
  v_faltando   text[];
  v_sem_preco  text[];
  v_subtotal   numeric(10, 2);
  v_frete      numeric(10, 2) := 0;
  v_tipo       text := coalesce(p_entrega ->> 'tipo', '');
  v_whats      text := regexp_replace(coalesce(p_cliente ->> 'whatsapp', ''), '\D', '', 'g');
  v_origem     text := substring(p_cliente ->> 'origem' from '^[0-9a-f]{64}$');
  v_abertos    integer;
  v_segurados  integer;
  v_no_dia     integer;
  v_pedido     public.pedidos%rowtype;
  v_minutos    constant integer := 30;
begin
  if not privado.segredo_confere(p_segredo) then
    raise exception 'segredo_invalido' using errcode = 'P0001';
  end if;

  select array_agg(distinct x) into v_ids from unnest(p_livros) as x where x is not null and x <> '';
  if v_ids is null or array_length(v_ids, 1) is null or array_length(v_ids, 1) > 12 then
    raise exception 'sacola_invalida' using errcode = 'P0001';
  end if;
  if v_tipo not in ('retirada', 'envio') then
    raise exception 'dados_invalidos' using errcode = 'P0001';
  end if;
  if v_tipo = 'envio' then
    v_frete := round(coalesce((p_entrega ->> 'frete')::numeric, -1), 2);
    if v_frete <= 0 or v_frete > 500 or (p_entrega -> 'endereco') is null then
      raise exception 'dados_invalidos' using errcode = 'P0001';
    end if;
  end if;

  -- Dois pedidos da mesma origem ao mesmo tempo: o segundo espera e já conta o primeiro.
  if v_origem is not null then
    perform pg_advisory_xact_lock(hashtextextended('pedidos_origem:' || v_origem, 0));
  end if;

  -- Antes de tudo, devolve à vitrine o que já venceu (pode liberar livros desta sacola).
  perform public.pedidos_liberar_vencidos();

  -- No máximo 3 pedidos aguardando pagamento por WhatsApp ao mesmo tempo.
  if (select count(*) from public.pedidos
       where cliente_whatsapp = v_whats and situacao = 'Aguardando pagamento') >= 3 then
    raise exception 'muitos_pedidos_abertos' using errcode = 'P0001';
  end if;

  if v_origem is not null then
    -- E, por origem: 4 pedidos em aberto, 20 livros segurados e 15 pedidos em 24 horas.
    -- São folgados porque, no celular, muita gente divide o mesmo endereço de internet.
    select count(distinct p.id) filter (where p.situacao = 'Aguardando pagamento'),
           count(i.livro_id) filter (where p.situacao = 'Aguardando pagamento'),
           count(distinct p.id) filter (where p.criado_em > now() - interval '24 hours')
      into v_abertos, v_segurados, v_no_dia
      from privado.pedidos_origem o
      join public.pedidos p on p.id = o.pedido_id
      left join public.pedido_itens i on i.pedido_id = p.id
     where o.origem = v_origem;
    if v_abertos >= 4 or v_segurados + array_length(v_ids, 1) > 20 or v_no_dia >= 15 then
      raise exception 'muitos_pedidos_abertos' using errcode = 'P0001';
    end if;
  end if;

  -- Trava os livros (duas pessoas ao mesmo tempo: a segunda espera e depois vê "Reservado").
  perform 1 from public.livros l where l.id = any (v_ids) order by l.id for update;

  select array_agg(x) into v_faltando
    from unnest(v_ids) as x
   where not exists (select 1 from public.livros l where l.id = x and l.situacao = 'Disponível');
  if v_faltando is not null then
    raise exception 'livro_indisponivel:%', array_to_string(v_faltando, ',') using errcode = 'P0001';
  end if;

  select array_agg(l.id) into v_sem_preco
    from public.livros l where l.id = any (v_ids) and coalesce(l.preco, 0) <= 0;
  if v_sem_preco is not null then
    raise exception 'livro_sem_preco:%', array_to_string(v_sem_preco, ',') using errcode = 'P0001';
  end if;

  select sum(l.preco) into v_subtotal from public.livros l where l.id = any (v_ids);

  begin
    insert into public.pedidos (
      cliente_nome, cliente_whatsapp, cliente_email, entrega, endereco,
      frete_servico_id, frete_servico, frete_prazo, frete, subtotal, total, reserva_ate
    ) values (
      btrim(p_cliente ->> 'nome'),
      v_whats,
      nullif(btrim(coalesce(p_cliente ->> 'email', '')), ''),
      v_tipo,
      case when v_tipo = 'envio' then p_entrega -> 'endereco' end,
      case when v_tipo = 'envio' then (p_entrega ->> 'servico_id')::integer end,
      case when v_tipo = 'envio' then left(p_entrega ->> 'servico', 60) end,
      case when v_tipo = 'envio' then left(p_entrega ->> 'prazo', 60) end,
      v_frete,
      v_subtotal,
      v_subtotal + v_frete,
      now() + make_interval(mins => v_minutos)
    )
    returning * into v_pedido;
  exception when check_violation or invalid_text_representation or not_null_violation then
    raise exception 'dados_invalidos' using errcode = 'P0001';
  end;

  if v_origem is not null then
    insert into privado.pedidos_origem (pedido_id, origem) values (v_pedido.id, v_origem);
  end if;

  insert into public.pedido_itens (pedido_id, livro_id, titulo, autor, preco)
  select v_pedido.id, l.id, l.titulo, l.autor, l.preco
    from public.livros l where l.id = any (v_ids);

  update public.livros l
     set situacao = 'Reservado',
         reservado_para = 'Pedido ' || v_pedido.codigo || ' (online)',
         reserva_ate = (now() + make_interval(mins => v_minutos))
   where l.id = any (v_ids);

  return jsonb_build_object(
    'id', v_pedido.id,
    'codigo', v_pedido.codigo,
    'token', v_pedido.token,
    'subtotal', v_pedido.subtotal,
    'frete', v_pedido.frete,
    'total', v_pedido.total,
    'reserva_ate', v_pedido.reserva_ate
  );
end;
$$;
revoke all on function public.pedidos_criar(text, text[], jsonb, jsonb) from public;
grant execute on function public.pedidos_criar(text, text[], jsonb, jsonb) to anon, authenticated;

-- ---------- Registrar o resultado do pagamento (webhook, só o servidor) ----------
-- p_status: aprovado · pendente · recusado. Pode ser chamado várias vezes com o mesmo aviso.
-- Devolve a situação final do pedido.
create or replace function public.pedidos_registrar_pagamento(
  p_segredo      text,
  p_codigo       text,
  p_status       text,
  p_mp_status    text,
  p_pagamento_id text,
  p_forma        text,
  p_valor        numeric
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido   public.pedidos%rowtype;
  v_marcador text;
  v_mp       text := coalesce(p_mp_status, '');
  v_forma    text;
  v_prazo    timestamptz;
  v_livres   integer;
  v_itens    integer;
begin
  if not privado.segredo_confere(p_segredo) then
    raise exception 'segredo_invalido' using errcode = 'P0001';
  end if;

  select * into v_pedido from public.pedidos where codigo = p_codigo for update;
  if not found then
    raise exception 'pedido_inexistente' using errcode = 'P0001';
  end if;
  v_marcador := 'Pedido ' || v_pedido.codigo || ' (online)';

  update public.pedidos
     set mp_status = left(p_mp_status, 40),
         mp_pagamento_id = coalesce(left(p_pagamento_id, 80), mp_pagamento_id),
         forma_pagamento = coalesce(left(p_forma, 40), forma_pagamento)
   where id = v_pedido.id;

  -- Já pago, enviado ou entregue: nada a fazer (aviso repetido).
  if v_pedido.situacao in ('Pago', 'Enviado', 'Entregue') then
    return v_pedido.situacao;
  end if;

  if p_status = 'pendente' then
    -- O prazo conta da criação do pedido, então consultar de novo não muda nada, e vale só a forma
    -- deste aviso. 3 dias: boleto, que demora a compensar, e pagamento em análise. 60 minutos: Pix, ou
    -- quando o aviso não diz a forma ("processing" também aparece por instantes ao gerar um Pix).
    if v_pedido.situacao = 'Aguardando pagamento' then
      v_forma := lower(coalesce(p_forma, ''));
      v_prazo := v_pedido.criado_em + case
        when v_forma = 'boleto'
          or v_mp ~ '(in_review|pending_review)'
          or (v_mp like 'processing%' and v_forma not in ('', 'pix')) then interval '3 days'
        else interval '60 minutes'
      end;
    end if;
  elsif p_status = 'recusado' then
    -- Cobrança vencida ou cancelada não pode mais ser paga: fecha o pedido e devolve os livros.
    if v_pedido.situacao = 'Aguardando pagamento' and v_mp ~ '^(expired|canceled|failed/expired)' then
      update public.livros l
         set situacao = 'Disponível', reserva_ate = null, reservado_para = null
       where l.id in (select livro_id from public.pedido_itens where pedido_id = v_pedido.id)
         and l.situacao = 'Reservado' and l.reservado_para = v_marcador;
      update public.pedidos set situacao = 'Cancelado', cancelado_em = now() where id = v_pedido.id;
      return 'Cancelado';
    end if;
    -- Cartão recusado: a pessoa pode tentar de novo até a reserva vencer, que volta ao prazo normal
    -- contado da criação (60 minutos se um Pix já tinha sido gerado).
    if v_pedido.situacao = 'Aguardando pagamento' then
      v_prazo := v_pedido.criado_em + case
        when 'pix' in (lower(coalesce(p_forma, '')), lower(coalesce(v_pedido.forma_pagamento, '')))
          then interval '60 minutes'
        else interval '30 minutes'
      end;
    end if;
  end if;

  if p_status in ('pendente', 'recusado') then
    if v_prazo is not null and v_prazo is distinct from v_pedido.reserva_ate then
      update public.pedidos set reserva_ate = v_prazo where id = v_pedido.id;
      update public.livros l
         set reserva_ate = v_prazo
       where l.id in (select livro_id from public.pedido_itens where pedido_id = v_pedido.id)
         and l.situacao = 'Reservado' and l.reservado_para = v_marcador;
    end if;
    return v_pedido.situacao;
  end if;

  if p_status <> 'aprovado' then
    raise exception 'status_invalido' using errcode = 'P0001';
  end if;

  -- Aprovado. Confere se os livros ainda são deste pedido (ou estão livres, se a reserva venceu).
  perform 1 from public.livros l
   where l.id in (select livro_id from public.pedido_itens where pedido_id = v_pedido.id)
   order by l.id for update;

  select count(*) into v_itens from public.pedido_itens where pedido_id = v_pedido.id;
  select count(*) into v_livres
    from public.livros l
   where l.id in (select livro_id from public.pedido_itens where pedido_id = v_pedido.id)
     and (l.situacao = 'Disponível' or (l.situacao = 'Reservado' and l.reservado_para = v_marcador));

  update public.livros l
     set situacao = 'Vendido', reserva_ate = null, reservado_para = v_marcador || ' · pago'
   where l.id in (select livro_id from public.pedido_itens where pedido_id = v_pedido.id)
     and (l.situacao = 'Disponível' or (l.situacao = 'Reservado' and l.reservado_para = v_marcador));

  update public.pedidos
     set situacao = 'Pago',
         pago_em = now(),
         valor_pago = p_valor,
         cancelado_em = null,
         -- Algum livro já tinha outro destino, ou o valor pago não bate: a equipe resolve.
         conflito = (v_livres < v_itens) or (p_valor is not null and p_valor + 0.01 < v_pedido.total)
   where id = v_pedido.id;
  return 'Pago';
end;
$$;
revoke all on function public.pedidos_registrar_pagamento(text, text, text, text, text, text, numeric) from public;
grant execute on function public.pedidos_registrar_pagamento(text, text, text, text, text, text, numeric) to anon, authenticated;

-- ---------- Consulta pública do próprio pedido (pelo token do link) ----------
-- Igual à da 20261220120000, mais o campo conflito: o pagamento chegou, mas algum livro já tinha
-- sido vendido (a página do pedido explica e pede para falar com a loja).
create or replace function public.pedidos_consultar(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'codigo', p.codigo,
    'situacao', p.situacao,
    'entrega', p.entrega,
    'frete_servico', p.frete_servico,
    'frete_prazo', p.frete_prazo,
    'frete', p.frete,
    'subtotal', p.subtotal,
    'total', p.total,
    'reserva_ate', p.reserva_ate,
    'mp_status', p.mp_status,
    'forma_pagamento', p.forma_pagamento,
    'rastreio', p.rastreio,
    'criado_em', p.criado_em,
    'mp_order_id', p.mp_order_id,
    'reserva_valendo', p.reserva_ate > now(),
    'conflito', p.conflito,
    -- O link de pagamento só aparece enquanto ainda dá para pagar.
    'mp_checkout_url', case when p.situacao = 'Aguardando pagamento' and p.reserva_ate > now() then p.mp_checkout_url end,
    'itens', coalesce((
      select jsonb_agg(jsonb_build_object('livro_id', i.livro_id, 'titulo', i.titulo, 'autor', i.autor, 'preco', i.preco) order by i.titulo)
        from public.pedido_itens i where i.pedido_id = p.id
    ), '[]'::jsonb)
  )
  from public.pedidos p
  where p.token = p_token;
$$;
revoke all on function public.pedidos_consultar(uuid) from public;
grant execute on function public.pedidos_consultar(uuid) to anon, authenticated;

-- ---------- Solta agora as reservas que já venceram ----------
select public.pedidos_liberar_vencidos();

-- ---------- Liberação automática a cada 5 minutos (se o pg_cron estiver ligado) ----------
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'sebolinhas-liberar-reservas';
    perform cron.schedule('sebolinhas-liberar-reservas', '*/5 * * * *', 'select public.pedidos_liberar_vencidos();');
    raise notice 'pg_cron: liberação automática agendada a cada 5 minutos.';
  else
    raise notice 'pg_cron desligado: as reservas vencidas são liberadas quando alguém visita a loja ou cria um pedido. Para liberar sozinho, ligue pg_cron em Database > Extensions e rode este script de novo.';
  end if;
end;
$$;

-- ---------- Conferência (o resultado que aparece no fim) ----------
select
  (select count(*) = 2 from pg_catalog.pg_proc p
    where (p.oid = 'public.pedidos_criar(text, text[], jsonb, jsonb)'::regprocedure and p.prosrc like '%pedidos_origem%')
       or (p.oid = 'public.pedidos_consultar(uuid)'::regprocedure and p.prosrc like '%conflito%')) as "regras novas valendo",
  (select count(*) from public.pedidos
    where situacao = 'Aguardando pagamento' and reserva_ate < now()) as "reservas vencidas presas",
  exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') as "pg_cron ligado";
