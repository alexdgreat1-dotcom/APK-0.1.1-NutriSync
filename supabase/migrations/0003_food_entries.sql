-- Logged food/drink items. One row per entry; daily/weekly/monthly aggregates are computed by
-- summing over this table rather than maintaining a separate denormalized stats table.
-- Row Level Security: a user can only read/write their own entries.

create table if not exists public.food_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  calories numeric not null default 0,
  protein numeric not null default 0,
  carbs numeric not null default 0,
  fats numeric not null default 0,
  portion text,
  volume_ml numeric,
  is_beverage boolean not null default false,
  source text not null check (source in ('manual', 'ai_text', 'ai_photo')),
  logged_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists food_entries_user_logged_idx on public.food_entries (user_id, logged_at desc);

alter table public.food_entries enable row level security;

create policy "Users can view their own food entries"
  on public.food_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert their own food entries"
  on public.food_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own food entries"
  on public.food_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own food entries"
  on public.food_entries for delete
  using (auth.uid() = user_id);
