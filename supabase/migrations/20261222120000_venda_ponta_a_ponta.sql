-- Venda de ponta a ponta (pacote 2). Completa a 20261220120000 e a 20261221120000.
-- Proposta: docs/proposta-venda-ponta-a-ponta.md (aprovada pelo Thiago em 22/12/2026).
--
-- O que muda:
--   - O pedido guarda CPF (só envio), motivo do cancelamento, valor devolvido, problema a resolver, saída
--     para entrega e devolução. Nova situação: "Devolvido".
--   - Fila de e-mails (pedidos_avisos): cada acontecimento entra uma vez por pedido e destinatário, junto
--     com a mudança que o causou. Quem envia é o servidor do site.
--   - Reembolso, contestação e valor que não bate viram "problema" até a equipe marcar como resolvido.
--     Quem pagou um valor que não bate só recebe "Pagamento confirmado" depois disso.
--   - A compra repetida (a resposta se perdeu no caminho) devolve o mesmo pedido, em vez de criar outro.
--   - A equipe muda pedidos só pelas funções equipe_pedido_*, que conferem a situação antes.
--   - Livro preso a um pedido do site não muda de situação, reserva, preço ou código pelo painel, nem é
--     excluído. Título, autor, foto e observação continuam livres.
--   - Boleto deixa de ter prazo próprio: 3 dias só para pagamento em análise.
--
-- Ordem: rode este arquivo ANTES de publicar o código novo. O código que já está no ar continua
-- funcionando com ele.
--
-- Como rodar: no Supabase, SQL Editor > New query, cole este arquivo inteiro e clique em Run. Pode rodar
-- mais de uma vez. Pedidos e livros ficam como estão, e nenhum e-mail é criado para acontecimentos antigos.
-- O editor pode avisar que há uma operação destrutiva: são regras antigas sendo trocadas pelas novas. Pode
-- confirmar.
--
-- Como conferir: o resultado no fim é uma linha. As quatro primeiras colunas precisam ser true.
--
-- Se a 20261220120000 ou a 20261221120000 for rodada de novo, rode esta logo depois: as outras recriam
-- as funções e as permissões na versão antiga.

-- ---------- Colunas novas ----------
alter table public.pedidos
  add column if not exists cliente_cpf text check (cliente_cpf ~ '^[0-9]{11}$'),
  add column if not exists motivo_cancelamento text check (motivo_cancelamento in ('prazo', 'loja', 'cobranca')),
  add column if not exists valor_devolvido numeric(10, 2) not null default 0 check (valor_devolvido >= 0),
  add column if not exists problema text
    check (problema in ('livro_vendido', 'valor_diferente', 'reembolso_parcial', 'contestacao')),
  add column if not exists problema_em timestamptz,
  add column if not exists problema_resolvido_em timestamptz,
  add column if not exists saiu_entrega_em timestamptz,
  add column if not exists devolvido_em timestamptz,
  -- Quando a equipe devolveu à vitrine os livros de um pedido devolvido.
  add column if not exists livros_na_vitrine_em timestamptz,
  -- Todos os problemas ainda não resolvidos, do mais antigo ao mais novo. A coluna problema mostra um deles.
  add column if not exists problemas_abertos text[] not null default '{}',
  -- Identifica a tentativa de compra feita no aparelho do cliente (ver pedidos_criar).
  add column if not exists tentativa uuid unique;

alter table public.pedidos drop constraint if exists pedidos_situacao_check;
alter table public.pedidos add constraint pedidos_situacao_check
  check (situacao in ('Aguardando pagamento', 'Pago', 'Enviado', 'Entregue', 'Cancelado', 'Devolvido'));

create index if not exists pedidos_problema_idx on public.pedidos (problema_em)
  where problema is not null and problema_resolvido_em is null;

-- Pedidos que já existiam: o conflito vira problema a resolver, e o cancelamento ganha motivo.
update public.pedidos
   set problema = case when valor_pago + 0.01 < total then 'valor_diferente' else 'livro_vendido' end,
       problema_em = coalesce(pago_em, now())
 where conflito and problema is null and situacao in ('Pago', 'Enviado', 'Entregue');
update public.pedidos
   set problemas_abertos = array[problema]
 where problema is not null and problema_resolvido_em is null and problemas_abertos = '{}';
update public.pedidos
   set motivo_cancelamento = case when mp_status ~ '^(expired|canceled|failed/expired)' then 'cobranca' else 'prazo' end
 where situacao = 'Cancelado' and motivo_cancelamento is null and mp_order_id is not null;

-- Livro de pedido pago sem conflito que perdeu o marcador ao ser salvo no painel: o marcador volta.
update public.livros l
   set reservado_para = 'Pedido ' || p.codigo || ' (online) · pago'
  from public.pedido_itens i join public.pedidos p on p.id = i.pedido_id
 where i.livro_id = l.id and l.situacao = 'Vendido' and l.reservado_para is null
   and not p.conflito and p.problema is null and p.situacao in ('Pago', 'Enviado', 'Entregue');

-- ---------- Fila de e-mails ----------
create table if not exists public.pedidos_avisos (
  id           uuid primary key default gen_random_uuid(),
  pedido_id    uuid not null references public.pedidos (id) on delete cascade,
  evento       text not null,
  destinatario text not null check (destinatario in ('cliente', 'equipe')),
  situacao     text not null default 'pendente'
               check (situacao in ('pendente', 'enviando', 'enviado', 'falhou', 'dispensado')),
  tentativas   integer not null default 0,
  liberar_em   timestamptz not null default now(),
  -- Depois disto o aviso não sai mais sozinho, mesmo que tenha sido adiado.
  vence_em     timestamptz not null default now() + interval '3 days',
  tentado_em   timestamptz,
  enviado_em   timestamptz,
  erro         text check (char_length(erro) <= 200),
  criado_em    timestamptz not null default now(),
  unique (pedido_id, evento, destinatario)
);
alter table public.pedidos_avisos
  add column if not exists vence_em timestamptz not null default now() + interval '3 days';
alter table public.pedidos_avisos drop constraint if exists pedidos_avisos_evento_check;
alter table public.pedidos_avisos add constraint pedidos_avisos_evento_check check (evento in (
  'pagamento_pendente', 'pagamento_analise', 'pagamento_negado', 'pagamento_confirmado', 'pagamento_conferindo',
  'problema_livro_vendido', 'problema_valor', 'reembolso_parcial', 'contestacao', 'devolvido', 'cancelado',
  'enviado', 'saiu_entrega'));
create index if not exists pedidos_avisos_fila_idx on public.pedidos_avisos (liberar_em)
  where situacao in ('pendente', 'enviando', 'falhou');

alter table public.pedidos_avisos enable row level security;
revoke all on public.pedidos_avisos from public, anon, authenticated;
grant select on public.pedidos_avisos to authenticated;
drop policy if exists "pedidos_avisos: equipe lê" on public.pedidos_avisos;
create policy "pedidos_avisos: equipe lê" on public.pedidos_avisos for select to authenticated
  using (exists (select 1 from public.perfis p where p.id = (select auth.uid())));

-- A equipe passa a mudar pedidos só pelas funções equipe_pedido_* (mais abaixo).
revoke insert, update, delete, truncate on public.pedidos, public.pedido_itens from anon, authenticated;
drop policy if exists "pedidos: equipe atualiza" on public.pedidos;

