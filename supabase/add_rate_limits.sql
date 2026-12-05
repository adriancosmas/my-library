-- Fixed-window rate limits for the public API routes (/api/click, /api/submit, /api/feedback).
-- Run once in the Supabase SQL editor. Until it runs, the API routes allow every request (fail open).
-- Keys are salted hashes made by the API route: no IP address is stored.

create table if not exists public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 1,
  primary key (key, window_start)
);

-- RLS on with no policies: anon cannot read or write rows directly.
alter table public.rate_limits enable row level security;

-- Counts one hit for p_key in the current window and returns true while the count is within p_limit.
-- About 1 call in 100 also deletes windows older than a day, so the table stays small without a cron job.
create or replace function public.rate_limit_hit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
begin
  insert into public.rate_limits (key, window_start)
  values (left(p_key, 100), v_window)
  on conflict (key, window_start) do update set hits = public.rate_limits.hits + 1
  returning hits into v_hits;

  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_limit;
end;
$$;

revoke all on function public.rate_limit_hit(text, integer, integer) from public;
grant execute on function public.rate_limit_hit(text, integer, integer) to anon, authenticated;
