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
  created_at timestamptz default now()
);

alter table places enable row level security;

create policy "public read" on places
  for select using (true);

create policy "public insert" on places
  for insert with check (true);

create policy "public update" on places
  for update using (true);

-- Run this in the Supabase dashboard SQL editor.
-- Then create a Storage bucket named "photos" and make it public
-- (Storage -> New bucket -> name "photos" -> toggle Public).