-- ---------- Peças internas (fora da API) ----------
-- Põe um aviso na fila. p_modo, quando ele já existe:
--   uma_vez  não faz nada (aviso repetido não gera outro e-mail);
--   volta    volta para a fila só se tinha sido dispensado há pouco, sem sair (a situação voltou a valer);
--   refila   volta para a fila se ainda não saiu (a equipe desfez e refez a mudança);
--   repete   volta para a fila mesmo que já tenha saído (a equipe pediu, ou o problema voltou).
create or replace function privado.aviso_criar(
  p_pedido uuid, p_evento text, p_destinatario text, p_modo text default 'uma_vez', p_espera interval default '0'
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Cliente sem e-mail: não há o que enviar.
  if p_destinatario = 'cliente'
     and not exists (select 1 from public.pedidos p where p.id = p_pedido and p.cliente_email is not null) then
    return;
  end if;
  insert into public.pedidos_avisos as a (pedido_id, evento, destinatario, liberar_em, vence_em)
  values (p_pedido, p_evento, p_destinatario, now() + p_espera, now() + p_espera + interval '3 days')
  on conflict (pedido_id, evento, destinatario) do update
     set situacao = 'pendente', tentativas = 0, liberar_em = excluded.liberar_em, tentado_em = null, erro = null,
         vence_em = excluded.vence_em
   where p_modo = 'repete'
      or (p_modo = 'volta' and a.situacao = 'dispensado' and a.enviado_em is null and a.vence_em > now())
      or (p_modo = 'refila' and a.situacao in ('pendente', 'falhou', 'dispensado'));
end;
$$;
revoke all on function privado.aviso_criar(uuid, text, text, text, interval) from public, anon, authenticated;

-- O Mercado Pago está analisando o pagamento? ("processing" sem forma, ou de Pix, é só passageiro)
create or replace function privado.em_analise(p_mp_status text, p_forma text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(p_mp_status, '') ~ '(in_review|pending_review)'
      or (coalesce(p_mp_status, '') like 'processing%' and lower(coalesce(p_forma, '')) not in ('', 'pix'));
$$;
revoke all on function privado.em_analise(text, text) from public, anon, authenticated;

-- O aviso perdeu o sentido? (ex.: "falta pagar" de um pedido que já foi pago)
create or replace function privado.aviso_velho(p_evento text, p public.pedidos)
returns boolean
language sql
stable
set search_path = ''
as $$
  select case p_evento
    when 'pagamento_pendente' then p.situacao <> 'Aguardando pagamento' or privado.em_analise(p.mp_status, p.forma_pagamento)
    when 'pagamento_analise' then p.situacao <> 'Aguardando pagamento' or not privado.em_analise(p.mp_status, p.forma_pagamento)
    when 'pagamento_negado' then p.situacao not in ('Aguardando pagamento', 'Cancelado')
      or p.motivo_cancelamento is not distinct from 'loja'
      or (p.situacao = 'Aguardando pagamento' and privado.em_analise(p.mp_status, p.forma_pagamento))
    when 'pagamento_confirmado' then p.situacao = 'Devolvido'
    when 'cancelado' then p.situacao <> 'Cancelado'
    when 'enviado' then p.situacao <> 'Enviado'
    when 'saiu_entrega' then p.situacao <> 'Enviado' or p.saiu_entrega_em is null
    when 'devolvido' then false
    -- Problemas: só enquanto não foram resolvidos.
    when 'problema_livro_vendido' then not ('livro_vendido' = any (p.problemas_abertos))
    when 'pagamento_conferindo' then not ('valor_diferente' = any (p.problemas_abertos))
    when 'problema_valor' then not ('valor_diferente' = any (p.problemas_abertos))
    else not (p_evento = any (p.problemas_abertos)) -- reembolso_parcial, contestacao
  end;
$$;
revoke all on function privado.aviso_velho(text, public.pedidos) from public, anon, authenticated;

-- Devolve à vitrine os livros que ainda estão reservados por um pedido não pago.
create or replace function privado.pedido_soltar_livros(p_pedido uuid, p_codigo text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.livros l
     set situacao = 'Disponível', reserva_ate = null, reservado_para = null
   where l.id in (select i.livro_id from public.pedido_itens i where i.pedido_id = p_pedido)
     and l.situacao = 'Reservado'
     and l.reservado_para = 'Pedido ' || p_codigo || ' (online)';
$$;
revoke all on function privado.pedido_soltar_livros(uuid, text) from public, anon, authenticated;

-- "Pedido cancelado" ao cliente, menos quando "Pagamento negado" ainda vai sair: um e-mail só.
create or replace function privado.avisar_cancelado(p_pedido uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.pedidos_avisos a
     where a.pedido_id = p_pedido and a.evento = 'pagamento_negado'
       and (a.situacao in ('pendente', 'enviando') or (a.situacao = 'falhou' and a.tentativas < 5))
  ) then
    perform privado.aviso_criar(p_pedido, 'cancelado', 'cliente');
  end if;
end;
$$;
revoke all on function privado.avisar_cancelado(uuid) from public, anon, authenticated;

-- O livro vendido por este pedido (pago) continua sendo dele?
create or replace function privado.livro_do_pedido(p_livro text, p_codigo text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.livros l
     where l.id = p_livro and l.reservado_para = 'Pedido ' || p_codigo || ' (online) · pago'
  );
$$;
revoke all on function privado.livro_do_pedido(text, text) from public, anon, authenticated;

-- Itens do pedido para a página e os e-mails. indisponivel: o pedido está pago, mas o livro não é dele.
create or replace function privado.pedido_itens_json(p public.pedidos)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'livro_id', i.livro_id, 'titulo', i.titulo, 'autor', i.autor, 'preco', i.preco,
           'indisponivel', p.situacao in ('Pago', 'Enviado', 'Entregue') and not privado.livro_do_pedido(i.livro_id, p.codigo)
         ) order by i.titulo), '[]'::jsonb)
    from public.pedido_itens i where i.pedido_id = p.id;
$$;
revoke all on function privado.pedido_itens_json(public.pedidos) from public, anon, authenticated;

-- Qual problema aparece: a contestação, se houver; senão, o mais novo.
create or replace function privado.problema_da_vez(p_abertos text[])
returns text
language sql
immutable
set search_path = ''
as $$
  select case when 'contestacao' = any (p_abertos) then 'contestacao' else p_abertos[array_upper(p_abertos, 1)] end;
$$;
revoke all on function privado.problema_da_vez(text[]) from public, anon, authenticated;

