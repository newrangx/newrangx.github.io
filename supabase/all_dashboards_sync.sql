-- ============================================================================
-- 뉴랑 대시보드 통합 동기화 SQL — Supabase에서 1회만 실행
-- 프로젝트: ecwrolumnuajrkqmzeds  →  좌측 [SQL Editor] → 아래 전체를 붙여넣고 RUN
-- 여러 번 실행해도 안전합니다(이미 있는 표·정책은 건너뜀).
-- 만드는 것:
--   1) dashboard_state  … 모든 대시보드 공용 상태(담기·건너뛰기·체크·북마크·순서 등)
--   2) hub_clicks       … 메인 허브 카드 클릭 수(PC·모바일 합산)
--   3) qc_state         … 글반장 문장 큐레이터 담기·건너뛰기
--   4) job_feedback     … 취업 대시보드 마감·스킵 (이미 있으면 그대로 둠)
-- ============================================================================

-- ── 1. 공용 상태 테이블 ─────────────────────────────────────────────────────
create table if not exists public.dashboard_state (
  app        text        not null,                       -- 대시보드 이름 (hub, insight, bookmark …)
  key        text        not null,                       -- 상태 이름 (flags, order, state …)
  value      jsonb       not null default '{}'::jsonb,    -- 값
  updated_at timestamptz not null default now(),
  primary key (app, key)
);

create index if not exists dashboard_state_app_idx on public.dashboard_state (app);

-- updated_at 은 항상 서버 시각으로 맞춘다(폰·PC 시계 차이를 무시하기 위해)
create or replace function public.dashboard_state_touch()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists dashboard_state_touch on public.dashboard_state;
create trigger dashboard_state_touch
  before insert or update on public.dashboard_state
  for each row execute function public.dashboard_state_touch();

alter table public.dashboard_state enable row level security;

drop policy if exists dashboard_state_read   on public.dashboard_state;
drop policy if exists dashboard_state_insert on public.dashboard_state;
drop policy if exists dashboard_state_update on public.dashboard_state;
drop policy if exists dashboard_state_delete on public.dashboard_state;

create policy dashboard_state_read   on public.dashboard_state for select using (true);
create policy dashboard_state_insert on public.dashboard_state for insert with check (true);
create policy dashboard_state_update on public.dashboard_state for update using (true) with check (true);
create policy dashboard_state_delete on public.dashboard_state for delete using (true);

grant select, insert, update, delete on public.dashboard_state to anon;

-- ── 2. 메인 허브 클릭 수 ────────────────────────────────────────────────────
create table if not exists public.hub_clicks (
  site_key      text primary key,
  site_name     text,
  clicks        bigint not null default 0,
  pc_clicks     bigint not null default 0,
  mobile_clicks bigint not null default 0,
  last_clicked  timestamptz
);

alter table public.hub_clicks enable row level security;

drop policy if exists "hub_clicks read"   on public.hub_clicks;
drop policy if exists "hub_clicks insert" on public.hub_clicks;
drop policy if exists "hub_clicks update" on public.hub_clicks;

create policy "hub_clicks read"   on public.hub_clicks for select using (true);
create policy "hub_clicks insert" on public.hub_clicks for insert with check (true);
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
    site_name     = coalesce(excluded.site_name, h.site_name),
    clicks        = h.clicks + 1,
    pc_clicks     = h.pc_clicks + case when p_device = 'mobile' then 0 else 1 end,
    mobile_clicks = h.mobile_clicks + case when p_device = 'mobile' then 1 else 0 end,
    last_clicked  = now();
end;
$$;

grant execute on function public.hub_click(text, text, text) to anon;

-- ── 3. 글반장 문장 큐레이터 담기·건너뛰기 ──────────────────────────────────
create table if not exists public.qc_state (
  space      text        not null default 'newrang',
  kind       text        not null,       -- 'skipped' | 'selected' | 'notion' | 'set'
  item_id    text        not null,
  updated_at timestamptz not null default now(),
  primary key (space, kind, item_id)
);

alter table public.qc_state enable row level security;

drop policy if exists "qc_state read"   on public.qc_state;
drop policy if exists "qc_state write"  on public.qc_state;
drop policy if exists "qc_state update" on public.qc_state;
drop policy if exists "qc_state delete" on public.qc_state;

create policy "qc_state read"   on public.qc_state for select using (true);
create policy "qc_state write"  on public.qc_state for insert with check (true);
create policy "qc_state update" on public.qc_state for update using (true) with check (true);
create policy "qc_state delete" on public.qc_state for delete using (true);

grant select, insert, update, delete on public.qc_state to anon;

-- ── 4. 취업 대시보드 마감·스킵 (이미 만들어 둔 표는 그대로 둔다) ────────────
create table if not exists public.job_feedback (
  id         bigint generated by default as identity primary key,
  job_id     text        not null,
  co         text,
  title      text,
  action     text        not null default 'skip' check (action in ('skip', 'closed')),
  reason     text,
  note       text,
  created_at timestamptz not null default now()
);

create unique index if not exists job_feedback_job_id_key on public.job_feedback (job_id);
create index if not exists job_feedback_created_at_idx on public.job_feedback (created_at desc);

alter table public.job_feedback enable row level security;

drop policy if exists job_feedback_read   on public.job_feedback;
drop policy if exists job_feedback_insert on public.job_feedback;
drop policy if exists job_feedback_update on public.job_feedback;
drop policy if exists job_feedback_delete on public.job_feedback;

create policy job_feedback_read   on public.job_feedback for select using (true);
create policy job_feedback_insert on public.job_feedback for insert with check (true);
create policy job_feedback_update on public.job_feedback for update using (true) with check (true);
create policy job_feedback_delete on public.job_feedback for delete using (true);

grant select, insert, update, delete on public.job_feedback to anon;
grant usage, select on all sequences in schema public to anon;

-- ── 5. 실시간 구독(선택) — 대시보드가 바로 push를 받을 수 있게 등록 ─────────
do $$
begin
  alter publication supabase_realtime add table public.dashboard_state;
exception
  when others then null;   -- 이미 등록돼 있거나 realtime이 꺼져 있으면 그냥 넘어간다
end;
$$;

-- ── 6. 확인 ────────────────────────────────────────────────────────────────
select 'dashboard_state' as table_name, count(*) as rows from public.dashboard_state
union all select 'hub_clicks', count(*) from public.hub_clicks
union all select 'qc_state', count(*) from public.qc_state
union all select 'job_feedback', count(*) from public.job_feedback;
