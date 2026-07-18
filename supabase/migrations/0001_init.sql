-- Mirrors the UserProfile shape from types.ts.
-- Row Level Security: a user can only read/write their own profile row.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null default '',
  age int,
  gender text,
  weight numeric,
  height numeric,
  body_fat_percentage numeric,
  muscle_mass numeric,
  water_percentage numeric,
  bmi numeric,
  language text not null default 'en',
  activity_level text,
  disciplines text[] not null default '{}',
  custom_discipline text,
  goal text,
  bmr numeric,
  tdee numeric,
  daily_calorie_goal numeric,
  macros jsonb,
  avatar_id text not null default 'default',
  custom_avatar_url text,
  target_weight numeric,
  hydration_goal numeric,
  current_stress_level numeric,
  units jsonb,
  notifications jsonb,
  security jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-provision an empty profile row whenever a new user signs up via Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
