create table public.bench_assessments (
 id uuid primary key, learner_id uuid not null references auth.users(id) on delete cascade,
 assessor_id uuid references auth.users(id) on delete set null,
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object'),
 status text not null default 'pending' check(status in ('pending','confirmed','reassessment')),
 assessor_name text,qualification text,review_note text,signed_at timestamptz,
 created_at timestamptz not null default now(),check(learner_id<>assessor_id)
);
alter table public.bench_assessments enable row level security;
create policy "Assessment participants only" on public.bench_assessments for select to authenticated
using((select auth.uid())=learner_id or (select auth.uid())=assessor_id);
revoke all on public.bench_assessments from anon,authenticated;
grant select on public.bench_assessments to authenticated;
create function public.submit_bench_assessment(entry jsonb,expected_user uuid) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); field text; reviewer uuid:=nullif(entry->>'assessor','')::uuid;
begin
 if uid is null or uid is distinct from expected_user or reviewer is null or uid=reviewer then raise exception 'Separate assessor account required'; end if;
 if entry->>'type' is distinct from 'competency' or coalesce(entry->>'level','') not in ('observed','assisted','supervised','independent') or octet_length(entry::text)>20000 then raise exception 'Invalid assessment'; end if;
 if jsonb_typeof(entry->'safetyConcern') is distinct from 'boolean' or coalesce(entry->>'date','') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Invalid observation'; end if;
 foreach field in array array['device','setting','observations','failures','feedback','nextAction','authorisation','bench','procedure','version'] loop
  if jsonb_typeof(entry->field) is distinct from 'string' or length(trim(coalesce(entry->>field,'')))=0 then raise exception 'Missing observation field'; end if;
 end loop;
 insert into public.bench_assessments(id,learner_id,assessor_id,snapshot)
 values((entry->>'id')::uuid,uid,reviewer,entry) on conflict(id) do nothing;
 -- Original observation is immutable. Reassessment requires a new observation.
end; $$;
create function public.review_bench_assessment(assessment_id uuid,decision text,reviewer_name text,reviewer_qualification text,feedback text,expected_user uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or auth.uid() is distinct from expected_user or coalesce(decision,'') not in ('confirmed','reassessment') or length(trim(coalesce(reviewer_name,'')))<2 or length(trim(coalesce(reviewer_qualification,'')))<2 or length(feedback)>3000 then raise exception 'Invalid review'; end if;
 update public.bench_assessments set status=decision,assessor_name=left(reviewer_name,160),qualification=left(reviewer_qualification,160),review_note=feedback,signed_at=now()
 where id=assessment_id and assessor_id=auth.uid() and learner_id<>auth.uid() and status='pending'
 and (decision<>'confirmed' or snapshot->>'safetyConcern'='false');
 if not found then raise exception 'Review unavailable or safety concern requires reassessment'; end if;
end; $$;
revoke all on function public.submit_bench_assessment(jsonb,uuid) from public,anon;
revoke all on function public.review_bench_assessment(uuid,text,text,text,text,uuid) from public,anon;
grant execute on function public.submit_bench_assessment(jsonb,uuid) to authenticated;
grant execute on function public.review_bench_assessment(uuid,text,text,text,text,uuid) to authenticated;
