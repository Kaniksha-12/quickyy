-- quickyy schema: guides, their steps, and the private details block.
-- Paste this whole file into the Supabase SQL Editor and press Run.
-- Safe to run more than once.

-- 1. One row per guide.
create table if not exists public.guides (
  id          text primary key,
  owner       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       jsonb not null default '{}'::jsonb,
  languages   text[] not null default array['hi','en']::text[],
  published   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 2. The steps inside a guide, in the order they are shown.
create table if not exists public.guide_steps (
  guide_id    text not null references public.guides (id) on delete cascade,
  id          text not null,
  position    integer not null default 0,
  type        text not null default 'tap' check (type in ('tap','type')),
  title       jsonb not null default '{}'::jsonb,
  instruction jsonb not null default '{}'::jsonb,
  spoken      jsonb not null default '{}'::jsonb,
  audio       jsonb not null default '{}'::jsonb,
  image       text not null,
  detail_key  text,
  value       text,
  target      jsonb,
  primary key (guide_id, id)
);

-- Where the ring points on the screenshot, in percent of the image. NULL means
-- nobody marked a spot, and then the app draws no ring at all.
alter table public.guide_steps add column if not exists target jsonb;
alter table public.guide_steps alter column target drop default;
alter table public.guide_steps alter column target drop not null;

-- 3. The details block: name, date of birth, address and the labelled slots.
create table if not exists public.guide_details (
  guide_id  text not null references public.guides (id) on delete cascade,
  key       text not null,
  label     text not null default '',
  value     text not null default '',
  position  integer not null default 0,
  primary key (guide_id, key)
);

-- Indexes for the queries the app actually makes.
create index if not exists guides_owner_updated_idx on public.guides (owner, updated_at desc);
create index if not exists guides_published_idx on public.guides (updated_at desc) where published;
create index if not exists guide_steps_order_idx on public.guide_steps (guide_id, position);
create index if not exists guide_details_order_idx on public.guide_details (guide_id, position);

-- Keep updated_at honest.
create or replace function public.quickyy_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists guides_touch_updated_at on public.guides;
create trigger guides_touch_updated_at
  before update on public.guides
  for each row execute function public.quickyy_touch_updated_at();

-- Row level security on, for every table.
alter table public.guides enable row level security;
alter table public.guide_steps enable row level security;
alter table public.guide_details enable row level security;

-- guides: the owner can do anything with their own.
drop policy if exists "guides: owner reads" on public.guides;
create policy "guides: owner reads" on public.guides
  for select to authenticated using (owner = auth.uid());

drop policy if exists "guides: owner creates" on public.guides;
create policy "guides: owner creates" on public.guides
  for insert to authenticated with check (owner = auth.uid());

drop policy if exists "guides: owner updates" on public.guides;
create policy "guides: owner updates" on public.guides
  for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());

drop policy if exists "guides: owner deletes" on public.guides;
create policy "guides: owner deletes" on public.guides
  for delete to authenticated using (owner = auth.uid());

-- guides: anyone, signed in or not, can read a guide marked published.
drop policy if exists "guides: anyone reads published" on public.guides;
create policy "guides: anyone reads published" on public.guides
  for select to anon, authenticated using (published = true);

-- guide_steps: the owner writes steps of their own guides.
drop policy if exists "steps: owner reads" on public.guide_steps;
create policy "steps: owner reads" on public.guide_steps
  for select to authenticated
  using (exists (select 1 from public.guides g where g.id = guide_id and g.owner = auth.uid()));

drop policy if exists "steps: owner creates" on public.guide_steps;
create policy "steps: owner creates" on public.guide_steps
  for insert to authenticated
  with check (exists (select 1 from public.guides g where g.id = guide_id and g.owner = auth.uid()));

drop policy if exists "steps: owner updates" on public.guide_steps;
create policy "steps: owner updates" on public.guide_steps
  for update to authenticated
  using (exists (select 1 from public.guides g where g.id = guide_id and g.owner = auth.uid()))
  with check (exists (select 1 from public.guides g where g.id = guide_id and g.owner = auth.uid()));

drop policy if exists "steps: owner deletes" on public.guide_steps;
create policy "steps: owner deletes" on public.guide_steps
  for delete to authenticated
  using (exists (select 1 from public.guides g where g.id = guide_id and g.owner = auth.uid()));

-- guide_steps: steps of a published guide are readable by anyone.
drop policy if exists "steps: anyone reads published" on public.guide_steps;
create policy "steps: anyone reads published" on public.guide_steps
  for select to anon, authenticated
  using (exists (select 1 from public.guides g where g.id = guide_id and g.published));

-- guide_details: the owner only. Name, date of birth and address never leave
-- the owner's account, not even when the guide itself is published.
drop policy if exists "details: owner reads" on public.guide_details;
create policy "details: owner reads" on public.guide_details
  for select to authenticated
  using (exists (select 1 from public.guides g where g.id = guide_id and g.owner = auth.uid()));

drop policy if exists "details: owner creates" on public.guide_details;
create policy "details: owner creates" on public.guide_details
  for insert to authenticated
  with check (exists (select 1 from public.guides g where g.id = guide_id and g.owner = auth.uid()));

drop policy if exists "details: owner updates" on public.guide_details;
create policy "details: owner updates" on public.guide_details
  for update to authenticated
  using (exists (select 1 from public.guides g where g.id = guide_id and g.owner = auth.uid()))
  with check (exists (select 1 from public.guides g where g.id = guide_id and g.owner = auth.uid()));

drop policy if exists "details: owner deletes" on public.guide_details;
create policy "details: owner deletes" on public.guide_details
  for delete to authenticated
  using (exists (select 1 from public.guides g where g.id = guide_id and g.owner = auth.uid()));


-- 4. Screenshots over 2 MB live in a storage bucket, not inside the step row.
--    Every object sits under its owner's id, so each policy is one line.
insert into storage.buckets (id, name, public, file_size_limit)
values ('quickyy-screens', 'quickyy-screens', false, 10485760)
on conflict (id) do nothing;

drop policy if exists "screens: owner reads" on storage.objects;
create policy "screens: owner reads" on storage.objects
  for select to authenticated
  using (bucket_id = 'quickyy-screens' and split_part(name, '/', 1) = auth.uid()::text);

drop policy if exists "screens: owner writes" on storage.objects;
create policy "screens: owner writes" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'quickyy-screens' and split_part(name, '/', 1) = auth.uid()::text);

drop policy if exists "screens: owner updates" on storage.objects;
create policy "screens: owner updates" on storage.objects
  for update to authenticated
  using (bucket_id = 'quickyy-screens' and split_part(name, '/', 1) = auth.uid()::text)
  with check (bucket_id = 'quickyy-screens' and split_part(name, '/', 1) = auth.uid()::text);

drop policy if exists "screens: owner deletes" on storage.objects;
create policy "screens: owner deletes" on storage.objects
  for delete to authenticated
  using (bucket_id = 'quickyy-screens' and split_part(name, '/', 1) = auth.uid()::text);

-- A shared guide shows its screenshots to whoever opens it, exactly while it is
-- published: the second folder in the path is the guide id. Unpublish a guide
-- and its pictures close with it.
drop policy if exists "screens: readers of a published guide" on storage.objects;
create policy "screens: readers of a published guide" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'quickyy-screens'
    and exists (
      select 1
      from public.guides g
      where g.published
        and g.id = split_part(storage.objects.name, '/', 2)
    )
  );
