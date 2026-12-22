-- ATENÇÃO: depois que a 20261221120000_pedidos_prazo_e_limites.sql for rodada, não rode esta de novo:
-- ela volta as funções de pedidos para a versão antiga. Se rodar, rode a 20261221120000 logo em seguida.
--
-- Pedidos reais e reserva de livros para o pagamento online (Mercado Pago), fase 2.
-- Proposta: docs/proposta-pagamento-mercado-pago.md (aprovada pelo Thiago em 20/12/2026).
--
-- Quem faz o quê:
--   - O servidor do site (rotas /api/...) cria pedidos e registra pagamentos chamando as funções
--     abaixo com uma SENHA DO SERVIDOR (PEDIDOS_SEGREDO na Vercel). Ninguém de fora consegue
--     reservar livros chamando o banco direto, e não usamos a service role na Vercel.
--   - A equipe (quem está em perfis) lê e atualiza pedidos pelo dashboard (RLS).
--   - Visitantes só consultam o próprio pedido pelo token secreto do link /pedido/[codigo]?t=...
--
-- Reserva: ao criar o pedido, cada livro vira "Reservado" com reservado_para = 'Pedido SB-1001 (online)'.
-- O prazo exato (30 min) fica em pedidos.reserva_ate. Reservas feitas à mão pela equipe nunca são
-- tocadas: só liberamos livros cujo reservado_para é o marcador do próprio pedido.
--
-- No fim, este script MOSTRA a senha do servidor (uma vez). Copie para a Vercel como PEDIDOS_SEGREDO.

create extension if not exists pgcrypto with schema extensions;

-- ---------- Senha do servidor (schema fora da API) ----------
create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

create table if not exists privado.segredos (
  nome  text primary key,
  valor text not null
);
revoke all on privado.segredos from public, anon, authenticated;
-- Proteção extra (o schema já fica fora da API e sem permissões). As funções abaixo rodam
-- como o dono da tabela, e o RLS não vale para o dono: elas continuam lendo a senha.
alter table privado.segredos enable row level security;

insert into privado.segredos (nome, valor)
values ('pedidos_servidor', encode(extensions.gen_random_bytes(32), 'hex'))
on conflict (nome) do nothing;

create or replace function privado.segredo_confere(p_segredo text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from privado.segredos s
    where s.nome = 'pedidos_servidor' and p_segredo is not null and s.valor = p_segredo
  );
$$;
revoke all on function privado.segredo_confere(text) from public, anon, authenticated;

-- ---------- Tabelas ----------
create sequence if not exists public.pedidos_numero_seq start 1001;

create table if not exists public.pedidos (
  id               uuid primary key default gen_random_uuid(),
  codigo           text not null unique default ('SB-' || nextval('public.pedidos_numero_seq')),
  -- Link do cliente: /pedido/<codigo>?t=<token>. Sem o token, ninguém vê o pedido.
  token            uuid not null unique default gen_random_uuid(),
  situacao         text not null default 'Aguardando pagamento'
                   check (situacao in ('Aguardando pagamento', 'Pago', 'Enviado', 'Entregue', 'Cancelado')),
  cliente_nome     text not null check (char_length(btrim(cliente_nome)) between 2 and 120),
  cliente_whatsapp text not null check (cliente_whatsapp ~ '^[0-9]{10,11}$'),
  cliente_email    text check (cliente_email is null or char_length(cliente_email) <= 160),
  entrega          text not null check (entrega in ('retirada', 'envio')),
  -- Só para "envio": { cep, logradouro, numero, complemento, bairro, cidade, uf }
  endereco         jsonb,
  frete_servico_id integer,
  frete_servico    text,
  frete_prazo      text,
  frete            numeric(10, 2) not null default 0 check (frete >= 0),
  subtotal         numeric(10, 2) not null check (subtotal > 0),
  total            numeric(10, 2) not null check (total > 0),
  reserva_ate      timestamptz not null,
  -- Mercado Pago (preenchidos na fase 3)
  mp_order_id      text,
  mp_pagamento_id  text,
  mp_status        text,
  forma_pagamento  text,
  valor_pago       numeric(10, 2),
  -- Pago depois que a reserva venceu e algum livro já tinha outro destino: devolver o dinheiro.
  conflito         boolean not null default false,
  rastreio         text check (rastreio is null or char_length(rastreio) <= 60),
  observacoes      text check (observacoes is null or char_length(observacoes) <= 1000),
  criado_em        timestamptz not null default now(),
  atualizado_em    timestamptz not null default now(),
  pago_em          timestamptz,
  enviado_em       timestamptz,
  entregue_em      timestamptz,
  cancelado_em     timestamptz,
  constraint pedidos_endereco_envio check (entrega = 'retirada' or endereco is not null)
);

