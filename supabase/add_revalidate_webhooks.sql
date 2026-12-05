-- Refresh the website's cached pages whenever directory content changes.
-- Run once in the Supabase SQL editor AFTER replacing both placeholders below:
--   REPLACE_WITH_SITE_URL           your site, e.g. https://mydir.tancosmas.com (no trailing slash)
--   REPLACE_WITH_REVALIDATE_SECRET  the same value as the REVALIDATE_SECRET env var on Vercel
-- Do not commit this file with the real secret filled in.

create extension if not exists pg_net;

create or replace function public.notify_revalidate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Asynchronous: the insert/update finishes without waiting for the website.
  perform net.http_post(
    url := 'https://mydir.tancosmas.com/api/revalidate',
    headers := jsonb_build_object(
      'Authorization', 'Bearer REPLACE_WITH_REVALIDATE_SECRET',
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  );
  return null;
end;
$$;

revoke all on function public.notify_revalidate() from public;

-- One call per statement (not per row), so a bulk edit triggers one refresh.
do $$
declare
  t text;
begin
  foreach t in array array[
    'libraries', 'library_tags', 'tags',
    'collections', 'collection_items',
    'highlights', 'highlight_items',
    'github_repos', 'website_inspirations'
  ] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists revalidate_site on public.%I', t);
      execute format(
        'create trigger revalidate_site after insert or update or delete on public.%I
         for each statement execute function public.notify_revalidate()', t);
    end if;
  end loop;
end;
$$;
