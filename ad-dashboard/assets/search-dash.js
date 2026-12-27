/* ============================================================
   검색 광고 대시보드 — search-dash.js
   뉴랑마켓 네이버 검색광고 전용 (네이버 파워링크 · 네이버 쇼핑검색)
   상태: localStorage('ad-dashboard-v1') + dsync.js (app='ad-dashboard')
   ============================================================ */
(function () {
  'use strict';

  var APP_KEY = 'ad-dashboard';
  var STORE_KEY = 'ad-dashboard-v1';
  var THEME_KEY = 'ad-dashboard-theme';
  var SCHEMA_V = 3;
  var STATUSES = ['준비', '검토중', '검토 통과', '진행 중', '일시정지', '종료'];
  var PLATFORMS = ['네이버 파워링크', '네이버 쇼핑검색'];
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];

  function $id(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function fmt(n) { return Math.round(Number(n) || 0).toLocaleString('ko-KR'); }
  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    var n = Number(String(v == null ? '' : v).replace(/[^\d.-]/g, ''));
    return isFinite(n) ? n : 0;
  }
  function won(n) { return fmt(n) + '원'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymdOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayYmd() { return ymdOf(new Date()); }
  function parseYmd(ymd) {
    var p = String(ymd || '').split('-');
    if (p.length !== 3) return null;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d.getTime()) ? null : d;
  }
  function fmtMD(d) { return (d.getMonth() + 1) + '.' + d.getDate(); }
  function dateBits(ymd) {
    var d = parseYmd(ymd);
    if (!d) return { md: String(ymd || ''), wd: '' };
    return { md: (d.getMonth() + 1) + '.' + d.getDate(), wd: WEEK[d.getDay()] };
  }

  /* ---------- 상태 ---------- */
  // v3(2026-12-25): 2026-12-24 12:43 비즈채널 PC·모바일 노출가능 승인 통과 반영(실비·클릭 수치는 미확인)
  var SEED_CAMPAIGN1 = {
    id: 'c-brand', name: '뉴랑마켓_브랜드방어', platform: '네이버 파워링크', status: '검토 통과',
    group: '뉴랑마켓', url: 'https://smartstore.naver.com/badgeters', keywords: '뉴랑마켓',
    bid: 70, daily: 500,
    adTitle: '뉴랑마켓 공식 스토어',
    adDesc: '미니 자석상장, 핀버튼, 커스텀 굿즈. 소량부터 단체 주문까지 뉴랑마켓',
    memo: '2026-12-24 12:43 비즈채널 PC·모바일 노출가능 승인 통과 · 실비·클릭 수치는 아직 미확인 · 확장검색·ADVoost Max OFF 확인 · 제외 검색어 노랑마켓/노란마켓 · 월 1~2만 원 상한 · 키워드 \'뉴랑 마켓\'은 띄어쓰기 불가로 \'뉴랑마켓\'에 통합',
    updatedAt: 0, createdAt: 0
  };
  var SEED_BALANCE = 10000;
  var SEED_BALANCE_NOTE = '2026-12-24 네이버애즈 충전·확인 기준';
  var V1_BALANCE = 5000;
  var V1_BALANCE_NOTE = '2026-12-02 확인 기준';
  var V1_CAMP1_NAME = '뉴랑마켓 브랜드 방어 (파워링크)';

  function seed() {
    return {
      v: SCHEMA_V,
      updatedAt: 0,
      settings: { balance: SEED_BALANCE, balanceNote: SEED_BALANCE_NOTE, monthlyCap: null, updatedAt: 0 },
      campaigns: [
        {
          id: SEED_CAMPAIGN1.id, name: SEED_CAMPAIGN1.name, platform: SEED_CAMPAIGN1.platform, status: SEED_CAMPAIGN1.status,
          group: SEED_CAMPAIGN1.group, url: SEED_CAMPAIGN1.url, keywords: SEED_CAMPAIGN1.keywords,
          bid: SEED_CAMPAIGN1.bid, daily: SEED_CAMPAIGN1.daily,
          adTitle: SEED_CAMPAIGN1.adTitle, adDesc: SEED_CAMPAIGN1.adDesc,
          memo: SEED_CAMPAIGN1.memo, updatedAt: 0, createdAt: 0
        },
        {
          id: 'c-shopping', name: '뉴랑마켓 쇼핑검색 (선택)', platform: '네이버 쇼핑검색', status: '준비',
          group: '', url: '', keywords: '뉴랑마켓, 미니 자석상장 인접',
          bid: 50, daily: 500, adTitle: '', adDesc: '', memo: '', updatedAt: 0, createdAt: 0
        }
      ],
      records: [],
      deleted: { campaigns: {}, records: {} }
    };
  }

  function normCamp(c) {
    return {
      id: String(c.id || uid()),
      name: String(c.name || ''),
      platform: PLATFORMS.indexOf(String(c.platform)) >= 0 ? String(c.platform) : (String(c.platform || '네이버 파워링크')),
      status: STATUSES.indexOf(String(c.status)) >= 0 ? String(c.status) : '준비',
      group: String(c.group || ''),
      url: String(c.url || ''),
      keywords: String(c.keywords || ''),
      bid: num(c.bid),
      daily: num(c.daily),
      adTitle: String(c.adTitle || ''),
      adDesc: String(c.adDesc || ''),
      memo: String(c.memo || ''),
      updatedAt: num(c.updatedAt),
      createdAt: num(c.createdAt)
    };
  }
  function normRec(r) {
    return {
      id: String(r.id || uid()),
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || '')) ? String(r.date) : todayYmd(),
      campaignId: String(r.campaignId || ''),
      impressions: num(r.impressions),
      clicks: num(r.clicks),
      cost: num(r.cost),
      orders: num(r.orders),
      memo: String(r.memo || ''),
      updatedAt: num(r.updatedAt),
      createdAt: num(r.createdAt)
    };
  }
  function normDeleted(raw) {
    var out = { campaigns: {}, records: {} };
    if (!raw || typeof raw !== 'object') return out;
    ['campaigns', 'records'].forEach(function (k) {
      var src = raw[k];
      if (!src || typeof src !== 'object') return;
      Object.keys(src).forEach(function (id) { out[k][id] = num(src[id]); });
    });
    return out;
  }
  function normState(raw) {
    var base = seed();
    if (!raw || typeof raw !== 'object') return base;
    var out = base;
    out.updatedAt = num(raw.updatedAt);
    if (raw.settings && typeof raw.settings === 'object') {
      var s = raw.settings;
      out.settings = {
        balance: num(s.balance),
        balanceNote: typeof s.balanceNote === 'string' ? s.balanceNote : base.settings.balanceNote,
        monthlyCap: (s.monthlyCap === null || s.monthlyCap === undefined || s.monthlyCap === '') ? null : num(s.monthlyCap),
        updatedAt: num(s.updatedAt)
      };
    }
    if (Array.isArray(raw.campaigns)) out.campaigns = raw.campaigns.filter(function (c) { return c && typeof c === 'object'; }).map(normCamp);
    if (Array.isArray(raw.records)) out.records = raw.records.filter(function (r) { return r && typeof r === 'object'; }).map(normRec);
    out.deleted = normDeleted(raw.deleted);
    out.v = num(raw.v) || 1;
    return out;
  }

  // v1 → v2 1회 이행(2026-12-24): 사용자가 손대지 않은 옛 시드(updatedAt 0)만 새 실세팅 기본값으로 교체.
  function migrateV1(s) {
    if (!s || (s.v || 1) >= 2) return s;
    var st = s.settings;
    if (st && st.updatedAt === 0 && num(st.balance) === V1_BALANCE && st.balanceNote === V1_BALANCE_NOTE) {
      st.balance = SEED_BALANCE;
      st.balanceNote = SEED_BALANCE_NOTE;
    }
    s.campaigns.forEach(function (c) {
      if (c.id === SEED_CAMPAIGN1.id && c.updatedAt === 0 && c.name === V1_CAMP1_NAME) {
        var keepCreated = c.createdAt;
        Object.keys(SEED_CAMPAIGN1).forEach(function (k) { c[k] = SEED_CAMPAIGN1[k]; });
        c.createdAt = keepCreated;
        c.updatedAt = 0;
      }
    });
    s.v = 2;
    return s;
  }

  // v2 → v3 1회 이행(2026-12-25): 승인 통과 사실 반영 — 사용자가 손대지 않은 시드 캠페인(updatedAt 0)만 갱신.
  function migrateV2(s) {
    if (!s || (s.v || 1) >= 3) return s;
    s.campaigns.forEach(function (c) {
      if (c.id === SEED_CAMPAIGN1.id && c.updatedAt === 0 && c.name === SEED_CAMPAIGN1.name && c.status === '검토중') {
        c.status = SEED_CAMPAIGN1.status;
        c.memo = SEED_CAMPAIGN1.memo;
      }
    });
    s.v = 3;
    return s;
  }
  function migrate(s) { return migrateV2(migrateV1(s)); }

  function loadLocal() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      return migrate(normState(JSON.parse(raw)));
    } catch (e) { return null; }
  }
  var state = loadLocal() || seed();

  function saveLocal() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }

  /* ---------- 동기화 (dsync.js · app='ad-dashboard') ---------- */
  var dsync = null, syncState = 'wait', putTimer = null;
  function exportDoc() {
    return {
      v: state.v || SCHEMA_V, updatedAt: state.updatedAt, settings: state.settings,
      campaigns: state.campaigns, records: state.records, deleted: state.deleted
    };
  }
  function mergeStates(local, remote) {
    var a = normState(local), b = normState(remote), out = a;
    if ((b.settings.updatedAt || 0) > (a.settings.updatedAt || 0)) out.settings = b.settings;
    ['campaigns', 'records'].forEach(function (k) {
      var map = {};
      out[k].forEach(function (x) { map[x.id] = x; });
      b[k].forEach(function (x) {
        var cur = map[x.id];
        if (!cur || (x.updatedAt || 0) > (cur.updatedAt || 0)) map[x.id] = x;
      });
      var del = {};
      var da = a.deleted[k] || {}, db = b.deleted[k] || {};
      Object.keys(da).forEach(function (id) { del[id] = Math.max(del[id] || 0, num(da[id])); });
      Object.keys(db).forEach(function (id) { del[id] = Math.max(del[id] || 0, num(db[id])); });
      out.deleted[k] = del;
      out[k] = Object.keys(map).map(function (id) { return map[id]; })
        .filter(function (x) { return !(del[x.id] && del[x.id] > (x.updatedAt || 0)); });
    });
    out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
    out.v = Math.max(a.v || 1, b.v || 1);
    return out;
  }
  function schedulePut() {
    if (putTimer) clearTimeout(putTimer);
    putTimer = setTimeout(function () {
      putTimer = null;
      if (dsync && dsync.status() === 'on') { try { dsync.put('state', exportDoc()); } catch (e) {} }
    }, 600);
  }
  function persist() { state.updatedAt = Date.now(); saveLocal(); schedulePut(); }
  function mergeRemote(value) {
    if (!value || typeof value !== 'object') return;
    var merged = mergeStates(state, value);
    if (JSON.stringify(merged) === JSON.stringify(state)) return;
    state = merged; saveLocal(); renderAll(); schedulePut();
  }
  function updateSyncUI() {
    var p = $id('syncPill'), t = $id('syncText'); if (!p || !t) return;
    p.classList.toggle('on', syncState === 'on');
    t.textContent = syncState === 'on' ? '폰·PC 동기화' : (syncState === 'wait' ? '연결 중' : '이 기기에만 저장');
    p.title = syncState === 'on' ? '폰·PC·태블릿과 동기화됨 (' + APP_KEY + ')' : '연결이 안 되면 이 기기에만 저장됩니다';
  }
  function pullRemote() {
    if (!dsync) return;
    dsync.start().then(function (ok) {
      syncState = ok ? 'on' : 'off'; updateSyncUI();
      if (ok) {
        var rv = dsync.value('state');
        if (rv !== undefined) {
          mergeRemote(rv);
          // 원격이 옛 v1 시드면 이행된 병합본을 다시 올려 다른 기기도 맞춘다(병합 결과라 데이터 유실 없음)
          if (rv && num(rv.v) < SCHEMA_V) schedulePut();
        } else schedulePut();
      }
    });
  }
  function initSync() {
    if (!window.DSync) { syncState = 'off'; updateSyncUI(); return; }
    try {
      dsync = window.DSync.open(APP_KEY);
      dsync.on(function (key, value) { if (key === 'state') mergeRemote(value); });
      pullRemote();
      setInterval(function () {
        if (dsync && dsync.status() !== 'on') dsync.start().then(function (ok) { if (ok) { syncState = 'on'; updateSyncUI(); } });
      }, 20000);
    } catch (e) { dsync = null; syncState = 'off'; updateSyncUI(); }
  }

  /* ---------- 테마 · 토스트 ---------- */
  function applyTheme(theme) {
    var isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    var b = $id('themeBtn');
    if (b) {
      b.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
      b.title = isDark ? '라이트 모드' : '다크 모드';
    }
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }
  var toastTimer = null;
  function toast(msg, undoable) {
    var t = $id('toast'), m = $id('toastMsg'), u = $id('toastUndo');
    if (!t || !m) return;
    m.textContent = msg;
    if (u) u.hidden = !(undoable && undoSnap);
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, undoable ? 5200 : 2400);
  }

  /* ---------- 되돌리기 ---------- */
  var undoSnap = null;
  function pushUndo() {
    try { undoSnap = JSON.stringify(state); } catch (e) { undoSnap = null; }
  }
  function doUndo() {
    if (!undoSnap) return;
    var s; try { s = JSON.parse(undoSnap); } catch (e) { undoSnap = null; return; }
    undoSnap = null;
    var now = Date.now();
    s.updatedAt = now;
    if (s.settings) s.settings.updatedAt = now;
    (s.campaigns || []).forEach(function (c) { c.updatedAt = now; });
    (s.records || []).forEach(function (r) { r.updatedAt = now; });
    state = normState(s);
    persist(); renderAll();
    var t = $id('toast'); if (t) t.classList.remove('on');
    toast('되돌렸습니다.');
  }

  /* ---------- 계산 ---------- */
  function autoCap() {
    var d = 0; state.campaigns.forEach(function (c) { d += num(c.daily); });
    return d * 30;
  }
  function capValue() {
    var s = state.settings;
    return (s.monthlyCap === null || s.monthlyCap === undefined) ? autoCap() : num(s.monthlyCap);
  }
  function calc() {
    var out = { cost: 0, clicks: 0, imp: 0, orders: 0, monthCost: 0, byCamp: {} };
    var ym = todayYmd().slice(0, 7);
    state.records.forEach(function (r) {
      var cost = num(r.cost), clicks = num(r.clicks), imp = num(r.impressions), orders = num(r.orders);
      out.cost += cost; out.clicks += clicks; out.imp += imp; out.orders += orders;
      if (String(r.date || '').slice(0, 7) === ym) out.monthCost += cost;
      var m = out.byCamp[r.campaignId];
      if (!m) m = out.byCamp[r.campaignId] = { cost: 0, clicks: 0, imp: 0, orders: 0 };
      m.cost += cost; m.clicks += clicks; m.imp += imp; m.orders += orders;
    });
    return out;
  }

  /* ---------- 렌더: KPI ---------- */
  function renderKpi() {
    var el = $id('kpis'); if (!el) return;
    var c = calc();
    var run = 0, pause = 0, ready = 0, ended = 0, review = 0, pass = 0;
    state.campaigns.forEach(function (x) {
      if (x.status === '진행 중') run++;
      else if (x.status === '일시정지') pause++;
      else if (x.status === '종료') ended++;
      else if (x.status === '검토중') review++;
      else if (x.status === '검토 통과') pass++;
      else ready++;
    });
    // 현재 상태 대표값 — 가장 앞선 단계(진행 중 → 검토 통과 → 검토중 → 대기 → 일시정지 → 종료)
    var buckets = [['운영 중', run], ['검토 통과', pass], ['검토중', review], ['대기', ready], ['일시정지', pause], ['종료', ended]];
    var head = state.campaigns.length ? buckets.filter(function (b) { return b[1] > 0; })[0] || buckets[5] : null;
    var headHtml = head
      ? esc(head[0]) + ' <small style="margin-left:0">' + head[1] + '</small>'
      : '<span style="font-size:20px">캠페인 없음</span>';
    var subItems = head ? buckets.filter(function (b) {
      return b[0] !== head[0] && (b[1] > 0 || b[0] === '일시정지' || b[0] === '종료');
    }) : [];
    var subHtml = subItems.map(function (b) { return '<span class="ks">' + esc(b[0]) + ' ' + b[1] + '</span>'; }).join(' · ');
    var liveBal = (live && typeof live.bizmoney === 'number') ? live.bizmoney : null;
    var bal = liveBal !== null ? liveBal : num(state.settings.balance);
    var spent = c.cost;
    var balAfter = bal - spent;
    var note = state.settings.balanceNote || '';
    var balSub;
    if (liveBal !== null) {
      balSub = '네이버 API 비즈머니 · ' + (live.syncedAtKst || '동기화') + ' 기준';
    } else {
      balSub = spent > 0
        ? ('충전 ' + won(bal) + ' − 지출 ' + won(spent))
        : (note || '✎를 눌러 직접 수정');
    }

    var cap = capValue();
    var auto = state.settings.monthlyCap === null || state.settings.monthlyCap === undefined;
    var pct = cap > 0 ? Math.round(c.monthCost / cap * 100) : 0;
    var barW = Math.max(0, Math.min(100, pct));
    var capSub;
    if (cap <= 0) capSub = '상한 미설정 — ✎에서 설정';
    else if (c.monthCost > cap) capSub = '상한 ' + won(cap) + ' · ' + pct + '% · 초과 ' + won(c.monthCost - cap);
    else capSub = '상한 ' + won(cap) + ' · ' + pct + '% · 남은 ' + won(cap - c.monthCost);
    var capTitle = auto ? ('자동 상한: 일 예산 합계 ' + won(autoCap() / 30) + ' × 30일 = ' + won(autoCap())) : '직접 설정한 월 상한';

    var cpc = c.clicks > 0 ? Math.round(c.cost / c.clicks) : 0;
    var orderRate = c.clicks > 0 ? Math.round(c.orders / c.clicks * 1000) / 10 : 0;

    el.innerHTML = ''
      + '<div class="kpi">'
      +   '<span class="k-label">현재 상태</span>'
      +   '<strong class="k-val">' + headHtml + '</strong>'
      +   '<span class="k-sub">' + subHtml + '</span>'
      + '</div>'
      + '<div class="kpi">'
      +   '<span class="k-label">보유 잔액' + (liveBal !== null ? ' <span class="api-mini" title="네이버 검색광고 API 비즈머니 실시간 조회값">API</span>' : '') + ' <button class="k-edit" type="button" data-act="settings" aria-label="잔액·예산 설정" title="잔액·예산 설정">✎</button></span>'
      +   '<strong class="k-val">' + fmt(liveBal !== null ? bal : balAfter) + '<small>원</small></strong>'
      +   '<span class="k-sub" title="' + esc(note) + '">' + esc(balSub) + '</span>'
      + '</div>'
      + '<div class="kpi">'
      +   '<span class="k-label">이번 달 광고비 <button class="k-edit" type="button" data-act="settings" aria-label="잔액·예산 설정" title="잔액·예산 설정">✎</button></span>'
      +   '<strong class="k-val">' + fmt(c.monthCost) + '<small>원</small></strong>'
      +   '<div class="k-bar" title="' + esc(capTitle) + '"><i style="width:' + barW + '%"></i></div>'
      +   '<span class="k-sub" title="' + esc(capTitle) + '">' + esc(capSub) + '</span>'
      + '</div>'
      + '<div class="kpi">'
      +   '<span class="k-label">누적 클릭</span>'
      +   '<strong class="k-val">' + fmt(c.clicks) + '<small>회</small></strong>'
      +   '<span class="k-sub">평균 CPC ' + won(cpc) + ' · 노출 ' + fmt(c.imp) + '회</span>'
      + '</div>'
      + '<div class="kpi">'
      +   '<span class="k-label">주문</span>'
      +   '<strong class="k-val">' + fmt(c.orders) + '<small>건</small></strong>'
      +   '<span class="k-sub">클릭당 주문율 ' + orderRate + '%</span>'
      + '</div>';
  }

  /* ---------- 렌더: 캠페인 ---------- */
  function statusClass(s) {
    if (s === '진행 중') return 'st-run';
    if (s === '검토 통과') return 'st-pass';
    if (s === '검토중') return 'st-review';
    if (s === '일시정지') return 'st-pause';
    if (s === '종료') return 'st-end';
    return 'st-ready';
  }
  function prettyUrl(u) {
    return String(u || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }
  function renderCampaigns() {
    var c = calc();
    var el = $id('campList'); if (!el) return;
    var cnt = $id('campCount'); if (cnt) cnt.textContent = state.campaigns.length ? state.campaigns.length + '개' : '';
    if (!state.campaigns.length) {
      el.innerHTML = '<div class="empty">등록된 캠페인이 없습니다. 오른쪽 <b>＋ 캠페인 추가</b>로 시작하세요.</div>';
      return;
    }
    el.innerHTML = state.campaigns.map(function (cp) {
      var m = c.byCamp[cp.id] || { cost: 0, clicks: 0, imp: 0, orders: 0 };
      var kws = String(cp.keywords || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var kwHtml = kws.length ? kws.map(function (k) { return '<span class="chip">' + esc(k) + '</span>'; }).join('') : '<span class="muted" style="font-size:13.5px">키워드 없음</span>';
      var urlOk = /^https?:\/\//i.test(cp.url || '');
      var urlLine = urlOk
        ? '<div class="camp-line"><span class="kl">링크</span><p><a href="' + esc(cp.url) + '" target="_blank" rel="noopener">' + esc(prettyUrl(cp.url)) + ' ↗</a></p></div>'
        : '';
      var groupLine = cp.group
        ? '<div class="camp-line"><span class="kl">광고그룹</span><p>' + esc(cp.group) + '</p></div>'
        : '';
      var adLine = (cp.adTitle || cp.adDesc)
        ? '<div class="camp-line"><span class="kl">소재</span><p class="camp-copy">'
          + (cp.adTitle ? '<strong class="copy-title">' + esc(cp.adTitle) + '</strong>' : '')
          + (cp.adDesc ? '<span class="copy-desc">' + esc(cp.adDesc) + '</span>' : '')
          + '</p></div>'
        : '';
      var memoLine = cp.memo
        ? '<div class="camp-line"><span class="kl">메모</span><p>' + esc(cp.memo) + '</p></div>'
        : '';
      var lc = liveCampaignFor(cp.name);
      var apiLine = '';
      if (lc) {
        var lg = (live.adgroups || []).filter(function (g) { return g.campaignId === lc.id; });
        var lk = (live.keywords || []).filter(function (k) { return k.campaignId === lc.id; });
        var s7 = live.stats7d || {};
        var statsTxt = s7.hasData
          ? ('최근 7일 노출 ' + fmt(s7.impCnt) + ' · 클릭 ' + fmt(s7.clkCnt) + ' · 광고비 ' + won(s7.salesAmt))
          : '최근 7일 데이터 수집 중 (노출 0건)';
        apiLine = '<div class="camp-line camp-api"><span class="kl">API 실조회</span><p>'
          + '<span class="live-tag">실시간</span> '
          + esc(naverStatusText(lc.status)) + ' · 일 예산 ' + won(lc.dailyBudget)
          + ' · 광고그룹 ' + fmt(lg.length) + (lg.length ? ' (' + esc(lg[0].name) + ' · 입찰 ' + won(lg[0].bidAmt) + ')' : '')
          + ' · 키워드 ' + fmt(lk.length) + (lk.length ? ' (' + lk.map(function (k) { return esc(k.keyword); }).join(', ') + ')' : '')
          + ' · ' + statsTxt
          + ' · <span class="api-sync">' + esc(live.syncedAtKst || '') + '</span>'
          + '</p></div>';
      }
      return ''
        + '<article class="camp">'
        +   '<div class="camp-top">'
        +     '<span class="badge ' + statusClass(cp.status) + '">' + esc(cp.status) + '</span>'
        +     '<span class="plat">' + esc(cp.platform) + '</span>'
        +     '<h3 class="camp-name">' + esc(cp.name) + '</h3>'
        +     '<div class="camp-act">'
        +       '<button class="tbtn" type="button" data-act="camp-edit" data-id="' + esc(cp.id) + '">수정</button>'
        +       '<button class="tbtn danger" type="button" data-act="camp-del" data-id="' + esc(cp.id) + '">삭제</button>'
        +     '</div>'
        +   '</div>'
        +   '<div class="camp-kw"><span class="kl">키워드</span>' + kwHtml + '</div>'
        +   groupLine
        +   '<dl class="camp-stats">'
        +     '<div><dt>입찰가</dt><dd>' + won(cp.bid) + '</dd></div>'
        +     '<div><dt>일 예산</dt><dd>' + won(cp.daily) + '</dd></div>'
        +     '<div><dt>누적 소진</dt><dd>' + won(m.cost) + '</dd></div>'
        +     '<div><dt>클릭</dt><dd>' + fmt(m.clicks) + '</dd></div>'
        +     '<div><dt>주문</dt><dd>' + fmt(m.orders) + '</dd></div>'
        +   '</dl>'
        +   adLine
        +   memoLine
        +   urlLine
        +   apiLine
        + '</article>';
    }).join('');
  }

  /* ---------- 렌더: 기록 폼(캠페인 선택) ---------- */
  function renderRecSelect() {
    var sel = $id('recCamp'); if (!sel) return;
    var cur = sel.value;
    if (!state.campaigns.length) {
      sel.innerHTML = '<option value="">캠페인을 먼저 추가하세요</option>';
      return;
    }
    sel.innerHTML = state.campaigns.map(function (cp) {
      return '<option value="' + esc(cp.id) + '">' + esc(cp.name) + '</option>';
    }).join('');
    if (cur && state.campaigns.some(function (cp) { return cp.id === cur; })) sel.value = cur;
  }

  /* ---------- 렌더: 기록 목록 ---------- */
  function campName(id) {
    for (var i = 0; i < state.campaigns.length; i++) if (state.campaigns[i].id === id) return state.campaigns[i].name;
    return '(삭제된 캠페인)';
  }
  function sortedRecords() {
    return state.records.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.createdAt || b.updatedAt || 0) - (a.createdAt || a.updatedAt || 0);
    });
  }
  function renderRecords() {
    var el = $id('recList'); if (!el) return;
    var list = sortedRecords();
    if (!list.length) {
      el.innerHTML = '<div class="empty">아직 일별 기록이 없습니다. 위 폼에서 날짜와 비용을 입력해 첫 기록을 남겨 보세요.</div>';
      return;
    }
    el.innerHTML = list.map(function (r) {
      var d = dateBits(r.date);
      return ''
        + '<div class="rec-row">'
        +   '<div class="rec-date"><strong>' + esc(d.md) + '</strong><span>' + esc(d.wd) + '요일</span></div>'
        +   '<div class="rec-main">'
        +     '<span class="rec-camp">' + esc(campName(r.campaignId)) + '</span>'
        +     (r.memo ? '<span class="rec-memo">' + esc(r.memo) + '</span>' : '')
        +   '</div>'
        +   '<div class="rec-stats">'
        +     '<span>노출<b>' + fmt(r.impressions) + '</b></span>'
        +     '<span>클릭<b>' + fmt(r.clicks) + '</b></span>'
        +     '<span>비용<b>' + won(r.cost) + '</b></span>'
        +     '<span>주문<b>' + fmt(r.orders) + '</b></span>'
        +   '</div>'
        +   '<div class="rec-act">'
        +     '<button class="tbtn" type="button" data-act="rec-edit" data-id="' + esc(r.id) + '">수정</button>'
        +     '<button class="tbtn danger" type="button" data-act="rec-del" data-id="' + esc(r.id) + '">삭제</button>'
        +   '</div>'
        + '</div>';
    }).join('');
  }

  /* ---------- 렌더: 차트 (인라인 SVG) ---------- */
  function renderChart() {
    var el = $id('chart'); if (!el) return;
    var W = Math.max(280, Math.floor(el.clientWidth || 760));
    var days = 14;
    var arr = [];
    var today = new Date(); today.setHours(0, 0, 0, 0);
    for (var i = days - 1; i >= 0; i--) {
      var d = new Date(today.getTime()); d.setDate(today.getDate() - i);
      arr.push({ d: d, ymd: ymdOf(d), cost: 0 });
    }
    var idx = {}; arr.forEach(function (a, i) { idx[a.ymd] = i; });
    state.records.forEach(function (r) { var i = idx[r.date]; if (i !== undefined) arr[i].cost += num(r.cost); });
    var total = arr.reduce(function (s, a) { return s + a.cost; }, 0);
    var sumEl = $id('chartSum');
    if (sumEl) sumEl.textContent = total > 0 ? ('14일 합계 ' + won(total)) : '기록 없음';

    var H = W < 520 ? 152 : 178;
    var padL = 6, padR = 6, padT = 26, padB = 24;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var step = plotW / days;
    var barW = Math.min(34, Math.max(10, step * 0.52));
    var max = Math.max.apply(null, arr.map(function (a) { return a.cost; }));
    var baseY = padT + plotH;
    var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="최근 14일 광고비 소진 추이">'];
    out.push('<line class="c-axis" x1="' + padL + '" y1="' + baseY + '" x2="' + (W - padR) + '" y2="' + baseY + '"/>');

    if (max <= 0) {
      var msg = W < 480 ? '아직 지출 기록이 없습니다' : '아직 지출 기록이 없습니다 — 첫 기록을 남기면 14일 추이가 표시됩니다';
      out.push('<text class="c-empty" x="' + (W / 2).toFixed(1) + '" y="' + (padT + plotH / 2 + 4).toFixed(1) + '" text-anchor="middle">' + msg + '</text>');
    } else {
      arr.forEach(function (a, i) {
        var x = padL + step * i + (step - barW) / 2;
        if (a.cost > 0) {
          var h = Math.max(3, (a.cost / max) * plotH);
          var y = baseY - h;
          out.push('<rect class="c-bar' + (i === days - 1 ? ' today' : '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + Math.min(5, barW / 2).toFixed(1) + '"><title>' + esc(a.ymd) + ' · ' + won(a.cost) + '</title></rect>');
          if (W >= 520 || a.cost === max) {
            out.push('<text class="c-val" x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle">' + fmt(a.cost) + '</text>');
          }
        } else {
          out.push('<rect class="c-bar" x="' + x.toFixed(1) + '" y="' + (baseY - 2) + '" width="' + barW.toFixed(1) + '" height="2" rx="1" opacity=".16"><title>' + esc(a.ymd) + ' · 0원</title></rect>');
        }
      });
    }

    var k = W < 420 ? 3 : 2;
    arr.forEach(function (a, i) {
      var isLast = i === days - 1;
      if (!isLast && (i % k !== 0 || (days - 1 - i) < k)) return;
      var cx = padL + step * i + step / 2;
      out.push('<text class="c-txt" x="' + cx.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + fmtMD(a.d) + '</text>');
    });
    out.push('</svg>');
    el.innerHTML = out.join('');
  }

  /* ---------- 네이버 검색광고 공식 API 실연동 (data/live_naver.json · 읽기 전용 GET 결과) ---------- */
  var LIVE_URL = 'data/live_naver.json';
  var live = null, liveState = 'load';
  var NAVER_STATUS = { ELIGIBLE: '노출가능', PAUSED: '일시정지', DELETED: '삭제', BUDGET_EXHAUSTED: '예산소진', SUSPENDED: '중지' };
  var INSPECT = { APPROVED: '승인', UNDER_REVIEW: '검토중', REJECTED: '반려', INSPECTING: '검수중' };

  function naverStatusText(s) {
    s = String(s || '');
    if (!s) return '—';
    return NAVER_STATUS[s] ? (s + ' ' + NAVER_STATUS[s]) : s;
  }
  function naverBadgeClass(s) {
    if (s === 'ELIGIBLE') return 'st-pass';
    if (s === 'PAUSED' || s === 'BUDGET_EXHAUSTED') return 'st-pause';
    if (s === 'DELETED') return 'st-end';
    return 'st-review';
  }
  function inspectText(s) { s = String(s || ''); if (!s) return ''; return INSPECT[s] || s; }
  function flowName(t) {
    if (t === 'WEB_SITE') return '파워링크(WEB_SITE)';
    if (t === 'SHOPPING') return '쇼핑검색(SHOPPING)';
    return String(t || '');
  }
  function pctStr(v) { var x = Number(v) || 0; return (Math.round(x * 100) / 100) + '%'; }
  function shortId(id) { var s = String(id || ''); return s.length > 14 ? s.slice(0, 8) + '…' + s.slice(-6) : s; }
  function liveCampaignFor(localName) {
    if (!live || !Array.isArray(live.campaigns)) return null;
    var key = function (s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); };
    var k = key(localName);
    for (var i = 0; i < live.campaigns.length; i++) if (key(live.campaigns[i].name) === k) return live.campaigns[i];
    return null;
  }

  function perfCard(title, since, until, st) {
    st = st || {};
    var rangeTxt = (since && until) ? (String(since).slice(5).replace('-', '.') + ' – ' + String(until).slice(5).replace('-', '.')) : '';
    var has = !!st.hasData;
    var body;
    if (has) {
      body = '<div class="perf-grid">'
        + '<div><span>노출</span><b>' + fmt(st.impCnt) + '</b></div>'
        + '<div><span>클릭</span><b>' + fmt(st.clkCnt) + '</b></div>'
        + '<div><span>CTR</span><b>' + pctStr(st.ctr) + '</b></div>'
        + '<div><span>CPC</span><b>' + won(st.cpc) + '</b></div>'
        + '<div><span>광고비</span><b>' + won(st.salesAmt) + '</b></div>'
        + '</div>';
    } else {
      body = '<div class="perf-empty">데이터 수집 중 (노출 0건)</div>'
        + '<div class="perf-zero">노출 ' + fmt(st.impCnt) + ' · 클릭 ' + fmt(st.clkCnt) + ' · CTR ' + pctStr(st.ctr) + ' · CPC ' + won(st.cpc) + ' · 광고비 ' + won(st.salesAmt) + '</div>';
    }
    return '<div class="perf-card"><div class="perf-head"><span class="perf-t">' + esc(title) + '</span><span class="perf-range">' + esc(rangeTxt) + '</span></div>' + body + '</div>';
  }

  function renderLive() {
    var bar = $id('liveBar'), body = $id('liveBody');
    if (!bar || !body) return;
    var refreshBtn = '<button class="btn ghost sm live-refresh" type="button" data-act="live-refresh" aria-label="네이버 API 데이터 새로고침">↻ 새로고침</button>';
    if (liveState === 'load') {
      bar.innerHTML = '<span class="live-badge wait" id="liveBadge"><i class="dot"></i><b>네이버 검색광고 API 실연동</b></span><span class="live-meta">API 조회 데이터 불러오는 중…</span>' + refreshBtn;
      body.innerHTML = '';
      return;
    }
    if (liveState !== 'ok' || !live) {
      bar.innerHTML = '<span class="live-badge err" id="liveBadge"><i class="dot"></i><b>네이버 검색광고 API 실연동</b></span>'
        + '<span class="live-meta">API 조회 데이터(live_naver.json)를 불러오지 못했습니다 — 아래 정적 기록은 그대로 사용할 수 있습니다.</span>' + refreshBtn;
      body.innerHTML = '';
      return;
    }
    var camps = live.campaigns || [], groups = live.adgroups || [], kws = live.keywords || [], ads = live.ads || [], exs = live.excludedKeywords || [], chans = live.channels || [];
    var apiOk = !!(live.apiStatus && live.apiStatus.ok);
    var mainCamp = camps[0] || null;
    var biz = (typeof live.bizmoney === 'number') ? won(live.bizmoney) : '—';
    bar.innerHTML = ''
      + '<span class="live-badge' + (apiOk ? '' : ' off') + '" id="liveBadge"><i class="dot"></i><b>네이버 검색광고 API 실연동</b></span>'
      + '<span class="live-meta">'
      +   '<span>마지막 동기화 <b id="liveSynced">' + esc(live.syncedAtKst || '—') + '</b></span>'
      +   '<span class="sep" aria-hidden="true">·</span>'
      +   '<span>비즈머니 <b id="liveBiz">' + esc(biz) + '</b></span>'
      +   '<span class="sep" aria-hidden="true">·</span>'
      +   '<span>캠페인 상태 <b id="liveCampStatus">' + esc(mainCamp ? naverStatusText(mainCamp.status) : '캠페인 없음') + '</b></span>'
      + '</span>'
      + refreshBtn;

    var h = '';
    h += '<div class="lv-perf">'
      + perfCard('최근 7일', (live.stats7d || {}).since, (live.stats7d || {}).until, live.stats7d)
      + perfCard('최근 30일', (live.stats30d || {}).since, (live.stats30d || {}).until, live.stats30d)
      + '</div>';

    if (!camps.length) {
      h += '<div class="empty">API에 등록된 캠페인이 없습니다.</div>';
    }
    camps.forEach(function (cp) {
      var gs = groups.filter(function (g) { return g.campaignId === cp.id; });
      var kwN = kws.filter(function (k) { return k.campaignId === cp.id; }).length;
      h += '<div class="lv-camp">'
        + '<div class="lv-h">'
        +   '<span class="live-tag">API 실데이터</span>'
        +   '<h3>' + esc(cp.name) + '</h3>'
        +   '<span class="badge ' + naverBadgeClass(cp.status) + '">' + esc(naverStatusText(cp.status)) + '</span>'
        +   '<span class="plat">' + esc(flowName(cp.type)) + '</span>'
        +   '<span class="lv-id" title="' + esc(cp.id) + '">' + esc(shortId(cp.id)) + '</span>'
        + '</div>'
        + '<dl class="lv-stats">'
        +   '<div><dt>일 예산</dt><dd>' + won(cp.dailyBudget) + '</dd></div>'
        +   '<div><dt>캠페인 상태</dt><dd>' + esc(cp.status) + '</dd></div>'
        +   '<div><dt>광고그룹</dt><dd>' + fmt(gs.length) + '개</dd></div>'
        +   '<div><dt>키워드</dt><dd>' + fmt(kwN) + '개</dd></div>'
        +   '<div><dt>누적 과금</dt><dd>' + won(cp.totalChargeCost) + '</dd></div>'
        + '</dl>';
      gs.forEach(function (g) {
        var gk = kws.filter(function (k) { return k.adgroupId === g.id; });
        var ge = exs.filter(function (e) { return e.adgroupId === g.id; });
        var ga = ads.filter(function (a) { return a.adgroupId === g.id; });
        var ch = null;
        for (var i = 0; i < chans.length; i++) if (chans[i].name === g.channelName) { ch = chans[i]; break; }
        h += '<div class="lv-group">'
          + '<div class="lv-h2">'
          +   '<strong>' + esc(g.name) + '</strong>'
          +   '<span class="badge sm ' + naverBadgeClass(g.status) + '">' + esc(naverStatusText(g.status)) + '</span>'
          +   '<span class="lv-gmeta">입찰가 <b>' + won(g.bidAmt) + '</b> · 일 예산 <b>' + won(g.dailyBudget) + '</b>'
          +   (g.channelName ? ' · 비즈채널 <b>' + esc(g.channelName) + '</b>' : '')
          +   (g.mediaSummary === 'all' ? ' · 매체 PC+모바일' : '') + '</span>'
          + '</div>'
          + '<div class="lv-line"><span class="kl">키워드</span><div class="lv-chips">'
          +   (gk.length ? gk.map(function (k) {
                return '<span class="chip kwchip"><b>' + esc(k.keyword) + '</b><span>입찰 ' + won(k.bidAmt) + '</span>'
                  + '<span class="kwst ' + (k.inspectStatus === 'APPROVED' ? 'ok' : 'warn') + '">' + esc(inspectText(k.inspectStatus) || '-') + '</span>'
                  + '<span class="kwst ' + (k.status === 'ELIGIBLE' ? 'ok' : 'warn') + '">' + esc(naverStatusText(k.status)) + '</span></span>';
              }).join('') : '<span class="muted">등록 키워드 없음</span>')
          + '</div></div>'
          + '<div class="lv-line"><span class="kl">제외 검색어</span><div class="lv-chips">'
          +   (ge.length ? ge.map(function (e) { return '<span class="chip exchip">' + esc(e.keyword) + '</span>'; }).join('') : '<span class="muted">없음</span>')
          + '</div></div>'
          + (ga.length ? ga.map(function (a) {
              return '<div class="lv-line"><span class="kl">소재</span><p class="camp-copy"><strong class="copy-title">' + esc(a.headline) + '</strong><span class="copy-desc">' + esc(a.description) + '</span>'
                + '<span class="lv-admeta">' + esc(inspectText(a.inspectStatus) || '-') + ' · ' + esc(naverStatusText(a.status))
                + (ch ? ' · 비즈채널 ' + esc(ch.name) + ' (' + esc(ch.type) + ') · PC ' + esc(inspectText(ch.pcInspect) || '-') + ' · 모바일 ' + esc(inspectText(ch.mobileInspect) || '-') : '')
                + '</span></p></div>';
            }).join('') : '')
          + '</div>';
      });
      h += '</div>';
    });
    h += '<p class="lv-foot">출처: 네이버 검색광고 공식 API(api.searchad.naver.com) 읽기 전용 GET 조회 결과 · 비즈머니 ' + esc(biz) + ' · 캠페인 상태 ' + esc(mainCamp ? naverStatusText(mainCamp.status) : '—') + ' · 계정 식별자(Customer ID)는 저장하지 않습니다.</p>';
    body.innerHTML = h;
  }

  function loadLive(force) {
    liveState = 'load'; renderLive();
    var url = LIVE_URL + (force ? ('?t=' + Date.now()) : '');
    fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      if (!data || typeof data !== 'object') throw new Error('bad json');
      live = data; liveState = 'ok';
      renderLive(); renderKpi(); renderCampaigns();
    }).catch(function () {
      live = null; liveState = 'fail';
      renderLive(); renderKpi(); renderCampaigns();
    });
  }

  function renderAll() {
    renderKpi();
    renderCampaigns();
    renderRecSelect();
    renderRecords();
    renderChart();
    renderLive();
  }

  /* ---------- 모달 ---------- */
  var modal = $id('modal'), sheetTitle = $id('sheetTitle'), sheetBody = $id('sheetBody'),
      sheetFoot = $id('sheetFoot'), sheetForm = $id('sheetForm');
  function openModal(title, bodyHtml, footHtml) {
    sheetTitle.textContent = title;
    sheetBody.innerHTML = bodyHtml;
    sheetFoot.innerHTML = footHtml;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.hidden = true;
    sheetBody.innerHTML = '';
    sheetFoot.innerHTML = '';
    sheetForm.onsubmit = null;
    document.body.style.overflow = '';
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && modal && !modal.hidden) closeModal();
  });
  modal.addEventListener('click', function (ev) {
    if (ev.target && ev.target.getAttribute && ev.target.getAttribute('data-close') === '1') closeModal();
  });

  function confirmBox(title, msgHtml, okLabel, onOk) {
    openModal(title,
      '<p class="sheet-msg">' + msgHtml + '</p>',
      '<button type="button" class="btn ghost" data-close="1">취소</button>'
      + '<button type="button" class="btn danger" id="confirmOk">' + esc(okLabel || '확인') + '</button>');
    sheetForm.onsubmit = function (ev) { ev.preventDefault(); };
    $id('confirmOk').onclick = function () { closeModal(); onOk(); };
  }

  function fieldHtml(id, label, inner, cls) {
    return '<div class="field' + (cls ? ' ' + cls : '') + '"><label for="' + id + '">' + label + '</label>' + inner + '</div>';
  }

  /* ---------- 캠페인 추가·수정 ---------- */
  function openCampaignModal(id) {
    var cp = id ? state.campaigns.filter(function (x) { return x.id === id; })[0] : null;
    var v = cp || { name: '', platform: '네이버 파워링크', status: '준비', group: '', keywords: '', bid: '', daily: '', adTitle: '', adDesc: '', url: '', memo: '' };
    var statusHtml = '<div class="seg" role="radiogroup" aria-label="상태">' + STATUSES.map(function (s) {
      return '<label><input type="radio" name="fStatus" value="' + esc(s) + '"' + (v.status === s ? ' checked' : '') + '><span>' + esc(s) + '</span></label>';
    }).join('') + '</div>';
    var platOpts = PLATFORMS.slice();
    if (platOpts.indexOf(v.platform) < 0) platOpts.push(v.platform);
    var platHtml = '<select id="fPlatform">' + platOpts.map(function (p) {
      return '<option value="' + esc(p) + '"' + (p === v.platform ? ' selected' : '') + '>' + esc(p) + '</option>';
    }).join('') + '</select>';
    var body = ''
      + fieldHtml('fName', '캠페인명', '<input type="text" id="fName" maxlength="60" placeholder="예: 뉴랑마켓 브랜드 방어 (파워링크)" value="' + esc(v.name) + '">')
      + '<div class="row2">'
      +   fieldHtml('fPlatform', '플랫폼', platHtml)
      +   fieldHtml('fStatusBox', '상태', statusHtml)
      + '</div>'
      + '<div class="row2">'
      +   fieldHtml('fGroup', '광고그룹 (선택)', '<input type="text" id="fGroup" maxlength="40" placeholder="예: 뉴랑마켓" value="' + esc(v.group) + '">')
      +   fieldHtml('fKeywords', '키워드 (쉼표로 구분)', '<input type="text" id="fKeywords" maxlength="160" placeholder="뉴랑마켓" value="' + esc(v.keywords) + '">')
      + '</div>'
      + '<div class="row2">'
      +   fieldHtml('fBid', '입찰가 (원)', '<input type="number" id="fBid" inputmode="numeric" min="0" step="10" placeholder="' + (v.platform === '네이버 쇼핑검색' ? '최저 50' : '최저 70') + '" value="' + esc(v.bid === '' ? '' : num(v.bid)) + '">')
      +   fieldHtml('fDaily', '일 예산 (원)', '<input type="number" id="fDaily" inputmode="numeric" min="0" step="50" placeholder="예: 500" value="' + esc(v.daily === '' ? '' : num(v.daily)) + '">')
      + '</div>'
      + '<div class="row2">'
      +   fieldHtml('fAdTitle', '소재 제목 (선택)', '<input type="text" id="fAdTitle" maxlength="15" placeholder="예: 뉴랑마켓 공식 스토어" value="' + esc(v.adTitle) + '">')
      +   fieldHtml('fAdDesc', '소재 설명 (선택)', '<input type="text" id="fAdDesc" maxlength="45" placeholder="파워링크 소재 설명 (45자)" value="' + esc(v.adDesc) + '">')
      + '</div>'
      + fieldHtml('fUrl', '스토어 URL (선택)', '<input type="url" id="fUrl" maxlength="200" placeholder="https://smartstore.naver.com/badgeters" value="' + esc(v.url) + '">')
      + fieldHtml('fMemo', '메모 (선택)', '<textarea id="fMemo" rows="2" maxlength="200" placeholder="예: 비즈채널·소재 검토중 · 제외 검색어 · 월 1~2만 원 상한">' + esc(v.memo) + '</textarea>');
    var foot = (cp ? '<button type="button" class="btn danger" id="mDel">삭제</button>' : '')
      + '<button type="button" class="btn ghost" data-close="1">취소</button>'
      + '<button type="submit" class="btn primary">' + (cp ? '저장' : '추가') + '</button>';
    openModal(cp ? '캠페인 수정' : '캠페인 추가', body, foot);

    var platSel = $id('fPlatform'), bidInput = $id('fBid');
    platSel.addEventListener('change', function () {
      if (bidInput.value !== '') return;
      bidInput.placeholder = platSel.value === '네이버 쇼핑검색' ? '최저 50' : '최저 70';
    });
    if (cp) {
      $id('mDel').onclick = function () { closeModal(); askDelCampaign(cp.id); };
    }
    sheetForm.onsubmit = function (ev) {
      ev.preventDefault();
      var name = $id('fName').value.trim();
      if (!name) { toast('캠페인명을 입력해 주세요.'); $id('fName').focus(); return; }
      var checked = sheetBody.querySelector('input[name="fStatus"]:checked');
      var data = {
        name: name,
        platform: $id('fPlatform').value,
        status: checked ? checked.value : '준비',
        group: $id('fGroup').value.trim(),
        keywords: $id('fKeywords').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean).join(', '),
        bid: num($id('fBid').value),
        daily: num($id('fDaily').value),
        adTitle: $id('fAdTitle').value.trim(),
        adDesc: $id('fAdDesc').value.trim(),
        url: $id('fUrl').value.trim(),
        memo: $id('fMemo').value.trim(),
        updatedAt: Date.now()
      };
      pushUndo();
      if (cp) {
        Object.keys(data).forEach(function (k) { cp[k] = data[k]; });
      } else {
        data.id = uid(); data.createdAt = Date.now();
        state.campaigns.push(normCamp(data));
      }
      closeModal();
      persist(); renderAll();
      toast(cp ? '캠페인을 수정했습니다.' : '캠페인을 추가했습니다.', true);
    };
  }

  function askDelCampaign(id) {
    var cp = state.campaigns.filter(function (x) { return x.id === id; })[0];
    if (!cp) return;
    var n = state.records.filter(function (r) { return r.campaignId === id; }).length;
    var msg = '“' + esc(cp.name) + '” 캠페인을 삭제할까요?' + (n ? '<br>이 캠페인의 일별 기록 ' + n + '건도 함께 삭제됩니다.' : '');
    confirmBox('캠페인 삭제', msg, '삭제', function () {
      pushUndo();
      var ts = Date.now();
      state.campaigns = state.campaigns.filter(function (x) { return x.id !== id; });
      state.deleted.campaigns[id] = ts;
      state.records = state.records.filter(function (r) {
        if (r.campaignId === id) { state.deleted.records[r.id] = ts; return false; }
        return true;
      });
      if (editingRec && !state.records.some(function (r) { return r.id === editingRec; })) resetRecForm();
      persist(); renderAll();
      toast('캠페인을 삭제했습니다.', true);
    });
  }

  /* ---------- 예산 설정 ---------- */
  function openSettingsModal() {
    var s = state.settings;
    var body = ''
      + '<div class="row2">'
      +   fieldHtml('sBalance', '보유 잔액 (원)', '<input type="number" id="sBalance" inputmode="numeric" min="0" step="100" value="' + esc(num(s.balance)) + '">')
      +   fieldHtml('sNote', '잔액 확인 메모', '<input type="text" id="sNote" maxlength="40" placeholder="2026-12-02 확인 기준" value="' + esc(s.balanceNote) + '">')
      + '</div>'
      + fieldHtml('sCap', '월 예산 상한 (원)', '<input type="number" id="sCap" inputmode="numeric" min="0" step="1000" placeholder="자동 (' + fmt(autoCap()) + '원)" value="' + esc(s.monthlyCap === null || s.monthlyCap === undefined ? '' : num(s.monthlyCap)) + '">')
      + '<p class="sheet-note">비워 두면 자동 상한 — 캠페인 일 예산 합계 ' + won(autoCap() / 30) + ' × 30일 = ' + won(autoCap()) + '원.<br>네이버 검색광고 잔액·월 상한은 직접 넣어 두면 이번 달 광고비 비율이 바로 계산됩니다.<br>네이버 API 실연동 데이터가 있으면 보유 잔액은 API 비즈머니 값이 우선 표시됩니다.</p>';
    var foot = '<button type="button" class="btn ghost" data-close="1">취소</button>'
      + '<button type="submit" class="btn primary">저장</button>';
    openModal('잔액 · 예산 설정', body, foot);
    sheetForm.onsubmit = function (ev) {
      ev.preventDefault();
      pushUndo();
      state.settings.balance = Math.max(0, num($id('sBalance').value));
      state.settings.balanceNote = $id('sNote').value.trim();
      var capRaw = $id('sCap').value.trim();
      state.settings.monthlyCap = capRaw === '' ? null : Math.max(0, num(capRaw));
      state.settings.updatedAt = Date.now();
      closeModal();
      persist(); renderAll();
      toast('잔액·예산 설정을 저장했습니다.', true);
    };
  }

  /* ---------- 일별 기록 폼 ---------- */
  var editingRec = null;
  var recForm = $id('recForm'), recDate = $id('recDate'), recCamp = $id('recCamp'),
      recImp = $id('recImp'), recClicks = $id('recClicks'), recCost = $id('recCost'),
      recOrders = $id('recOrders'), recMemo = $id('recMemo'),
      recSubmit = $id('recSubmit'), recCancel = $id('recCancel');

  function resetRecForm(keepDateAndCamp) {
    editingRec = null;
    recImp.value = ''; recClicks.value = ''; recCost.value = ''; recOrders.value = ''; recMemo.value = '';
    if (!keepDateAndCamp) { recDate.value = todayYmd(); }
    recSubmit.textContent = '기록 저장';
    recCancel.hidden = true;
  }
  function startEditRec(id) {
    var r = state.records.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    editingRec = id;
    recDate.value = r.date;
    renderRecSelect();
    recCamp.value = r.campaignId;
    recImp.value = r.impressions || '';
    recClicks.value = r.clicks || '';
    recCost.value = r.cost || '';
    recOrders.value = r.orders || '';
    recMemo.value = r.memo || '';
    recSubmit.textContent = '수정 저장';
    recCancel.hidden = false;
    var sec = $id('recSec'); if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try { recCost.focus({ preventScroll: true }); } catch (e) {}
  }
  function askDelRecord(id) {
    var r = state.records.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var d = dateBits(r.date);
    confirmBox('기록 삭제', d.md + ' ' + esc(campName(r.campaignId)) + ' 기록(' + won(r.cost) + ')을 삭제할까요?', '삭제', function () {
      pushUndo();
      state.records = state.records.filter(function (x) { return x.id !== id; });
      state.deleted.records[id] = Date.now();
      if (editingRec === id) resetRecForm();
      persist(); renderAll();
      toast('기록을 삭제했습니다.', true);
    });
  }

  recForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!state.campaigns.length) { toast('먼저 캠페인을 추가해 주세요.'); return; }
    var date = recDate.value;
    if (!date) { toast('날짜를 선택해 주세요.'); recDate.focus(); return; }
    var cid = recCamp.value;
    if (!cid) { toast('캠페인을 선택해 주세요.'); recCamp.focus(); return; }
    var data = {
      date: date,
      campaignId: cid,
      impressions: Math.max(0, num(recImp.value)),
      clicks: Math.max(0, num(recClicks.value)),
      cost: Math.max(0, num(recCost.value)),
      orders: Math.max(0, num(recOrders.value)),
      memo: recMemo.value.trim()
    };
    if (editingRec) {
      var r = state.records.filter(function (x) { return x.id === editingRec; })[0];
      pushUndo();
      if (r) { Object.keys(data).forEach(function (k) { r[k] = data[k]; }); r.updatedAt = Date.now(); }
      resetRecForm(true);
      persist(); renderAll();
      toast('기록을 수정했습니다.', true);
    } else {
      data.id = uid(); data.createdAt = Date.now(); data.updatedAt = Date.now();
      state.records.push(normRec(data));
      recImp.value = ''; recClicks.value = ''; recCost.value = ''; recOrders.value = ''; recMemo.value = '';
      persist(); renderAll();
      toast('기록을 저장했습니다.');
      try { recCost.focus({ preventScroll: true }); } catch (e) {}
    }
  });
  recCancel.addEventListener('click', function () { resetRecForm(); });

  /* ---------- 공통 클릭 위임 ---------- */
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');
    if (act === 'settings') openSettingsModal();
    else if (act === 'camp-edit') openCampaignModal(id);
    else if (act === 'camp-del') askDelCampaign(id);
    else if (act === 'rec-edit') startEditRec(id);
    else if (act === 'rec-del') askDelRecord(id);
    else if (act === 'live-refresh') loadLive(true);
  });

  /* ---------- 초기화 ---------- */
  $id('themeBtn').addEventListener('click', function () {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  $id('addCampaignTop').addEventListener('click', function () { openCampaignModal(null); });
  $id('addCampaignBtn').addEventListener('click', function () { openCampaignModal(null); });
  $id('toastUndo').addEventListener('click', doUndo);
  $id('syncPill').addEventListener('click', function () {
    if (!dsync) { toast('동기화를 불러오지 못했습니다. 이 기기에만 저장됩니다.'); return; }
    dsync.refresh().then(function (ok) {
      syncState = ok ? 'on' : 'off'; updateSyncUI();
      if (ok) {
        var rv2 = dsync.value('state');
        if (rv2 !== undefined) {
          mergeRemote(rv2);
          if (rv2 && num(rv2.v) < SCHEMA_V) schedulePut();
        } else schedulePut();
        toast('동기화 확인됨');
      } else toast('연결 안 됨 — 이 기기에만 저장됩니다');
    });
  });

  var rsz = null;
  window.addEventListener('resize', function () {
    clearTimeout(rsz);
    rsz = setTimeout(renderChart, 120);
  });

  var theme = 'light';
  try { theme = localStorage.getItem(THEME_KEY) || 'light'; } catch (e) {}
  applyTheme(theme);

  recDate.value = todayYmd();
  saveLocal();
  renderAll();
  initSync();
  loadLive(false);
})();
