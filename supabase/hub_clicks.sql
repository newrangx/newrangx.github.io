-- 뉴랑 메인 허브 · 사이트 클릭 수 (PC·모바일 합산)
-- Supabase 프로젝트 ecwrolumnuajrkqmzeds 의 SQL Editor 에서 한 번 실행하면 바로 동작합니다.
-- 실행 전에는 허브가 이 브라우저에 쌓인 클릭 수만 보여 줍니다.

create table if not exists public.hub_clicks (
  site_key text primary key,
  site_name text,
  clicks bigint not null default 0,
  pc_clicks bigint not null default 0,
  mobile_clicks bigint not null default 0,
  last_clicked timestamptz
);

alter table public.hub_clicks enable row level security;

drop policy if exists "hub_clicks read" on public.hub_clicks;
create policy "hub_clicks read" on public.hub_clicks for select using (true);

drop policy if exists "hub_clicks insert" on public.hub_clicks;
create policy "hub_clicks insert" on public.hub_clicks for insert with check (true);

drop policy if exists "hub_clicks update" on public.hub_clicks;
create policy "hub_clicks update" on public.hub_clicks for update using (true) with check (true);

grant select, insert, update on public.hub_clicks to anon;

create or replace function public.hub_click(p_key text, p_name text default null, p_device text default 'pc')
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.hub_clicks as h (site_key, site_name, clicks, pc_clicks, mobile_clicks, last_clicked)
  values (
    p_key,
    p_name,
    1,
    case when p_device = 'mobile' then 0 else 1 end,
    case when p_device = 'mobile' then 1 else 0 end,
    now()
  )
  on conflict (site_key) do update set
    site_name = coalesce(excluded.site_name, h.site_name),
    clicks = h.clicks + 1,
    pc_clicks = h.pc_clicks + case when p_device = 'mobile' then 0 else 1 end,
    mobile_clicks = h.mobile_clicks + case when p_device = 'mobile' then 1 else 0 end,
    last_clicked = now();
end;
$$;

grant execute on function public.hub_click(text, text, text) to anon;
