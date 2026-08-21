create table places (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  lat double precision not null,
  lng double precision not null,
  rating int not null default 5,
  notes text default '',
  visited_date date default current_date,
  is_favorite boolean default false,
  food_photo_url text,
  selfie_photo_url text,
  photo_urls text[] default '{}',
  created_at timestamptz default now()
);

-- If the table already exists (i.e. you're not running this from scratch),
-- run this instead to add the new column:
-- alter table places add column if not exists photo_urls text[] default '{}';

alter table places enable row level security;

create policy "public read" on places
  for select using (true);

create policy "public insert" on places
  for insert with check (true);

create policy "public update" on places
  for update using (true);

create policy "public delete" on places
  for delete using (true);

create policy "public upload to photos"
  on storage.objects for insert
  to public
  with check (bucket_id = 'photos');

create policy "public read photos"
  on storage.objects for select
  to public
  using (bucket_id = 'photos');

-- Run this in the Supabase dashboard SQL editor.
-- Then create a Storage bucket named "photos" and make it public
-- (Storage -> New bucket -> name "photos" -> toggle Public).