create or replace function privado.problema_abrir(p_pedido uuid, p_problema text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.pedidos p
     set problemas_abertos = x.abertos,
         problema = privado.problema_da_vez(x.abertos),
         problema_em = case
           when p.problema_resolvido_em is null and p.problema = privado.problema_da_vez(x.abertos) then p.problema_em
           else now()
         end,
         problema_resolvido_em = null
    from (select array_append(array_remove(q.problemas_abertos, p_problema), p_problema) as abertos
            from public.pedidos q where q.id = p_pedido) x
   where p.id = p_pedido;
$$;
revoke all on function privado.problema_abrir(uuid, text) from public, anon, authenticated;

-- Fecha um problema. Se resta outro, ele assume o lugar.
create or replace function privado.problema_fechar(p_pedido uuid, p_problema text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype;
  v_vez    text;
begin
  update public.pedidos set problemas_abertos = array_remove(problemas_abertos, p_problema)
   where id = p_pedido returning * into v_pedido;
  v_vez := privado.problema_da_vez(v_pedido.problemas_abertos);
  if v_vez is null then
    update public.pedidos set problema_resolvido_em = now() where id = p_pedido;
  elsif v_vez <> v_pedido.problema then
    update public.pedidos set problema = v_vez, problema_em = now() where id = p_pedido;
  end if;
  -- O valor foi aceito: agora, sim, o cliente recebe "Pagamento confirmado" (com todos os livros).
  if p_problema = 'valor_diferente' and not exists (
    select 1 from public.pedido_itens i
     where i.pedido_id = p_pedido and not privado.livro_do_pedido(i.livro_id, v_pedido.codigo)
  ) then
    perform privado.aviso_criar(p_pedido, 'pagamento_confirmado', 'cliente');
  end if;
end;
$$;
revoke all on function privado.problema_fechar(uuid, text) from public, anon, authenticated;

-- Confere a sessão da equipe, trava o pedido e o devolve.
create or replace function privado.equipe_pedido(p_codigo text)
returns public.pedidos
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype;
begin
  if not exists (select 1 from public.perfis p where p.id = (select auth.uid())) then
    raise exception 'sem_acesso' using errcode = 'P0001';
  end if;
  select * into v_pedido from public.pedidos where codigo = p_codigo for update;
  if not found then
    raise exception 'pedido_inexistente' using errcode = 'P0001';
  end if;
  return v_pedido;
end;
$$;
revoke all on function privado.equipe_pedido(text) from public, anon, authenticated;

-- Antes de enviar ou entregar: nenhum problema em aberto e pelo menos um livro do pedido em mãos.
create or replace function privado.equipe_pode_entregar(p public.pedidos)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p.problema is not null and p.problema_resolvido_em is null then
    raise exception 'pedido_com_problema' using errcode = 'P0001';
  end if;
  if not exists (
    select 1 from public.pedido_itens i where i.pedido_id = p.id and privado.livro_do_pedido(i.livro_id, p.codigo)
  ) then
    raise exception 'sem_livros' using errcode = 'P0001';
  end if;
end;
$$;
revoke all on function privado.equipe_pode_entregar(public.pedidos) from public, anon, authenticated;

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
    select id, codigo, mp_status from public.pedidos
    where situacao = 'Aguardando pagamento' and reserva_ate < now()
    for update skip locked
  loop
    perform privado.pedido_soltar_livros(r.id, r.codigo);
    update public.pedidos
       set situacao = 'Cancelado', cancelado_em = now(), motivo_cancelamento = 'prazo'
     where id = r.id;
    -- Quem desistiu antes de escolher como pagar não recebe e-mail.
    if r.mp_status is not null then
      perform privado.avisar_cancelado(r.id);
    end if;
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
-- Igual à da 20261221120000, mais o CPF e a tentativa.
-- p_cliente: { nome, whatsapp, email?, origem?, cpf?, tentativa? }  (cpf: 11 dígitos; guardado só no envio)
-- tentativa (uuid; outro formato é ignorado): se já existe pedido com ela, devolve o mesmo pedido com
-- "repetido": true, mais a situação e a cobrança dele, sem conferir o resto. Se aquele foi cancelado, cria
-- um novo. Para só consultar, chame com p_livros vazio: sem pedido para repetir, o erro é sacola_invalida.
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
  v_cpf        text := nullif(btrim(coalesce(p_cliente ->> 'cpf', '')), '');
  v_origem     text := substring(p_cliente ->> 'origem' from '^[0-9a-f]{64}$');
  v_tentativa  uuid := substring(p_cliente ->> 'tentativa'
                       from '(?i)^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$')::uuid;
  v_abertos    integer;
  v_segurados  integer;
  v_no_dia     integer;
  v_pedido     public.pedidos%rowtype;
  v_minutos    constant integer := 30;
begin
  if not privado.segredo_confere(p_segredo) then
    raise exception 'segredo_invalido' using errcode = 'P0001';
  end if;

  -- A mesma tentativa duas vezes ao mesmo tempo: a segunda espera e recebe o pedido da primeira.
  if v_tentativa is not null then
    perform pg_advisory_xact_lock(hashtextextended('pedidos_tentativa:' || v_tentativa, 0));
  end if;

  -- Dois pedidos da mesma origem ao mesmo tempo: o segundo espera e já conta o primeiro.
  if v_origem is not null then
    perform pg_advisory_xact_lock(hashtextextended('pedidos_origem:' || v_origem, 0));
  end if;

  -- Antes de tudo, devolve à vitrine o que já venceu (pode liberar livros desta sacola).
  perform public.pedidos_liberar_vencidos();

  if v_tentativa is not null then
    select * into v_pedido from public.pedidos where tentativa = v_tentativa for update;
    if found and v_pedido.situacao <> 'Cancelado' then
      return jsonb_build_object(
        'id', v_pedido.id,
        'codigo', v_pedido.codigo,
        'token', v_pedido.token,
        'subtotal', v_pedido.subtotal,
        'frete', v_pedido.frete,
        'total', v_pedido.total,
        'reserva_ate', v_pedido.reserva_ate,
        'situacao', v_pedido.situacao,
        'mp_order_id', v_pedido.mp_order_id,
        'mp_checkout_url', v_pedido.mp_checkout_url,
        'repetido', true
      );
    elsif found then
      update public.pedidos set tentativa = null where id = v_pedido.id;
    end if;
  end if;

  select array_agg(distinct x) into v_ids from unnest(p_livros) as x where x is not null and x <> '';
  if v_ids is null or array_length(v_ids, 1) is null or array_length(v_ids, 1) > 12 then
    raise exception 'sacola_invalida' using errcode = 'P0001';
  end if;
  if v_tipo not in ('retirada', 'envio') or v_cpf !~ '^[0-9]{11}$' then
    raise exception 'dados_invalidos' using errcode = 'P0001';
  end if;
  if v_tipo = 'envio' then
    v_frete := round(coalesce((p_entrega ->> 'frete')::numeric, -1), 2);
    if v_frete <= 0 or v_frete > 500 or (p_entrega -> 'endereco') is null then
      raise exception 'dados_invalidos' using errcode = 'P0001';
    end if;
  end if;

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
      cliente_nome, cliente_whatsapp, cliente_email, cliente_cpf, entrega, endereco,
      frete_servico_id, frete_servico, frete_prazo, frete, subtotal, total, reserva_ate, tentativa
    ) values (
      btrim(p_cliente ->> 'nome'),
      v_whats,
      nullif(btrim(coalesce(p_cliente ->> 'email', '')), ''),
      case when v_tipo = 'envio' then v_cpf end,
      v_tipo,
      case when v_tipo = 'envio' then p_entrega -> 'endereco' end,
      case when v_tipo = 'envio' then (p_entrega ->> 'servico_id')::integer end,
      case when v_tipo = 'envio' then left(p_entrega ->> 'servico', 60) end,
      case when v_tipo = 'envio' then left(p_entrega ->> 'prazo', 60) end,
      v_frete,
      v_subtotal,
      v_subtotal + v_frete,
      now() + make_interval(mins => v_minutos),
      v_tentativa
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
    'reserva_ate', v_pedido.reserva_ate,
    'situacao', v_pedido.situacao,
    'repetido', false
  );
end;
$$;
revoke all on function public.pedidos_criar(text, text[], jsonb, jsonb) from public;
grant execute on function public.pedidos_criar(text, text[], jsonb, jsonb) to anon, authenticated;

-- ---------- Registrar o resultado do pagamento (só o servidor) ----------
-- p_status: aprovado · pendente · recusado · devolvido · devolvido_parcial · contestado.
-- p_valor: o valor pago; em devolvido e devolvido_parcial, o total devolvido até agora.
-- Pode ser chamado várias vezes com o mesmo aviso: a repetição não muda nada nem gera outro e-mail.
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
  v_pedido    public.pedidos%rowtype;
  v_marcador  text;
  v_mp        text := left(coalesce(p_mp_status, ''), 40);
  v_mp_antes  text;
  v_valor     numeric(10, 2) := case when p_valor is not null then round(greatest(p_valor, 0), 2) end;
  v_forma     text := lower(coalesce(p_forma, ''));
  v_ja_pago   boolean;
  v_analise   boolean;
  v_prazo     timestamptz;
  v_livres    integer;
  v_itens     integer;
  v_falta     boolean;
  v_valor_dif boolean;
  v_problemas text[];
  v_cancelado text;
begin
  if not privado.segredo_confere(p_segredo) then
    raise exception 'segredo_invalido' using errcode = 'P0001';
  end if;
  if p_status is null
     or p_status not in ('aprovado', 'pendente', 'recusado', 'devolvido', 'devolvido_parcial', 'contestado') then
    raise exception 'status_invalido' using errcode = 'P0001';
  end if;

  select * into v_pedido from public.pedidos where codigo = p_codigo for update;
  if not found then
    raise exception 'pedido_inexistente' using errcode = 'P0001';
  end if;
  v_marcador := 'Pedido ' || v_pedido.codigo || ' (online)';
  v_mp_antes := coalesce(v_pedido.mp_status, '');
  v_ja_pago := v_pedido.situacao in ('Pago', 'Enviado', 'Entregue');

  -- Aviso que chegou fora de ordem (ex.: "pendente" depois de pago): não muda nada.
  if (v_ja_pago and p_status in ('pendente', 'recusado'))
     or (v_pedido.situacao = 'Devolvido' and p_status not in ('devolvido', 'contestado')) then
    return v_pedido.situacao;
  end if;

  update public.pedidos
     set mp_status = nullif(v_mp, ''),
         mp_pagamento_id = coalesce(left(p_pagamento_id, 80), mp_pagamento_id),
         forma_pagamento = coalesce(left(p_forma, 40), forma_pagamento)
   where id = v_pedido.id
     and (mp_status, mp_pagamento_id, forma_pagamento) is distinct from
         (nullif(v_mp, ''), coalesce(left(p_pagamento_id, 80), mp_pagamento_id), coalesce(left(p_forma, 40), forma_pagamento));

  -- ----- Ainda não pago -----
  if p_status = 'pendente' then
    -- O prazo conta da criação do pedido, então consultar de novo não muda nada, e vale só a forma
    -- deste aviso. 3 dias: pagamento em análise. 60 minutos: Pix, ou quando o aviso não diz a forma
    -- ("processing" também aparece por instantes ao gerar um Pix).
    if v_pedido.situacao = 'Aguardando pagamento' then
      v_analise := privado.em_analise(v_mp, v_forma);
      v_prazo := v_pedido.criado_em + case when v_analise then interval '3 days' else interval '60 minutes' end;
      -- "processing" sem a forma é passageiro: o e-mail espera o próximo aviso, que diz se é Pix ou análise.
      if v_analise then
        perform privado.aviso_criar(v_pedido.id, 'pagamento_analise', 'cliente', 'volta');
      elsif v_mp not like 'processing%' then
        perform privado.aviso_criar(v_pedido.id, 'pagamento_pendente', 'cliente', 'volta');
      end if;
    end if;
  elsif p_status = 'recusado' then
    if v_mp ~ '^(expired|canceled|failed/expired)' then
      -- Cobrança vencida ou cancelada não pode mais ser paga: fecha o pedido e devolve os livros.
      if v_pedido.situacao = 'Aguardando pagamento' then
        perform privado.pedido_soltar_livros(v_pedido.id, v_pedido.codigo);
        update public.pedidos
           set situacao = 'Cancelado', cancelado_em = now(), motivo_cancelamento = 'cobranca'
         where id = v_pedido.id;
        -- Quem desistiu antes de escolher como pagar não recebe e-mail.
        if v_pedido.mp_status is not null or p_pagamento_id is not null then
          perform privado.avisar_cancelado(v_pedido.id);
        end if;
        return 'Cancelado';
      end if;
    elsif v_pedido.situacao = 'Aguardando pagamento' then
      -- Cartão recusado: a pessoa pode tentar de novo até a reserva vencer, que volta ao prazo normal
      -- contado da criação (60 minutos se um Pix já tinha sido gerado).
      v_prazo := v_pedido.criado_em + case
        when 'pix' in (v_forma, lower(coalesce(v_pedido.forma_pagamento, ''))) then interval '60 minutes'
        else interval '30 minutes'
      end;
      -- Um e-mail por pedido, e mais um se o cliente foi avisado de uma análise depois do último "negado".
      perform privado.aviso_criar(v_pedido.id, 'pagamento_negado', 'cliente', case
        when exists (
          select 1 from public.pedidos_avisos a join public.pedidos_avisos n on n.pedido_id = a.pedido_id
           where a.pedido_id = v_pedido.id and a.evento = 'pagamento_analise' and a.situacao in ('enviando', 'enviado')
             and n.evento = 'pagamento_negado' and n.tentado_em < a.tentado_em
        ) then 'repete' else 'volta' end);
      -- Recusado já fora do prazo: fecha o pedido agora, só com o e-mail "negado".
      if v_prazo <= now() then
        perform privado.pedido_soltar_livros(v_pedido.id, v_pedido.codigo);
        update public.pedidos
           set situacao = 'Cancelado', cancelado_em = now(), motivo_cancelamento = 'prazo', reserva_ate = v_prazo
         where id = v_pedido.id;
        return 'Cancelado';
      end if;
    elsif v_pedido.motivo_cancelamento = 'prazo' and v_pedido.cancelado_em > now() - interval '1 hour' then
      -- Recusado logo depois de a reserva vencer: "negado" entra no lugar de "cancelado", se este não saiu.
      select a.situacao into v_cancelado from public.pedidos_avisos a
       where a.pedido_id = v_pedido.id and a.evento = 'cancelado' for update;
      if v_cancelado is null or v_cancelado not in ('enviando', 'enviado') then
        delete from public.pedidos_avisos where pedido_id = v_pedido.id and evento = 'cancelado';
        perform privado.aviso_criar(v_pedido.id, 'pagamento_negado', 'cliente');
      end if;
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

  -- ----- Devolvido por inteiro (inclusive devoluções parciais que somam tudo) -----
  if p_status = 'devolvido'
     or (p_status = 'devolvido_parcial' and v_valor >= coalesce(v_pedido.valor_pago, v_pedido.total)) then
    if v_pedido.situacao = 'Devolvido' then
      return 'Devolvido';
    end if;
    -- Pago e devolvido antes de o site saber: os livros ainda não saíram da vitrine ou da reserva.
    if not v_ja_pago then
      perform privado.pedido_soltar_livros(v_pedido.id, v_pedido.codigo);
    end if;
    update public.pedidos
       set situacao = 'Devolvido',
           devolvido_em = now(),
           valor_devolvido = coalesce(nullif(v_valor, 0), valor_pago, total),
           cancelado_em = null,
           motivo_cancelamento = null,
           livros_na_vitrine_em = case when v_ja_pago then null else now() end,
           -- Com o dinheiro todo devolvido, não sobra problema para resolver.
           problemas_abertos = '{}',
           problema_resolvido_em = case when problema is not null then coalesce(problema_resolvido_em, now()) end
     where id = v_pedido.id;
    perform privado.aviso_criar(v_pedido.id, 'devolvido', 'cliente');
    perform privado.aviso_criar(v_pedido.id, 'devolvido', 'equipe');
    return 'Devolvido';
  end if;

  -- ----- Primeira notícia de que o dinheiro entrou -----
  if v_pedido.situacao in ('Aguardando pagamento', 'Cancelado') then
    -- Confere se os livros ainda são deste pedido (ou estão livres, se a reserva venceu).
    perform 1 from public.livros l
     where l.id in (select livro_id from public.pedido_itens where pedido_id = v_pedido.id)
     order by l.id for update;

    select count(*) into v_itens from public.pedido_itens where pedido_id = v_pedido.id;
    update public.livros l
       set situacao = 'Vendido', reserva_ate = null, reservado_para = v_marcador || ' · pago'
     where l.id in (select livro_id from public.pedido_itens where pedido_id = v_pedido.id)
       and (l.situacao = 'Disponível' or (l.situacao = 'Reservado' and l.reservado_para = v_marcador));
    get diagnostics v_livres = row_count;

    v_falta := v_livres < v_itens;
    v_valor_dif := p_status = 'aprovado' and (v_valor is null or v_valor + 0.01 < v_pedido.total);
    -- O último é o que aparece primeiro para a equipe.
    v_problemas := array_remove(array[
      case when v_valor_dif then 'valor_diferente' end,
      case when p_status = 'devolvido_parcial' then 'reembolso_parcial' end,
      case when v_falta then 'livro_vendido' end,
      case when p_status = 'contestado' then 'contestacao' end
    ], null);

    update public.pedidos
       set situacao = 'Pago',
           pago_em = now(),
           valor_pago = case when p_status = 'aprovado' then v_valor end,
           valor_devolvido = case when p_status = 'devolvido_parcial' then coalesce(v_valor, 0) else 0 end,
           cancelado_em = null,
           motivo_cancelamento = null,
           conflito = v_falta or (v_valor_dif and v_valor is not null),
           problemas_abertos = v_problemas,
           problema = privado.problema_da_vez(v_problemas),
           problema_em = case when v_problemas <> '{}' then now() end,
           problema_resolvido_em = null
     where id = v_pedido.id;

    if p_status = 'contestado' then
      perform privado.aviso_criar(v_pedido.id, 'contestacao', 'equipe');
    elsif v_falta then
      perform privado.aviso_criar(v_pedido.id, 'problema_livro_vendido', 'cliente');
      perform privado.aviso_criar(v_pedido.id, 'problema_livro_vendido', 'equipe');
    elsif v_valor_dif then
      perform privado.aviso_criar(v_pedido.id, 'pagamento_conferindo', 'cliente');
    else
      perform privado.aviso_criar(v_pedido.id, 'pagamento_confirmado', 'cliente');
      if v_problemas = '{}' then
        perform privado.aviso_criar(v_pedido.id, 'pagamento_confirmado', 'equipe');
      end if;
    end if;
    if v_valor_dif then
      perform privado.aviso_criar(v_pedido.id, 'problema_valor', 'equipe');
    end if;
    if p_status = 'devolvido_parcial' then
      perform privado.aviso_criar(v_pedido.id, 'reembolso_parcial', 'equipe');
    end if;
    return 'Pago';
  end if;

  -- ----- Já pago (ou devolvido): só novidades -----
  if p_status = 'aprovado' then
    -- O valor não tinha vindo no primeiro aviso e chegou agora: se bate, o problema deixa de existir.
    if v_pedido.valor_pago is null and v_valor is not null then
      update public.pedidos set valor_pago = v_valor where id = v_pedido.id;
      if v_valor + 0.01 >= v_pedido.total and 'valor_diferente' = any (v_pedido.problemas_abertos) then
        perform privado.problema_fechar(v_pedido.id, 'valor_diferente');
        if v_pedido.problemas_abertos = array['valor_diferente'] then
          perform privado.aviso_criar(v_pedido.id, 'pagamento_confirmado', 'equipe');
        end if;
      end if;
    end if;

  elsif p_status = 'devolvido_parcial' then
    -- Novidade é um valor devolvido maior que o já conhecido (ou, sem valor, um status que mudou).
    if v_valor > v_pedido.valor_devolvido or (v_valor is null and v_mp <> v_mp_antes) then
      update public.pedidos set valor_devolvido = coalesce(v_valor, valor_devolvido) where id = v_pedido.id;
      perform privado.problema_abrir(v_pedido.id, 'reembolso_parcial');
      perform privado.aviso_criar(v_pedido.id, 'reembolso_parcial', 'equipe', 'repete');
    end if;

  elsif p_status = 'contestado' then
    -- Resolvida e o Mercado Pago repete o mesmo status: não reabre. Se o status mudou, reabre.
    -- (mp_status só é "charged_back" se a contestação já tinha sido registrada, mesmo que outro problema
    -- tenha aparecido depois dela.)
    if not ('contestacao' = any (v_pedido.problemas_abertos)) and v_mp <> v_mp_antes
       or v_pedido.problema is null then
      perform privado.problema_abrir(v_pedido.id, 'contestacao');
      perform privado.aviso_criar(v_pedido.id, 'contestacao', 'equipe', 'repete');
    end if;
  end if;
  return v_pedido.situacao;
end;
$$;
revoke all on function public.pedidos_registrar_pagamento(text, text, text, text, text, text, numeric) from public;
grant execute on function public.pedidos_registrar_pagamento(text, text, text, text, text, text, numeric) to anon, authenticated;

-- ---------- Consulta pública do próprio pedido (pelo token do link) ----------
-- Igual à da 20261221120000, mais cancelamento, devolução, problema e datas. O problema (e o conflito)
-- só aparece enquanto a equipe não o marcou como resolvido; o item indisponivel continua marcado.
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
    'conflito', p.conflito and p.problemas_abertos && array['livro_vendido', 'valor_diferente'],
    'motivo_cancelamento', p.motivo_cancelamento,
    'valor_devolvido', p.valor_devolvido,
    'problema', case when p.problema_resolvido_em is null then p.problema end,
    'enviado_em', p.enviado_em,
    'saiu_entrega_em', p.saiu_entrega_em,
    'entregue_em', p.entregue_em,
    'devolvido_em', p.devolvido_em,
    -- O link de pagamento só aparece enquanto ainda dá para pagar.
    'mp_checkout_url', case when p.situacao = 'Aguardando pagamento' and p.reserva_ate > now() then p.mp_checkout_url end,
    'itens', privado.pedido_itens_json(p)
  )
  from public.pedidos p
  where p.token = p_token;
