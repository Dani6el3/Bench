-- Private files; never add public read access or expose a service key.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('bench-personal','bench-personal',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,file_size_limit=5242880,allowed_mime_types=excluded.allowed_mime_types;
create policy "Read own bench photos" on storage.objects for select to authenticated
using(bucket_id='bench-personal' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Upload own bench photos" on storage.objects for insert to authenticated
with check(bucket_id='bench-personal' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Delete own bench photos" on storage.objects for delete to authenticated
using(bucket_id='bench-personal' and (storage.foldername(name))[1]=(select auth.uid())::text);
-- Files use immutable UUID names. No update policy is required.
