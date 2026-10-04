-- Integration test for a LOCAL / disposable Supabase database after migration.
-- Never use application service keys in the browser. All test data rolls back.
begin;
insert into auth.users(id) values
 ('00000000-0000-0000-0000-000000000001'),
 ('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
select public.sync_bench_records('[{"kind":"note","key":"crossmatch","value":"A private note","deleted":false,"updated_ms":100,"device":"test"}]','00000000-0000-0000-0000-000000000001');
select public.sync_bench_records('[{"kind":"note","key":"crossmatch","value":"stale","deleted":false,"updated_ms":50,"device":"test"}]','00000000-0000-0000-0000-000000000001');
do $$ begin
 if (select value #>> '{}' from public.bench_records where key='crossmatch') <> 'A private note' then raise exception 'LWW failed'; end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$ begin
 if exists(select 1 from public.bench_records) then raise exception 'RLS leaked another user'; end if;
 begin
  perform public.sync_bench_records('[]','00000000-0000-0000-0000-000000000001');
  raise exception 'Account switch guard failed';
 exception when raise_exception then
  if sqlerrm <> 'Authentication required' then raise; end if;
 end;
 begin
  perform public.delete_own_bench_account('00000000-0000-0000-0000-000000000001');
  raise exception 'Deletion guard failed';
 exception when raise_exception then
  if sqlerrm <> 'Authentication required' then raise; end if;
 end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
select public.delete_own_bench_account('00000000-0000-0000-0000-000000000001');
reset role;
do $$ begin
 if exists(select 1 from public.bench_records where user_id='00000000-0000-0000-0000-000000000001') then raise exception 'Deletion cascade failed'; end if;
end $$;
rollback;
