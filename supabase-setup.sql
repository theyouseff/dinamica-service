-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 40),
  device text check (device is null or char_length(device) <= 60),
  rating int not null check (rating between 1 and 5),
  text text not null check (char_length(text) between 1 and 600)
);

alter table public.reviews enable row level security;

-- anyone can read and add reviews; nobody can edit or delete through the public key
create policy "reviews are public to read" on public.reviews for select to anon using (true);
create policy "anyone can add a review"   on public.reviews for insert to anon with check (true);

-- the project was created with "Grant API access to new tables automatically" off, so grant it explicitly
grant usage on schema public to anon;
grant select, insert on public.reviews to anon;
