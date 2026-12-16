-- Atomic compare-and-swap support for admin order writes.
-- Preserves existing rows, RLS policies and role privileges.
begin;

alter table public.pesanan
  add column if not exists revision bigint not null default 0;

create or replace function public.nirka_bump_order_revision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.revision := old.revision + 1;
  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.pesanan'::regclass and tgname = 'nirka_order_revision'
  ) then
    create trigger nirka_order_revision
      before update on public.pesanan
      for each row execute function public.nirka_bump_order_revision();
  end if;
end;
$$;

commit;

-- Verification (read only):
-- select column_name, data_type from information_schema.columns
-- where table_schema = 'public' and table_name = 'pesanan' and column_name = 'revision';
-- select tgname from pg_trigger
-- where tgrelid = 'public.pesanan'::regclass and tgname = 'nirka_order_revision';