create index if not exists pedidos_situacao_idx on public.pedidos (situacao, reserva_ate);
create index if not exists pedidos_whatsapp_idx on public.pedidos (cliente_whatsapp, criado_em desc);
create index if not exists pedidos_criado_idx on public.pedidos (criado_em desc);

create table if not exists public.pedido_itens (
  pedido_id uuid not null references public.pedidos (id) on delete cascade,
  livro_id  text not null,
  titulo    text not null,
  autor     text,
  preco     numeric(10, 2) not null check (preco > 0),
  primary key (pedido_id, livro_id)
);
create index if not exists pedido_itens_livro_idx on public.pedido_itens (livro_id);

-- atualizado_em automático
create or replace function public.pedidos_ao_atualizar()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;
drop trigger if exists pedidos_ao_atualizar on public.pedidos;
create trigger pedidos_ao_atualizar before update on public.pedidos
  for each row execute function public.pedidos_ao_atualizar();

-- ---------- Permissões (RLS) ----------
alter table public.pedidos enable row level security;
alter table public.pedido_itens enable row level security;

revoke all on public.pedidos, public.pedido_itens from anon, authenticated;
revoke all on sequence public.pedidos_numero_seq from anon, authenticated;
grant select on public.pedidos, public.pedido_itens to authenticated;
-- A equipe só mexe no andamento (envio, entrega, cancelamento, rastreio e observações).
grant update (situacao, rastreio, observacoes, enviado_em, entregue_em, cancelado_em) on public.pedidos to authenticated;

drop policy if exists "pedidos: equipe lê" on public.pedidos;
create policy "pedidos: equipe lê" on public.pedidos for select to authenticated
  using (exists (select 1 from public.perfis p where p.id = (select auth.uid())));

drop policy if exists "pedidos: equipe atualiza" on public.pedidos;
create policy "pedidos: equipe atualiza" on public.pedidos for update to authenticated
  using (exists (select 1 from public.perfis p where p.id = (select auth.uid())))
  with check (exists (select 1 from public.perfis p where p.id = (select auth.uid())));

drop policy if exists "pedido_itens: equipe lê" on public.pedido_itens;
create policy "pedido_itens: equipe lê" on public.pedido_itens for select to authenticated
  using (exists (select 1 from public.perfis p where p.id = (select auth.uid())));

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
  return v_qtd;
end;
$$;
revoke all on function public.pedidos_liberar_vencidos() from public;
grant execute on function public.pedidos_liberar_vencidos() to anon, authenticated;

-- ---------- Criar pedido reservando os livros (só o servidor) ----------
-- p_cliente: { nome, whatsapp, email? }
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
  v_pedido     public.pedidos%rowtype;
  v_minutos    constant integer := 30;
begin
  if not privado.segredo_confere(p_segredo) then
    raise exception 'segredo_invalido' using errcode = 'P0001';
  end if;

  select array_agg(distinct x) into v_ids from unnest(p_livros) as x where x is not null and x <> '';
  if v_ids is null or array_length(v_ids, 1) is null or array_length(v_ids, 1) > 24 then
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

  -- Antes de tudo, devolve à vitrine o que já venceu (pode liberar livros desta sacola).
  perform public.pedidos_liberar_vencidos();

  -- Limite: no máximo 3 pedidos aguardando pagamento por WhatsApp ao mesmo tempo.
  if (select count(*) from public.pedidos
       where cliente_whatsapp = v_whats and situacao = 'Aguardando pagamento') >= 3 then
    raise exception 'muitos_pedidos_abertos' using errcode = 'P0001';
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

