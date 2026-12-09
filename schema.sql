create table public.artworks(id uuid primary key default gen_random_uuid(), uploader uuid not null references auth.users(id), title text not null, fandom text not null, characters text[] not null, group_name text, artist text, source text, image_url text not null, hash text not null unique, created_at timestamptz default now());
alter table public.artworks enable row level security;
create policy "Public artwork" on public.artworks for select using (true);
create policy "Members upload" on public.artworks for insert to authenticated with check (auth.uid()=uploader);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('artwork','artwork',true,10485760,array['image/png','image/jpeg','image/webp','image/gif']);
create policy "Public images" on storage.objects for select using(bucket_id='artwork');
create policy "Member images" on storage.objects for insert to authenticated with check(bucket_id='artwork' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Member cleanup" on storage.objects for delete to authenticated using(bucket_id='artwork' and (storage.foldername(name))[1]=auth.uid()::text);