/* 프로크리에이트 Study — app.js
   상태: localStorage('procreate_lab_state_v1') + dsync.js(Supabase dashboard_state, app='procreate-lab')
   3일 주기(D1 학습 → D2 학습 → D3 복습) · 4박자 학습 · XP·스탬프·배지 */
(function () {
  'use strict';

  var D = window.PRLAB;
  var STORE_KEY = 'procreate_lab_state_v1';
  var THEME_KEY = 'procreate_lab_theme';
  var FLAGS = ['learn', 'example', 'task', 'apply'];
  var STEPS = [
    { id: 'learn', n: 1, label: '학습' },
    { id: 'example', n: 2, label: '예시' },
    { id: 'task', n: 3, label: '실전 과제' },
    { id: 'apply', n: 4, label: '응용' },
    { id: 'yt', n: 5, label: '유튜브' }
  ];
  var STEP_IDS = STEPS.map(function (s) { return s.id; });
  var TYPE_LABEL = { video: '영상', playlist: '재생목록', channel: '채널', page: '사이트', doc: '공식 문서' };
  var TYPE_ICON = { video: '▶️', playlist: '📚', channel: '📺', page: '🔗', doc: '📄' };

  /* 데이터 평탄화 */
  var ALL = [];
  D.stages.forEach(function (st) {
    st.lessons.forEach(function (l, i) { ALL.push({ l: l, st: st, i: i }); });
  });
  var BY_ID = {};
  ALL.forEach(function (x) { BY_ID[x.l.id] = x; });

  /* ── 날짜 도우미 ───────────────────────────────────────────── */
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(d, n) { var r = new Date(d.getFullYear(), d.getMonth(), d.getDate()); r.setDate(r.getDate() + n); return r; }
  function diffDays(a, b) {
    var A = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    var B = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((B - A) / 86400000);
  }
  var WEEK_KO = ['일', '월', '화', '수', '목', '금', '토'];
  function dateKo(d) { return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WEEK_KO[d.getDay()] + '요일'; }

  /* ── 상태 ──────────────────────────────────────────────────── */
  function defaultState() { return { v: 1, startDate: ymd(new Date()), xp: 0, lessons: {}, stamps: {}, last: null }; }
  function normalize(s) {
    s.v = 1;
    if (!s.startDate || !/^\d{4}-\d{2}-\d{2}$/.test(s.startDate)) s.startDate = ymd(new Date());
    s.lessons = s.lessons || {};
    s.stamps = s.stamps || {};
    s.last = s.last || null;
    return s;
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) { var s = JSON.parse(raw); if (s && typeof s === 'object') return normalize(s); }
    } catch (e) {}
    return defaultState();
  }
  var state = loadState();
  var ui = { stageId: D.stages[0].id, lessonId: null, step: 'learn', ytStage: D.stages[0].id, previewUrl: null };

  function rec(id) {
    var r = state.lessons[id];
    if (!r) { r = state.lessons[id] = { learn: false, example: false, task: false, apply: false, steps: [], memo: '', updatedAt: 0, doneAt: null }; }
    return r;
  }
  function peek(id) { return state.lessons[id] || null; }
  function isDone(id) { var r = peek(id); return !!(r && r.learn && r.example && r.task && r.apply); }
  function flagOn(id, f) { var r = peek(id); return !!(r && r[f]); }
  function doneFlags(id) { var r = peek(id); return r ? FLAGS.filter(function (f) { return r[f]; }) : []; }

  function computeXP() {
    var xp = 0;
    ALL.forEach(function (x) {
      var r = state.lessons[x.l.id];
      if (!r) return;
      var w = x.l.type === 'capstone' ? 25 : 10;
      FLAGS.forEach(function (f) { if (r[f]) xp += w; });
    });
    return xp;
  }
  function levelOf(xp) {
    if (xp >= 600) return '실전 납품';
    if (xp >= 300) return '단계 완주';
    if (xp >= 100) return '툴 정리';
    return '손풀기';
  }

  /* ── 3일 주기 ──────────────────────────────────────────────── */
  function cycleInfo(date) {
    var d = date || new Date();
    var idx = diffDays(parseYmd(state.startDate), d);
    if (idx < 0) idx = 0;
    var day = (idx % 3) + 1;         // 1·2 학습 / 3 복습
    return { idx: idx, day: day, isStudy: day <= 2 };
  }
  function computeStreak() {
    var cur = new Date(); var start = parseYmd(state.startDate); var streak = 0; var todayK = ymd(new Date());
    var guard = 0;
    while (cur >= start && guard++ < 2000) {
      var ci = cycleInfo(cur);
      if (ci.day === 3) { cur = addDays(cur, -1); continue; }
      var k = ymd(cur);
      if (state.stamps[k]) streak++;
      else if (k !== todayK) break;
      cur = addDays(cur, -1);
    }
    return streak;
  }
  function computeMissed() {
    var missed = 0; var cur = parseYmd(state.startDate); var t = new Date(); var tKey = ymd(t); var guard = 0;
    while (ymd(cur) < tKey && guard++ < 2000) {
      if (cycleInfo(cur).day <= 2 && !state.stamps[ymd(cur)]) missed++;
      cur = addDays(cur, 1);
    }
    return missed;
  }
  function stampCount() { return Object.keys(state.stamps).filter(function (k) { return !!state.stamps[k]; }).length; }

  function nextLesson() {
    for (var i = 0; i < ALL.length; i++) if (!isDone(ALL[i].l.id)) return ALL[i].l;
    return null;
  }
  function todayLesson() {
    if (state.last && state.last.lessonId && BY_ID[state.last.lessonId] && !isDone(state.last.lessonId)) return BY_ID[state.last.lessonId].l;
    return nextLesson();
  }
  function firstOpenStep(l) {
    for (var i = 0; i < FLAGS.length; i++) if (!flagOn(l.id, FLAGS[i])) return FLAGS[i];
    return 'learn';
  }
  function lastCompleted() {
    var best = null, bt = '';
    ALL.forEach(function (x) {
      var r = peek(x.l.id);
      if (r && r.doneAt && (!best || r.doneAt > bt)) { best = x.l; bt = r.doneAt; }
    });
    return best;
  }

  /* ── 저장·동기화 ───────────────────────────────────────────── */
  var sdc = null, syncConnected = false, putTimer = null;
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
    schedulePut();
  }
  function exportProgress() {
    return { startDate: state.startDate, lessons: state.lessons, stamps: state.stamps, last: state.last };
  }
  function schedulePut() {
    if (!sdc) return;
    clearTimeout(putTimer);
    putTimer = setTimeout(function () { try { sdc.put('progress', exportProgress()); } catch (e) {} }, 700);
  }
  function mergeRemote(remote) {
    if (!remote || typeof remote !== 'object') return;
    if (remote.startDate && remote.startDate < state.startDate) state.startDate = remote.startDate;
    var rl = remote.lessons || {};
    Object.keys(rl).forEach(function (id) {
      var b = rl[id]; if (!b) return;
      var a = state.lessons[id];
      if (!a || (Number(b.updatedAt) || 0) > (Number(a.updatedAt) || 0)) {
        state.lessons[id] = {
          learn: !!b.learn, example: !!b.example, task: !!b.task, apply: !!b.apply,
          steps: Array.isArray(b.steps) ? b.steps : [], memo: typeof b.memo === 'string' ? b.memo : '',
          updatedAt: Number(b.updatedAt) || 0, doneAt: b.doneAt || null
        };
      }
    });
    var rs = remote.stamps || {};
    Object.keys(rs).forEach(function (d) { if (rs[d] && !state.stamps[d]) state.stamps[d] = rs[d]; });
    if (remote.last && (!state.last || (Number(remote.last.t) || 0) > (Number(state.last.t) || 0))) state.last = remote.last;
    state.xp = computeXP();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function initSync() {
    if (!window.DSync) return;
    try {
      sdc = window.DSync.open('procreate-lab');
      sdc.on(function (key, value) { if (key === 'progress') { mergeRemote(value); renderAll(); } });
      sdc.start().then(function (ok) { syncConnected = !!ok; updateSyncUI(); });
    } catch (e) { sdc = null; }
  }
  function updateSyncUI() {
    var f = document.getElementById('footSync');
    if (f) {
      f.classList.toggle('on', syncConnected);
      f.lastChild.textContent = syncConnected ? '기기 동기화 연결됨 (procreate-lab)' : '로컬 저장 전용 — 오프라인';
    }
    var l = document.getElementById('syncLine');
    if (l) l.textContent = syncConnected ? '기기 동기화 연결됨' : '로컬 저장';
  }

  /* ── 유틸 ──────────────────────────────────────────────────── */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function stripCap(t) { return String(t).replace(/^캡스톤\s*C\d+\s*·\s*/, ''); }
  function ytType(k) { var y = D.youtube[k]; return y ? y.type : 'page'; }
  function ytSearchUrl(y) {
    var q = encodeURIComponent(y.search || y.label);
    return (y.type === 'doc' || y.type === 'page') ? 'https://www.google.com/search?q=' + q : 'https://www.youtube.com/results?search_query=' + q;
  }
  function ytCard(key) {
    var y = D.youtube[key]; if (!y) return '';
    var lang = y.lang === 'ko' ? '<span class="tag ko">한국어</span>' : '<span class="tag">영어</span>';
    return '<article class="yt-item">' +
      '<span class="yt-ico" aria-hidden="true">' + (TYPE_ICON[y.type] || '🔗') + '</span>' +
      '<div class="yt-main">' +
        '<div class="yt-label">' + esc(y.label) + '</div>' +
        '<div class="yt-meta"><span class="tag">' + esc(y.channel) + '</span>' + lang + '<span class="tag">' + (TYPE_LABEL[y.type] || '자료') + '</span><span>' + esc(y.note || '') + '</span></div>' +
      '</div>' +
      '<div class="yt-links">' +
        '<a href="' + esc(y.url) + '" target="_blank" rel="noopener">열기 ↗</a>' +
        '<a class="alt" href="' + ytSearchUrl(y) + '" target="_blank" rel="noopener">검색</a>' +
      '</div>' +
    '</article>';
  }
  function keyChip(k) {
    return '<button class="kchip" type="button" data-copy="' + esc(k.k) + '" title="클릭하면 복사"><kbd>' + esc(k.k) + '</kbd><span>' + esc(k.d) + '</span></button>';
  }
  function dotsHtml(id) {
    return '<span class="dots" aria-hidden="true">' + FLAGS.map(function (f) { return '<i class="' + (flagOn(id, f) ? 'on' : '') + '"></i>'; }).join('') + '</span>';
  }
  function stateLabel(id) {
    if (isDone(id)) return '<span class="lc-state done">완료 ✓</span>';
    var d = doneFlags(id).length;
    if (d > 0) return '<span class="lc-state prog">' + d + '/4 진행 중</span>';
    return '<span class="lc-state">시작 전</span>';
  }

  /* ── 렌더: 상단 칩 ─────────────────────────────────────────── */
  function renderTopMeta() {
    var ci = cycleInfo();
    var cc = document.getElementById('cycleChip');
    cc.textContent = ci.day === 3 ? 'D3 복습·휴식' : 'D' + ci.day + ' 학습';
    cc.className = 'chip ' + (ci.day === 3 ? '' : 'point');
    if (ci.day !== 3) { cc.innerHTML = '<span class="dot"></span>D' + ci.day + ' 학습'; }
    var xp = computeXP();
    document.getElementById('xpChip').innerHTML = 'XP <b>' + xp + '</b> · ' + levelOf(xp);
    var tb = document.getElementById('themeBtn');
    tb.textContent = document.documentElement.dataset.theme === 'dark' ? '☀' : '☾';
  }

  /* ── 렌더: 4단계 탭 ────────────────────────────────────────── */
  function stageDone(st) {
    var lessons = st.lessons.filter(function (l) { return l.type !== 'capstone'; });
    var doneL = lessons.filter(function (l) { return isDone(l.id); }).length;
    var cap = st.lessons.filter(function (l) { return l.type === 'capstone'; })[0];
    var capDone = cap && isDone(cap.id) ? 1 : 0;
    return { doneL: doneL, totalL: lessons.length, capDone: capDone, units: doneL + capDone, totalUnits: st.lessons.length };
  }
  function renderStageTabs() {
    var host = document.getElementById('stageTabs');
    host.innerHTML = D.stages.map(function (st) {
      var s = stageDone(st);
      var pct = Math.round(s.units / s.totalUnits * 100);
      var on = st.id === ui.stageId;
      return '<button type="button" role="tab" class="stage-tab' + (on ? ' on' : '') + '" data-stage="' + st.id + '" aria-selected="' + on + '">' +
        '<span class="st-top"><span class="st-num">' + st.level + '단계</span><span class="st-title">' + esc(st.title) + '</span>' +
        '<span class="st-meta">' + s.doneL + '/' + s.totalL + (s.capDone ? ' · 🏁' : '') + ' · ' + st.minutes + '분</span></span>' +
        '<span class="st-sub">' + esc(st.tagline) + '</span>' +
        '<span class="st-bar"><i style="width:' + pct + '%"></i></span>' +
      '</button>';
    }).join('');
  }

  /* ── 렌더: 오늘의 세션 ─────────────────────────────────────── */
  function renderToday() {
    var host = document.getElementById('todayBody');
    var ci = cycleInfo();
    var now = new Date();
    var k = ymd(now);
    var head = '<div class="eyebrow"><span class="pt">D' + ci.day + (ci.day === 3 ? ' 복습·휴식' : ' 학습') + '</span><span>·</span><span>' + dateKo(now) + '</span></div>';

    if (ci.day === 3) {
      var lc = lastCompleted();
      var memo = lc && peek(lc.id) ? (peek(lc.id).memo || '') : '';
      var done = state.stamps[k] === 'review';
      host.innerHTML = head +
        '<h2>오늘은 복습일 — 새 레슨은 내일</h2>' +
        '<p class="why">어제(또는 최근) 완료한 레슨의 메모와 과제를 5분만 확인한다. D3은 복습·휴식이라 오늘 완료 스탬프는 학습일 스트릭을 끊지 않는다.</p>' +
        (lc ? '<div class="task-line"><b>최근 완료</b> — ' + esc(lc.id) + ' ' + esc(stripCap(lc.title)) + (memo ? ' <span style="color:var(--text-3)">· 메모: ' + esc(memo.slice(0, 80)) + '</span>' : ' <span style="color:var(--text-3)">· 메모 없음</span>') + '</div>' : '') +
        '<div class="today-actions">' +
          '<button type="button" class="btn' + (done ? ' ok' : '') + '" data-action="review-done"' + (done ? ' disabled' : '') + '>' + (done ? '복습 완료 ✓' : '복습 완료로 표시') + '</button>' +
          (lc ? '<button type="button" class="btn ghost" data-open="' + lc.id + '" data-open-step="task">최근 레슨 열기</button>' : '') +
          (nextLesson() ? '<button type="button" class="btn ghost" data-open="' + nextLesson().id + '" data-open-step="learn">그래도 새 레슨 보기</button>' : '') +
        '</div>';
      return;
    }

    var l = todayLesson();
    if (!l) {
      host.innerHTML = head +
        '<h2>24레슨 + 4캡스톤 완주</h2>' +
        '<p class="why">전체 커리큘럼을 모두 마쳤다. 복습일에는 최근 레슨 메모를 다시 보고, 다음은 만든 브러시·굿즈 세트를 포트폴리오로 정리한다.</p>' +
        '<div class="today-actions"><button type="button" class="btn" data-open="pc-c4" data-open-step="apply">마지막 캡스톤 보기</button></div>';
      return;
    }
    var x = BY_ID[l.id];
    var r = peek(l.id) || {};
    var curStep = firstOpenStep(l);
    var isResume = !!(state.last && state.last.lessonId === l.id);
    var ytKey = l.youtube && l.youtube[0];
    var yt = ytKey ? D.youtube[ytKey] : null;

    var mini = FLAGS.map(function (f) {
      var on = !!r[f];
      var cls = on ? 'done' : (f === curStep ? 'now' : '');
      var lab = { learn: '① 학습', example: '② 예시', task: '③ 실전 과제', apply: '④ 응용' }[f];
      return '<span class="mini-step ' + cls + '">' + (on ? '✓ ' : '') + lab + '</span>';
    }).join('');

    host.innerHTML = head +
      '<h2>' + esc(l.id) + ' ' + esc(stripCap(l.title)) + '<span class="mins">' + l.minutes + '분 · ' + (l.type === 'capstone' ? '캡스톤' : esc(x.st.title)) + '</span></h2>' +
      '<p class="why">' + esc(l.why) + '</p>' +
      '<div class="mini-steps">' + mini + '</div>' +
      '<div class="task-line"><b>실전 과제</b> — ' + esc(l.task.name) + ' <span style="color:var(--text-3)">· 제출물: ' + esc(l.task.deliverable) + '</span></div>' +
      '<div class="today-keys">' + l.keys.slice(0, 3).map(keyChip).join('') + '</div>' +
      (yt ? '<div class="task-line" style="margin-top:10px">▶ <a class="link-btn" href="' + esc(yt.url) + '" target="_blank" rel="noopener">' + esc(yt.label) + ' ↗</a></div>' : '') +
      '<div class="today-actions">' +
        '<button type="button" class="btn" data-open="' + l.id + '" data-open-step="' + curStep + '">' + (isResume || doneFlags(l.id).length ? '이어서 계속 →' : '세션 시작 →') + '</button>' +
        (state.last && BY_ID[state.last.lessonId] ? '<button type="button" class="btn ghost" data-action="resume">📌 오늘의 이어하기<span style="color:var(--text-3);font-weight:500"> · ' + esc(state.last.lessonId) + ' ' + esc(stepLabel(state.last.step)) + '</span></button>' : '') +
      '</div>';
  }
  function stepLabel(s) {
    var m = { learn: '학습', example: '예시', task: '실전 과제', apply: '응용', yt: '유튜브' };
    return m[s] || '학습';
  }

  /* ── 렌더: 3일 주기 ────────────────────────────────────────── */
  function renderCycle() {
    var host = document.getElementById('cyclePanel');
    var today = new Date();
    var monday = addDays(today, -((today.getDay() + 6) % 7));
    var start = parseYmd(state.startDate);
    var tKey = ymd(today);
    var wk = '';
    for (var i = 0; i < 7; i++) {
      var d = addDays(monday, i);
      var k = ymd(d);
      var before = d < start;
      var ci = cycleInfo(d);
      var stamp = state.stamps[k];
      var cls = '', mark = '';
      if (before) { cls = 'before'; mark = '–'; }
      else if (stamp) { cls = 'done'; mark = '✓'; }
      else if (ci.day === 3) { cls = 'review'; mark = '○'; }
      else if (k < tKey) { cls = 'study missed'; mark = '이월'; }
      else { cls = 'study'; mark = '●'; }
      if (k === tKey) cls += ' today';
      var markTitle = { '✓': stamp === 'review' ? '복습 완료' : '학습 완료', '○': '복습일', '●': '학습일', '이월': '미완료 — 다음 학습일로 이월', '–': '시작 전' }[mark] || '';
      wk += '<div class="day ' + cls + '" title="' + k + ' ' + markTitle + '"><span class="dw">' + WEEK_KO[d.getDay()] + '</span><span class="dn">' + d.getDate() + '</span><span class="dm">' + mark + '</span></div>';
    }
    var cells = '';
    var todayIdx = diffDays(start, today);
    for (var n = 0; n < 28; n++) {
      var dd = addDays(start, n);
      var kk = ymd(dd);
      var stp = state.stamps[kk];
      var c = stp ? stp : (n > todayIdx ? 'future' : '');
      cells += '<i class="' + c + '" title="' + kk + (stp ? (stp === 'review' ? ' 복습' : ' 학습') : '') + '"></i>';
    }
    var ciT = cycleInfo(today);
    var reviewDone = state.stamps[tKey] === 'review';
    host.innerHTML =
      '<div class="eyebrow"><span>3일 주기</span><span>·</span><span>D1 학습 → D2 학습 → D3 복습</span></div>' +
      '<div class="week">' + wk + '</div>' +
      '<div class="cycle-stats">' +
        '<div class="cstat"><b>' + computeStreak() + '</b><span>연속 세션</span></div>' +
        '<div class="cstat"><b>' + computeMissed() + '</b><span>이월</span></div>' +
        '<div class="cstat"><b>' + stampCount() + '<span style="font-size:13px;font-weight:600;color:var(--text-3)"> / 28</span></b><span>스탬프</span></div>' +
      '</div>' +
      '<div class="stampbook" aria-label="스탬프북 28칸">' + cells + '</div>' +
      '<div class="cycle-foot">' +
        '<span id="syncLine">' + (syncConnected ? '기기 동기화 연결됨' : '로컬 저장') + '</span>' +
        (ciT.day === 3
          ? '<button type="button" class="btn sm' + (reviewDone ? ' ok' : '') + '" data-action="review-done"' + (reviewDone ? ' disabled' : '') + '>' + (reviewDone ? '복습 완료 ✓' : '오늘 복습 완료') + '</button>'
          : '<span>오늘은 학습일 D' + ciT.day + ' · 시작 ' + state.startDate + '</span>') +
      '</div>';
  }

  /* ── 렌더: 단계 레슨 그리드 ────────────────────────────────── */
  function renderStage() {
    var st = D.stages.filter(function (s) { return s.id === ui.stageId; })[0] || D.stages[0];
    document.querySelector('#stageTitle .t').textContent = st.level + '단계 · ' + st.title + ' — ' + st.sub;
    document.getElementById('stageGoal').textContent = st.goal;
    var s = stageDone(st);
    var doneMin = st.lessons.filter(function (l) { return isDone(l.id); }).reduce(function (a, l) { return a + l.minutes; }, 0);
    document.getElementById('stageMeta').textContent = '레슨 ' + s.doneL + '/' + s.totalL + ' · 캡스톤 ' + (s.capDone ? '완료' : '미완료') + ' · 완료 ' + doneMin + '분 / ' + st.minutes + '분';

    var grid = document.getElementById('lessonGrid');
    grid.innerHTML = st.lessons.map(function (l, i) {
      var active = l.id === ui.lessonId;
      var num = l.type === 'capstone' ? '' : pad(i + 1);
      var memo = peek(l.id) && peek(l.id).memo ? '<span class="lc-memo" title="메모 있음">📝</span>' : '';
      if (l.type === 'capstone') {
        return '<button type="button" class="lcard capstone' + (active ? ' active' : '') + '" data-lesson="' + l.id + '">' +
          '<span class="cap-main">' +
            '<span class="lc-top"><span class="cap-tag">🏁 캡스톤 C' + st.level + '</span><span class="lc-id">' + l.id + '</span><span class="lc-min">' + l.minutes + '분</span></span>' +
            '<span class="lc-title">' + esc(stripCap(l.title)) + '</span>' +
            '<span style="font-size:13.5px;color:var(--text-3)">제출물 — ' + esc(l.task.deliverable) + '</span>' +
          '</span>' +
          '<span class="lc-foot">' + dotsHtml(l.id) + memo + stateLabel(l.id) + '</span>' +
        '</button>';
      }
      return '<button type="button" class="lcard' + (active ? ' active' : '') + '" data-lesson="' + l.id + '">' +
        '<span class="lc-top"><span class="lc-id">' + l.id + '</span><span class="lc-id" style="font-weight:500">L' + num + '</span><span class="lc-min">' + l.minutes + '분</span></span>' +
        '<span class="lc-title">' + esc(l.title) + '</span>' +
        '<span class="lc-foot">' + dotsHtml(l.id) + memo + stateLabel(l.id) + '</span>' +
      '</button>';
    }).join('');
  }

  /* ── 렌더: 레슨 상세 ───────────────────────────────────────── */
  function renderDetail() {
    var sec = document.getElementById('detailSection');
    var x = ui.lessonId ? BY_ID[ui.lessonId] : null;
    if (!x) { sec.hidden = true; return; }
    sec.hidden = false;
    var l = x.l, st = x.st, r = peek(l.id) || {};
    var prev = ALL[ALL.indexOf(x) - 1], next = ALL[ALL.indexOf(x) + 1];

    /* 헤드 */
    var status = isDone(l.id)
      ? '<span class="status-pill done">레슨 완료 ✓</span>'
      : (doneFlags(l.id).length ? '<span class="status-pill prog">' + doneFlags(l.id).length + '/4 진행 중</span>' : '<span class="status-pill">시작 전</span>');
    document.getElementById('detailHead').innerHTML =
      '<div class="detail-head">' +
        '<div>' +
          '<div class="crumb"><b>' + st.level + '단계 ' + esc(st.title) + '</b><span>/</span><span>' + esc(l.id) + (l.type === 'capstone' ? ' · 캡스톤' : '') + '</span><span>/</span><span>' + l.minutes + '분</span></div>' +
          '<h2>' + (l.type === 'capstone' ? '🏁 ' : '') + esc(stripCap(l.title)) + '</h2>' +
          '<p class="dwhy">' + esc(l.why) + '</p>' +
        '</div>' +
        '<div class="d-actions">' +
          status +
          (prev ? '<button type="button" class="btn sm ghost" data-open="' + prev.l.id + '" data-open-step="' + firstOpenStep(prev.l) + '">‹ 이전</button>' : '') +
          (next ? '<button type="button" class="btn sm ghost" data-open="' + next.l.id + '" data-open-step="' + firstOpenStep(next.l) + '">다음 ›</button>' : '') +
        '</div>' +
      '</div>';

    /* 스텝퍼 */
    var stepper = STEPS.map(function (s) {
      var done = s.id === 'yt' ? false : !!r[s.id];
      var on = s.id === ui.step;
      return '<button type="button" role="tab" aria-selected="' + on + '" class="step-tab' + (on ? ' on' : '') + (done ? ' done' : '') + '" data-step="' + s.id + '">' +
        '<span class="n">' + (done && !on ? '✓' : s.n) + '</span>' + s.label + (done && on ? ' <span class="tick">✓</span>' : '') +
      '</button>';
    }).join('');
    document.getElementById('detailStepper').innerHTML = stepper;

    /* 본문 */
    document.getElementById('detailBody').innerHTML = paneHtml(l, x.st, r, ui.step);
    document.getElementById('detailAside').innerHTML = asideHtml(l, x.st, r);

    /* 타이머 등 다른 곳 영향 없음 */
  }

  function paneHtml(l, st, r, step) {
    if (step === 'learn') {
      return '<div class="pane">' +
        '<h3>① 학습 — 핵심 기능·원리</h3>' +
        '<p class="pane-sub">읽고 끝내지 말고, iPad를 옆에 두고 같은 동작을 한 번씩 해 본다. 제스처·버튼은 오른쪽 칸에서 클릭해 복사한다.</p>' +
        '<div class="blk"><div class="blk-t">학습 핵심</div><ul class="learn-list num">' + l.learn.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="blk"><div class="blk-t">공식 기준 문서</div>' + docLine(l) + '</div>' +
        paneFoot(l.id, 'learn', r.learn, '학습 완료', '학습을 다 읽고 동작을 해 봤으면 체크한다.') +
      '</div>';
    }
    if (step === 'example') {
      var y = l.youtube && l.youtube[0] ? D.youtube[l.youtube[0]] : null;
      return '<div class="pane">' +
        '<h3>② 예시 — 결과물 스펙</h3>' +
        '<p class="pane-sub">완성 예시를 먼저 보고 "무엇을 확인할지" 3가지를 정한 뒤 시작한다.</p>' +
        '<div class="example-box">' +
          '<div class="ex-title">' + esc(l.example.title) + '</div>' +
          '<div class="ex-spec">' + esc(l.example.spec) + '</div>' +
          '<ul>' + l.example.look.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        (y ? '<div class="blk"><div class="blk-t">참고 영상</div><div class="yt-list">' + ytCard(l.youtube[0]) + '</div></div>' : '') +
        paneFoot(l.id, 'example', r.example, '예시 확인', '예시의 스펙·볼 것 3가지를 확인했으면 체크한다.') +
      '</div>';
    }
    if (step === 'task') {
      var steps = l.task.steps;
      var arr = r.steps || [];
      var allDone = steps.length > 0 && steps.every(function (_, i) { return !!arr[i]; });
      return '<div class="pane">' +
        '<h3>③ 실전 과제 — ' + esc(l.task.name) + '</h3>' +
        '<p class="pane-sub">iPad에서 직접 하고, 단계마다 체크한다. 모든 단계를 체크하면 과제 완료.</p>' +
        '<div class="blk"><div class="task-steps">' + steps.map(function (t, i) {
          return '<label class="task-step"><input type="checkbox" data-stepcheck data-id="' + l.id + '" data-idx="' + i + '"' + (arr[i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label>';
        }).join('') + '</div></div>' +
        '<div class="deliverable">' + esc(l.task.deliverable) + '</div>' +
        '<div class="memo-wrap"><label for="memoBox">메모 — 막힌 점·설정값·걸린 시간</label>' +
          '<textarea class="memo" id="memoBox" data-memo data-id="' + l.id + '" placeholder="예: 스트림라인 60% · 밑색은 #E9E4DA · 38분 걸림">' + esc(r.memo || '') + '</textarea></div>' +
        '<div class="file-row"><label class="file-btn">결과 이미지 미리보기 (로컬)<input type="file" accept="image/*" data-file data-id="' + l.id + '"></label><span class="hint">서버로 업로드되지 않고 이 화면에서만 보인다.</span></div>' +
        (ui.previewUrl && ui.previewFor === l.id ? '<div class="preview"><img src="' + esc(ui.previewUrl) + '" alt="과제 결과 미리보기"></div>' : '') +
        (allDone ? '<div class="blk"><span class="status-pill done">과제 완료 ✓</span></div>' : '') +
        paneFoot(l.id, 'task', r.task, null, '') +
      '</div>';
    }
    if (step === 'apply') {
      return '<div class="pane">' +
        '<h3>④ 응용 — 실무 변형 1개</h3>' +
        '<p class="pane-sub">같은 기능을 내 작업에 바꿔 쓴다. 이 단계까지 체크하면 레슨 완료 스탬프.</p>' +
        '<div class="example-box"><div class="ex-title">응용 미션</div><div class="ex-spec" style="font-size:15.5px;color:var(--text)">' + esc(l.apply) + '</div></div>' +
        '<div class="blk"><div class="blk-t">배운 점 한 줄</div><p class="sub" style="color:var(--text-2)">③ 실전 과제의 메모 칸에 적어 두면 복습일(D3)에 그대로 다시 본다.</p></div>' +
        paneFoot(l.id, 'apply', r.apply, '응용 완료', '응용까지 끝냈으면 체크 — 레슨 완료 스탬프가 찍힌다.') +
      '</div>';
    }
    /* yt */
    var list = (l.youtube || []).map(function (k) { return ytCard(k); }).join('');
    var fq = encodeURIComponent('프로크리에이트 ' + stripCap(l.title));
    return '<div class="pane">' +
      '<h3>⑤ 추천 유튜브 — 이 레슨의 영상</h3>' +
      '<p class="pane-sub">링크가 깨지면 옆의 검색 링크(채널명·제목)로 찾는다. 재생목록은 순번이 바뀔 수 있어 재생목록 링크를 기준으로 둔다.</p>' +
      '<div class="blk"><div class="yt-list">' + (list || '<div class="empty-note">등록된 영상 없음</div>') + '</div></div>' +
      '<div class="yt-fallback">직접 검색 — <a href="https://www.youtube.com/results?search_query=' + fq + '" target="_blank" rel="noopener">유튜브에서 "프로크리에이트 ' + esc(stripCap(l.title)) + '" 검색 ↗</a></div>' +
      '<div class="pane-foot"><span class="note">영상은 참고 — 1회 시청 후 바로 ③ 실전 과제로 넘어간다.</span>' +
      '<button type="button" class="btn sm" data-step="task">실전 과제로 →</button></div>' +
    '</div>';
  }
  function docLine(l) {
    var k = (l.youtube || []).filter(function (k) { return D.youtube[k] && D.youtube[k].type === 'doc'; })[0];
    if (!k) {
      return '<a class="link-btn" href="https://help.procreate.com/procreate/handbook/introduction" target="_blank" rel="noopener">Procreate Handbook — Introduction (공식 기준) ↗</a>';
    }
    var y = D.youtube[k];
    return '<a class="link-btn" href="' + esc(y.url) + '" target="_blank" rel="noopener">' + esc(y.label) + ' ↗</a>';
  }
  function paneFoot(id, field, val, label, note) {
    if (!label) return '<div class="pane-foot"><span class="note">' + esc(note || '') + '</span></div>';
    return '<div class="pane-foot">' +
      '<span class="note">' + esc(note || '') + '</span>' +
      '<button type="button" class="btn sm' + (val ? ' ok' : '') + '" data-toggle="' + field + '" data-id="' + id + '">' + (val ? '✓ ' + esc(label) : esc(label) + ' 체크') + '</button>' +
    '</div>';
  }

  function asideHtml(l, st, r) {
    var yts = (l.youtube || []).map(function (k) {
      var y = D.youtube[k]; if (!y) return '';
      return '<div style="padding:6px 0;border-bottom:1px solid var(--line)"><a href="' + esc(y.url) + '" target="_blank" rel="noopener" style="font-size:13.5px;font-weight:600;color:var(--point-ink)">' + esc(y.channel) + ' — ' + esc(y.label.replace(/^.*?—\s*/, '')) + ' ↗</a><div style="font-size:12px;color:var(--text-3);margin-top:1px">' + esc(y.note || '') + '</div></div>';
    }).join('');
    var rub = l.rubric ? '<div class="aside-block"><h3>🏁 자기 점검 4항</h3><ul class="rubric">' + l.rubric.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' : '';
    return '<div class="aside-block">' +
        '<h3>🖐️ 이 레슨의 제스처·버튼</h3>' +
        '<div class="kchips">' + l.keys.map(keyChip).join('') + '</div>' +
      '</div>' +
      '<div class="aside-block">' +
        '<h3>▶️ 이 레슨의 영상</h3>' + (yts || '<span class="sub">없음</span>') +
      '</div>' +
      rub +
      '<div class="aside-block">' +
        '<h3>ℹ️ 레슨 정보</h3>' +
        '<div style="font-size:13.5px;color:var(--text-2);display:flex;flex-direction:column;gap:4px">' +
          '<span>ID <b>' + esc(l.id) + '</b> · ' + l.minutes + '분</span>' +
          '<span>' + st.level + '단계 ' + esc(st.title) + ' · ' + esc(st.tagline) + '</span>' +
          '<span>4박자 완료 ' + doneFlags(l.id).length + '/4</span>' +
        '</div>' +
        (isDone(l.id) ? '<div style="margin-top:10px"><span class="status-pill done">완료 ✓ ' + (r.doneAt ? esc(String(r.doneAt).slice(0, 10)) : '') + '</span></div>' : '') +
      '</div>';
  }

  /* ── 렌더: 유튜브 라이브러리 ───────────────────────────────── */
  function renderYt() {
    var lib = D.ytLibrary.filter(function (g) { return g.stage === ui.ytStage; })[0] || D.ytLibrary[0];
    document.getElementById('ytFilter').innerHTML = D.ytLibrary.map(function (g) {
      var st = D.stages.filter(function (s) { return s.id === g.stage; })[0];
      return '<button type="button" class="fchip' + (g.stage === ui.ytStage ? ' on' : '') + '" data-yt-stage="' + g.stage + '">' + (st ? st.level + '단계 ' + esc(st.title) : g.title) + ' · ' + g.keys.length + '</button>';
    }).join('');
    document.getElementById('ytMeta').textContent = lib.title + ' · ' + lib.keys.length + '개';
    document.getElementById('ytGrid').innerHTML = lib.keys.map(ytCard).join('');
    document.getElementById('ytOfficial').innerHTML = '<span class="lbl">공식 문서</span>' + D.official.map(function (k) {
      var y = D.youtube[k]; if (!y) return '';
      var short = y.label.replace(/^.*?—\s*/, '');
      return '<a href="' + esc(y.url) + '" target="_blank" rel="noopener" title="' + esc(y.label) + '">' + esc(short) + ' ↗</a>';
    }).join('');
  }

  /* ── 렌더: 기록·배지 ───────────────────────────────────────── */
  function badgeEarned(id) {
    switch (id) {
      case 'first-canvas': return isDone('pc-01');
      case 'gesture-8': return flagOn('pc-01', 'task');
      case 'color-drop': return isDone('pc-03');
      case 'layer-master': return isDone('pc-04');
      case 'quick-shape': return isDone('pc-05');
      case 'anim-loop': return isDone('pc-12');
      case 'brush-maker': return isDone('pc-13');
      case 'goods-ready': return isDone('pc-19');
      case 'first-capstone': return isDone('pc-c1');
      case 'streak-7': return computeStreak() >= 7;
    }
    return false;
  }
  function renderRecord() {
    var lessonsDone = ALL.filter(function (x) { return x.l.type !== 'capstone' && isDone(x.l.id); });
    var capsDone = ALL.filter(function (x) { return x.l.type === 'capstone' && isDone(x.l.id); });
    var mins = ALL.filter(function (x) { return isDone(x.l.id); }).reduce(function (a, x) { return a + x.l.minutes; }, 0);
    var earned = D.badges.filter(function (b) { return badgeEarned(b.id); }).length;
    document.getElementById('recordMeta').textContent = '배지 ' + earned + '/' + D.badges.length;
    document.getElementById('recordStats').innerHTML =
      '<div class="rstat pt"><b>' + lessonsDone.length + '<span style="font-size:15px;font-weight:600;color:var(--text-3)"> / 24</span></b><span>완료 레슨</span></div>' +
      '<div class="rstat"><b>' + capsDone.length + '<span style="font-size:15px;font-weight:600;color:var(--text-3)"> / 4</span></b><span>완료 캡스톤</span></div>' +
      '<div class="rstat"><b>' + computeXP() + '</b><span>XP · ' + levelOf(computeXP()) + '</span></div>' +
      '<div class="rstat"><b>' + mins + '<span style="font-size:15px;font-weight:600;color:var(--text-3)">분</span></b><span>완료 레슨 예상 시간</span></div>';
    document.getElementById('badgeGrid').innerHTML = D.badges.map(function (b) {
      var on = badgeEarned(b.id);
      return '<div class="badge' + (on ? ' on' : '') + '" title="' + esc(b.desc) + '"><span class="b-ico" aria-hidden="true">' + b.icon + '</span><div><b>' + esc(b.title) + '</b><span>' + esc(b.desc) + '</span></div></div>';
    }).join('');
  }

  function renderAll() {
    renderTopMeta();
    renderStageTabs();
    renderToday();
    renderCycle();
    renderStage();
    renderDetail();
    updateSyncUI();
    renderYt();
    renderRecord();
  }

  /* ── 동작 ──────────────────────────────────────────────────── */
  function writeHash() {
    if (!ui.lessonId) return;
    try { history.replaceState(null, '', '#' + ui.lessonId + '/' + ui.step); } catch (e) {}
  }
  function readHash() {
    var h = location.hash.replace(/^#/, '');
    if (!h) return;
    var p = h.split('/');
    if (BY_ID[p[0]]) {
      ui.lessonId = p[0];
      ui.stageId = BY_ID[p[0]].st.id;
      if (STEP_IDS.indexOf(p[1]) >= 0) ui.step = p[1];
    }
  }
  function openLesson(id, step, scroll) {
    if (!BY_ID[id]) return;
    ui.lessonId = id;
    ui.stageId = BY_ID[id].st.id;
    ui.step = (step && STEP_IDS.indexOf(step) >= 0) ? step : firstOpenStep(BY_ID[id].l);
    state.last = { lessonId: id, step: ui.step, t: Date.now() };
    save();
    writeHash();
    renderAll();
    if (scroll !== false) {
      var el = document.getElementById('detailSection');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  function setStep(step) {
    if (STEP_IDS.indexOf(step) < 0 || !ui.lessonId) return;
    ui.step = step;
    if (state.last && state.last.lessonId === ui.lessonId) { state.last.step = step; state.last.t = Date.now(); save(); }
    writeHash();
    renderDetail();
  }
  function switchStage(id) {
    var st = D.stages.filter(function (s) { return s.id === id; })[0];
    if (!st) return;
    ui.stageId = id;
    var target = st.lessons.filter(function (l) { return !isDone(l.id); })[0] || st.lessons[0];
    ui.lessonId = target.id;
    ui.step = firstOpenStep(target);
    writeHash();
    renderAll();
    var el = document.getElementById('stageSection');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function toggleFlag(lessonId, field, val) {
    var x = BY_ID[lessonId]; if (!x) return;
    var r = rec(lessonId);
    var next = (val === undefined) ? !r[field] : !!val;
    r[field] = next;
    r.updatedAt = Date.now();
    if (isDone(lessonId)) {
      if (!r.doneAt) { r.doneAt = new Date().toISOString(); onLessonComplete(x.l); }
    } else {
      r.doneAt = null;
    }
    state.xp = computeXP();
    save();
    renderAll();
  }
  function onLessonComplete(l) {
    var ci = cycleInfo();
    var k = ymd(new Date());
    var extra = '';
    if (ci.day <= 2 && state.stamps[k] !== 'study') { state.stamps[k] = 'study'; extra = ' · 오늘 학습 스탬프'; }
    var w = l.type === 'capstone' ? 100 : 40;
    toast((l.type === 'capstone' ? '캡스톤 완료' : '레슨 완료') + ' · +' + w + 'XP' + extra);
  }
  function toggleStep(lessonId, i, val) {
    var x = BY_ID[lessonId]; if (!x) return;
    var r = rec(lessonId);
    var len = x.l.task.steps.length;
    var arr = [];
    for (var k = 0; k < len; k++) arr[k] = !!(r.steps && r.steps[k]);
    arr[i] = (val === undefined) ? !arr[i] : !!val;
    r.steps = arr;
    r.updatedAt = Date.now();
    var all = len > 0 && arr.every(Boolean);
    var was = r.task;
    r.task = all;
    if (all && !was) {
      r.updatedAt = Date.now();
      if (isDone(lessonId)) { if (!r.doneAt) { r.doneAt = new Date().toISOString(); onLessonComplete(x.l); } }
      else toast('실전 과제 완료');
    } else if (!all) {
      r.doneAt = null;
    }
    state.xp = computeXP();
    save();
    renderAll();
  }
  var memoTimer = null;
  function onMemo(lessonId, val) {
    var r = rec(lessonId);
    r.memo = val;
    r.updatedAt = Date.now();
    clearTimeout(memoTimer);
    memoTimer = setTimeout(function () { save(); }, 600);
  }
  function reviewDone() {
    var k = ymd(new Date());
    if (state.stamps[k] === 'review') return;
    state.stamps[k] = 'review';
    save();
    renderAll();
    toast('복습 완료 · 오늘 스탬프 기록');
  }

  /* ── 테마 ──────────────────────────────────────────────────── */
  function applyTheme(t) {
    document.documentElement.dataset.theme = (t === 'dark') ? 'dark' : 'light';
    var tb = document.getElementById('themeBtn');
    if (tb) { tb.textContent = t === 'dark' ? '☀' : '☾'; tb.title = t === 'dark' ? '라이트 모드로' : '다크 모드로'; }
  }

  /* ── 타이머 ────────────────────────────────────────────────── */
  var timerTotal = 25 * 60, timerLeft = 25 * 60, timerId = null, timerRunning = false;
  function renderClock() {
    var el = document.getElementById('timerClock');
    if (el) el.textContent = pad(Math.floor(timerLeft / 60)) + ':' + pad(timerLeft % 60);
  }
  function pauseTimer() {
    timerRunning = false;
    if (timerId) { clearInterval(timerId); timerId = null; }
    var b = document.getElementById('timerToggle'); if (b) b.textContent = '시작';
  }
  function startTimer() {
    if (timerRunning) return;
    if (timerLeft <= 0) timerLeft = timerTotal;
    timerRunning = true;
    var b = document.getElementById('timerToggle'); if (b) b.textContent = '일시정지';
    timerId = setInterval(function () {
      timerLeft--;
      if (timerLeft <= 0) { timerLeft = 0; pauseTimer(); toast('25분 집중 종료 — 5분 휴식'); }
      renderClock();
    }, 1000);
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._id);
    toast._id = setTimeout(function () { t.classList.remove('show'); }, 2300);
  }
  function copyText(text) {
    function done() { toast('복사됨: ' + text); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else fallback();
    } catch (e) { fallback(); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done();
      } catch (e2) { toast('복사 실패'); }
    }
  }

  /* ── 이벤트 위임 ───────────────────────────────────────────── */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-stage],[data-lesson],[data-step],[data-toggle],[data-copy],[data-open],[data-action],[data-yt-stage]') : null;
    if (!t) return;
    if (t.dataset.stage !== undefined && t.classList.contains('stage-tab')) { switchStage(t.dataset.stage); return; }
    if (t.dataset.ytStage !== undefined) { ui.ytStage = t.dataset.ytStage; renderYt(); return; }
    if (t.dataset.copy !== undefined) { copyText(t.dataset.copy); return; }
    if (t.dataset.toggle !== undefined) { toggleFlag(t.dataset.id, t.dataset.toggle); return; }
    if (t.dataset.open !== undefined) { openLesson(t.dataset.open, t.dataset.openStep, true); return; }
    if (t.dataset.lesson !== undefined && !t.dataset.toggle) { openLesson(t.dataset.lesson, null, true); return; }
    if (t.dataset.step !== undefined) { setStep(t.dataset.step); return; }
    if (t.dataset.action !== undefined) {
      var a = t.dataset.action;
      if (a === 'resume' && state.last && BY_ID[state.last.lessonId]) openLesson(state.last.lessonId, state.last.step, true);
      else if (a === 'review-done') reviewDone();
      return;
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.matches && t.matches('input[data-stepcheck]')) {
      toggleStep(t.dataset.id, Number(t.dataset.idx), t.checked);
      return;
    }
    if (t.matches && t.matches('input[data-file]')) {
      var f = t.files && t.files[0];
      if (!f) return;
      if (!/^image\//.test(f.type)) { toast('이미지 파일만 미리보기 가능'); return; }
      try {
        if (ui.previewUrl) URL.revokeObjectURL(ui.previewUrl);
        ui.previewUrl = URL.createObjectURL(f);
        ui.previewFor = t.dataset.id;
        renderDetail();
        toast('미리보기 — 이 화면에서만 표시됨');
      } catch (e) { toast('미리보기를 열 수 없음'); }
    }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.matches && t.matches('textarea[data-memo]')) onMemo(t.dataset.id, t.value);
  });
  document.addEventListener('focusout', function (ev) {
    var t = ev.target;
    if (t.matches && t.matches('textarea[data-memo]')) { clearTimeout(memoTimer); save(); }
  });

  document.getElementById('themeBtn').addEventListener('click', function () {
    var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  });
  document.getElementById('timerToggle').addEventListener('click', function () {
    if (timerRunning) pauseTimer(); else startTimer();
  });
  document.getElementById('timerReset').addEventListener('click', function () {
    pauseTimer(); timerLeft = timerTotal; renderClock();
  });
  window.addEventListener('hashchange', function () {
    var prev = ui.lessonId;
    readHash();
    if (ui.lessonId && ui.lessonId !== prev) renderAll(); else renderDetail();
  });

  /* ── 시작 ──────────────────────────────────────────────────── */
  function init() {
    var th = 'light';
    try { th = localStorage.getItem(THEME_KEY) || 'light'; } catch (e) {}
    applyTheme(th);
    readHash();
    var st0 = D.stages[0];
    if (!ui.lessonId) {
      var tl = todayLesson();
      if (tl) { ui.lessonId = tl.id; ui.stageId = BY_ID[tl.id].st.id; ui.step = firstOpenStep(tl); }
      else { ui.lessonId = st0.lessons[0].id; ui.stageId = st0.id; }
    }
    state.xp = computeXP();
    initSync();
    renderAll();
    renderClock();
  }
  init();
})();
