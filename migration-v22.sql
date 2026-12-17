begin;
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

commit;
