create table public.admins (id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists(select 1 from public.admins where id=auth.uid()) $$;
create table public.events(id uuid primary key default gen_random_uuid(), title text not null check(length(title) between 1 and 200), day date not null, time time not null, place text not null, description text not null default '', open boolean not null default true);
create table public.registrations(id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id) on delete cascade, name text not null check(length(name) between 1 and 100), phone text not null check(length(phone) between 8 and 20), created_at timestamptz not null default now(), unique(event_id,phone));
alter table public.events enable row level security;
alter table public.registrations enable row level security;
create policy public_events on public.events for select using(true);
create policy admin_events on public.events for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_reg on public.registrations for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy register on public.registrations for insert to anon,authenticated with check(exists(select 1 from public.events e where e.id=event_id and e.open and e.day >= (now() at time zone 'Asia/Ho_Chi_Minh')::date));
-- After creating an Auth user, run: insert into public.admins values ('USER_UUID');

alter table public.registrations add column if not exists attended boolean not null default false;
create table if not exists public.notices(id uuid primary key default gen_random_uuid(), title text not null, body text not null, created_at timestamptz default now());
create table if not exists public.settings(id integer primary key check(id=1), title text not null default 'HÀ LẦM SMART COMMUNITY', logo text not null default '', contact text not null default '');
insert into public.settings(id) values(1) on conflict do nothing;
alter table public.notices enable row level security;
alter table public.settings enable row level security;
create policy notices_read on public.notices for select using(true);
create policy notices_admin on public.notices for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy settings_read on public.settings for select using(true);
create policy settings_admin on public.settings for all to authenticated using(public.is_admin()) with check(public.is_admin());
revoke all on public.registrations from anon;
grant insert(event_id,name,phone) on public.registrations to anon;
grant select,insert,update,delete on public.registrations,public.events,public.notices,public.settings to authenticated;
grant select on public.events,public.notices,public.settings to anon;
create function public.restore_backup(payload jsonb) returns void language plpgsql security invoker set search_path = '' as $$
begin
 if not public.is_admin() then raise exception 'Forbidden'; end if;
 if jsonb_typeof(payload->'events') is distinct from 'array' or jsonb_typeof(payload->'registrations') is distinct from 'array' then raise exception 'Invalid backup'; end if;
 delete from public.registrations; delete from public.events;
 insert into public.events select * from jsonb_populate_recordset(null::public.events,payload->'events');
 insert into public.registrations(id,event_id,name,phone,created_at,attended) select id,event_id,name,phone,created_at,coalesce(attended,false) from jsonb_populate_recordset(null::public.registrations,payload->'registrations');
 if jsonb_typeof(payload->'notices')='array' then delete from public.notices; insert into public.notices select * from jsonb_populate_recordset(null::public.notices,payload->'notices'); end if;
 if jsonb_typeof(payload->'settings')='object' then update public.settings set title=payload->'settings'->>'title',logo=coalesce(payload->'settings'->>'logo',''),contact=coalesce(payload->'settings'->>'contact','') where id=1; end if;
end $$;
revoke execute on function public.restore_backup(jsonb) from public,anon;
grant execute on function public.restore_backup(jsonb) to authenticated;

-- V2.3: account roles and durable setup lock
alter table public.admins add column if not exists role text not null default 'local' check(role in ('super','local'));
alter table public.admins add column if not exists enabled boolean not null default true;
alter table public.admins add column if not exists must_change boolean not null default false;
create unique index if not exists one_super on public.admins(role) where role='super';
create table if not exists public.setup_lock(id integer primary key check(id=1));
create table if not exists public.admin_audit(id bigint generated always as identity primary key, actor uuid, target uuid, action text, created_at timestamptz default now());
alter table public.setup_lock enable row level security;
alter table public.admin_audit enable row level security;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.admins where id=auth.uid() and enabled and not must_change) $$;
create or replace function public.my_role() returns text language sql stable security definer set search_path='' as $$ select role from public.admins where id=auth.uid() and enabled $$;
revoke all on public.admins,public.setup_lock,public.admin_audit from anon,authenticated;
revoke execute on function public.my_role() from public,anon;
grant execute on function public.my_role() to authenticated;

grant usage on schema public to anon, authenticated;
grant select on public.events,public.notices,public.settings to anon,authenticated;
grant insert on public.registrations to anon,authenticated;
grant select,update,delete on public.registrations to authenticated;
grant insert,update,delete on public.events,public.notices,public.settings to authenticated;
