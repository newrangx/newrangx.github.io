/* 뉴랑 메인 허브 · hub.js · v20 (AI 협업 현황 카드 설명을 확정본에 맞게 갱신) */
(() => {
  'use strict';

  const KEY = 'newrang-hub-v1';
  const DEFAULT_TITLE = '뉴랑 메인 허브';

  /* 허브에서 내린 사이트 — 저장본이 남아 있어도 다시 붙이지 않고, 보이지도 않는다. */
  const RETIRED = [
    'https://newrangx.github.io/pickle-work-board/',
    'https://newrangx.github.io/banjang/',
    'https://newrangx.github.io/projects/sns-ai-benchmark-board/',
    'https://newrangx.github.io/sns-ai-benchmark-board/'
  ];
  /* 이름이 바뀐 사이트 — 저장본의 옛 이름만 새 이름으로 바꾼다(사용자가 직접 고친 이름은 둔다). */
  const RENAMED = [
    { url: 'https://newrangx.github.io/ops-dashboard/', from: '업무 대시보드', to: '매출 현황' }
  ];
  /* 설명이 바뀐 사이트 — 저장본의 옛 기본 설명만 새 설명으로 바꾼다(사용자가 직접 쓴 설명은 둔다). */
  const DESC_UPDATES = [
    { url: 'https://newrangx.github.io/insight-hub/',
      from: 'AI·디자인·마케팅·국내 소식을 주제별로 모아 읽기',
      to: 'AI·디자인·마케팅·국내 소식 + 벤치마킹 인사이트 20건' },
    { url: 'https://newrangx.github.io/ai-collab-dashboard/',
      from: '피클·제미나이·뮤즈 3안 비교 · 협업 진행·PM·전파',
      to: '협업 진행·PM·전파·이어하기 · 가로 진행바' }
  ];

  const DEFAULT_SITES = [
    {
      id: 'ops',
      name: '매출 현황',
      url: 'https://newrangx.github.io/ops-dashboard/',
      desc: '5채널 매출 장부 · 구글 시트 동기화 · 100일 실행',
      locked: true
    },
    {
      id: 'marketinsight',
      name: '뉴랑마켓 인사이트',
      url: 'https://newrangx.github.io/newrang-market-insight/',
      desc: '제미나이·뮤즈 시장 인사이트 · 이번 주 실행 정리',
      locked: false
    },
    {
      id: 'jobagent',
      name: '취업 에이전트',
      url: 'https://newrangx.github.io/job-agent-dashboard/',
      desc: '지원·서류·면접 파이프라인과 판정까지의 부족분',
      locked: false
    },
    {
      id: 'aicollab',
      name: 'AI 협업 현황',
      url: 'https://newrangx.github.io/ai-collab-dashboard/',
      desc: '협업 진행·PM·전파·이어하기 · 가로 진행바',
      locked: false
    },
    {
      id: 'insight',
      name: '오늘의 인사이트 허브',
      url: 'https://newrangx.github.io/insight-hub/',
      desc: 'AI·디자인·마케팅·국내 소식 + 벤치마킹 인사이트 20건',
      locked: false
    },
    {
      id: 'bookmark',
      name: '북마크 보드',
      url: 'https://newrangx.github.io/bookmark-dashboard/',
      desc: '인스타·스레드·X 저장 글을 위젯 카드로 정리',
      locked: false
    },
    {
      id: 'gbhome',
      name: '글반장 소개 홈페이지',
      url: 'https://newrangx.github.io/geulbanjang-home/',
      desc: '첫 방문자용 소개 3안(제미나이·뮤즈·피클) 비교',
      locked: false
    },
    {
      id: 'routine',
      name: '100일 실행 루틴',
      url: 'https://newrangx.github.io/banjang/routine/',
      desc: '매일 3블록 체크·3줄 기록·실행률 회고',
      locked: false
    },
    {
      id: 'newr',
      name: '뉴랑 디자인',
      url: 'https://newr.kr/',
      desc: '디자인 에이전시 공식 홈페이지',
      locked: false
    },
    {
      id: 'drivehub',
      name: '구글 드라이브 대시보드',
      url: 'https://newrangx.github.io/projects/drive-hub/',
      desc: '드라이브 폴더 11곳의 용량과 백업 상태',
      locked: false
    },
    {
      id: 'quotecurator',
      name: '글반장 문장 큐레이터',
      url: 'https://newrangx.github.io/quote-curation-board/',
      desc: 'SNS·책·명언 새 문장 탐색·스킵·데이터 추출',
      locked: false
    },
    {
      id: 'aiplaybook',
      name: 'AI 활용법 & GitHub 추천',
      url: 'https://newrangx.github.io/ai-playbook-hub/',
      desc: 'SNS 사례 14건·GitHub 레포 19건 큐레이션',
      locked: false
    },
    {
      id: 'newrredesign',
      name: '뉴랑 디자인 홈페이지 3안',
      url: 'https://newrangx.github.io/newr-redesign/',
      desc: '탈-AI 리디자인 — Editorial · Swiss · Quiet Luxury 비교',
      locked: false
    },
    {
      id: 'math4',
      name: '초4 수학 놀이터',
      url: 'https://newrangx.github.io/math4/',
      desc: '3·4·5학년 수학 놀이 · 각도기·도형·분수 개념 체험',
      locked: false
    }
  ];

  /* ---------- state ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function defaultState() {
    return { v: 1, title: DEFAULT_TITLE, sites: clone(DEFAULT_SITES), removed: [] };
  }

  function load() {
    let s;
    try {
      const raw = localStorage.getItem(KEY);
      s = raw ? JSON.parse(raw) : null;
    } catch (e) {
      s = null;
    }
    if (!s || !Array.isArray(s.sites)) return defaultState();

    s.title = typeof s.title === 'string' && s.title.trim() ? s.title : DEFAULT_TITLE;
    s.removed = Array.isArray(s.removed) ? s.removed : [];
    s.sites = s.sites.filter((x) => x && x.name && x.url).map((x) => ({
      id: x.id || uid(),
      name: String(x.name),
      url: String(x.url),
      desc: String(x.desc || ''),
      locked: !!x.locked,
      hidden: !!x.hidden,
      custom: !!x.custom
    }));

    // 허브에서 내린 사이트는 저장본에서도 걸러낸다.
    s.sites = s.sites.filter((x) => !RETIRED.includes(x.url));
    RENAMED.forEach((r) => {
      s.sites.forEach((x) => { if (x.url === r.url && x.name === r.from) x.name = r.to; });
    });
    DESC_UPDATES.forEach((d) => {
      s.sites.forEach((x) => { if (x.url === d.url && x.desc === d.from) x.desc = d.to; });
    });

    // 새 기본 사이트가 생기면 기존 저장본에도 이어 붙인다. 사용자가 지운 것은 되살리지 않는다.
    const known = new Set(s.sites.map((x) => x.url));
    DEFAULT_SITES.forEach((d) => {
      if (!known.has(d.url) && !s.removed.includes(d.url)) s.sites.push(clone(d));
    });
    return s;
  }

  let state = load();
  let hubSync = null;

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      toast('저장 공간이 부족합니다. 관리에서 사이트를 정리해 주세요.');
    }
    pushLayout();
  }

  /* ---------- 폰·PC 동기화 (카드 순서·숨김·이름·제목) ---------- */
  const SYNC_APP = 'hub';
  const SYNC_TS = 'newrang-hub-v1-synced-at';

  function syncedAt() {
    try { return localStorage.getItem(SYNC_TS) || ''; } catch (e) { return ''; }
  }
  function setSyncedAt(v) {
    if (!v) return;
    try { localStorage.setItem(SYNC_TS, v); } catch (e) {}
  }
  function layoutDoc(s) {
    return { title: s.title, sites: s.sites, removed: s.removed };
  }

  function pushLayout() {
    if (!hubSync || hubSync.status() !== 'on') return;
    hubSync.put('layout', layoutDoc(state)).then((row) => {
      if (row && row.updated_at) setSyncedAt(row.updated_at);
    });
  }

  function applyLayout(doc) {
    if (!doc || !Array.isArray(doc.sites)) return false;
    try { localStorage.setItem(KEY, JSON.stringify(doc)); } catch (e) { return false; }
    state = load();
    applyTitle();
    render();
    if (manageDlg && manageDlg.open) renderManager();
    return true;
  }

  function initSync() {
    if (!window.DSync) return;
    hubSync = DSync.open(SYNC_APP);
    hubSync.on((key, value) => {
      if (key !== 'layout') return;
      const at = hubSync.at('layout') || '';
      if (DSync.sameJSON(value, layoutDoc(state))) { setSyncedAt(at); return; }
      if (at && at > syncedAt()) {
        if (applyLayout(value)) { setSyncedAt(at); toast('다른 기기의 카드 순서로 맞췄습니다'); }
      } else {
        pushLayout();
      }
    });
    hubSync.start().then((ok) => {
      if (ok && hubSync.value('layout') === undefined) pushLayout();
    });
  }

  function uid() {
    return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* ---------- helpers ---------- */
  const $ = (sel) => document.querySelector(sel);

  /* ---------- 클릭 통계 (Supabase 합산 · 로컬 폴백) ---------- */
  const SB_URL = 'https://ecwrolumnuajrkqmzeds.supabase.co';
  const SB_KEY = 'sb_publishable_GWhczqZ14Jir3UytthydNg_9BBUNhCD';
  const STATS_KEY = 'newrang-hub-clicks-v1';
  const SORT_KEY = 'newrang-hub-sort';
  const IS_MOBILE = window.matchMedia('(pointer: coarse)').matches;

  /* 카드가 아닌 작은 바로가기 — 카드와 똑같이 클릭 수를 센다. */
  const EXTRA_LINKS = [
    { url: 'https://newrangx.github.io/banjang/', name: '글반장 문장 수집', tag: '바로가기' },
    { url: 'https://newrangx.github.io/banjang/admin.html', name: '글반장 관리자', tag: '바로가기' }
  ];

  let stats = {};
  try { stats = JSON.parse(localStorage.getItem(STATS_KEY) || '{}') || {}; } catch (e) { stats = {}; }
  let serverStats = null;
  let sortMode = 'custom';
  try { sortMode = localStorage.getItem(SORT_KEY) === 'freq' ? 'freq' : 'custom'; } catch (e) {}

  function saveStats() {
    try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch (e) {}
  }

  function statFor(site) {
    const local = stats[site.url] || null;
    const remote = serverStats ? serverStats[site.url] : null;
    if (remote) {
      const n = Math.max(remote.clicks || 0, local ? local.n : 0);
      return {
        n,
        pc: Math.max(remote.pc || 0, local ? local.pc : 0),
        mo: Math.max(remote.mobile || 0, local ? local.mo : 0),
        last: remote.last || (local ? local.last : 0),
        server: true
      };
    }
    return local ? { n: local.n, pc: local.pc, mo: local.mo, last: local.last, server: false } : null;
  }

  function loadStats() {
    fetch(SB_URL + '/rest/v1/hub_clicks?select=site_key,clicks,pc_clicks,mobile_clicks,last_clicked', {
      headers: { apikey: SB_KEY, Accept: 'application/json' }, cache: 'no-store'
    }).then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
      .then((rows) => {
        const map = {};
        (Array.isArray(rows) ? rows : []).forEach((r) => {
          if (r && r.site_key) map[r.site_key] = {
            clicks: Number(r.clicks) || 0,
            pc: Number(r.pc_clicks) || 0,
            mobile: Number(r.mobile_clicks) || 0,
            last: r.last_clicked || null
          };
        });
        serverStats = map;
        render();
        if (statsDlg && statsDlg.open) renderStats();
      })
      .catch(() => { /* 연동 전이거나 오프라인 — 이 기기 기록만 보여 준다 */ });
  }

  function pushClick(site) {
    if (!site || !site.url) return;
    const body = JSON.stringify({ p_key: site.url, p_name: site.name || null, p_device: IS_MOBILE ? 'mobile' : 'pc' });
    // sendBeacon 은 credentials 모드가 include 라 Supabase CORS(와일드카드)에서 막힌다. keepalive fetch 로 보낸다.
    try {
      fetch(SB_URL + '/rest/v1/rpc/hub_click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SB_KEY },
        body,
        credentials: 'omit',
        keepalive: true
      }).catch(() => {});
    } catch (e) {}
  }

  function recordClick(site) {
    if (!site || !site.url) return;
    const st = stats[site.url] || (stats[site.url] = { n: 0, pc: 0, mo: 0, last: 0 });
    st.n += 1;
    if (IS_MOBILE) st.mo += 1; else st.pc += 1;
    st.last = Date.now();
    saveStats();
    pushClick(site);
    /* 카드에는 횟수를 표시하지 않는다. 집계는 클릭 통계 창에서만 본다. */
    if (statsDlg && statsDlg.open) renderStats();
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function prettyUrl(url) {
    return String(url)
      .replace(/^https?:\/\//, '')
      .replace(/\/index\.html?$/, '/')
      .replace(/\/$/, '') || String(url);
  }

  function normalizeUrl(raw) {
    let u = String(raw).trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, '');
    try {
      const p = new URL(u);
      if (!p.hostname.includes('.')) return '';
      return p.href;
    } catch (e) {
      return '';
    }
  }

  const LOCK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
  const NEWTAB_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-8.5 8.5"/><path d="M18.5 14.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7A1.5 1.5 0 0 1 5 5.5h4.5"/></svg>';
  const GRIP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.6" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.6" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.6" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.6" fill="currentColor" stroke="none"/></svg>';

  /* ---------- render ---------- */
  let filter = { q: '' };
  let editing = false;

  function visibleSites() {
    const q = filter.q.trim().toLowerCase();
    const list = state.sites.filter((s) => {
      if (s.hidden) return false;
      if (!q) return true;
      return (s.name + ' ' + s.desc + ' ' + s.url).toLowerCase().includes(q);
    });
    if (sortMode === 'freq') {
      const order = new Map(list.map((s, i) => [s.id, i]));
      list.sort((a, b) => {
        const na = (statFor(a) || {}).n || 0;
        const nb = (statFor(b) || {}).n || 0;
        if (nb !== na) return nb - na;
        return order.get(a.id) - order.get(b.id);
      });
    }
    return list;
  }

  const LEFT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6"/><path d="m11.5 6-6 6 6 6"/></svg>';
  const RIGHT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13"/><path d="m12.5 6 6 6-6 6"/></svg>';

  function isGitHubHost(url) {
    try { return /(^|\.)github\.io$/.test(new URL(url).hostname); } catch (e) { return false; }
  }

  /* 카드 아이콘 — 대시보드 성격을 한 줄로 구분하는 단색 라인 SVG */
  const ICONS = {
    ops: '<path d="M4 19V11"/><path d="M10 19V6"/><path d="M16 19v-5"/><path d="M21 19H3"/>',
    marketinsight: '<path d="M4 17.5 9.5 12l3.5 3.5L20 8"/><path d="M15.5 8H20v4.5"/>',
    jobagent: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5"/><path d="M3.5 13h17"/>',
    insight: '<path d="M12 3.5a5.5 5.5 0 0 0-3.2 10v1.9h6.4v-1.9A5.5 5.5 0 0 0 12 3.5Z"/><path d="M10 18.8h4"/>',
    bookmark: '<path d="M6.5 4.5h11v15l-5.5-4-5.5 4z"/>',
    gbhome: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M9.5 20v-5.5h5V20"/>',
    routine: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3.5V6M16 3.5V6M3.5 9.5h17"/><path d="m9 14 2 2 4-4"/>',
    newr: '<path d="M12 3.5 4.5 8v8l7.5 4.5 7.5-4.5V8z"/><path d="M12 12v8.5"/><path d="m4.5 8 7.5 4 7.5-4"/>',
    drivehub: '<path d="M6.5 18.5h11a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.7-1.2A3.5 3.5 0 0 0 6.5 18.5Z"/>',
    quotecurator: '<path d="M4.5 6.5h15"/><path d="M4.5 11h9"/><path d="M4.5 15.5h6"/><path d="m16.5 18 4-4"/>',
    aiplaybook: '<rect x="7" y="7" width="10" height="10" rx="2.5"/><path d="M11 3.5v3M13 3.5v3M11 17.5v3M13 17.5v3M3.5 11h3M3.5 13h3M17.5 11h3M17.5 13h3"/>',
    newrredesign: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17"/><path d="M9.5 9.5v10"/>'
    ,math4: '<path d="M12 3.6 14.5 9l5.9.8-4.3 4.1 1 5.9L12 17l-5.1 2.8 1-5.9L3.6 9.8 9.5 9z"/>'
    ,aicollab: '<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8.2 10.9 15.8 7.1M8.2 13.1l7.6 3.8"/>'
  };
  const DEFAULT_ICON = '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>';
  /* 파스텔 원형 배지 색 — 저채도 6가지(라이트·다크 각각 hub.css에 정의) */
  const ICON_TONE = {
    ops: 'sand', marketinsight: 'sage', jobagent: 'mist', aicollab: 'lilac',
    insight: 'sky', bookmark: 'rose', gbhome: 'sage', routine: 'mist',
    newr: 'sand', drivehub: 'sky', quotecurator: 'lilac', aiplaybook: 'rose',
    newrredesign: 'sand', math4: 'rose'
  };
  function cardIcon(s) {
    const body = ICONS[s.id] || DEFAULT_ICON;
    const tone = ICON_TONE[s.id] || 'mist';
    return `<span class="card-ico tone-${tone}" aria-hidden="true"><svg viewBox="0 0 24 24">${body}</svg></span>`;
  }

  /* ---------- 카드 하단 · 마지막 갱신 시각 ---------- */
  /* 각 사이트 저장소의 마지막 커밋 시각을 GitHub 공개 API에서 받아 카드 하단에 보여 준다.
     3시간 동안은 이 기기에 저장한 값을 그대로 쓰고, 받지 못하면 캐시를 유지한다. */
  const REPO_OF = {
    'https://newrangx.github.io/ops-dashboard/': ['newrangx/ops-dashboard', ''],
    'https://newrangx.github.io/newrang-market-insight/': ['newrangx/newrang-market-insight', ''],
    'https://newrangx.github.io/job-agent-dashboard/': ['newrangx/job-agent-dashboard', ''],
    'https://newrangx.github.io/ai-collab-dashboard/': ['newrangx/ai-collab-dashboard', ''],
    'https://newrangx.github.io/insight-hub/': ['newrangx/insight-hub', ''],
    'https://newrangx.github.io/bookmark-dashboard/': ['newrangx/bookmark-dashboard', ''],
    'https://newrangx.github.io/geulbanjang-home/': ['newrangx/geulbanjang-home', ''],
    'https://newrangx.github.io/banjang/routine/': ['newrangx/banjang', ''],
    'https://newrangx.github.io/projects/drive-hub/': ['newrangx/newrangx.github.io', 'projects/drive-hub'],
    'https://newrangx.github.io/quote-curation-board/': ['newrangx/quote-curation-board', ''],
    'https://newrangx.github.io/ai-playbook-hub/': ['newrangx/ai-playbook-hub', ''],
    'https://newrangx.github.io/newr-redesign/': ['newrangx/newrangx.github.io', 'newr-redesign'],
    'https://newrangx.github.io/math4/': ['newrangx/newrangx.github.io', 'math4']
  };
  const STATUS_KEY = 'newrang-hub-updated-v1';
  const STATUS_TTL = 6 * 60 * 60 * 1000;
  /* 카드에 처음부터 보여 줄 갱신 시각 — 허브를 고칠 때마다 저장소 마지막 커밋 시각으로 맞춰 둔다.
     (GitHub API가 막혀도 빈 칸 대신 이 값이 남고, 받아 오면 더 새 값으로 바뀐다) */
  const UPDATED_BAKED = {
    'https://newrangx.github.io/ops-dashboard/': '2026-12-15T00:46:07+09:00',
    'https://newrangx.github.io/newrang-market-insight/': '2026-12-16T16:13:40+09:00',
    'https://newrangx.github.io/job-agent-dashboard/': '2026-12-17T09:35:38+09:00',
    'https://newrangx.github.io/ai-collab-dashboard/': '2026-12-16T23:27:56+09:00',
    'https://newrangx.github.io/insight-hub/': '2026-12-18T22:34:50+09:00',
    'https://newrangx.github.io/bookmark-dashboard/': '2026-12-16T23:27:53+09:00',
    'https://newrangx.github.io/geulbanjang-home/': '2026-12-12T22:50:44+09:00',
    'https://newrangx.github.io/banjang/routine/': '2026-12-17T22:32:34+09:00',
    'https://newrangx.github.io/projects/drive-hub/': '2026-12-16T23:27:50+09:00',
    'https://newrangx.github.io/quote-curation-board/': '2026-12-18T22:34:53+09:00',
    'https://newrangx.github.io/ai-playbook-hub/': '2026-12-16T23:27:54+09:00',
    'https://newrangx.github.io/newr-redesign/': '2026-12-12T07:56:15+09:00',
    'https://newrangx.github.io/math4/': '2026-12-19T01:05:00+09:00'
  };
  let statusMap = readStatus();

  function readStatus() {
    const map = Object.assign({}, UPDATED_BAKED);
    let at = 0;
    try {
      const raw = JSON.parse(localStorage.getItem(STATUS_KEY) || 'null');
      if (raw && typeof raw.at === 'number' && raw.map && typeof raw.map === 'object') {
        at = raw.at;
        Object.keys(raw.map).forEach((url) => {
          const iso = raw.map[url];
          if (!iso) return;
          const keep = map[url];
          if (!keep || new Date(iso).getTime() > new Date(keep).getTime()) map[url] = iso;
        });
      }
    } catch (e) {}
    return { at, map };
  }
  function writeStatus() {
    try { localStorage.setItem(STATUS_KEY, JSON.stringify(statusMap)); } catch (e) {}
  }

  const KST_FMT = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  function kstParts(value) {
    const out = {};
    KST_FMT.formatToParts(value instanceof Date ? value : new Date(value)).forEach((p) => { out[p.type] = p.value; });
    return out;
  }
  const kstDay = (a) => Date.UTC(+a.year, +a.month - 1, +a.day) / 86400000;

  /* 오늘 09:12 / 어제 18:40 / 12.14 18:40 / 2025.12.14 */
  function fmtUpdated(iso) {
    const t = new Date(iso);
    if (isNaN(t.getTime())) return '';
    const p = kstParts(t), n = kstParts(new Date());
    const hhmm = p.hour + ':' + p.minute;
    const diff = kstDay(n) - kstDay(p);
    if (diff <= 0) return '오늘 ' + hhmm;
    if (diff === 1) return '어제 ' + hhmm;
    if (p.year === n.year) return (+p.month) + '.' + (+p.day) + ' ' + hhmm;
    return p.year + '.' + (+p.month) + '.' + (+p.day);
  }
  function fmtLastOpen(ms) {
    if (!ms) return '';
    const p = kstParts(new Date(ms)), n = kstParts(new Date());
    const diff = kstDay(n) - kstDay(p);
    if (diff <= 0) return '오늘 열어봄';
    if (diff === 1) return '어제 열어봄';
    if (diff < 7) return diff + '일 전 열어봄';
    return (+p.month) + '.' + (+p.day) + ' 열어봄';
  }
  /* 저장소가 있는 사이트는 마지막 커밋 시각, 없거나 모르면 이 기기에서 마지막으로 연 때 */
  function statusTextOf(url) {
    const iso = statusMap.map[url];
    if (iso) {
      const t = fmtUpdated(iso);
      if (t) return t + ' 갱신';
    }
    if (REPO_OF[url] && !statusMap.at && !statusMap.map[url]) return '갱신 확인 중';
    return fmtLastOpen(stats[url] && stats[url].last) || '갱신 정보 없음';
  }
  function statusLineHTML(s) {
    return `<p class="card-foot"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3.1 1.9"/></svg><span data-status-url="${esc(s.url)}">${esc(statusTextOf(s.url))}</span></p>`;
  }
  function paintStatus() {
    document.querySelectorAll('[data-status-url]').forEach((el) => {
      el.textContent = statusTextOf(el.getAttribute('data-status-url'));
    });
  }

  let statusBusy = false;
  async function refreshStatus(force) {
    if (statusBusy || !navigator.onLine) return;
    if (!force && Date.now() - statusMap.at < STATUS_TTL) return;
    statusBusy = true;
    const map = Object.assign({}, statusMap.map);
    let changed = false, blocked = false;

    /* 한 번에 4개씩만 물어본다 — 공개 API 한도를 아끼고 폰에서도 부담이 없다 */
    const ask = async (url) => {
      const [repo, path] = REPO_OF[url];
      try {
        const res = await fetch('https://api.github.com/repos/' + repo + '/commits?per_page=1' +
          (path ? '&path=' + encodeURIComponent(path) : ''),
          { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
        if (res.status === 403 || res.status === 429) return { blocked: true };
        if (!res.ok) return {};
        const list = await res.json();
        const c = Array.isArray(list) && list[0] && list[0].commit && list[0].commit.committer;
        return { url, iso: c && c.date };
      } catch (e) {
        return {};               // 받지 못한 사이트는 저장된 값을 그대로 둔다
      }
    };

    const urls = Object.keys(REPO_OF);
    for (let i = 0; i < urls.length && !blocked; i += 4) {
      const out = await Promise.all(urls.slice(i, i + 4).map(ask));
      out.forEach((r) => {
        if (r.blocked) blocked = true;
        if (r.url && r.iso && map[r.url] !== r.iso) { map[r.url] = r.iso; changed = true; }
      });
    }
    statusBusy = false;
    if (!blocked) {               // 한도에 걸리면 저장된 값을 지키고 30분 뒤에 다시 시도한다
      statusMap = { at: Date.now(), map };
      writeStatus();
    } else {
      statusMap.at = Date.now() - STATUS_TTL + 30 * 60 * 1000;
    }
    if (changed) paintStatus();
  }

  /* ---------- 우선 처리 · 컨펌·검토 필요 (data/priority.json) ---------- */
  /* 정적 JSON 한 장만 읽어서 표시한다. 지과장·뮤대리가 내용을 모아 PR로 올리면
     허브 코드는 손대지 않고 파일만 바꿔 합치면 된다. 접기 상태는 이 기기에 저장한다. */
  const PRIORITY_FILE = 'data/priority.json';
  const PRIORITY_KEY = 'newrang-hub-priority-open';
  const PRIORITY_KINDS = { deadline: '마감', confirm: '컨펌', review: '검토' };
  let priority = null;
  let priorityOpen = true;
  try { priorityOpen = localStorage.getItem(PRIORITY_KEY) !== '0'; } catch (e) {}

  /* 오늘(KST)과 기한 날짜의 차이 — 오늘 0, 내일 1, 지남 -1 */
  function priorityDayDiff(due) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(due || ''));
    if (!m) return null;
    const dueDay = Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000;
    const n = kstParts(new Date());
    const today = Date.UTC(+n.year, +n.month - 1, +n.day) / 86400000;
    return Math.round(dueDay - today);
  }
  function priorityDueText(due) {
    const diff = priorityDayDiff(due);
    if (diff === null) return '';
    const p = String(due).split('-');
    const md = (+p[1]) + '.' + (+p[2]);
    if (diff < 0) return md + ' · 기한 지남';
    if (diff === 0) return md + ' · 오늘 마감';
    if (diff === 1) return md + ' · 내일 마감';
    return md + ' · D-' + diff;
  }

  function renderPriority() {
    const sec = $('#priority');
    if (!sec) return;
    const items = priority && Array.isArray(priority.items) ? priority.items : [];
    if (!items.length) { sec.hidden = true; return; }
    sec.hidden = false;

    const kindRank = { deadline: 0, confirm: 1, review: 2 };
    const sorted = items.slice().sort((a, b) => {
      const da = priorityDayDiff(a.due), db = priorityDayDiff(b.due);
      const ua = da === null ? 9999 : da, ub = db === null ? 9999 : db;
      if (ua !== ub) return ua - ub;
      return (kindRank[a.kind] == null ? 9 : kindRank[a.kind]) - (kindRank[b.kind] == null ? 9 : kindRank[b.kind]);
    });

    $('#priorityCount').textContent = String(sorted.length);
    const updated = priority && priority.updated ? fmtUpdated(priority.updated) : '';
    $('#prioritySub').textContent = updated ? updated + ' 기준' : '';

    $('#priorityList').innerHTML = sorted.map((it) => {
      const kind = PRIORITY_KINDS[it.kind] ? it.kind : 'review';
      const diff = priorityDayDiff(it.due);
      const due = priorityDueText(it.due);
      const link = it.link
        ? `<a class="p-link" href="${esc(it.link)}">${esc(it.linkLabel || '열기')} →</a>` : '';
      return `
        <li class="p-item" data-kind="${kind}">
          <span class="p-kind">${esc(PRIORITY_KINDS[kind])}</span>
          <div class="p-main">
            <p class="p-title">${esc(it.title || '')}</p>
            ${it.note ? `<p class="p-note">${esc(it.note)}</p>` : ''}
          </div>
          <div class="p-side">
            ${due ? `<span class="p-due${diff !== null && diff <= 1 ? ' is-urgent' : ''}">${esc(due)}</span>` : ''}
            ${link}
          </div>
        </li>`;
    }).join('');

    sec.classList.toggle('collapsed', !priorityOpen);
    const btn = $('#priorityToggle');
    if (btn) btn.setAttribute('aria-expanded', String(priorityOpen));
  }

  function loadPriority() {
    if (location.protocol === 'file:') return;
    fetch(PRIORITY_FILE, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
      .then((data) => { priority = data; renderPriority(); })
      .catch(() => { /* 파일이 없거나 오프라인이면 섹션을 숨긴다 */ });
  }

  const priorityToggle = $('#priorityToggle');
  if (priorityToggle) {
    priorityToggle.addEventListener('click', () => {
      priorityOpen = !priorityOpen;
      try { localStorage.setItem(PRIORITY_KEY, priorityOpen ? '1' : '0'); } catch (e) {}
      renderPriority();
    });
  }

  function cardHTML(s, i, total) {
    const pin = s.locked ? `<span class="pin">${LOCK_ICON}PIN</span>` : '';
    const urlLine = isGitHubHost(s.url) ? '' : `<span class="card-url">${esc(prettyUrl(s.url))}</span>`;
    const editBar = editing ? `
        <div class="card-edit">
          <button class="ed-btn" type="button" data-move="-1" aria-label="앞으로 이동" ${i === 0 ? 'disabled' : ''}>${LEFT_ICON}<span>앞</span></button>
          <button class="ed-btn" type="button" data-move="1" aria-label="뒤로 이동" ${i === total - 1 ? 'disabled' : ''}><span>뒤</span>${RIGHT_ICON}</button>
        </div>` : '';
    const corner = editing
      ? `<span class="grip" aria-hidden="true">${GRIP_ICON}</span>`
      : `<a class="newtab" href="${esc(s.url)}" target="_blank" rel="noopener" data-track data-track-name="${esc(s.name)}"
             aria-label="${esc(s.name)} 새 탭으로 열기" title="새 탭으로 열기">${NEWTAB_ICON}</a>`;
    return `
      <article class="card${editing ? ' is-editing' : ''}" data-id="${esc(s.id)}">
        ${editing ? '' : `<a class="card-hit" href="${esc(s.url)}" data-track data-track-name="${esc(s.name)}" aria-label="${esc(s.name)} 열기"></a>`}
        <div class="card-top">
          ${cardIcon(s)}
          <h3 class="card-title">${esc(s.name)}</h3>
          ${pin}
          ${corner}
        </div>
        <p class="card-desc">${esc(s.desc)}</p>
        ${urlLine}
        ${editBar}
        ${editing ? '' : statusLineHTML(s)}
      </article>`;
  }

  function render() {
    const list = visibleSites();
    $('#sites').innerHTML = list.map((s, i) => cardHTML(s, i, list.length)).join('');
    $('#empty').hidden = list.length > 0;
    $('#sites').classList.toggle('is-editing', editing);

    const total = state.sites.filter((s) => !s.hidden).length;
    $('#hubSub').textContent = `사이트 ${total}곳`;
    $('#footCount').textContent = `사이트 ${total}곳`;
    document.body.dataset.count = String(total);
    $('#editBar').hidden = !editing;
    $('#editToggle').setAttribute('aria-pressed', editing ? 'true' : 'false');
    $('#editToggle').querySelector('.et-label').textContent = editing ? '완료' : '순서 편집';
    const ft = $('#freqToggle');
    if (ft) {
      ft.setAttribute('aria-pressed', sortMode === 'freq' ? 'true' : 'false');
      ft.querySelector('.et-label').textContent = sortMode === 'freq' ? '자주 연 순' : '자주 연 순';
    }
    const note = $('#statsNote');
    if (note) note.textContent = serverStats ? 'PC·모바일 합산' : '이 기기 기록';
    if (note) note.title = serverStats ? 'Supabase에 쌓인 PC·모바일 클릭 합산' : 'Supabase 연동 전에는 이 브라우저에서 연 횟수만 셉니다';
  }

  /* 순서가 바뀔 때 카드가 제자리에서 미끄러지듯 이동한다(FLIP). */
  function moveSiteAnimated(id, dir) {
    const first = new Map();
    document.querySelectorAll('#sites .card').forEach((c) => first.set(c.dataset.id, c.getBoundingClientRect()));
    const ok = moveSite(id, dir);
    if (!ok) return;
    document.querySelectorAll('#sites .card').forEach((c) => {
      const f = first.get(c.dataset.id);
      if (!f) return;
      const l = c.getBoundingClientRect();
      const dx = f.left - l.left, dy = f.top - l.top;
      if (!dx && !dy) return;
      c.style.transition = 'none';
      c.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        c.style.transition = 'transform 200ms cubic-bezier(.2,0,0,1)';
        c.style.transform = 'translate(0,0)';
      });
    });
  }

  function moveSite(id, dir) {
    const i = state.sites.findIndex((x) => x.id === id);
    if (i < 0) return false;
    const j = i + dir;
    if (j < 0 || j >= state.sites.length) return false;
    [state.sites[i], state.sites[j]] = [state.sites[j], state.sites[i]];
    save();
    render();
    return true;
  }

  function applyTitle() {
    $('#hubTitle').textContent = state.title;
    document.title = state.title;
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const box = $('#toasts');
    box.innerHTML = `<div class="toast">${esc(msg)}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.innerHTML = ''; }, 2200);
  }

  /* ---------- theme ---------- */
  const THEME_KEY = 'newrang-hub-theme';

  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $('#themeBtn').setAttribute('aria-label', t === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#101214' : '#F4F6F8');
  }

  (function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved === 'dark' || saved === 'light' ? saved : (dark ? 'dark' : 'light'));
  })();

  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  });

  /* ---------- edit dialog ---------- */
  const editDlg = $('#editDlg');
  let editingId = null;

  function openAdd() {
    editingId = null;
    $('#editTitle').textContent = '사이트 추가';
    $('#saveBtn').textContent = '추가';
    $('#fName').value = '';
    $('#fUrl').value = '';
    $('#fDesc').value = '';
    $('#fLocked').checked = false;
    $('#deleteBtn').hidden = true;
    $('#editError').hidden = true;
    if (editDlg.open) editDlg.close();
    editDlg.showModal();
    setTimeout(() => $('#fName').focus(), 30);
  }

  function openEdit(id) {
    const s = state.sites.find((x) => x.id === id);
    if (!s) return;
    editingId = id;
    $('#editTitle').textContent = '사이트 수정';
    $('#saveBtn').textContent = '저장';
    $('#fName').value = s.name;
    $('#fUrl').value = s.url;
    $('#fDesc').value = s.desc;
    $('#fLocked').checked = !!s.locked;
    $('#deleteBtn').hidden = false;
    $('#editError').hidden = true;
    if ($('#manageDlg').open) $('#manageDlg').close();
    editDlg.showModal();
    setTimeout(() => $('#fName').focus(), 30);
  }

  $('#editForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = $('#fName').value.trim();
    const url = normalizeUrl($('#fUrl').value);
    const err = $('#editError');

    if (!name) { err.textContent = '이름을 입력해 주세요.'; err.hidden = false; $('#fName').focus(); return; }
    if (!url) { err.textContent = '주소를 확인해 주세요. 예: newrangx.github.io/banjang/'; err.hidden = false; $('#fUrl').focus(); return; }

    const data = {
      name,
      url,
      desc: $('#fDesc').value.trim(),
      locked: $('#fLocked').checked
    };

    if (editingId) {
      const s = state.sites.find((x) => x.id === editingId);
      if (s) Object.assign(s, data);
      toast('수정했습니다');
    } else {
      state.sites.push({
        id: uid(),
        ...data,
        hidden: false,
        custom: true
      });
      toast('사이트를 추가했습니다');
    }
    save();
    render();
    editDlg.close();
  });

  $('#deleteBtn').addEventListener('click', () => {
    const s = state.sites.find((x) => x.id === editingId);
    if (!s) return;
    if (!window.confirm(`"${s.name}"을(를) 목록에서 삭제할까요?\n언제든지 '기본 목록으로 되돌리기'로 복구할 수 있습니다.`)) return;
    state.sites = state.sites.filter((x) => x.id !== editingId);
    if (!state.removed.includes(s.url)) state.removed.push(s.url);
    save();
    render();
    editDlg.close();
    toast('삭제했습니다');
  });

  /* ---------- manage dialog ---------- */
  const manageDlg = $('#manageDlg');

  function renderManager() {
    const total = state.sites.length;
    $('#manageCount').textContent = `${total}곳`;
    $('#fHubTitle').value = state.title;

    $('#manageList').innerHTML = state.sites.map((s, i) => `
      <div class="m-row" data-id="${esc(s.id)}" data-hidden="${!!s.hidden}">
        <div class="m-main">
          <div class="m-name">${esc(s.name)}${s.hidden ? '<span class="m-hidden">숨김</span>' : ''}</div>
          ${isGitHubHost(s.url) ? '' : `<div class="m-url">${esc(prettyUrl(s.url))}</div>`}
        </div>
        <div class="m-actions">
          <button class="m-btn" type="button" data-act="up" aria-label="위로" ${i === 0 ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>
          </button>
          <button class="m-btn" type="button" data-act="down" aria-label="아래로" ${i === total - 1 ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24"><path d="M12 5v14"/><path d="m6 13 6 6 6-6"/></svg>
          </button>
          <button class="m-btn text" type="button" data-act="edit">수정</button>
          <button class="m-btn text" type="button" data-act="hide">${s.hidden ? '보이기' : '숨기기'}</button>
        </div>
      </div>
    `).join('');
  }

  function openManage() {
    renderManager();
    manageDlg.showModal();
  }

  $('#manageBtn').addEventListener('click', openManage);
  $('#addBtn2').addEventListener('click', openAdd);

  $('#manageList').addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-act]');
    if (!btn) return;
    const row = btn.closest('.m-row');
    const id = row.dataset.id;
    const idx = state.sites.findIndex((x) => x.id === id);
    if (idx < 0) return;
    const act = btn.dataset.act;

    if (act === 'up' && idx > 0) {
      [state.sites[idx - 1], state.sites[idx]] = [state.sites[idx], state.sites[idx - 1]];
    } else if (act === 'down' && idx < state.sites.length - 1) {
      [state.sites[idx + 1], state.sites[idx]] = [state.sites[idx], state.sites[idx + 1]];
    } else if (act === 'edit') {
      openEdit(id);
      return;
    } else if (act === 'hide') {
      state.sites[idx].hidden = !state.sites[idx].hidden;
    } else {
      return;
    }
    save();
    render();
    renderManager();
  });

  $('#saveTitleBtn').addEventListener('click', () => {
    const v = $('#fHubTitle').value.trim();
    state.title = v || DEFAULT_TITLE;
    save();
    applyTitle();
    toast('허브 이름을 저장했습니다');
  });

  $('#fHubTitle').addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') { ev.preventDefault(); $('#saveTitleBtn').click(); }
  });

  $('#resetBtn').addEventListener('click', () => {
    if (!window.confirm('사이트 목록과 이름을 처음 상태로 되돌릴까요?\n직접 추가한 사이트는 사라집니다.')) return;
    state = defaultState();
    save();
    applyTitle();
    render();
    renderManager();
    toast('기본 목록으로 되돌렸습니다');
  });

  /* ---------- filters ---------- */
  $('#search').addEventListener('input', (ev) => {
    filter.q = ev.target.value;
    render();
  });

  $('#emptyReset').addEventListener('click', () => {
    filter = { q: '' };
    $('#search').value = '';
    render();
  });

  /* ---------- 순서 편집 ---------- */
  function setEditing(on) {
    editing = on;
    if (!on) filter.q = $('#search').value = '';
    document.body.classList.toggle('is-editing', on);
    render();
    if (on) toast('카드를 길게 눌러 끌면 바로 옮겨집니다');
  }

  $('#editToggle').addEventListener('click', () => {
    if (!editing && sortMode === 'freq') {
      sortMode = 'custom';
      try { localStorage.setItem(SORT_KEY, sortMode); } catch (e) {}
    }
    setEditing(!editing);
  });
  $('#editDone').addEventListener('click', () => { setEditing(false); toast('순서를 저장했습니다'); });

  const freqBtn = $('#freqToggle');
  if (freqBtn) {
    freqBtn.addEventListener('click', () => {
      sortMode = sortMode === 'freq' ? 'custom' : 'freq';
      try { localStorage.setItem(SORT_KEY, sortMode); } catch (e) {}
      if (sortMode === 'freq' && editing) setEditing(false);
      render();
      toast(sortMode === 'freq' ? '많이 연 순서로 봅니다' : '직접 정한 순서로 봅니다');
    });
  }

  $('#sites').addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-move]');
    if (!btn) return;
    ev.preventDefault();
    const card = btn.closest('.card');
    if (card) moveSiteAnimated(card.dataset.id, Number(btn.dataset.move));
  });

  /* ---------- 끌어서 순서 바꾸기 (터치·마우스 공통 · Pointer Events) ---------- */
  const HOLD_MS = 190;
  let drag = null;

  function cardAt(x, y) {
    const el = document.elementFromPoint(x, y);
    return el ? el.closest('#sites .card') : null;
  }

  function beginDrag(ev) {
    const el = drag.el;
    const r = el.getBoundingClientRect();
    drag.active = true;
    drag.offX = ev.clientX - r.left;
    drag.offY = ev.clientY - r.top;
    drag.lastX = ev.clientX;
    drag.lastY = ev.clientY;

    const ph = document.createElement('div');
    ph.className = 'card-ph';
    ph.style.height = Math.round(r.height) + 'px';
    el.parentNode.insertBefore(ph, el);
    drag.ph = ph;

    document.body.appendChild(el);
    el.classList.add('is-dragging');
    el.style.position = 'fixed';
    el.style.left = Math.round(r.left) + 'px';
    el.style.top = Math.round(r.top) + 'px';
    el.style.width = Math.round(r.width) + 'px';
    el.style.margin = '0';
    document.body.classList.add('is-dragging');

    try { el.setPointerCapture(drag.pointerId); } catch (e) {}
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
    autoScroll();
  }

  function placePh(x, y) {
    const ph = drag.ph;
    if (!ph) return;
    const over = cardAt(x, y);
    if (!over || over === drag.el) return;
    const r = over.getBoundingClientRect();
    if (x > r.left + r.width / 2) over.parentNode.insertBefore(ph, over.nextSibling);
    else over.parentNode.insertBefore(ph, over);
  }

  function autoScroll() {
    if (!drag || !drag.active) return;
    const y = drag.lastY;
    let d = 0;
    if (y > window.innerHeight - 96) d = 14;
    else if (y < 104) d = -14;
    if (d) {
      window.scrollBy(0, d);
      placePh(drag.lastX, drag.lastY);
    }
    requestAnimationFrame(autoScroll);
  }

  function stopTouchScroll(ev) {
    if (drag && drag.active && ev.cancelable) ev.preventDefault();
  }

  function cleanupDrag() {
    if (!drag) return;
    clearTimeout(drag.hold);
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onUp);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('touchmove', stopTouchScroll, { passive: false });
    drag = null;
  }

  function cancelDrag() {
    if (!drag) return;
    const el = drag.el, ph = drag.ph;
    el.classList.remove('is-dragging');
    el.removeAttribute('style');
    if (ph) { ph.parentNode.insertBefore(el, ph); ph.remove(); }
    document.body.classList.remove('is-dragging');
    cleanupDrag();
    render();
  }

  function commitOrder() {
    const domIds = [...document.querySelectorAll('#sites .card')].map((c) => c.dataset.id);
    const visiblePos = [];
    state.sites.forEach((s, i) => { if (!s.hidden) visiblePos.push(i); });
    if (domIds.length !== visiblePos.length) return false;
    const byId = new Map(state.sites.map((s) => [s.id, s]));
    const next = state.sites.slice();
    let changed = false;
    visiblePos.forEach((pos, k) => {
      const s = byId.get(domIds[k]);
      if (!s) return;
      if (next[pos] !== s) changed = true;
      next[pos] = s;
    });
    if (!changed) return false;
    state.sites = next;
    save();
    return true;
  }

  function onMove(ev) {
    if (!drag || ev.pointerId !== drag.pointerId) return;
    const dx = ev.clientX - drag.sx;
    const dy = ev.clientY - drag.sy;

    if (!drag.active) {
      if (drag.touch) {
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { cleanupDrag(); return; }
        return;
      }
      if (Math.abs(dx) + Math.abs(dy) > 4) beginDrag(ev);
      return;
    }

    if (ev.cancelable) ev.preventDefault();
    const el = drag.el;
    el.style.left = Math.round(ev.clientX - drag.offX) + 'px';
    el.style.top = Math.round(ev.clientY - drag.offY) + 'px';
    drag.lastX = ev.clientX;
    drag.lastY = ev.clientY;
    placePh(ev.clientX, ev.clientY);
  }

  function onUp(ev) {
    if (!drag || (ev.pointerId != null && ev.pointerId !== drag.pointerId)) return;
    if (!drag.active) { cleanupDrag(); return; }

    const el = drag.el, ph = drag.ph;
    const before = el.getBoundingClientRect();
    el.classList.remove('is-dragging');
    el.removeAttribute('style');
    if (ph) { ph.parentNode.insertBefore(el, ph); ph.remove(); }
    document.body.classList.remove('is-dragging');

    const after = el.getBoundingClientRect();
    const dx = before.left - after.left, dy = before.top - after.top;
    if (dx || dy) {
      el.style.transition = 'none';
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        el.style.transition = 'transform 170ms cubic-bezier(.2,0,0,1)';
        el.style.transform = 'translate(0,0)';
      });
    }

    cleanupDrag();
    const moved = commitOrder();
    setTimeout(() => { render(); if (moved) toast('순서를 저장했습니다'); }, dx || dy ? 190 : 0);
  }

  function onKey(ev) {
    if (ev.key === 'Escape' && drag && drag.active) { ev.preventDefault(); cancelDrag(); }
  }

  $('#sites').addEventListener('pointerdown', (ev) => {
    if (!editing || ev.button > 0) return;
    const card = ev.target.closest('.card');
    if (!card || ev.target.closest('button')) return;
    if (drag) return;
    drag = {
      el: card,
      id: card.dataset.id,
      sx: ev.clientX,
      sy: ev.clientY,
      pointerId: ev.pointerId,
      touch: ev.pointerType !== 'mouse',
      active: false,
      ph: null,
      hold: null
    };
    if (drag.touch) {
      drag.hold = setTimeout(() => {
        if (!drag || drag.active) return;
        beginDrag({ clientX: drag.sx, clientY: drag.sy, pointerId: drag.pointerId });
        placePh(drag.lastX, drag.lastY);
      }, HOLD_MS);
    }
    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
    document.addEventListener('keydown', onKey);
    document.addEventListener('touchmove', stopTouchScroll, { passive: false });
  });

  /* ---------- misc ---------- */
  document.querySelectorAll('[data-close]').forEach((b) => {
    b.addEventListener('click', () => b.closest('dialog').close());
  });

  document.addEventListener('keydown', (ev) => {
    const tag = (ev.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'select' || tag === 'textarea' || ev.target.isContentEditable;
    if (typing || editDlg.open || manageDlg.open) return;
    if (ev.key === '/') { ev.preventDefault(); $('#search').focus(); }
    if (ev.key === 'n' || ev.key === 'N') { ev.preventDefault(); openAdd(); }
  });

  /* ---------- 안내 문구 · 홈 화면 앱 안내 ---------- */
  const INTRO_KEY = 'newrang-hub-intro-off';
  try {
    if (localStorage.getItem(INTRO_KEY) === '1') $('#intro').hidden = true;
  } catch (e) {}

  $('#introClose').addEventListener('click', () => {
    $('#intro').hidden = true;
    try { localStorage.setItem(INTRO_KEY, '1'); } catch (e) {}
  });

  if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
    $('#standaloneNote').hidden = false;
  }

  /* ---------- 설정 내보내기 · 불러오기 (기기 간 이동) ---------- */
  $('#exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'newrang-hub-settings.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('설정 파일을 내려받았습니다');
  });

  $('#importBtn').addEventListener('click', () => $('#importFile').click());

  $('#importFile').addEventListener('change', async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.sites)) throw new Error('bad');
      if (!window.confirm('이 브라우저의 사이트 목록과 이름을 파일 내용으로 바꿀까요?')) return;
      localStorage.setItem(KEY, JSON.stringify(parsed));
      state = load();
      save();
      applyTitle();
      render();
      renderManager();
      manageDlg.close();
      toast('설정을 불러왔습니다');
    } catch (e) {
      toast('이 허브의 설정 파일이 아닙니다');
    }
  });

  /* ---------- 클릭 통계 화면 ---------- */
  const statsDlg = $('#statsDlg');

  function nameByUrl(url) {
    const s = state.sites.find((x) => x.url === url);
    if (s) return s.name;
    const x = EXTRA_LINKS.find((y) => y.url === url);
    return x ? x.name : prettyUrl(url);
  }

  function statRows() {
    const seen = new Set();
    const rows = [];
    state.sites.forEach((s) => {
      seen.add(s.url);
      rows.push({ url: s.url, name: s.name, tag: s.hidden ? '숨김' : '', st: statFor(s), order: rows.length });
    });
    EXTRA_LINKS.forEach((x) => {
      if (seen.has(x.url)) return;
      seen.add(x.url);
      rows.push({ url: x.url, name: x.name, tag: x.tag, st: statFor(x), order: rows.length });
    });
    Object.keys(Object.assign({}, serverStats || {}, stats)).forEach((url) => {
      if (seen.has(url)) return;
      seen.add(url);
      const st = statFor({ url });
      if (!st || !st.n) return;
      rows.push({ url, name: nameByUrl(url), tag: '목록 밖', st, order: rows.length });
    });
    return rows;
  }

  function fmtDay(v) {
    if (!v) return '';
    const d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')}`;
  }

  function statRowHTML(r, rank, max) {
    const st = r.st || { n: 0, pc: 0, mo: 0, last: 0 };
    const pct = st.n && max ? Math.max(5, Math.round((st.n / max) * 100)) : 0;
    const day = fmtDay(st.last);
    const meta = st.n
      ? `PC ${st.pc} · 모바일 ${st.mo}${day ? ' · 최근 ' + day : ''}`
      : '기록 없음';
    return `
      <div class="s-row${st.n ? '' : ' is-zero'}">
        <span class="s-rank">${st.n ? rank : ''}</span>
        <div class="s-main">
          <div class="s-name"><span>${esc(r.name)}</span>${r.tag ? `<em class="s-tag">${esc(r.tag)}</em>` : ''}</div>
          <div class="s-bar"><i style="width:${pct}%"></i></div>
          <div class="s-meta">${esc(meta)}</div>
        </div>
        <span class="s-count">${st.n}회</span>
      </div>`;
  }

  function renderStats() {
    if (!statsDlg) return;
    const rows = statRows();
    const hit = rows.filter((r) => r.st && r.st.n > 0).sort((a, b) => (b.st.n - a.st.n) || (a.order - b.order));
    const zero = rows.filter((r) => !r.st || !r.st.n);
    const total = hit.reduce((a, r) => a + r.st.n, 0);
    const pc = hit.reduce((a, r) => a + (r.st.pc || 0), 0);
    const mo = hit.reduce((a, r) => a + (r.st.mo || 0), 0);
    const max = hit.length ? hit[0].st.n : 0;
    $('#statTotal').textContent = total.toLocaleString('ko-KR');
    $('#statSplit').textContent = `PC ${pc.toLocaleString('ko-KR')} · 모바일 ${mo.toLocaleString('ko-KR')}`;
    $('#statNote').textContent = serverStats
      ? 'Supabase에 쌓인 PC·모바일 클릭을 합산한 값입니다. 위에서부터 많이 연 순서입니다.'
      : 'Supabase 연동 전이라 이 브라우저에서 연 횟수만 셉니다. 연동하면 PC·모바일이 합산됩니다.';
    const note = $('#statsNote');
    if (note) note.textContent = serverStats ? 'PC·모바일 합산' : '이 기기 기록';
    const sep = hit.length && zero.length ? '<p class="stat-sep">아직 열지 않은 곳</p>' : '';
    $('#statList').innerHTML = hit.map((r, i) => statRowHTML(r, i + 1, max)).join('') +
      sep + zero.map((r) => statRowHTML(r, 0, max)).join('');
  }

  if (statsDlg) {
    $('#statsBtn').addEventListener('click', () => { loadStats(); renderStats(); statsDlg.showModal(); });
    $('#statClear').addEventListener('click', () => {
      if (!window.confirm('이 브라우저에 쌓인 클릭 기록을 지울까요?\nSupabase에 저장된 기록은 그대로 남습니다.')) return;
      stats = {};
      saveStats();
      render();
      renderStats();
      toast('이 기기 클릭 기록을 지웠습니다');
    });
  }

  /* ---------- 뒤로 가기 복귀: 스크롤 위치 · 직전 카드 표시 ---------- */
  const SCROLL_KEY = 'newrang-hub-scroll';

  /* 카드 · 새 탭 · 작은 바로가기까지 모든 이동 링크를 한곳에서 기록한다. */
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[data-track]');
    if (!a) return;
    const card = a.closest('.card');
    recordClick({
      url: a.getAttribute('href') || '',
      name: a.getAttribute('data-track-name') || '',
      id: card ? card.dataset.id : ''
    });
    try {
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ y: window.scrollY, id: card ? card.dataset.id : '' }));
    } catch (e) {}
  }, true);

  window.addEventListener('pageshow', (ev) => {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || 'null'); } catch (e) {}
    if (!saved) return;
    const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    const cameBack = ev.persisted || (nav && nav.type === 'back_forward');
    if (!cameBack) return;
    requestAnimationFrame(() => {
      if (saved.y > 0) window.scrollTo(0, saved.y);
      if (!saved.id) return;
      const card = document.querySelector('.card[data-id="' + saved.id.replace(/"/g, '') + '"]');
      if (!card) return;
      card.classList.add('is-return');
      setTimeout(() => card.classList.remove('is-return'), 1400);
    });
  });

  // 뒤로 가기로 돌아왔을 때 보던 위치를 그대로 되살린다.
  if ('scrollRestoration' in history) history.scrollRestoration = 'auto';

  applyTitle();
  applyTheme(document.documentElement.dataset.theme);
  render();
  loadPriority();
  loadStats();
  initSync();
  refreshStatus();
})();
