-- Procuram-se: correções da revisão do Codex (commit 734b15f), por Claude Code em 19/12/2026.
--  1. Idempotência: cada pedido leva um cliente_id gerado no navegador. Se a resposta do
--     Supabase se perder e o site reenviar, o banco recusa a cópia (unique) e o site entende
--     como "já estava salvo" (erro 23505). Assim a fila offline nunca duplica pedidos.
--  2. Limite de envios de visitantes (a inserção é pública):
--       - até 5 pedidos por WhatsApp a cada 24 h;
--       - até 30 pedidos no total a cada 10 min (trava contra robôs enchendo a tabela).
--     A equipe logada (linha em public.perfis) não tem limite.
--     Erro devolvido: P0001 com mensagem "limite_procuram_se_whatsapp" ou "limite_procuram_se_geral".
-- Seguro rodar mais de uma vez. Aplicar no Supabase: SQL Editor > colar este arquivo > Run.

-- 1. Idempotência ------------------------------------------------------------------------
alter table public.procuram_se add column if not exists cliente_id uuid;

-- Índice único (várias linhas antigas com cliente_id nulo continuam permitidas).
create unique index if not exists procuram_se_cliente_id_key on public.procuram_se (cliente_id);

grant insert (cliente_id) on public.procuram_se to anon, authenticated;

-- 2. Limite de envios ----------------------------------------------------------------------
create index if not exists procuram_se_whatsapp_criado_idx on public.procuram_se (whatsapp, criado_em desc);

-- security definer: o visitante não pode ler a tabela, mas a contagem precisa ver as linhas.
-- Só conta; não devolve nenhum dado ao visitante.
create or replace function public.procuram_se_limitar_envios()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  do_mesmo_whatsapp integer;
  no_total integer;
begin
  if exists (select 1 from public.perfis p where p.id = auth.uid()) then
    return new;
  end if;

  -- Serializa a contagem para dois envios simultâneos não passarem juntos do limite.
  perform pg_advisory_xact_lock(hashtext('procuram_se_limite'));

  select count(*) into do_mesmo_whatsapp
    from public.procuram_se
   where whatsapp = new.whatsapp
     and criado_em > now() - interval '24 hours';
  if do_mesmo_whatsapp >= 5 then
    raise exception 'limite_procuram_se_whatsapp'
      using errcode = 'P0001', hint = 'Até 5 pedidos por WhatsApp a cada 24 horas.';
  end if;

  select count(*) into no_total
    from public.procuram_se
   where criado_em > now() - interval '10 minutes';
  if no_total >= 30 then
    raise exception 'limite_procuram_se_geral'
      using errcode = 'P0001', hint = 'Muitos pedidos em pouco tempo. Tente de novo em alguns minutos.';
  end if;

  return new;
end;
$$;

revoke all on function public.procuram_se_limitar_envios() from public, anon, authenticated;

drop trigger if exists procuram_se_limitar_envios on public.procuram_se;
create trigger procuram_se_limitar_envios
  before insert on public.procuram_se
  for each row execute function public.procuram_se_limitar_envios();
