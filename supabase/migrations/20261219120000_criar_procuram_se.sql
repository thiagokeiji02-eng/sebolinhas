-- "Procuram-se": pedidos do "Não achou? A gente procura para você" (/acervo).
-- Quem visita o site só consegue CRIAR um pedido novo; ler, marcar e apagar é só da equipe
-- (usuário logado com linha em public.perfis), no mesmo padrão das tabelas livros e postagens.
-- Aplicar no Supabase: SQL Editor > colar este arquivo > Run (ou via MCP apply_migration).

create table if not exists public.procuram_se (
  id            uuid primary key default gen_random_uuid(),
  livro         text not null check (char_length(btrim(livro)) between 2 and 160),
  whatsapp      text not null check (whatsapp ~ '^[0-9]{10,11}$'),
  filtros       text not null default '' check (char_length(filtros) <= 500),
  situacao      text not null default 'novo' check (situacao in ('novo', 'avisado')),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid references auth.users (id) on delete set null
);

comment on table public.procuram_se is
  'Pedidos do "A gente procura para você" (site). Inserção pública com situacao = novo; leitura e edição só da equipe.';

create index if not exists procuram_se_criado_em_idx on public.procuram_se (criado_em desc);
create index if not exists procuram_se_situacao_idx on public.procuram_se (situacao);

-- Mantém atualizado_em / atualizado_por a cada edição da equipe.
create or replace function public.procuram_se_ao_atualizar()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  new.atualizado_por := auth.uid();
  return new;
end;
$$;

drop trigger if exists procuram_se_ao_atualizar on public.procuram_se;
create trigger procuram_se_ao_atualizar
  before update on public.procuram_se
  for each row execute function public.procuram_se_ao_atualizar();

alter table public.procuram_se enable row level security;

-- Permissões de tabela (RLS decide linha a linha).
revoke all on public.procuram_se from anon, authenticated;
grant insert (livro, whatsapp, filtros) on public.procuram_se to anon, authenticated;
grant select, update (situacao), delete on public.procuram_se to authenticated;

drop policy if exists "procuram_se: qualquer visitante cria pedido novo" on public.procuram_se;
create policy "procuram_se: qualquer visitante cria pedido novo"
  on public.procuram_se for insert
  to anon, authenticated
  with check (situacao = 'novo' and atualizado_por is null);

drop policy if exists "procuram_se: equipe lê" on public.procuram_se;
create policy "procuram_se: equipe lê"
  on public.procuram_se for select
  to authenticated
  using (exists (select 1 from public.perfis p where p.id = (select auth.uid())));

drop policy if exists "procuram_se: equipe marca" on public.procuram_se;
create policy "procuram_se: equipe marca"
  on public.procuram_se for update
  to authenticated
  using (exists (select 1 from public.perfis p where p.id = (select auth.uid())))
  with check (exists (select 1 from public.perfis p where p.id = (select auth.uid())));

drop policy if exists "procuram_se: equipe apaga" on public.procuram_se;
create policy "procuram_se: equipe apaga"
  on public.procuram_se for delete
  to authenticated
  using (exists (select 1 from public.perfis p where p.id = (select auth.uid())));

-- Tempo real para a futura tela do dashboard.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'procuram_se'
  ) then
    alter publication supabase_realtime add table public.procuram_se;
  end if;
end;
$$;