-- ---------- Guardar o id do pagamento no Mercado Pago (só o servidor) ----------
-- Versão antiga (3 argumentos), caso uma cópia anterior desta migration já tenha rodado.
drop function if exists public.pedidos_vincular_mp(text, text, text);
alter table public.pedidos add column if not exists mp_checkout_url text;

create or replace function public.pedidos_vincular_mp(
  p_segredo      text,
  p_codigo       text,
  p_mp_order_id  text,
  p_checkout_url text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not privado.segredo_confere(p_segredo) then
    raise exception 'segredo_invalido' using errcode = 'P0001';
  end if;
  update public.pedidos
     set mp_order_id = left(p_mp_order_id, 80),
         -- Só links do próprio Mercado Pago (o botão "Tentar de novo" leva para cá).
         mp_checkout_url = case
           when p_checkout_url ~ '^https://([a-z0-9-]+\.)*mercadopago\.com(\.[a-z]{2})?/' then left(p_checkout_url, 500)
           else null
         end
   where codigo = p_codigo and situacao = 'Aguardando pagamento';
end;
$$;
revoke all on function public.pedidos_vincular_mp(text, text, text, text) from public;
grant execute on function public.pedidos_vincular_mp(text, text, text, text) to anon, authenticated;

-- ---------- Desistir de um pedido que nem chegou ao Mercado Pago (só o servidor) ----------
-- Usado quando o Mercado Pago falha ao abrir o pagamento: devolve os livros na hora, sem esperar 30 min.
create or replace function public.pedidos_cancelar_sem_pagamento(p_segredo text, p_codigo text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype;
begin
  if not privado.segredo_confere(p_segredo) then
    raise exception 'segredo_invalido' using errcode = 'P0001';
  end if;
  select * into v_pedido from public.pedidos
   where codigo = p_codigo and situacao = 'Aguardando pagamento' and mp_order_id is null
   for update;
  if not found then
    return;
  end if;
  update public.livros
     set situacao = 'Disponível', reserva_ate = null, reservado_para = null
   where situacao = 'Reservado' and reservado_para = 'Pedido ' || v_pedido.codigo || ' (online)';
  update public.pedidos set situacao = 'Cancelado', cancelado_em = now() where id = v_pedido.id;
end;
$$;
revoke all on function public.pedidos_cancelar_sem_pagamento(text, text) from public;
grant execute on function public.pedidos_cancelar_sem_pagamento(text, text) to anon, authenticated;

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
    -- Boleto ou cartão em análise: segura os livros por até 3 dias.
    if v_pedido.situacao = 'Aguardando pagamento' then
      update public.pedidos set reserva_ate = greatest(reserva_ate, now() + interval '3 days') where id = v_pedido.id;
    end if;
    return v_pedido.situacao;
  end if;

  if p_status = 'recusado' then
    -- A pessoa pode tentar de novo até a reserva vencer.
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

-- ---------- Liberação automática a cada 5 minutos (se o pg_cron estiver ligado) ----------
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'sebolinhas-liberar-reservas';
    perform cron.schedule('sebolinhas-liberar-reservas', '*/5 * * * *', 'select public.pedidos_liberar_vencidos();');
    raise notice 'pg_cron: liberação automática agendada a cada 5 minutos.';
  else
    raise notice 'pg_cron desligado: as reservas vencidas são liberadas quando alguém cria um pedido. Para liberar sozinho, ligue pg_cron em Database > Extensions e rode este script de novo.';
  end if;
end;
$$;

-- Tempo real para o dashboard (aviso de pedido pago).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'pedidos'
  ) then
    alter publication supabase_realtime add table public.pedidos;
  end if;
end;
$$;

-- ---------- MOSTRA A SENHA DO SERVIDOR (copie para a Vercel como PEDIDOS_SEGREDO) ----------
select valor as "PEDIDOS_SEGREDO (copie para a Vercel)" from privado.segredos where nome = 'pedidos_servidor';
