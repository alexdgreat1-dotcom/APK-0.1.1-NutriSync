-- Per-user, per-minute rate limiting for the ai-proxy Edge Function.
-- Fixed-window counter: one row per (user, minute-bucket). No cron cleanup yet —
-- rows are tiny and cheap; add a periodic delete later if the table grows large.

create table if not exists public.ai_proxy_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  window_start timestamptz not null,
  request_count int not null default 1,
  primary key (user_id, window_start)
);

alter table public.ai_proxy_usage enable row level security;

-- Only the owning user (via their own JWT, inside the Edge Function) can read/write their own counter.
create policy "Users can manage their own ai-proxy usage window"
  on public.ai_proxy_usage for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