$$;
revoke all on function public.pedidos_consultar(uuid) from public;
grant execute on function public.pedidos_consultar(uuid) to anon, authenticated;

-- ---------- Fila de e-mails: pegar e concluir (só o servidor) ----------
-- Entrega até 20 avisos prontos e os marca "enviando"; duas chamadas ao mesmo tempo nunca pegam o mesmo.
-- p_codigo limita a um pedido. p_aviso tenta de novo aquele aviso, mesmo já enviado, desde que ainda faça
-- sentido. O que ficou velho, ou passou de 3 dias na fila, vira "dispensado", mas nunca antes de liberar_em.
create or replace function public.pedidos_avisos_pegar(
  p_segredo text,
  p_codigo  text default null,
  p_aviso   uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids uuid[];
begin
  if not privado.segredo_confere(p_segredo) then
    raise exception 'segredo_invalido' using errcode = 'P0001';
  end if;
  -- Assim "falta pagar" nunca sai com a reserva já vencida.
  perform public.pedidos_liberar_vencidos();

  update public.pedidos_avisos
     set situacao = 'dispensado'
   where id in (
     select a.id
       from public.pedidos_avisos a join public.pedidos p on p.id = a.pedido_id
      where (a.situacao in ('pendente', 'falhou')
             or (a.situacao = 'enviando' and a.tentado_em < now() - interval '5 minutes'))
        and a.liberar_em <= now()
        and (privado.aviso_velho(a.evento, p)
             or (a.situacao <> 'falhou' and a.vence_em < now() and a.id is distinct from p_aviso))
        for update of a skip locked
   );
  -- Parou no meio pela quinta vez: não insiste mais sozinho.
  update public.pedidos_avisos
     set situacao = 'falhou', erro = coalesce(erro, 'envio interrompido')
   where id in (
     select a.id from public.pedidos_avisos a
      where a.situacao = 'enviando' and a.tentado_em < now() - interval '5 minutes' and a.tentativas >= 5
        for update skip locked
   );

  select array_agg(x.id) into v_ids from (
    select a.id
      from public.pedidos_avisos a join public.pedidos p on p.id = a.pedido_id
     where (a.liberar_em <= now()
            -- Adiado por falha geral: a equipe pode insistir antes da hora.
            or (p_aviso is not null and a.situacao <> 'enviando' and a.tentado_em is not null))
       and (p_codigo is null or p.codigo = p_codigo)
       and (p_aviso is null or a.id = p_aviso)
       and not privado.aviso_velho(a.evento, p)
       and case a.situacao
             when 'enviando' then a.tentado_em < now() - interval '5 minutes'
             when 'pendente' then true
             when 'falhou' then p_aviso is not null
                             or (a.tentativas < 5 and a.vence_em > now())
             else p_aviso is not null
           end
     order by a.liberar_em, a.criado_em
     limit 20
       for update of a skip locked
  ) x;
  if v_ids is null then
    return '[]'::jsonb;
  end if;

  update public.pedidos_avisos
     set situacao = 'enviando', tentativas = tentativas + 1, tentado_em = now(),
         vence_em = case when p_aviso is null then vence_em else greatest(vence_em, now() + interval '3 days') end
   where id = any (v_ids);

  return (
    select jsonb_agg(jsonb_build_object(
      'aviso_id', a.id,
      'evento', a.evento,
      'destinatario', a.destinatario,
      'pedido', jsonb_build_object(
        'codigo', p.codigo,
        'token', p.token,
        'situacao', p.situacao,
        'cliente_nome', p.cliente_nome,
        'cliente_email', p.cliente_email,
        'entrega', p.entrega,
        'cidade', p.endereco ->> 'cidade',
        'uf', p.endereco ->> 'uf',
        'frete_servico', p.frete_servico,
        'frete_prazo', p.frete_prazo,
        'frete', p.frete,
        'subtotal', p.subtotal,
        'total', p.total,
        'forma_pagamento', p.forma_pagamento,
        'mp_status', p.mp_status,
        'reserva_ate', p.reserva_ate,
        'reserva_valendo', p.situacao = 'Aguardando pagamento' and p.reserva_ate > now(),
        'rastreio', p.rastreio,
        'valor_devolvido', p.valor_devolvido,
        'motivo_cancelamento', p.motivo_cancelamento,
        'qtd_livros', (select count(*) from public.pedido_itens i where i.pedido_id = p.id),
        'itens', privado.pedido_itens_json(p)
      )
    ) order by a.liberar_em, a.criado_em)
    from public.pedidos_avisos a join public.pedidos p on p.id = a.pedido_id
    where a.id = any (v_ids)
  );
end;
$$;
revoke all on function public.pedidos_avisos_pegar(text, text, uuid) from public;
grant execute on function public.pedidos_avisos_pegar(text, text, uuid) to anon, authenticated;

-- p_adiar: a falha foi do e-mail da loja (senha, conexão, limite), não deste aviso. Ele volta para a fila,
-- não conta tentativa e espera 10 minutos.
drop function if exists public.pedidos_avisos_concluir(text, uuid, boolean, text);
create or replace function public.pedidos_avisos_concluir(
  p_segredo text,
  p_aviso   uuid,
  p_ok      boolean,
  p_erro    text default null,
  p_adiar   boolean default false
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
  if p_ok then
    update public.pedidos_avisos
       set situacao = 'enviado', enviado_em = now(), erro = null
     where id = p_aviso and situacao = 'enviando';
  elsif p_adiar then
    update public.pedidos_avisos
       set situacao = 'pendente', tentativas = greatest(tentativas - 1, 0),
           liberar_em = now() + interval '10 minutes', erro = left(coalesce(p_erro, 'adiado'), 200)
     where id = p_aviso and situacao = 'enviando';
  else
    update public.pedidos_avisos
       set situacao = 'falhou', erro = left(coalesce(p_erro, 'falhou'), 200)
     where id = p_aviso and situacao = 'enviando';
  end if;
end;
$$;
revoke all on function public.pedidos_avisos_concluir(text, uuid, boolean, text, boolean) from public;
grant execute on function public.pedidos_avisos_concluir(text, uuid, boolean, text, boolean) to anon, authenticated;

-- ---------- Pedidos para conferir no Mercado Pago (só o servidor) ----------
create or replace function public.pedidos_para_conferir(p_segredo text, p_codigo text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not privado.segredo_confere(p_segredo) then
    raise exception 'segredo_invalido' using errcode = 'P0001';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('codigo', x.codigo, 'mp_order_id', x.mp_order_id, 'situacao', x.situacao)
                     order by x.criado_em desc)
      from (
        select p.codigo, p.mp_order_id, p.situacao, p.criado_em
          from public.pedidos p
         where p.mp_order_id is not null
           and case
                 when p_codigo is not null then p.codigo = p_codigo
                 when p.situacao = 'Aguardando pagamento' then true
                 when p.situacao = 'Cancelado' then p.cancelado_em > now() - interval '7 days'
                 when p.situacao in ('Pago', 'Enviado', 'Entregue') then p.pago_em > now() - interval '30 days'
                 else false
               end
         order by p.criado_em desc
         limit 100
      ) x
  ), '[]'::jsonb);
