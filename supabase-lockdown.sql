-- Run in the Supabase SQL Editor AFTER the new code is deployed.
begin;
drop policy if exists "Enable insert for all users" on public.blog_post;
drop policy if exists "Enable update for all users" on public.blog_post;
drop policy if exists "Enable delete for all users" on public.blog_post;
drop policy if exists "Enable insert for all users" on public.links;
drop policy if exists "Enable update for all users" on public.links;
drop policy if exists "Enable delete for all users" on public.links;
drop policy if exists "Enable insert for all users" on public.gallery;
drop policy if exists "Enable update for all users" on public.gallery;
drop policy if exists "Enable delete for all users" on public.gallery;
drop policy if exists "Allow PDF uploads to blog-pdfs" on storage.objects;
commit;

-- Then check what is left. Expect only SELECT rows. Any INSERT, UPDATE, DELETE
-- or ALL row (often added through the dashboard for image buckets) needs removing.
select schemaname, tablename, policyname, cmd, roles
from pg_policies
where schemaname in ('public', 'storage')
order by schemaname, tablename, cmd;
