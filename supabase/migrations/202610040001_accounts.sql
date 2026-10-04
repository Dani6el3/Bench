-- Run once in your Supabase project. No service-role key is used by the web app.
create table public.bench_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 value jsonb not null check (jsonb_typeof(value) = 'object'),
 updated_ms bigint not null check (updated_ms >= 0), device text not null check (length(device) <= 100)
);
create table public.bench_records (
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check (kind in ('bookmark','card','session','note','setup','viewed','reviewed','setting','archive')),
 key text not null check(length(key) <= 240), value jsonb,
 deleted boolean not null default false,
 updated_ms bigint not null check (updated_ms >= 0), device text not null check (length(device) <= 100),
 primary key (user_id,kind,key)
);
alter table public.bench_profiles enable row level security;
alter table public.bench_records enable row level security;
create policy "Own profile only" on public.bench_profiles for all to authenticated
 using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own learning records only" on public.bench_records for all to authenticated
 using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.bench_profiles, public.bench_records from anon;
-- Mutations use the conflict-aware RPC, not unconditional client upserts.
revoke all on public.bench_profiles, public.bench_records from authenticated;
grant select on public.bench_profiles, public.bench_records to authenticated;

create or replace function public.sync_bench_records(items jsonb, expected_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare item jsonb; owner_id uuid := auth.uid();
begin
 if owner_id is null or owner_id is distinct from expected_user or not exists(select 1 from auth.users where id=owner_id) then raise exception 'Authentication required'; end if;
 if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 100 then raise exception 'Invalid batch'; end if;
 for item in select * from jsonb_array_elements(items) loop
  if octet_length(item::text) > 1048576 then raise exception 'Record too large'; end if;
  if item->>'kind' = 'profile' then
   insert into public.bench_profiles(user_id,value,updated_ms,device)
   values(owner_id,item->'value',(item->>'updated_ms')::bigint,item->>'device')
   on conflict (user_id) do update set value=excluded.value, updated_ms=excluded.updated_ms, device=excluded.device
   where (excluded.updated_ms,excluded.device) > (bench_profiles.updated_ms,bench_profiles.device);
  else
   insert into public.bench_records(user_id,kind,key,value,deleted,updated_ms,device)
   values(owner_id,item->>'kind',item->>'key',item->'value',(item->>'deleted')::boolean,(item->>'updated_ms')::bigint,item->>'device')
   on conflict(user_id,kind,key) do update set value=excluded.value,deleted=excluded.deleted,updated_ms=excluded.updated_ms,device=excluded.device
   where (excluded.updated_ms,excluded.device) > (bench_records.updated_ms,bench_records.device);
  end if;
 end loop;
end; $$;
revoke all on function public.sync_bench_records(jsonb,uuid) from public, anon;
grant execute on function public.sync_bench_records(jsonb,uuid) to authenticated;

-- Narrow self-deletion RPC: UID comes only from the verified JWT, never an argument.
-- FK cascades remove profiles, records and Supabase auth sessions.
create or replace function public.delete_own_bench_account(expected_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare owner_id uuid := auth.uid();
begin
 if owner_id is null or owner_id is distinct from expected_user then raise exception 'Authentication required'; end if;
 delete from auth.users where id=owner_id;
end; $$;
revoke all on function public.delete_own_bench_account(uuid) from public, anon;
grant execute on function public.delete_own_bench_account(uuid) to authenticated;
