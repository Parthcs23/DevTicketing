create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  created_at timestamptz not null default now()
);

-- Keep public profile rows in sync with new Auth users.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email, full_name)
  values (new.id, new.email, nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''))
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.users.full_name);
  return new;
end;
$$;

drop trigger if exists devticket_sync_user on auth.users;
create trigger devticket_sync_user
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.users (id, email, full_name)
select id, email, nullif(trim(raw_user_meta_data ->> 'full_name'), '')
from auth.users
on conflict (id) do update
  set email = excluded.email,
      full_name = coalesce(excluded.full_name, public.users.full_name);

-- Preserve admin assignments from the earlier user_roles schema, if present.
do $$
begin
  if to_regclass('public.user_roles') is not null then
    execute $migration$
      update public.users as app_user
      set role = 'admin'
      from public.user_roles as old_role
      where app_user.id = old_role.user_id
        and old_role.role = 'admin'
    $migration$;
  end if;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.users
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

alter table public.users enable row level security;
alter table public.tickets enable row level security;
grant usage on schema public to authenticated;
grant select on public.users to authenticated;
grant select, insert, update, delete on public.tickets to authenticated;
revoke insert, update, delete on public.users from anon, authenticated;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Users can view their own profile" on public.users;
create policy "Users can view their own profile" on public.users for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Users can view their own tickets" on public.tickets;
drop policy if exists "Users can create their own tickets" on public.tickets;
drop policy if exists "Users can update their own tickets" on public.tickets;
drop policy if exists "Users can delete their own tickets" on public.tickets;
drop policy if exists "Users can view their own tickets or admins can view all" on public.tickets;
drop policy if exists "Users can update their own tickets or admins can update all" on public.tickets;
drop policy if exists "Users can delete their own tickets or admins can delete all" on public.tickets;
create policy "Users can view their own tickets or admins can view all" on public.tickets for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Users can create their own tickets" on public.tickets for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Users can update their own tickets or admins can update all" on public.tickets for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Users can delete their own tickets or admins can delete all" on public.tickets for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop table if exists public.user_roles;
  