end;
$$;
revoke all on function public.pedidos_para_conferir(text, text) from public;
grant execute on function public.pedidos_para_conferir(text, text) to anon, authenticated;

-- ---------- Apagar CPFs antigos (só o servidor) ----------
-- 6 meses depois da entrega, do cancelamento ou da devolução; sem isso, do envio; sem envio, do pagamento.
-- Devolve quantos apagou.
create or replace function public.pedidos_apagar_cpfs(p_segredo text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_qtd integer;
begin
  if not privado.segredo_confere(p_segredo) then
    raise exception 'segredo_invalido' using errcode = 'P0001';
  end if;
  update public.pedidos
     set cliente_cpf = null
   where cliente_cpf is not null
     and coalesce(case situacao
           when 'Entregue' then entregue_em
           when 'Cancelado' then cancelado_em
           when 'Devolvido' then devolvido_em
         end, enviado_em, pago_em) < now() - interval '6 months';
  get diagnostics v_qtd = row_count;
  return v_qtd;
end;
$$;
revoke all on function public.pedidos_apagar_cpfs(text) from public;
grant execute on function public.pedidos_apagar_cpfs(text) to anon, authenticated;

-- ---------- Funções da equipe (painel, com login) ----------
-- Todas conferem se a pessoa está em perfis e devolvem { codigo, situacao }.
-- Erros (P0001): sem_acesso · pedido_inexistente · situacao_mudou · pedido_com_problema · dados_invalidos
--                · sem_livros (nenhum livro é deste pedido) · valor_mudou (outra pessoa gravou outro valor antes)
drop function if exists public.equipe_pedido_rastreio(text, text, boolean);
drop function if exists public.equipe_pedido_desfazer(text);
drop function if exists public.equipe_pedido_resolver(text);
drop function if exists public.equipe_pedido_anotar(text, text);

-- Pago → Enviado. O e-mail espera 10 segundos, para dar tempo de desfazer.
create or replace function public.equipe_pedido_enviar(p_codigo text, p_rastreio text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido   public.pedidos%rowtype := privado.equipe_pedido(p_codigo);
  v_rastreio text := nullif(btrim(p_rastreio), '');
begin
  if v_pedido.situacao <> 'Pago' or v_pedido.entrega <> 'envio' then
    raise exception 'situacao_mudou' using errcode = 'P0001';
  end if;
  perform privado.equipe_pode_entregar(v_pedido);
  if char_length(v_rastreio) > 60 then
    raise exception 'dados_invalidos' using errcode = 'P0001';
  end if;
  update public.pedidos
     set situacao = 'Enviado', enviado_em = now(), saiu_entrega_em = null, entregue_em = null, rastreio = v_rastreio
   where id = v_pedido.id;
  perform privado.aviso_criar(v_pedido.id, 'enviado', 'cliente', 'refila', '10 seconds');
  return jsonb_build_object('codigo', v_pedido.codigo, 'situacao', 'Enviado');
end;
$$;

-- Corrige o código de rastreio; p_reenviar manda de novo o e-mail "Pedido enviado".
-- p_antes: o código que a pessoa via (nulo = vazio).
create or replace function public.equipe_pedido_rastreio(p_codigo text, p_rastreio text, p_reenviar boolean, p_antes text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido   public.pedidos%rowtype := privado.equipe_pedido(p_codigo);
  v_rastreio text := nullif(btrim(p_rastreio), '');
begin
  if v_pedido.situacao not in ('Enviado', 'Entregue') or (p_reenviar and v_pedido.situacao <> 'Enviado') then
    raise exception 'situacao_mudou' using errcode = 'P0001';
  end if;
  if char_length(v_rastreio) > 60 then
    raise exception 'dados_invalidos' using errcode = 'P0001';
  end if;
  if v_pedido.rastreio is distinct from nullif(btrim(p_antes), '') and v_pedido.rastreio is distinct from v_rastreio then
    raise exception 'valor_mudou' using errcode = 'P0001';
  end if;
  update public.pedidos set rastreio = v_rastreio where id = v_pedido.id;
  if p_reenviar then
    perform privado.aviso_criar(v_pedido.id, 'enviado', 'cliente', 'repete', '10 seconds');
  end if;
  return jsonb_build_object('codigo', v_pedido.codigo, 'situacao', v_pedido.situacao);
end;
$$;

-- Saiu para entrega (continua "Enviado").
create or replace function public.equipe_pedido_saiu(p_codigo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype := privado.equipe_pedido(p_codigo);
begin
  if v_pedido.situacao <> 'Enviado' or v_pedido.saiu_entrega_em is not null then
    raise exception 'situacao_mudou' using errcode = 'P0001';
  end if;
  perform privado.equipe_pode_entregar(v_pedido);
  update public.pedidos set saiu_entrega_em = now() where id = v_pedido.id;
  perform privado.aviso_criar(v_pedido.id, 'saiu_entrega', 'cliente', 'refila', '10 seconds');
  return jsonb_build_object('codigo', v_pedido.codigo, 'situacao', 'Enviado');
end;
$$;

-- Enviado → Entregue, ou Pago → Entregue na retirada.
create or replace function public.equipe_pedido_entregar(p_codigo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype := privado.equipe_pedido(p_codigo);
begin
  if not (v_pedido.situacao = 'Enviado' or (v_pedido.situacao = 'Pago' and v_pedido.entrega = 'retirada')) then
    raise exception 'situacao_mudou' using errcode = 'P0001';
  end if;
  perform privado.equipe_pode_entregar(v_pedido);
  update public.pedidos set situacao = 'Entregue', entregue_em = now() where id = v_pedido.id;
  return jsonb_build_object('codigo', v_pedido.codigo, 'situacao', 'Entregue');
end;
$$;

-- Desfaz uma mudança feita há até 30 segundos, se ela ainda é a última, e tira da fila o e-mail dela, se
-- ainda não saiu. p_de: enviado · saiu · entregue. No enviado, p_rastreio é o código mandado ao enviar: se
-- outra pessoa já pôs outro, nada é desfeito.
create or replace function public.equipe_pedido_desfazer(p_codigo text, p_de text, p_rastreio text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype := privado.equipe_pedido(p_codigo);
  v_desde  constant timestamptz := now() - interval '30 seconds';
  v_volta  text;
  v_evento text;
begin
  if p_de = 'entregue' and v_pedido.situacao = 'Entregue' and v_pedido.entregue_em >= v_desde then
    v_volta := case when v_pedido.enviado_em is null then 'Pago' else 'Enviado' end;
    update public.pedidos set situacao = v_volta, entregue_em = null where id = v_pedido.id;
    -- Os e-mails dispensados por causa da entrega voltam a valer.
    update public.pedidos_avisos
       set situacao = 'pendente', liberar_em = now()
     where pedido_id = v_pedido.id and evento in ('enviado', 'saiu_entrega')
       and situacao = 'dispensado' and enviado_em is null and vence_em > now();
  elsif p_de = 'saiu' and v_pedido.situacao = 'Enviado' and v_pedido.saiu_entrega_em >= v_desde then
    v_volta := 'Enviado';
    v_evento := 'saiu_entrega';
    update public.pedidos set saiu_entrega_em = null where id = v_pedido.id;
  elsif p_de = 'enviado' and v_pedido.situacao = 'Enviado' and v_pedido.saiu_entrega_em is null
        and v_pedido.enviado_em >= v_desde
        and v_pedido.rastreio is not distinct from nullif(btrim(p_rastreio), '') then
    v_volta := 'Pago';
    v_evento := 'enviado';
    update public.pedidos set situacao = 'Pago', enviado_em = null, rastreio = null where id = v_pedido.id;
  else
    raise exception 'situacao_mudou' using errcode = 'P0001';
  end if;
  delete from public.pedidos_avisos
   where pedido_id = v_pedido.id and evento = v_evento and situacao in ('pendente', 'falhou', 'dispensado');
  return jsonb_build_object('codigo', v_pedido.codigo, 'situacao', v_volta);
end;
$$;

-- Cancela um pedido ainda não pago e devolve os livros à vitrine.
create or replace function public.equipe_pedido_cancelar(p_codigo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype := privado.equipe_pedido(p_codigo);
begin
  if v_pedido.situacao <> 'Aguardando pagamento' then
    raise exception 'situacao_mudou' using errcode = 'P0001';
  end if;
  perform privado.pedido_soltar_livros(v_pedido.id, v_pedido.codigo);
  update public.pedidos
     set situacao = 'Cancelado', cancelado_em = now(), motivo_cancelamento = 'loja'
   where id = v_pedido.id;
  perform privado.aviso_criar(v_pedido.id, 'cancelado', 'cliente');
  return jsonb_build_object('codigo', v_pedido.codigo, 'situacao', 'Cancelado');
end;
$$;

-- Marca como resolvido o problema que aparece. Se resta outro em aberto, ele assume o lugar e volta em
-- "problema". p_problema (opcional): o que a pessoa via; se já é outro, erro situacao_mudou.
create or replace function public.equipe_pedido_resolver(p_codigo text, p_problema text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype := privado.equipe_pedido(p_codigo);
begin
  if v_pedido.problema is null or v_pedido.problema_resolvido_em is not null or p_problema <> v_pedido.problema then
    raise exception 'situacao_mudou' using errcode = 'P0001';
  end if;
  perform privado.problema_fechar(v_pedido.id, v_pedido.problema);
  return jsonb_build_object(
    'codigo', v_pedido.codigo, 'situacao', v_pedido.situacao,
    'problema', (select case when p.problema_resolvido_em is null then p.problema end
                   from public.pedidos p where p.id = v_pedido.id)
  );
end;
$$;

-- Anotações internas (até 1.000 caracteres; vazio apaga). p_antes: o texto que a pessoa via (nulo = vazio).
create or replace function public.equipe_pedido_anotar(p_codigo text, p_observacoes text, p_antes text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype := privado.equipe_pedido(p_codigo);
  v_novo   text := nullif(btrim(p_observacoes), '');
begin
  if char_length(p_observacoes) > 1000 then
    raise exception 'dados_invalidos' using errcode = 'P0001';
  end if;
  if v_pedido.observacoes is distinct from nullif(btrim(p_antes), '') and v_pedido.observacoes is distinct from v_novo then
    raise exception 'valor_mudou' using errcode = 'P0001';
  end if;
  update public.pedidos set observacoes = v_novo where id = v_pedido.id;
  return jsonb_build_object('codigo', v_pedido.codigo, 'situacao', v_pedido.situacao);
end;
$$;

-- Pedido devolvido: os livros vendidos por ele voltam à vitrine.
create or replace function public.equipe_pedido_devolver_livros(p_codigo text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos%rowtype := privado.equipe_pedido(p_codigo);
begin
  if v_pedido.situacao <> 'Devolvido' or v_pedido.livros_na_vitrine_em is not null then
    raise exception 'situacao_mudou' using errcode = 'P0001';
  end if;
  update public.livros l
     set situacao = 'Disponível', reserva_ate = null, reservado_para = null
   where l.id in (select i.livro_id from public.pedido_itens i where i.pedido_id = v_pedido.id)
     and l.reservado_para = 'Pedido ' || v_pedido.codigo || ' (online) · pago';
  update public.pedidos set livros_na_vitrine_em = now() where id = v_pedido.id;
  return jsonb_build_object('codigo', v_pedido.codigo, 'situacao', 'Devolvido');
end;
$$;

revoke all on function
  public.equipe_pedido_enviar(text, text), public.equipe_pedido_rastreio(text, text, boolean, text),
  public.equipe_pedido_saiu(text), public.equipe_pedido_entregar(text), public.equipe_pedido_desfazer(text, text, text),
  public.equipe_pedido_cancelar(text), public.equipe_pedido_resolver(text, text),
  public.equipe_pedido_anotar(text, text, text), public.equipe_pedido_devolver_livros(text)
  from public, anon;
grant execute on function
  public.equipe_pedido_enviar(text, text), public.equipe_pedido_rastreio(text, text, boolean, text),
  public.equipe_pedido_saiu(text), public.equipe_pedido_entregar(text), public.equipe_pedido_desfazer(text, text, text),
  public.equipe_pedido_cancelar(text), public.equipe_pedido_resolver(text, text),
  public.equipe_pedido_anotar(text, text, text), public.equipe_pedido_devolver_livros(text)
  to authenticated;

-- ---------- Livro de pedido do site fica travado no painel ----------
-- Vale para quem mexe direto na tabela pela API (painel e scripts). As funções de pedido acima continuam podendo.
-- Erro (P0001): livro_de_pedido:SB-1042
create or replace function public.livros_travar_de_pedido()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_codigo text;
begin
  if current_user not in ('authenticated', 'anon', 'service_role') then
    return coalesce(new, old);
  end if;

  if tg_op <> 'INSERT' then
    v_codigo := substring(old.reservado_para from '^Pedido (SB-[0-9]+) \(online\)( · pago)?$');
    if v_codigo is not null then
      if tg_op = 'DELETE' then
        raise exception 'livro_de_pedido:%', v_codigo using errcode = 'P0001';
      end if;
      -- O editor limpa a reserva de todo livro vendido ao salvar: isso não é mudança, o pedido continua.
      if old.situacao = 'Vendido' and new.situacao = 'Vendido' and new.reservado_para is null then
        new.reservado_para := old.reservado_para;
      end if;
      if (new.id, new.situacao, new.reserva_ate, new.reservado_para, new.preco)
         is distinct from (old.id, old.situacao, old.reserva_ate, old.reservado_para, old.preco) then
        raise exception 'livro_de_pedido:%', v_codigo using errcode = 'P0001';
      end if;
      return new;
    end if;
    if tg_op = 'DELETE' then
      return old;
    end if;
  end if;

  -- O marcador de pedido do site só é posto pelas funções de pedido.
  v_codigo := upper(substring(new.reservado_para from '(?i)^\s*pedido\s+(sb-[0-9]+)\s*\(online\)'));
  if v_codigo is not null then
    raise exception 'livro_de_pedido:%', v_codigo using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function public.livros_travar_de_pedido() from public, anon, authenticated;
drop trigger if exists livros_travar_de_pedido on public.livros;
create trigger livros_travar_de_pedido before insert or update or delete on public.livros
  for each row execute function public.livros_travar_de_pedido();

-- ---------- atualizado_em automático em livros e postagens ----------
-- O painel usa esse horário para perceber que outra pessoa salvou antes.
create or replace function public.marcar_atualizado_em()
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
revoke all on function public.marcar_atualizado_em() from public, anon, authenticated;

do $$
declare
  t text;
begin
  foreach t in array array['livros', 'postagens'] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I add column if not exists atualizado_em timestamptz default now()', t);
      execute format('drop trigger if exists %I on public.%I', t || '_marcar_atualizado_em', t);
      execute format('create trigger %I before update on public.%I for each row execute function public.marcar_atualizado_em()',
                     t || '_marcar_atualizado_em', t);
    end if;
  end loop;
end;
$$;

-- ---------- Tempo real para o painel ----------
do $$
declare
  t text;
begin
  foreach t in array array['pedidos', 'pedidos_avisos'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end;
$$;

-- ---------- Conferência (o resultado que aparece no fim) ----------
select
  (select count(*) = 13 from pg_catalog.pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and (p.proname like 'equipe\_pedido\_%'
           or p.proname in ('pedidos_avisos_pegar', 'pedidos_avisos_concluir', 'pedidos_para_conferir', 'pedidos_apagar_cpfs')))
    and (select prosrc like '%devolvido_parcial%' from pg_catalog.pg_proc
          where oid = 'public.pedidos_registrar_pagamento(text, text, text, text, text, text, numeric)'::regprocedure)
    and to_regprocedure('public.equipe_pedido_desfazer(text, text, text)') is not null
    and to_regprocedure('public.pedidos_avisos_concluir(text, uuid, boolean, text, boolean)') is not null
    and (select prosrc like '%v_tentativa%' from pg_catalog.pg_proc
          where oid = 'public.pedidos_criar(text, text[], jsonb, jsonb)'::regprocedure)
    as "funções novas valendo",
  exists (select 1 from pg_catalog.pg_trigger
           where tgrelid = 'public.livros'::regclass and tgname = 'livros_travar_de_pedido' and tgenabled = 'O')
    as "trava dos livros ligada",
  not has_any_column_privilege('authenticated', 'public.pedidos', 'UPDATE') as "equipe muda só pelas funções",
  exists (select 1 from pg_catalog.pg_publication_tables
           where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'pedidos_avisos')
    as "painel em tempo real",
  (select count(*) from public.pedidos where problema is not null and problema_resolvido_em is null) as "pedidos com problema",
  (select count(*) from public.pedidos_avisos where situacao = 'pendente') as "e-mails na fila";
