/* ============================================================
   한성 전화영어 — adult-app.js
   상태: localStorage('english_adult_state_v1') + dsync.js
        (Supabase dashboard_state · app='english-adult' · key='state')
   통화 기록: data/sessions.json 자동 불러오기 · ?import= · JSON 붙여넣기
   ============================================================ */
(function () {
  'use strict';

  var D = window.ADULT_DATA;
  var APP_KEY = 'english-adult';
  var STORE_KEY = 'english_adult_state_v1';
  var THEME_KEY = 'english_adult_theme';
  var TAB_KEY = 'english_adult_tab';
  var CHECK_KEYS = ['fluency', 'vocabulary', 'grammar', 'naturalness'];
  var CHECK_LABELS = { fluency: '유창성', vocabulary: '어휘', grammar: '문법', naturalness: '발음·자연스러움' };
  var RATING_LABELS = { strong: '강점', ok: '양호', weak: '보완' };
  var STATUS_LABELS = { done: '출석', makeup: '보강', missed: '결석', planned: '예정' };

  /* ---------- 유틸 ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { var p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function todayYmd() { return ymd(new Date()); }
  function addDays(s, n) { var d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); }
  function dow(s) { return parseYmd(s).getDay(); }
  function fmtKoDate(s) { var d = parseYmd(s); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + D.weekdays[d.getDay()] + ')'; }
  function fmtKoLong(s) { var d = parseYmd(s); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + D.weekdays[d.getDay()] + '요일'; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(v, dflt) { var n = Number(v); return isFinite(n) ? n : (dflt || 0); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function str(x) { return x == null ? '' : String(x); }
  function tOf(v) { if (typeof v === 'number') return v; var t = Date.parse(v); return isFinite(t) ? t : 0; }
  function $id(id) { return document.getElementById(id); }

  function trackById(id) { for (var i = 0; i < D.tracks.length; i++) if (D.tracks[i].id === id) return D.tracks[i]; return null; }
  function scenarioById(trackId, sid) {
    var tr = trackById(trackId); if (!tr) return null;
    for (var i = 0; i < tr.scenarios.length; i++) if (tr.scenarios[i].id === sid) return tr.scenarios[i];
    return null;
  }
  function weekdayTrackId(d) { return D.weekdayTrack[dow(d)] || 'smalltalk'; }

  /* ---------- 상태 ---------- */
  function defaultSchedule() {
    var s = D.defaultSchedule;
    return { days: s.days.slice(), time: s.time, mins: s.mins, level: s.level, speed: s.speed, feedback: s.feedback, trackMode: s.trackMode, goalPerWeek: s.goalPerWeek, memo: s.memo || '', startDate: todayYmd(), updatedAt: 0 };
  }
  function defaultState() {
    return { v: 1, updatedAt: 0, schedule: defaultSchedule(), todayPlan: {}, sessions: [] };
  }
  function oneOf(v, list, dflt) { for (var i = 0; i < list.length; i++) if (list[i].id === v) return v; return dflt; }
  function normSchedule(raw) {
    var s = raw && typeof raw === 'object' ? raw : {};
    var d = defaultSchedule();
    return {
      days: Array.isArray(s.days) ? s.days.map(Number).filter(function (x) { return x >= 0 && x <= 6; }) : d.days,
      time: /^\d{2}:\d{2}$/.test(s.time || '') ? s.time : d.time,
      mins: num(s.mins, d.mins) || d.mins,
      level: oneOf(s.level, D.levels, d.level),
      speed: oneOf(s.speed, D.speeds, d.speed),
      feedback: oneOf(s.feedback, D.feedbackModes, d.feedback),
      trackMode: s.trackMode === 'auto' || !s.trackMode ? 'auto' : (trackById(s.trackMode) ? s.trackMode : 'auto'),
      goalPerWeek: clamp(num(s.goalPerWeek, d.goalPerWeek) || d.goalPerWeek, 1, 7),
      memo: str(s.memo),
      startDate: /^\d{4}-\d{2}-\d{2}$/.test(s.startDate || '') ? s.startDate : d.startDate,
      updatedAt: num(s.updatedAt, 0)
    };
  }
  function normChecklist(raw) {
    var c = raw && typeof raw === 'object' ? raw : {};
    var out = {};
    CHECK_KEYS.forEach(function (k) {
      var x = c[k] && typeof c[k] === 'object' ? c[k] : {};
      out[k] = { level: ['strong', 'ok', 'weak'].indexOf(x.level) >= 0 ? x.level : '', note: str(x.note) };
    });
    return out;
  }
  function normSession(raw) {
    var s = raw && typeof raw === 'object' ? raw : {};
    var date = /^\d{4}-\d{2}-\d{2}$/.test(str(s.date)) ? s.date : todayYmd();
    var status = ['done', 'makeup', 'missed', 'planned'].indexOf(s.status) >= 0 ? s.status : 'done';
    var tr = trackById(s.trackId);
    var m = s.metrics && typeof s.metrics === 'object' ? s.metrics : {};
    var id = str(s.id) || ('a-' + date.replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6));
    var t = tOf(s.updatedAt) || tOf(s.date + 'T23:59:00') || Date.now();
    return {
      id: id, date: date, time: str(s.time), status: status,
      trackId: tr ? tr.id : str(s.trackId), trackLabel: str(s.trackLabel) || (tr ? tr.ko : ''),
      scenarioId: str(s.scenarioId),
      title: str(s.title) || 'English Call', ko: str(s.ko) || '',
      durationMin: Math.max(0, num(s.durationMin, 0)),
      score: (s.score === null || s.score === undefined || s.score === '') ? null : clamp(Math.round(num(s.score, 0)), 0, 100),
      summary: str(s.summary),
      checklist: normChecklist(s.checklist),
      corrections: arr(s.corrections).map(function (c) {
        c = c && typeof c === 'object' ? c : {};
        return { said: str(c.said), better: str(c.better || c.best || c.natural), why: str(c.why || c.reason) };
      }).filter(function (c) { return c.said || c.better; }),
      vocab: arr(s.vocab || s.expressions || s.words).map(function (v) {
        if (typeof v === 'string') return { word: v.trim(), meaning: '', example: '', reviewed: false, reviewedAt: 0 };
        v = v && typeof v === 'object' ? v : {};
        return { word: str(v.word || v.en || v.phrase).trim(), meaning: str(v.meaning || v.ko), example: str(v.example), reviewed: !!v.reviewed, reviewedAt: num(v.reviewedAt, 0) };
      }).filter(function (v) { return v.word; }),
      metrics: { wpm: Math.max(0, num(m.wpm, 0)), filler: Math.max(0, num(m.filler, 0)), talkRatio: Math.max(0, num(m.talkRatio, 0)), sentences: Math.max(0, num(m.sentences, 0)) },
      transcript: arr(s.transcript).map(function (x) {
        x = x && typeof x === 'object' ? x : {};
        return { who: /^(me|나|student|user)$/i.test(str(x.who)) ? 'me' : 'pickle', text: str(x.text) };
      }).filter(function (x) { return x.text; }),
      nextMission: str(s.nextMission),
      example: !!s.example, deleted: !!s.deleted,
      createdAt: num(s.createdAt, 0) || t, updatedAt: t
    };
  }
  function normState(raw) {
    var s = raw && typeof raw === 'object' ? raw : {};
    var st = defaultState();
    st.updatedAt = num(s.updatedAt, 0);
    st.schedule = normSchedule(s.schedule);
    st.sessions = arr(s.sessions).filter(function (x) { return x && x.id; }).map(normSession);
    var tp = s.todayPlan && typeof s.todayPlan === 'object' ? s.todayPlan : {};
    st.todayPlan = {};
    Object.keys(tp).forEach(function (d) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && tp[d] && typeof tp[d] === 'object') {
        st.todayPlan[d] = { trackId: str(tp[d].trackId), scenarioId: str(tp[d].scenarioId), updatedAt: num(tp[d].updatedAt, 0) };
      }
    });
    return st;
  }
  var state = (function () {
    try { var raw = localStorage.getItem(STORE_KEY); return raw ? normState(JSON.parse(raw)) : defaultState(); }
    catch (e) { return defaultState(); }
  })();

  function sessions() { return state.sessions.filter(function (s) { return !s.deleted; }); }
  function exampleSessions() { return state.sessions.filter(function (s) { return !s.deleted && s.example; }); }
  function hasExample() { return exampleSessions().length > 0; }
  function exportSyncState() {
    return { v: 1, updatedAt: state.updatedAt, schedule: state.schedule, todayPlan: state.todayPlan, sessions: state.sessions.filter(function (s) { return !s.example; }) };
  }
  function saveLocal() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }

  /* ---------- 동기화 ---------- */
  var dsync = null, syncState = 'wait', putTimer = null;
  function mergeStates(local, remote) {
    var out = normState(local), r = normState(remote);
    if ((r.schedule.updatedAt || 0) > (out.schedule.updatedAt || 0)) out.schedule = r.schedule;
    var map = {};
    out.sessions.forEach(function (s) { map[s.id] = s; });
    r.sessions.forEach(function (s) { if (s.example) return; var cur = map[s.id]; if (!cur || (s.updatedAt || 0) > (cur.updatedAt || 0)) map[s.id] = s; });
    out.sessions = Object.keys(map).map(function (k) { return map[k]; });
    Object.keys(r.todayPlan).forEach(function (d) {
      var a = out.todayPlan[d], b = r.todayPlan[d];
      if (!a || (b.updatedAt || 0) > (a.updatedAt || 0)) out.todayPlan[d] = b;
    });
    out.updatedAt = Math.max(out.updatedAt || 0, r.updatedAt || 0);
    return out;
  }
  function schedulePut() {
    if (putTimer) clearTimeout(putTimer);
    putTimer = setTimeout(function () {
      putTimer = null;
      if (dsync && dsync.status() === 'on') { try { dsync.put('state', exportSyncState()); } catch (e) {} }
    }, 600);
  }
  function persist() { state.updatedAt = Date.now(); saveLocal(); schedulePut(); }
  function mergeRemote(value) {
    if (!value || typeof value !== 'object') return;
    var merged = mergeStates(state, value);
    if (JSON.stringify(merged) === JSON.stringify(state)) return;
    state = merged; saveLocal(); renderAll(); schedulePut();
  }
  function initSync() {
    if (!window.DSync) { syncState = 'off'; updateSyncUI(); return; }
    try {
      dsync = window.DSync.open(APP_KEY);
      dsync.on(function (key, value) { if (key === 'state') mergeRemote(value); });
      dsync.start().then(function (ok) {
        syncState = ok ? 'on' : 'off'; updateSyncUI();
        if (ok) { if (dsync.value('state') !== undefined) mergeRemote(dsync.value('state')); else schedulePut(); }
      });
      setInterval(function () {
        if (dsync && dsync.status() !== 'on') dsync.start().then(function (ok) { if (ok) { syncState = 'on'; updateSyncUI(); } });
      }, 20000);
    } catch (e) { dsync = null; syncState = 'off'; updateSyncUI(); }
  }
  function updateSyncUI() {
    var p = $id('syncPill'), t = $id('syncText'); if (!p || !t) return;
    p.classList.toggle('on', syncState === 'on');
    t.textContent = syncState === 'on' ? '폰·PC 동기화' : (syncState === 'wait' ? '연결 중' : '이 기기에만 저장');
    p.title = syncState === 'on' ? '폰·PC·태블릿과 동기화됨 (' + APP_KEY + ')' : '연결이 안 되면 이 기기에만 저장됩니다';
  }

  /* ---------- 테마 · 토스트 · 탭 ---------- */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    var b = $id('themeBtn'); if (b) b.textContent = theme === 'dark' ? '☀' : '☾';
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $id('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }
  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove(); toast(ok ? okMsg : '복사가 안 됐어요. 길게 눌러서 복사해 주세요.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    else fallback();
  }

  var currentTab = 'today';
  var fbView = { mode: 'list', id: null };
  var fbFilter = 'all', fbQuery = '';
  var noteFilter = 'all', noteQuery = '';
  var calYM = todayYmd().slice(0, 7);
  var trackSel = null;

  function setTab(name) {
    if (['today', 'tracks', 'call', 'feedback', 'notes', 'attend'].indexOf(name) < 0) name = 'today';
    currentTab = name;
    try { sessionStorage.setItem(TAB_KEY, name); } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll('.navtab'), function (b) {
      var on = b.dataset.tab === name; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.view'), function (v) { v.classList.toggle('on', v.id === 'view-' + name); });
    renderView(name);
    window.scrollTo({ top: 0 });
  }
  function renderView(name) {
    if (name === 'today') renderToday();
    else if (name === 'tracks') renderTracks();
    else if (name === 'call') renderCall();
    else if (name === 'feedback') renderFeedback();
    else if (name === 'notes') renderNotes();
    else if (name === 'attend') renderAttend();
  }
  function renderAll() {
    renderBanner(); updateSyncUI();
    ['today', 'tracks', 'call', 'feedback', 'notes', 'attend'].forEach(renderView);
  }

  /* ---------- 소리 ---------- */
  var voices = [];
  function loadVoices() { try { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() || [] : []; } catch (e) { voices = []; } }
  if (window.speechSynthesis) { loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices; }
  function speedRate() { for (var i = 0; i < D.speeds.length; i++) if (D.speeds[i].id === state.schedule.speed) return D.speeds[i].rate; return 1.0; }
  function speak(text, overrideRate) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { toast('이 브라우저는 소리 읽기를 지원하지 않아요.'); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      var en = voices.filter(function (v) { return /^en/i.test(v.lang); });
      var pref = null, i;
      for (i = 0; i < en.length && !pref; i++) if (/en-US/i.test(en[i].lang) && /Samantha|Google US English|Jenny|Aria|Zira/i.test(en[i].name)) pref = en[i];
      if (!pref) for (i = 0; i < en.length && !pref; i++) if (/en-US/i.test(en[i].lang)) pref = en[i];
      if (!pref) for (i = 0; i < en.length && !pref; i++) if (/en-GB/i.test(en[i].lang)) pref = en[i];
      if (!pref && en.length) pref = en[0];
      if (pref) { u.voice = pref; u.lang = pref.lang; } else u.lang = 'en-US';
      u.rate = overrideRate || speedRate(); u.pitch = 1.0;
      window.speechSynthesis.speak(u);
    } catch (e) { toast('소리를 재생할 수 없어요.'); }
  }

  /* ---------- 오늘의 계획 ---------- */
  function planFor(dateStr) {
    var tp = state.todayPlan[dateStr];
    var trackId = null, scId = null;
    if (tp && trackById(tp.trackId)) {
      trackId = tp.trackId;
      if (tp.scenarioId && scenarioById(trackId, tp.scenarioId)) scId = tp.scenarioId;
    }
    if (!trackId) {
      trackId = (state.schedule.trackMode !== 'auto' && trackById(state.schedule.trackMode)) ? state.schedule.trackMode : weekdayTrackId(dateStr);
    }
    var track = trackById(trackId);
    var idx = (dow(dateStr) + parseYmd(dateStr).getDate()) % track.scenarios.length;
    var sc = (scId && scenarioById(trackId, scId)) || track.scenarios[idx];
    return { track: track, scenario: sc, custom: !!tp };
  }
  function todayPlan() { return planFor(todayYmd()); }
  function setTodayPlan(trackId, scenarioId) {
    var today = todayYmd();
    state.todayPlan[today] = { trackId: trackId, scenarioId: scenarioId, updatedAt: Date.now() };
    persist(); renderAll();
  }
  function levelById(id) { for (var i = 0; i < D.levels.length; i++) if (D.levels[i].id === id) return D.levels[i]; return D.levels[1]; }
  function fbModeById(id) { for (var i = 0; i < D.feedbackModes.length; i++) if (D.feedbackModes[i].id === id) return D.feedbackModes[i]; return D.feedbackModes[0]; }
  function speedById(id) { for (var i = 0; i < D.speeds.length; i++) if (D.speeds[i].id === id) return D.speeds[i]; return D.speeds[1]; }

  function nextCall() {
    var sch = state.schedule, days = (sch.days || []).slice().sort();
    if (!days.length) return null;
    var today = todayYmd();
    var todayDone = sessions().some(function (s) { return s.date === today && (s.status === 'done' || s.status === 'makeup'); });
    var d = today;
    for (var i = 0; i < 15; i++) {
      if (days.indexOf(dow(d)) >= 0 && !(d === today && todayDone)) return { date: d, time: sch.time, mins: sch.mins, level: sch.level, isToday: d === today, daysAhead: i };
      d = addDays(d, 1);
    }
    return null;
  }
  function latestCorrection() {
    var list = sessions().filter(function (s) { return s.status === 'done' || s.status === 'makeup'; }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.updatedAt - a.updatedAt; });
    for (var i = 0; i < list.length; i++) if (list[i].corrections.length) return list[i].corrections[0];
    return null;
  }
  function lastMission() {
    var list = sessions().filter(function (s) { return (s.status === 'done' || s.status === 'makeup') && s.nextMission; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    return list.length ? list[0].nextMission : '';
  }
  function buildPrompt() {
    var plan = todayPlan(), t = plan.track, s = plan.scenario, sch = state.schedule, today = todayYmd();
    var nc = nextCall();
    var callDate = nc ? nc.date : today;
    var lv = levelById(sch.level), sp = speedById(sch.speed), fm = fbModeById(sch.feedback);
    var last = latestCorrection(), mission = lastMission();
    var lines = [
      '[한성 전화영어 요청]',
      '· 누구: 한성 (' + D.learner.role + ') — 건조하고 명확한 실무 파트너 톤, 군더더기 없이 즉각 교정',
      '· 전화: ' + fmtKoDate(callDate) + ' ' + sch.time + ' · 약 ' + sch.mins + '분',
      '· 트랙: ' + t.ko + ' (' + t.en + ') · 난이도 ' + t.level + ' / 요청 ' + lv.label + ' · ' + lv.desc,
      '· 오늘의 시나리오: ' + s.title + ' (' + s.ko + ')',
      '· 상황: ' + s.situation,
      '· 워밍업 질문: ' + s.warmup.join(' / '),
      '· 핵심 패턴:'
    ];
    s.patterns.forEach(function (p, i) { lines.push('  ' + (i + 1) + '. ' + p.en + ' — ' + p.ko); });
    lines.push('· 핵심 어휘: ' + s.words.map(function (w) { return w.word + ' (' + w.meaning + ')'; }).join(', '));
    lines.push('· 말하기 속도: ' + sp.label + ' · 피드백 강도: ' + fm.label + ' (' + fm.desc + ')');
    if (last) lines.push('· 지난번 교정 재사용: "' + last.said + '" → "' + last.better + '"');
    if (mission) lines.push('· 지난 통화 미션: ' + mission);
    if (sch.memo && sch.memo.trim()) lines.push('· 메모: ' + sch.memo.trim());
    lines.push('· 통화 후 기록: 체크리스트(유창성·어휘·문법·발음/자연스러움), 교정 비교(원문 → 자연스러운 표현 → 이유), 새 표현·단어, 다음 통화 미션을 남겨 줘.');
    return lines.join('\n');
  }

  /* ---------- 출석 계산 ---------- */
  function effectiveStart() {
    var st = state.schedule.startDate || todayYmd();
    var dates = sessions().map(function (s) { return s.date; }).sort();
    if (dates.length && dates[0] < st) st = dates[0];
    return st;
  }
  function dayStatusMap(from, to) {
    var days = (state.schedule.days || []).map(Number), today = todayYmd(), eff = effectiveStart();
    var byDate = {};
    sessions().forEach(function (s) { (byDate[s.date] = byDate[s.date] || []).push(s); });
    var map = {}, d = from, guard = 0;
    while (d <= to && guard++ < 800) {
      var rs = byDate[d] || [], done = null, mk = null, ms = null, pl = null;
      rs.forEach(function (s) {
        if (s.status === 'done' && !done) done = s;
        else if (s.status === 'makeup' && !mk) mk = s;
        else if (s.status === 'missed' && !ms) ms = s;
        else if (s.status === 'planned' && !pl) pl = s;
      });
      var hit = null;
      if (done) hit = { kind: 'done', session: done };
      else if (mk) hit = { kind: 'makeup', session: mk };
      else if (ms) hit = { kind: 'missed', session: ms };
      else if (pl) hit = d < today ? { kind: 'auto-missed' } : { kind: 'planned', session: pl };
      else if (days.indexOf(dow(d)) >= 0 && d >= eff) {
        if (d < today) hit = { kind: 'auto-missed' };
        else if (d === today) hit = { kind: 'auto-today' };
        else hit = { kind: 'auto-planned' };
      }
      if (hit) map[d] = hit;
      d = addDays(d, 1);
    }
    return map;
  }
  function monthStats(ym) {
    var first = ym + '-01', lastDate = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0), last = ym + '-' + pad(lastDate.getDate());
    var map = dayStatusMap(first, last), att = 0, miss = 0, planned = 0;
    Object.keys(map).forEach(function (d) { var k = map[d].kind; if (k === 'done' || k === 'makeup') att++; else if (k === 'missed' || k === 'auto-missed') miss++; else planned++; });
    return { att: att, miss: miss, planned: planned, rate: (att + miss) ? Math.round(att / (att + miss) * 100) : null };
  }
  function allStats() {
    var first = effectiveStart(), today = todayYmd();
    var map = dayStatusMap(first, today), att = 0, miss = 0;
    Object.keys(map).forEach(function (d) { var k = map[d].kind; if (k === 'done' || k === 'makeup') att++; else if (k === 'missed' || k === 'auto-missed') miss++; });
    return { att: att, miss: miss, rate: (att + miss) ? Math.round(att / (att + miss) * 100) : null };
  }
  function streak() {
    var today = todayYmd(), eff = effectiveStart(), map = dayStatusMap(eff, today), n = 0, d = today, guard = 0;
    while (d >= eff && guard++ < 800) {
      var st = map[d];
      if (st) { if (st.kind === 'done' || st.kind === 'makeup') n++; else if (st.kind === 'missed' || st.kind === 'auto-missed') break; }
      d = addDays(d, -1);
    }
    return n;
  }
  function weekStart(s) {
    var d = parseYmd(s), wd = d.getDay();
    d.setDate(d.getDate() + (wd === 0 ? -6 : 1 - wd));
    return ymd(d);
  }
  function weeklyStats(nWeeks) {
    var cur = weekStart(todayYmd());
    var list = sessions().filter(function (s) { return s.status === 'done' || s.status === 'makeup'; });
    var out = [];
    for (var i = nWeeks - 1; i >= 0; i--) {
      var ws = addDays(cur, -7 * i), we = addDays(ws, 6);
      var ss = list.filter(function (s) { return s.date >= ws && s.date <= we; });
      var mins = ss.reduce(function (a, s) { return a + (s.durationMin || 0); }, 0);
      var d = parseYmd(ws);
      out.push({ ws: ws, label: (d.getMonth() + 1) + '/' + d.getDate(), count: ss.length, avg: ss.length ? Math.round(mins / ss.length) : 0, cur: i === 0 });
    }
    return out;
  }
  function cumulative() {
    var list = sessions().filter(function (s) { return s.status === 'done' || s.status === 'makeup'; });
    var totalMin = list.reduce(function (a, s) { return a + (s.durationMin || 0); }, 0);
    var words = 0, reviewed = 0;
    sessions().forEach(function (s) { s.vocab.forEach(function (v) { words++; if (v.reviewed) reviewed++; }); });
    return { calls: list.length, totalMin: totalMin, avgMin: list.length ? Math.round(totalMin / list.length) : 0, words: words, reviewed: reviewed };
  }
  function trackShares() {
    var list = sessions().filter(function (s) { return s.status === 'done' || s.status === 'makeup'; });
    var map = {};
    list.forEach(function (s) {
      var key = trackById(s.trackId) ? s.trackId : '__other';
      map[key] = (map[key] || 0) + 1;
    });
    var total = list.length || 1;
    var out = Object.keys(map).map(function (k) {
      var tr = trackById(k);
      return { id: k, label: tr ? tr.ko : '기타', count: map[k], pct: Math.round(map[k] / total * 100) };
    });
    out.sort(function (a, b) { return b.count - a.count; });
    return out;
  }

  /* ---------- 배너 ---------- */
  function renderBanner() {
    var host = $id('demoBanner');
    if (!hasExample()) { host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false;
    host.innerHTML = '<div class="in"><span>지금 <b>예시 데이터</b>를 보고 있습니다. 실제 통화 기록이 아닙니다.</span><button class="btn sm warn" type="button" data-act="clear-examples">예시 지우기</button></div>';
  }

  /* ---------- 공용 조각 ---------- */
  function statusChip(st) {
    var cls = st === 'done' ? 'a' : st === 'makeup' ? 'good' : st === 'missed' ? 'bad' : '';
    return '<span class="chip ' + cls + '">' + (STATUS_LABELS[st] || st) + '</span>';
  }
  function ratingChip(level) { return level ? '<span class="chip ' + (level === 'strong' ? 'good' : level === 'weak' ? 'bad' : 'a') + '">' + (RATING_LABELS[level] || level) + '</span>' : ''; }
  function patternsHtml(patterns, numbered) {
    var h = '<div class="pat-list">';
    patterns.forEach(function (p, i) {
      h += '<div class="pat">' + (numbered ? '<span class="num">' + (i + 1) + '</span>' : '') +
        '<div class="b"><div class="en">' + esc(p.en) + '</div>' + (p.ko ? '<div class="ko">' + esc(p.ko) + '</div>' : '') + (p.tip ? '<div class="tip">' + esc(p.tip) + '</div>' : '') + '</div>' +
        '<button class="speak-btn" type="button" data-speak="' + esc(p.en) + '" aria-label="듣기">🔊</button></div>';
    });
    return h + '</div>';
  }
  function wordsHtml(words) {
    var h = '<div class="word-line">';
    words.forEach(function (w) {
      h += '<button type="button" class="word-item" data-speak="' + esc(w.example || w.word) + '" title="' + esc(w.example || '') + '"><b>' + esc(w.word) + '</b> <span>' + esc(w.meaning) + '</span> 🔊</button>';
    });
    return h + '</div>';
  }

  /* ---------- 오늘 ---------- */
  function renderToday() {
    var host = $id('view-today'), today = todayYmd(), plan = todayPlan(), t = plan.track, s = plan.scenario, sch = state.schedule;
    var next = nextCall(), ms = monthStats(today.slice(0, 7)), all = allStats(), stk = streak();
    var todaySess = sessions().filter(function (x) { return x.date === today; }).sort(function (a, b) { return b.updatedAt - a.updatedAt; })[0];
    var doneSess = todaySess && (todaySess.status === 'done' || todaySess.status === 'makeup') ? todaySess : null;
    var last = latestCorrection(), mission = lastMission();
    var recent = sessions().filter(function (x) { return x.status === 'done' || x.status === 'makeup'; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 3);
    var weekGoal = sch.goalPerWeek || 3;
    var ws = weekStart(today), we = addDays(ws, 6);
    var weekDone = sessions().filter(function (x) { return (x.status === 'done' || x.status === 'makeup') && x.date >= ws && x.date <= we; }).length;
    var weekPct = Math.min(100, Math.round(weekDone / weekGoal * 100));

    var h = '<div class="today-head"><div><div class="date">' + fmtKoLong(today) + '</div><div class="sub">Pickle English Call · 성인 실전 회화</div></div>' +
      '<div><span class="chip ' + ((sch.days || []).indexOf(dow(today)) >= 0 ? 'a' : '') + '">' + ((sch.days || []).indexOf(dow(today)) >= 0 ? '오늘은 전화하는 날' : '오늘은 전화 없는 날') + '</span></div></div>';

    h += '<div class="grid-dash"><div>';
    /* 오늘의 시나리오 */
    h += '<section class="panel"><div class="ph"><span class="ico">◆</span><h2>오늘의 시나리오</h2><span class="right"><button class="link-btn" type="button" data-act="goto-tracks">트랙 바꾸기</button></span></div>' +
      '<div class="topic-block"><div class="t-en">' + esc(s.title) + '</div><div class="t-ko"><span>' + esc(s.ko) + '</span><span class="chip a">' + esc(t.ko) + '</span><span class="chip">' + esc(t.level) + '</span><span class="chip">약 ' + s.minutes + '분</span></div>' +
      '<p class="t-sit">' + esc(s.situation) + '</p></div>' +
      '<div class="sep"></div>' +
      '<div class="eyebrow" style="margin-bottom:6px">핵심 패턴 ' + s.patterns.length + '개</div>' + patternsHtml(s.patterns, true) +
      '<div class="sep"></div><div class="eyebrow" style="margin-bottom:4px">핵심 어휘 · 눌러서 발음 듣기</div>' + wordsHtml(s.words) +
      '<div class="btn-row" style="margin-top:14px"><button class="btn primary" type="button" data-act="copy-prompt">피클에게 요청 문구 복사</button><button class="btn" type="button" data-act="goto-call">전화 설정</button></div></section>';

    /* 오늘 기록 */
    h += '<section class="panel"><div class="ph"><span class="ico">✓</span><h2>오늘의 통화 기록</h2></div>';
    if (doneSess) {
      h += '<div class="row-item" style="border-top:0;padding-top:0"><div class="rm"><div class="dt">' + fmtKoDate(doneSess.date) + ' ' + statusChip(doneSess.status) + '<span class="chip">' + esc(doneSess.trackLabel || '') + '</span>' + (doneSess.durationMin ? '<span class="chip">' + doneSess.durationMin + '분</span>' : '') + '</div>' +
        '<div class="ti">' + esc(doneSess.title) + '</div><div class="tiny muted" style="margin-top:3px">' + esc(doneSess.summary) + '</div></div>' +
        '<div class="rt">' + (doneSess.score != null ? '<div class="sc">' + doneSess.score + '<small style="font-size:12px">점</small></div>' : '') + '</div></div>' +
        '<div class="btn-row" style="margin-top:10px"><button class="btn primary" type="button" data-act="open-feedback" data-id="' + esc(doneSess.id) + '">교정 리포트 보기</button><button class="btn sm" type="button" data-act="edit-session" data-id="' + esc(doneSess.id) + '">수정</button></div>';
    } else {
      h += '<div class="empty"><div class="big">☎</div>아직 오늘 통화 기록이 없습니다. 피클이 전화한 뒤 기록을 남기면 교정 리포트가 여기에 쌓입니다.<div style="margin-top:12px"><button class="btn sm primary" type="button" data-act="add-session" data-date="' + today + '">＋ 오늘 통화 기록 추가</button></div></div>';
    }
    h += '</section></div><div>';

    /* 이번 달 현황 */
    h += '<section class="panel"><div class="ph"><span class="ico">◉</span><h2>이번 달 현황</h2><span class="right"><button class="link-btn" type="button" data-act="goto-attend">출석 통계</button></span></div>' +
      '<div class="kpi-row three"><div class="kpi a"><div class="v">' + (ms.rate == null ? '—' : ms.rate + '<small>%</small>') + '</div><div class="k">이번 달 출석률</div></div>' +
      '<div class="kpi"><div class="v">' + stk + '<small>회</small></div><div class="k">연속 출석</div></div>' +
      '<div class="kpi g"><div class="v">' + weekPct + '<small>%</small></div><div class="k">주간 목표 ' + weekDone + '/' + weekGoal + '</div></div></div>' +
      '<div class="tiny muted" style="margin-top:10px">이번 달 출석 ' + ms.att + ' · 결석 ' + ms.miss + ' · 예정 ' + ms.planned + ' · 전체 출석률 ' + (all.rate == null ? '—' : all.rate + '%') + '</div></section>';

    /* 다음 전화 */
    h += '<section class="panel"><div class="ph"><span class="ico">☎</span><h2>다음 전화</h2></div>';
    if (next) {
      var when = next.isToday ? '오늘 (' + D.weekdays[dow(next.date)] + ') ' + next.time : fmtKoDate(next.date) + ' ' + next.time;
      h += '<div class="next-box"><div><div class="big">' + esc(when) + '</div><div class="sub">약 ' + next.mins + '분 · ' + esc(levelById(next.level).label) + ' · ' + esc(t.ko) + '</div></div><span class="countdown">' + (next.isToday ? '오늘 전화' : 'D-' + next.daysAhead) + '</span></div>';
    } else h += '<div class="empty">전화 요일이 없습니다. [전화] 탭에서 요일을 골라 주세요.</div>';
    h += '<div class="btn-row" style="margin-top:12px"><button class="btn primary" type="button" data-act="copy-prompt">요청 문구 복사</button><button class="btn" type="button" data-act="goto-call">설정</button></div></section>';

    /* 다시 쓸 표현 */
    h += '<section class="panel quiet"><div class="ph"><span class="ico">↺</span><h2>다시 쓸 표현</h2><span class="right"><button class="link-btn" type="button" data-act="goto-notes">표현 노트</button></span></div>';
    if (last) h += '<div class="tiny muted" style="margin-bottom:4px">지난 교정</div><div class="quote-line"><div style="color:var(--sub);text-decoration:line-through;text-decoration-color:var(--bad)">' + esc(last.said) + '</div><div style="font-weight:600;color:var(--a-d);margin-top:3px">' + esc(last.better) + '</div>' + (last.why ? '<div class="tiny muted" style="margin-top:3px">' + esc(last.why) + '</div>' : '') + '</div>';
    if (mission) h += '<div class="tiny muted" style="margin:8px 0 4px">지난 통화 미션</div><div class="mission-line">' + esc(mission) + '</div>';
    if (!last && !mission) h += '<div class="empty">기록이 쌓이면 지난 교정과 미션이 여기에 나타납니다.</div>';
    h += '</section>';

    /* 최근 통화 */
    h += '<section class="panel"><div class="ph"><span class="ico">≡</span><h2>최근 통화</h2><span class="right"><button class="link-btn" type="button" data-act="goto-feedback">전체 보기</button></span></div>';
    if (!recent.length) h += '<div class="empty">아직 통화 기록이 없습니다.</div>';
    else recent.forEach(function (r) {
      h += '<button type="button" class="row-item click" data-act="open-feedback" data-id="' + esc(r.id) + '" style="padding-left:0;padding-right:0"><div class="rm"><div class="dt">' + fmtKoDate(r.date) + '<span class="chip">' + esc(r.trackLabel) + '</span>' + (r.example ? '<span class="chip warn">예시</span>' : '') + '</div><div class="ti">' + esc(r.title) + '</div></div><div class="rt">' + (r.score != null ? '<div class="sc">' + r.score + '</div>' : '') + '</div></button>';
    });
    h += '</section>';
    h += '</div></div>';
    host.innerHTML = h;
  }

  /* ---------- 트랙 ---------- */
  function renderTracks() {
    var host = $id('view-tracks');
    var plan = todayPlan();
    if (!trackSel || !trackById(trackSel)) trackSel = plan.track.id;
    var tr = trackById(trackSel);
    var doneByTrack = {}, doneBySc = {};
    sessions().forEach(function (s) {
      if (s.status !== 'done' && s.status !== 'makeup') return;
      doneByTrack[s.trackId] = (doneByTrack[s.trackId] || 0) + 1;
      if (s.scenarioId) doneBySc[s.scenarioId] = (doneBySc[s.scenarioId] || 0) + 1;
    });
    var h = '<section class="panel"><div class="ph"><span class="ico">▤</span><h2>실전 회화 트랙 ' + D.tracks.length + '개</h2><span class="right tiny">트랙을 누르면 시나리오와 패턴이 펼쳐집니다</span></div><div class="track-grid">';
    D.tracks.forEach(function (t) {
      h += '<button type="button" class="track-card' + (t.id === trackSel ? ' on' : '') + '" data-act="pick-track" data-track="' + esc(t.id) + '">' +
        '<span class="tk-top"><span class="tk-ko">' + esc(t.ko) + '</span><span class="chip">' + esc(t.level) + '</span></span>' +
        '<span class="tk-en">' + esc(t.en) + '</span>' +
        '<span class="tk-meta">시나리오 ' + t.scenarios.length + '개 · 완료 ' + (doneByTrack[t.id] || 0) + '회' + (t.id === plan.track.id ? ' · 오늘 통화' : '') + '</span></button>';
    });
    h += '</div></section>';

    h += '<section class="panel track-detail"><div class="td-head"><div><div class="td-title">' + esc(tr.ko) + ' <span class="muted" style="font-size:14px;font-weight:500">' + esc(tr.en) + '</span></div>' +
      '<div class="td-goal">' + esc(tr.goal) + ' · 톤: ' + esc(tr.tone) + '</div></div><div style="margin-left:auto;display:flex;gap:6px;flex-wrap:wrap"><span class="chip a">' + esc(tr.level) + '</span><span class="chip">시나리오 ' + tr.scenarios.length + '개</span></div></div>';
    tr.scenarios.forEach(function (sc) {
      var isToday = plan.track.id === tr.id && plan.scenario.id === sc.id;
      h += '<div class="scenario"><div class="sc-head"><div><div class="sc-title">' + esc(sc.title) + '</div><div class="sc-ko">' + esc(sc.ko) + ' · 약 ' + sc.minutes + '분' + (doneBySc[sc.id] ? ' · 완료 ' + doneBySc[sc.id] + '회' : '') + '</div></div>' +
        '<div class="right">' + (isToday ? '<span class="chip a">오늘 통화</span>' : '<button class="btn sm primary" type="button" data-act="pick-scenario" data-track="' + esc(tr.id) + '" data-sc="' + esc(sc.id) + '">오늘 통화로 선택</button>') + '</div></div>' +
        '<p class="sc-sit">' + esc(sc.situation) + '</p>';
      h += '<div class="sc-sub" style="margin-top:0">워밍업 질문 · 눌러서 듣기</div><div class="warmup">';
      sc.warmup.forEach(function (q) { h += '<button type="button" class="q" data-speak="' + esc(q) + '">' + esc(q) + ' 🔊</button>'; });
      h += '</div><div class="sc-sub">핵심 패턴 ' + sc.patterns.length + '개</div>' + patternsHtml(sc.patterns, true) +
        '<div class="sc-sub">핵심 어휘 ' + sc.words.length + '개</div>' + wordsHtml(sc.words) + '</div>';
    });
    h += '</section>';
    host.innerHTML = h;
  }

  /* ---------- 전화 ---------- */
  function renderCall() {
    var host = $id('view-call'), sch = state.schedule, next = nextCall(), plan = todayPlan();
    var h = '<div class="grid-dash"><div>';
    h += '<section class="panel"><div class="ph"><span class="ico">☎</span><h2>다음 전화</h2></div>';
    if (next) {
      var when = next.isToday ? '오늘 (' + D.weekdays[dow(next.date)] + ') ' + next.time : fmtKoDate(next.date) + ' ' + next.time;
      h += '<div class="next-box"><div><div class="big">' + esc(when) + '</div><div class="sub">약 ' + next.mins + '분 · ' + esc(levelById(next.level).label) + ' · ' + esc(plan.track.ko) + ' — ' + esc(plan.scenario.title) + '</div></div><span class="countdown">' + (next.isToday ? '오늘 전화' : 'D-' + next.daysAhead) + '</span></div>';
    } else h += '<div class="empty">전화 요일을 하나 이상 골라 주세요.</div>';
    h += '</section>';

    h += '<section class="panel"><div class="ph"><span class="ico">⚙</span><h2>전화 설정</h2></div>';
    h += '<div class="field"><label>전화 요일</label><div class="day-chips">';
    for (var w = 0; w < 7; w++) h += '<button type="button" class="day-chip' + (sch.days.indexOf(w) >= 0 ? ' on' : '') + '" data-day="' + w + '">' + D.weekdays[w] + '</button>';
    h += '</div></div>';
    h += '<div class="form-grid"><div class="field"><label for="callTime">전화 시간</label><input id="callTime" type="time" value="' + esc(sch.time) + '"></div>' +
      '<div class="field"><label>통화 길이</label><div class="seg" id="callMins">' + D.lengths.map(function (m) { return '<button type="button" data-mins="' + m + '" class="' + (sch.mins === m ? 'on' : '') + '">' + m + '분</button>'; }).join('') + '</div></div></div>';
    h += '<div class="field"><label>난이도</label><div class="seg" id="callLevel">' + D.levels.map(function (l) { return '<button type="button" data-level="' + l.id + '" class="' + (sch.level === l.id ? 'on' : '') + '">' + l.label + '</button>'; }).join('') + '</div><div class="hint">' + esc(levelById(sch.level).desc) + '</div></div>';
    h += '<div class="field"><label>말하기 속도</label><div class="seg" id="callSpeed">' + D.speeds.map(function (s) { return '<button type="button" data-speed="' + s.id + '" class="' + (sch.speed === s.id ? 'on' : '') + '">' + s.label + '</button>'; }).join('') + '</div></div>';
    h += '<div class="field"><label>피드백 강도</label><div class="seg" id="callFeedback">' + D.feedbackModes.map(function (f) { return '<button type="button" data-fb="' + f.id + '" class="' + (sch.feedback === f.id ? 'on' : '') + '">' + f.label + '</button>'; }).join('') + '</div><div class="hint">' + esc(fbModeById(sch.feedback).desc) + '</div></div>';
    h += '<div class="form-grid"><div class="field"><label for="callTrack">트랙</label><select id="callTrack"><option value="auto">자동 — 요일별 트랙</option>' + D.tracks.map(function (t) { return '<option value="' + t.id + '"' + (sch.trackMode === t.id ? ' selected' : '') + '>' + esc(t.ko) + ' (' + esc(t.level) + ')</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>주당 목표</label><div class="seg" id="callGoal">' + [2, 3, 4, 5].map(function (n) { return '<button type="button" data-goal="' + n + '" class="' + (sch.goalPerWeek === n ? 'on' : '') + '">' + n + '회</button>'; }).join('') + '</div></div></div>';
    h += '<div class="field"><label for="callMemo">메모 (피클에게 전할 말)</label><textarea id="callMemo" placeholder="예) 오늘은 10분만, 면접 질문 위주로.">' + esc(sch.memo) + '</textarea></div>';
    h += '</section></div><div>';

    h += '<section class="panel"><div class="ph"><span class="ico">▶</span><h2>피클에게 보낼 요청 문구</h2></div><p class="tiny muted" style="margin-bottom:10px">복사해서 피클에게 보내면 이 설정대로 전화합니다.</p><pre class="prompt-box" id="promptBox">' + esc(buildPrompt()) + '</pre>' +
      '<button class="btn primary block" type="button" style="margin-top:12px" data-act="copy-prompt">요청 문구 복사</button>' +
      '<div class="sep"></div><div class="tiny muted">통화가 끝나면 피클이 기록을 넣거나, [피드백] 탭에서 직접 추가할 수 있습니다.</div>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn primary" type="button" data-act="add-session" data-date="' + todayYmd() + '">＋ 오늘 통화 기록 추가</button><button class="btn" type="button" data-act="goto-feedback">피드백 보기</button></div></section>';
    h += '</div></div>';
    host.innerHTML = h;
  }

  /* ---------- 피드백 ---------- */
  function renderFeedback() {
    var host = $id('view-feedback');
    if (fbView.mode === 'detail') {
      var s = state.sessions.filter(function (x) { return x.id === fbView.id && !x.deleted; })[0];
      if (s) { host.innerHTML = adultDetailHtml(s); return; }
      fbView = { mode: 'list', id: null };
    }
    var h = '<section class="panel"><div class="ph"><span class="ico">✎</span><h2>통화 피드백 아카이브</h2><span class="right"><button class="btn sm primary" type="button" data-act="add-session">＋ 기록 추가</button></span></div>' +
      '<div class="search-row"><input id="fbSearch" type="search" placeholder="제목·교정 문장·표현·미션 검색" value="' + esc(fbQuery) + '" aria-label="피드백 검색">' +
      '<button type="button" class="filter-chip' + (fbFilter === 'all' ? ' on' : '') + '" data-fb-filter="all">전체</button>' +
      D.tracks.map(function (t) { return '<button type="button" class="filter-chip' + (fbFilter === t.id ? ' on' : '') + '" data-fb-filter="' + t.id + '">' + esc(t.ko) + '</button>'; }).join('') + '</div>' +
      '<div id="fbList"></div></section>';
    host.innerHTML = h;
    renderFeedbackList();
  }
  function filterSessions() {
    var q = fbQuery.trim().toLowerCase();
    return sessions().filter(function (s) {
      if (fbFilter !== 'all' && s.trackId !== fbFilter) return false;
      if (!q) return true;
      var hay = [s.title, s.ko, s.trackLabel, s.summary, s.nextMission].concat(
        s.corrections.map(function (c) { return c.said + ' ' + c.better + ' ' + c.why; }),
        s.vocab.map(function (v) { return v.word + ' ' + v.meaning + ' ' + v.example; }),
        s.transcript.map(function (t) { return t.text; })
      ).join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.updatedAt - a.updatedAt; });
  }
  function renderFeedbackList() {
    var host = $id('fbList'); if (!host) return;
    var list = filterSessions();
    if (!list.length) {
      host.innerHTML = '<div class="empty"><div class="big">□</div>' + (fbQuery || fbFilter !== 'all' ? '조건에 맞는 기록이 없습니다.' : '아직 통화 기록이 없습니다. 통화 후 피드백이 여기에 쌓입니다.') +
        (!sessions().length ? '<div class="btn-row" style="justify-content:center;margin-top:12px"><button class="btn primary" type="button" data-act="add-session">＋ 통화 기록 추가</button><button class="btn warn" type="button" data-act="load-examples">예시로 미리 보기</button></div>' : '') + '</div>';
      return;
    }
    var h = '';
    list.forEach(function (s) {
      h += '<button type="button" class="row-item click" data-act="open-feedback" data-id="' + esc(s.id) + '"><div class="rm"><div class="dt">' + fmtKoDate(s.date) + statusChip(s.status) + '<span class="chip">' + esc(s.trackLabel || '') + '</span>' + (s.durationMin ? '<span class="chip">' + s.durationMin + '분</span>' : '') + (s.example ? '<span class="chip warn">예시</span>' : '') + '</div>' +
        '<div class="ti">' + esc(s.title) + (s.ko ? ' <span class="muted" style="font-weight:400;font-size:13px">' + esc(s.ko) + '</span>' : '') + '</div>' +
        (s.summary ? '<div class="tiny muted" style="margin-top:2px">' + esc(s.summary) + '</div>' : '') + '</div>' +
        '<div class="rt">' + (s.score != null ? '<div class="sc">' + s.score + '<small style="font-size:12px">점</small></div>' : '') + '</div></button>';
    });
    host.innerHTML = h;
  }
  function adultDetailHtml(s) {
    var h = '<button class="back-btn" type="button" data-act="feedback-back">← 아카이브</button>';
    h += '<section class="panel"><div class="detail-head"><div><div class="d-title">' + esc(s.title) + '</div><div class="d-ko">' + esc(s.ko) + '</div>' +
      '<div class="d-meta"><span class="chip a">' + esc(s.trackLabel || '') + '</span><span class="chip">' + fmtKoDate(s.date) + '</span>' + statusChip(s.status) + (s.durationMin ? '<span class="chip">' + s.durationMin + '분</span>' : '') + (s.example ? '<span class="chip warn">예시 데이터</span>' : '') + '</div></div>' +
      '<div class="d-score">' + (s.score != null ? '<div class="v">' + s.score + '<small style="font-size:13px">점</small></div><div class="k">종합</div>' : '') + '</div></div>' +
      (s.summary ? '<p style="margin-top:12px;font-size:14.5px;line-height:1.6">' + esc(s.summary) + '</p>' : '') +
      '<div class="btn-row" style="margin-top:14px"><button class="btn sm primary" type="button" data-act="edit-session" data-id="' + esc(s.id) + '">수정</button><button class="btn sm" type="button" data-act="copy-session-json" data-id="' + esc(s.id) + '">JSON 복사</button><button class="btn sm bad" type="button" data-act="delete-session" data-id="' + esc(s.id) + '">삭제</button></div></section>';

    /* 체크리스트 */
    var hasCheck = CHECK_KEYS.some(function (k) { return s.checklist[k].level || s.checklist[k].note; });
    h += '<section class="panel"><div class="ph"><span class="ico">◫</span><h2>체크리스트</h2></div>';
    if (hasCheck) {
      h += '<div class="check-grid">';
      CHECK_KEYS.forEach(function (k) {
        var c = s.checklist[k];
        h += '<div class="check-item"><div class="ck-top"><b>' + CHECK_LABELS[k] + '</b>' + ratingChip(c.level) + '</div>' + (c.note ? '<div class="ck-note">' + esc(c.note) + '</div>' : '') + '</div>';
      });
      h += '</div>';
    } else h += '<div class="empty">체크리스트가 비어 있습니다. 기록을 수정해서 채울 수 있습니다.</div>';
    h += '</section>';

    /* 교정 비교 */
    h += '<section class="panel"><div class="ph"><span class="ico">⇄</span><h2>교정 비교</h2><span class="right tiny">원문 → 자연스러운 표현 → 이유</span></div>';
    if (s.corrections.length) {
      h += '<div class="corr-table"><div class="corr-row head"><div>원문</div><div>자연스러운 표현</div><div>이유</div></div>';
      s.corrections.forEach(function (c) {
        h += '<div class="corr-row"><div><div class="lbl">원문</div><div class="said">' + esc(c.said) + '</div></div>' +
          '<div><div class="lbl">자연스러운 표현</div><div class="better">' + esc(c.better) + '</div><div class="c-act"><button class="speak-btn sm" type="button" data-speak="' + esc(c.better) + '" aria-label="듣기">🔊</button></div></div>' +
          '<div><div class="lbl">이유</div><div class="why">' + esc(c.why) + '</div></div></div>';
      });
      h += '</div>';
    } else h += '<div class="empty">교정 문장이 없습니다.</div>';
    h += '</section>';

    /* 표현·단어 */
    h += '<section class="panel"><div class="ph"><span class="ico">≡</span><h2>표현·단어</h2><span class="right tiny">' + s.vocab.filter(function (v) { return v.reviewed; }).length + ' / ' + s.vocab.length + ' 복습</span></div>';
    if (s.vocab.length) {
      s.vocab.forEach(function (v, i) {
        h += '<div class="vocab-row"><div style="flex:1;min-width:0"><div class="vw">' + esc(v.word) + '</div>' + (v.meaning ? '<div class="vm">' + esc(v.meaning) + '</div>' : '') + (v.example ? '<div class="ve">' + esc(v.example) + '</div>' : '') + '</div>' +
          '<button class="speak-btn sm" type="button" data-speak="' + esc(v.word) + '" aria-label="듣기">🔊</button>' +
          '<button class="btn sm ' + (v.reviewed ? 'good' : '') + '" type="button" data-act="vocab-toggle" data-sid="' + esc(s.id) + '" data-vi="' + i + '">' + (v.reviewed ? '외움 ✓' : '복습 전') + '</button></div>';
      });
    } else h += '<div class="empty">표현·단어 기록이 없습니다.</div>';
    h += '</section>';

    /* 다음 미션 */
    if (s.nextMission) h += '<section class="panel"><div class="ph"><span class="ico">→</span><h2>다음 통화 미션</h2></div><div class="mission-line">' + esc(s.nextMission) + '</div></section>';

    /* 말하기 지표 */
    if (s.metrics.wpm || s.metrics.filler || s.metrics.talkRatio || s.metrics.sentences) {
      h += '<section class="panel"><div class="ph"><span class="ico">◔</span><h2>말하기 지표</h2></div><div class="metric-strip">' +
        '<div class="m"><div class="v">' + s.metrics.wpm + '<small>WPM</small></div><div class="k">말하기 속도</div></div>' +
        '<div class="m"><div class="v">' + s.metrics.filler + '<small>번</small></div><div class="k">필러 (um·like)</div></div>' +
        '<div class="m"><div class="v">' + s.metrics.talkRatio + '<small>%</small></div><div class="k">내 말하기 비중</div></div>' +
        '<div class="m"><div class="v">' + s.metrics.sentences + '<small>문장</small></div><div class="k">말한 문장</div></div></div></section>';
    }

    /* 대화 스크립트 */
    if (s.transcript.length) {
      h += '<section class="panel transcript"><details><summary>통화 대화 펼쳐 보기 (' + s.transcript.length + '줄)</summary>';
      s.transcript.forEach(function (t) { h += '<div class="tr-line ' + (t.who === 'pickle' ? 'pickle' : 'me') + '"><span class="who">' + (t.who === 'pickle' ? '피클' : '나') + '</span><span>' + esc(t.text) + '</span></div>'; });
      h += '</details></section>';
    }
    return h;
  }

  /* ---------- 표현 노트 ---------- */
  function flatVocab() {
    var out = [];
    sessions().slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).forEach(function (s) {
      s.vocab.forEach(function (v, i) { out.push({ sid: s.id, vi: i, word: v.word, meaning: v.meaning, example: v.example, reviewed: v.reviewed, date: s.date, trackLabel: s.trackLabel, title: s.title, isExample: !!s.example }); });
    });
    return out;
  }
  function renderNotes() {
    var host = $id('view-notes');
    var all = flatVocab(), reviewed = all.filter(function (v) { return v.reviewed; }).length;
    var h = '<section class="panel"><div class="ph"><span class="ico">≡</span><h2>표현·단어 노트</h2><span class="right tiny">' + reviewed + ' / ' + all.length + ' 외운 표현</span></div>';
    if (!all.length) {
      h += '<div class="empty"><div class="big">≡</div>아직 저장된 표현이 없습니다. 통화 기록을 추가하면 교정에서 뽑은 표현이 여기에 모입니다.<div class="btn-row" style="justify-content:center;margin-top:12px"><button class="btn primary" type="button" data-act="add-session">＋ 통화 기록 추가</button><button class="btn warn" type="button" data-act="load-examples">예시로 미리 보기</button></div></div></section>';
      host.innerHTML = h; return;
    }
    h += '<div class="search-row"><input id="noteSearch" type="search" placeholder="표현·뜻·예문 검색" value="' + esc(noteQuery) + '" aria-label="표현 검색">' +
      '<button type="button" class="filter-chip' + (noteFilter === 'all' ? ' on' : '') + '" data-note-filter="all">전체 ' + all.length + '</button>' +
      '<button type="button" class="filter-chip' + (noteFilter === 'todo' ? ' on' : '') + '" data-note-filter="todo">복습 전 ' + (all.length - reviewed) + '</button>' +
      '<button type="button" class="filter-chip' + (noteFilter === 'done' ? ' on' : '') + '" data-note-filter="done">외운 표현 ' + reviewed + '</button></div><div id="noteList"></div></section>';
    host.innerHTML = h;
    renderNoteList();
  }
  function renderNoteList() {
    var host = $id('noteList'); if (!host) return;
    var q = noteQuery.trim().toLowerCase();
    var list = flatVocab().filter(function (v) {
      if (noteFilter === 'todo' && v.reviewed) return false;
      if (noteFilter === 'done' && !v.reviewed) return false;
      if (!q) return true;
      return (v.word + ' ' + v.meaning + ' ' + v.example).toLowerCase().indexOf(q) >= 0;
    });
    if (!list.length) { host.innerHTML = '<div class="empty">조건에 맞는 표현이 없습니다.</div>'; return; }
    var h = '';
    list.forEach(function (v) {
      h += '<div class="vocab-row"><div style="flex:1;min-width:0"><div class="vw">' + esc(v.word) + '</div>' + (v.meaning ? '<div class="vm">' + esc(v.meaning) + '</div>' : '') + (v.example ? '<div class="ve">' + esc(v.example) + '</div>' : '') +
        '<div class="tiny muted" style="margin-top:2px">' + fmtKoDate(v.date) + ' · ' + esc(v.trackLabel || '') + (v.isExample ? ' · 예시' : '') + '</div></div>' +
        '<button class="speak-btn sm" type="button" data-speak="' + esc(v.word) + '" aria-label="듣기">🔊</button>' +
        '<button class="btn sm ' + (v.reviewed ? 'good' : '') + '" type="button" data-act="vocab-toggle" data-sid="' + esc(v.sid) + '" data-vi="' + v.vi + '">' + (v.reviewed ? '외움 ✓' : '복습 전') + '</button></div>';
    });
    host.innerHTML = h;
  }

  /* ---------- 출석 ---------- */
  function renderAttend() {
    var host = $id('view-attend'), ym = calYM;
    var ms = monthStats(ym), all = allStats(), stk = streak(), wk = weeklyStats(8), cum = cumulative(), shares = trackShares();
    var y = ym.slice(0, 4), m = Number(ym.slice(5, 7));
    var goal = state.schedule.goalPerWeek || 3;
    var ws = weekStart(todayYmd()), we = addDays(ws, 6);
    var weekDone = sessions().filter(function (s) { return (s.status === 'done' || s.status === 'makeup') && s.date >= ws && s.date <= we; }).length;
    var weekPct = Math.min(100, Math.round(weekDone / goal * 100));

    var h = '<section class="panel"><div class="ph"><span class="ico">◉</span><h2>출석 통계</h2><span class="right tiny">출석률 = 출석(완료·보강) ÷ (출석 + 결석) · 예정일은 지난 날만 결석으로 계산</span></div>' +
      '<div class="kpi-row"><div class="kpi a"><div class="v">' + (ms.rate == null ? '—' : ms.rate + '<small>%</small>') + '</div><div class="k">이번 달 출석률</div></div>' +
      '<div class="kpi"><div class="v">' + (all.rate == null ? '—' : all.rate + '<small>%</small>') + '</div><div class="k">전체 출석률</div></div>' +
      '<div class="kpi g"><div class="v">' + stk + '<small>회</small></div><div class="k">연속 출석</div></div>' +
      '<div class="kpi w"><div class="v">' + weekPct + '<small>%</small></div><div class="k">주간 목표 ' + weekDone + '/' + goal + '</div></div></div></section>';

    h += '<div class="grid-dash"><div>';
    h += '<section class="panel"><div class="cal-head"><button class="cal-nav" type="button" data-cal="-1" aria-label="이전 달">‹</button><div class="ym">' + y + '년 ' + m + '월 출석 히트맵</div><button class="cal-nav" type="button" data-cal="1" aria-label="다음 달">›</button></div>' +
      '<div class="cal-grid">' + renderCalendar(ym) + '</div>' +
      '<div class="legend"><span>학습 강도</span><span><i class="l1"></i>~9분</span><span><i class="l2"></i>10~14분</span><span><i class="l3"></i>15분~</span><span><i class="lm"></i>결석</span><span><i class="lp"></i>예정</span></div>' +
      '<div class="tiny muted" style="margin-top:8px">이번 달 출석 ' + ms.att + ' · 결석 ' + ms.miss + ' · 예정 ' + ms.planned + ' · 날짜를 누르면 기록을 넣거나 고칠 수 있습니다.</div></section>';
    h += '<section class="panel"><div class="ph"><span class="ico">◔</span><h2>최근 8주 통화</h2><span class="right tiny">평균 ' + cum.avgMin + '분 · 총 ' + cum.calls + '회</span></div>' + barsHtml(wk) + '</section>';
    h += '</div><div>';
    h += '<section class="panel"><div class="ph"><span class="ico">▤</span><h2>트랙별 학습 비중</h2></div>';
    if (!shares.length) h += '<div class="empty">통화 기록이 쌓이면 트랙별 비중이 표시됩니다.</div>';
    else shares.forEach(function (sh) { h += '<div class="hbar-row"><div class="hl">' + esc(sh.label) + '</div><div class="hbar-track"><div class="hbar-fill" style="width:' + sh.pct + '%"></div></div><div class="hv">' + sh.count + '회 · ' + sh.pct + '%</div></div>'; });
    h += '</section>';
    h += '<section class="panel"><div class="ph"><span class="ico">◫</span><h2>누적 기록</h2></div><div class="kpi-row" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 0">' +
      '<div class="kpi a"><div class="v">' + cum.calls + '<small>회</small></div><div class="k">누적 통화</div></div>' +
      '<div class="kpi"><div class="v">' + cum.totalMin + '<small>분</small></div><div class="k">총 통화 시간</div></div>' +
      '<div class="kpi" style="border-left:0;padding-left:0"><div class="v">' + cum.avgMin + '<small>분</small></div><div class="k">평균 통화 시간</div></div>' +
      '<div class="kpi g"><div class="v">' + cum.words + '<small>개</small></div><div class="k">모은 표현</div></div></div></section>';
    h += '</div></div>';
    host.innerHTML = h;
  }
  function barsHtml(wk) {
    var maxC = 1;
    wk.forEach(function (w) { if (w.count > maxC) maxC = w.count; });
    var h = '<div class="bars">';
    wk.forEach(function (w) {
      var pct = Math.round(w.count / maxC * 100);
      h += '<div class="bar-col' + (w.count ? ' has' : '') + '"><span class="cnt">' + w.count + '회</span><div class="bar" style="height:' + Math.max(3, Math.round(pct * 0.7)) + '%"></div><span class="avg">' + (w.count ? w.avg + '분' : '') + '</span><span class="lbl">' + w.label + '</span></div>';
    });
    return h + '</div>';
  }
  function renderCalendar(ym) {
    var y = Number(ym.slice(0, 4)), m = Number(ym.slice(5, 7));
    var startDow = new Date(y, m - 1, 1).getDay(), daysInMonth = new Date(y, m, 0).getDate();
    var map = dayStatusMap(ym + '-01', ym + '-' + pad(daysInMonth));
    var h = '';
    D.weekdays.forEach(function (w, i) { h += '<div class="cal-dow' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + '">' + w + '</div>'; });
    for (var b = 0; b < startDow; b++) h += '<div class="cal-cell blank"></div>';
    var today = todayYmd();
    for (var d = 1; d <= daysInMonth; d++) {
      var ds = ym + '-' + pad(d), st = map[ds], cls = '', mk = '', title = '';
      if (st) {
        if (st.kind === 'done' || st.kind === 'makeup') {
          var mins = st.session && st.session.durationMin ? st.session.durationMin : 0;
          cls = mins >= 15 ? 'h3' : mins >= 10 ? 'h2' : 'h1';
          mk = (st.kind === 'makeup' ? '↻ ' : '✓ ') + (mins ? mins + '분' : '');
          title = (st.kind === 'makeup' ? '보강 출석' : '출석') + (mins ? ' · ' + mins + '분' : '');
        } else if (st.kind === 'missed' || st.kind === 'auto-missed') { cls = 'st-missed'; mk = '✕'; title = st.kind === 'missed' ? '결석' : '결석 (기록 없음)'; }
        else if (st.kind === 'planned' || st.kind === 'auto-planned') { cls = 'st-planned'; mk = '○'; title = '예정'; }
        else if (st.kind === 'auto-today') { cls = 'st-planned'; mk = '○'; title = '오늘 전화 예정'; }
      }
      if (ds === today) cls += ' today';
      h += '<button type="button" class="cal-cell ' + cls + '" data-date="' + ds + '" title="' + esc(title) + '"><span class="d">' + d + '</span><span class="mk">' + mk + '</span></button>';
    }
    return h;
  }
  function shiftMonth(dir) {
    var y = Number(calYM.slice(0, 4)), m = Number(calYM.slice(5, 7));
    var d = new Date(y, m - 1 + dir, 1);
    calYM = d.getFullYear() + '-' + pad(d.getMonth() + 1);
    renderAttend();
  }

  /* ---------- 모달 ---------- */
  function openModal(title, bodyHtml, footHtml) {
    $id('sheetTitle').textContent = title;
    $id('sheetBody').innerHTML = bodyHtml;
    $id('sheetFoot').innerHTML = footHtml || '';
    $id('modal').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() { $id('modal').hidden = true; document.body.style.overflow = ''; }

  function splitFirst(s, seps) { for (var i = 0; i < s.length; i++) if (seps.indexOf(s[i]) >= 0) return [s.slice(0, i), s.slice(i + 1)]; return [s, '']; }
  function parseCorrText(txt) {
    return str(txt).split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var p = l.split(/\s*=>\s*/);
      return { said: (p[0] || '').trim(), better: (p[1] || '').trim(), why: p.slice(2).join(' => ').trim() };
    }).filter(function (c) { return c.said || c.better; });
  }
  function parseVocabText(txt) {
    return str(txt).split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var a = splitFirst(l, ':：'); var rest = a[1].trim(); var b = splitFirst(rest, ':：');
      return { word: a[0].trim(), meaning: b[0].trim(), example: b[1].trim(), reviewed: false };
    }).filter(function (v) { return v.word; });
  }
  function parseTranscriptText(txt) {
    return str(txt).split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var a = splitFirst(l, ':：');
      if (a[1] && /^(피클|pickle|p|선생님)$/i.test(a[0].trim())) return { who: 'pickle', text: a[1].trim() };
      if (a[1] && /^(나|me|i|한성)$/i.test(a[0].trim())) return { who: 'me', text: a[1].trim() };
      return { who: 'me', text: l };
    });
  }
  function corrToText(list) { return list.map(function (c) { return c.said + ' => ' + c.better + (c.why ? ' => ' + c.why : ''); }).join('\n'); }
  function vocabToText(list) { return list.map(function (v) { return v.word + ' : ' + v.meaning + (v.example ? ' : ' + v.example : ''); }).join('\n'); }
  function transcriptToText(list) { return list.map(function (t) { return (t.who === 'pickle' ? '피클' : '나') + ': ' + t.text; }).join('\n'); }

  function openRecordModal(opts) {
    opts = opts || {};
    var editing = null;
    if (opts.id) editing = state.sessions.filter(function (x) { return x.id === opts.id; })[0] || null;
    if (!editing && opts.date) editing = sessions().filter(function (x) { return x.date === opts.date; })[0] || null;
    var plan = todayPlan();
    var base = editing || normSession({ date: opts.date || todayYmd(), status: 'done', trackId: plan.track.id, trackLabel: plan.track.ko, scenarioId: plan.scenario.id, title: plan.scenario.title, ko: plan.scenario.ko, durationMin: state.schedule.mins, updatedAt: Date.now() });
    var s = base, isEdit = !!editing;

    var checkHtml = CHECK_KEYS.map(function (k) {
      var c = s.checklist[k];
      return '<div class="field" style="margin-bottom:10px"><label>' + CHECK_LABELS[k] + '</label><div class="seg" style="margin-bottom:6px" data-check="' + k + '">' +
        '<button type="button" data-cl="strong" class="' + (c.level === 'strong' ? 'on' : '') + '">강점</button>' +
        '<button type="button" data-cl="ok" class="' + (c.level === 'ok' ? 'on' : '') + '">양호</button>' +
        '<button type="button" data-cl="weak" class="' + (c.level === 'weak' ? 'on' : '') + '">보완</button></div>' +
        '<input type="text" data-cnote="' + k + '" placeholder="한 줄 메모" value="' + esc(c.note) + '"></div>';
    }).join('');

    var body = '<div class="seg" id="recModeTabs" style="margin-bottom:14px"><button type="button" class="on" data-rmode="form">기본 입력</button><button type="button" data-rmode="json">JSON 붙여넣기</button></div>' +
      '<div id="recForm"><div class="form-grid">' +
      '<div class="field"><label for="f-date">날짜</label><input id="f-date" type="date" value="' + esc(s.date) + '"></div>' +
      '<div class="field"><label for="f-status">상태</label><select id="f-status">' +
      '<option value="done"' + (s.status === 'done' ? ' selected' : '') + '>출석 (통화 완료)</option><option value="makeup"' + (s.status === 'makeup' ? ' selected' : '') + '>보강 출석</option><option value="missed"' + (s.status === 'missed' ? ' selected' : '') + '>결석</option><option value="planned"' + (s.status === 'planned' ? ' selected' : '') + '>예정</option></select></div>' +
      '<div class="field"><label for="f-track">트랙</label><select id="f-track">' + D.tracks.map(function (t) { return '<option value="' + t.id + '"' + (s.trackId === t.id ? ' selected' : '') + '>' + esc(t.ko) + ' (' + esc(t.level) + ')</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="f-dur">통화 시간 (분)</label><input id="f-dur" type="number" min="0" max="180" value="' + (s.durationMin || '') + '"></div>' +
      '<div class="field full"><label for="f-title">제목</label><input id="f-title" type="text" value="' + esc(s.title) + '"></div>' +
      '<div class="field"><label for="f-ko">한글 제목</label><input id="f-ko" type="text" value="' + esc(s.ko) + '"></div>' +
      '<div class="field"><label for="f-score">점수 (0~100, 비워도 됨)</label><input id="f-score" type="number" min="0" max="100" value="' + (s.score == null ? '' : s.score) + '"></div>' +
      '<div class="field full"><label for="f-summary">한 줄 요약</label><textarea id="f-summary" style="min-height:60px">' + esc(s.summary) + '</textarea></div>' +
      '<div class="field full"><label>체크리스트</label>' + checkHtml + '</div>' +
      '<div class="field full"><label for="f-corr">교정 비교 (원문 => 자연스러운 표현 => 이유)</label><textarea id="f-corr" placeholder="I have 15 years career in design. => I have 15 years of experience in design. => 경력은 years of experience로.">' + esc(corrToText(s.corrections)) + '</textarea></div>' +
      '<div class="field full"><label for="f-vocab">표현·단어 (word : 뜻 : 예문)</label><textarea id="f-vocab" placeholder="generalist : 두루 능한 사람 : I’m a generalist with strong execution.">' + esc(vocabToText(s.vocab)) + '</textarea></div>' +
      '<div class="field full"><label for="f-mission">다음 통화 미션</label><input id="f-mission" type="text" value="' + esc(s.nextMission) + '" placeholder="예) 다음 통화 첫 1분에 오늘 교정 문장 세 개를 다시 말하기"></div>' +
      '</div><div class="form-grid three">' +
      '<div class="field"><label for="f-wpm">말하기 속도 (WPM)</label><input id="f-wpm" type="number" min="0" value="' + (s.metrics.wpm || '') + '"></div>' +
      '<div class="field"><label for="f-filler">필러 횟수</label><input id="f-filler" type="number" min="0" value="' + (s.metrics.filler || '') + '"></div>' +
      '<div class="field"><label for="f-ratio">내 말하기 비중 (%)</label><input id="f-ratio" type="number" min="0" max="100" value="' + (s.metrics.talkRatio || '') + '"></div>' +
      '</div><div class="form-grid"><div class="field"><label for="f-sent">말한 문장 수</label><input id="f-sent" type="number" min="0" value="' + (s.metrics.sentences || '') + '"></div></div>' +
      '<div class="field"><label for="f-transcript">통화 대화 (피클: … / 나: …)</label><textarea id="f-transcript" placeholder="피클: Tell me about yourself.&#10;나: I’m a senior designer with 15 years of experience.">' + esc(transcriptToText(s.transcript)) + '</textarea></div></div>' +
      '<div id="recJson" hidden><p class="tiny muted" style="margin-bottom:8px">피클이 만든 기록 JSON을 붙여넣으세요. 객체 하나, 배열, { "sessions": [...] } 모두 됩니다.</p>' +
      '<div class="field"><label for="f-json">기록 JSON</label><textarea id="f-json" style="min-height:220px;font-size:13px" placeholder=\'{"date":"2026-12-22","status":"done","trackId":"critique","title":"Giving feedback on a junior’s design","score":86,"checklist":{"fluency":{"level":"ok","note":"..."}},"corrections":[{"said":"...","better":"...","why":"..."}],"vocab":[{"word":"hierarchy","meaning":"위계","example":"..."}],"nextMission":"..."}\'></textarea></div>' +
      '<p class="tiny muted">형식은 저장소의 <b>README.md</b>에 있습니다.</p></div>';

    var foot = '<button class="btn" type="button" data-close="1">취소</button><button class="btn primary" type="button" id="recSave">' + (isEdit ? '수정 저장' : '기록 추가') + '</button>';
    openModal(isEdit ? '통화 기록 수정' : '통화 기록 추가', body, foot);

    var saveBtn = $id('recSave'), mode = 'form';
    Array.prototype.forEach.call(document.querySelectorAll('#recModeTabs button'), function (b) {
      b.addEventListener('click', function () {
        mode = b.dataset.rmode;
        Array.prototype.forEach.call(document.querySelectorAll('#recModeTabs button'), function (x) { x.classList.toggle('on', x === b); });
        $id('recForm').hidden = mode !== 'form'; $id('recJson').hidden = mode !== 'json';
        saveBtn.textContent = mode === 'json' ? 'JSON 기록 추가' : (isEdit ? '수정 저장' : '기록 추가');
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('#recForm .seg[data-check]'), function (seg) {
      seg.addEventListener('click', function (ev) {
        var b = ev.target.closest('button'); if (!b) return;
        Array.prototype.forEach.call(seg.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
      });
    });
    saveBtn.addEventListener('click', function () {
      if (mode === 'json') {
        var raw = $id('f-json').value.trim();
        if (!raw) { toast('JSON을 붙여넣어 주세요.'); return; }
        var parsed;
        try { parsed = JSON.parse(raw); } catch (e) { toast('JSON 형식이 올바르지 않아요.'); return; }
        var list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.sessions) ? parsed.sessions : [parsed]);
        var n = applyImport(list, { toastMsg: true });
        if (n > 0) closeModal();
        return;
      }
      var tr = trackById($id('f-track').value);
      var checklist = {};
      CHECK_KEYS.forEach(function (k) {
        var seg = document.querySelector('#recForm .seg[data-check="' + k + '"] button.on');
        var noteEl = document.querySelector('#recForm input[data-cnote="' + k + '"]');
        checklist[k] = { level: seg ? seg.dataset.cl : '', note: noteEl ? noteEl.value.trim() : '' };
      });
      var out = {
        id: isEdit ? s.id : (opts.date ? 'a-' + opts.date.replace(/-/g, '') : 'a-' + ($id('f-date').value || todayYmd()).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 5)),
        date: $id('f-date').value || todayYmd(), time: isEdit ? s.time : (state.schedule.time || ''),
        status: $id('f-status').value,
        trackId: tr ? tr.id : '', trackLabel: tr ? tr.ko : '', scenarioId: isEdit ? s.scenarioId : '',
        title: $id('f-title').value.trim() || (tr ? tr.ko : 'English Call'), ko: $id('f-ko').value.trim(),
        durationMin: num($id('f-dur').value, 0),
        score: $id('f-score').value === '' ? null : num($id('f-score').value, 0),
        summary: $id('f-summary').value.trim(),
        checklist: checklist,
        corrections: parseCorrText($id('f-corr').value),
        vocab: parseVocabText($id('f-vocab').value),
        nextMission: $id('f-mission').value.trim(),
        metrics: { wpm: num($id('f-wpm').value, 0), filler: num($id('f-filler').value, 0), talkRatio: num($id('f-ratio').value, 0), sentences: num($id('f-sent').value, 0) },
        transcript: parseTranscriptText($id('f-transcript').value),
        example: isEdit ? s.example : false, deleted: false,
        createdAt: isEdit ? s.createdAt : Date.now(), updatedAt: Date.now()
      };
      var rec = normSession(out);
      var found = false;
      state.sessions = state.sessions.map(function (x) { if (x.id === rec.id) { found = true; return rec; } return x; });
      if (!found) state.sessions.push(rec);
      persist(); closeModal(); renderAll();
      toast(isEdit ? '기록을 고쳤습니다.' : '통화 기록을 저장했습니다.');
    });
  }

  /* ---------- 가져오기 · 내보내기 ---------- */
  function applyImport(input, opts) {
    opts = opts || {};
    var list = Array.isArray(input) ? input : (input && Array.isArray(input.sessions) ? input.sessions : [input]);
    var added = 0, updated = 0, map = {};
    state.sessions.forEach(function (s) { map[s.id] = s; });
    list.forEach(function (raw) {
      if (!raw || typeof raw !== 'object') return;
      var rec = normSession(raw);
      rec.example = false; rec.deleted = !!raw.deleted;
      if (!rec.updatedAt || rec.updatedAt === tOf(rec.date + 'T23:59:00')) rec.updatedAt = Date.now();
      var cur = map[rec.id];
      if (!cur) { added++; map[rec.id] = rec; }
      else if (!cur.example && (rec.updatedAt || 0) > (cur.updatedAt || 0)) { updated++; map[rec.id] = rec; }
    });
    if (added || updated) {
      state.sessions = Object.keys(map).map(function (k) { return map[k]; });
      persist(); renderAll();
      var msg = (added ? '새 기록 ' + added + '개' : '') + (added && updated ? ', ' : '') + (updated ? '고친 기록 ' + updated + '개' : '') + '를 불러왔습니다.';
      if (opts.toastMsg !== false) toast(msg);
    } else if (opts.toastMsg === 'always') toast('새로 불러올 기록이 없습니다.');
    return added + updated;
  }
  function fetchBundled(silent) {
    if (typeof fetch !== 'function') return Promise.resolve(0);
    return fetch('data/sessions.json?ts=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        var list = Array.isArray(data) ? data : (data && Array.isArray(data.sessions) ? data.sessions : []);
        var n = applyImport(list, { toastMsg: !silent });
        if (!silent && !n) toast('data/sessions.json에 새 기록이 없습니다.');
        return n;
      }).catch(function () { if (!silent) toast('data/sessions.json을 읽지 못했습니다.'); return 0; });
  }
  function importFromQuery() {
    var q = '';
    try {
      var sp = new URLSearchParams(location.search);
      q = sp.get('import') || '';
      if (!q && location.hash.indexOf('#import=') === 0) q = decodeURIComponent(location.hash.slice(8));
      if (sp.get('demo') === '1') return 'demo';
    } catch (e) { return ''; }
    if (!q) return '';
    try {
      if (/^https?:\/\//i.test(q)) fetch(q, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { applyImport(d, { toastMsg: true }); }).catch(function () { toast('URL에서 기록을 읽지 못했습니다.'); });
      else applyImport(JSON.parse(q), { toastMsg: true });
    } catch (e) { toast('import 값이 올바른 JSON이 아니에요.'); }
    try { history.replaceState(null, '', location.pathname + location.hash.replace(/#import=.*/, '')); } catch (e2) {}
    return '';
  }

  /* ---------- 예시 데이터 ---------- */
  var EXTRAS = {
    interview: {
      corr: [
        { said: 'I have 15 years career in design.', better: 'I have 15 years of experience in design.', why: '경력은 years of experience로 말합니다.' },
        { said: 'I am working as designer for 15 years.', better: 'I’ve been working as a designer for 15 years.', why: '지금까지 이어지는 기간은 현재완료 진행으로.' }
      ],
      notes: { fluency: '한 문장이 길어지면 끊어서 말하면 더 또렷합니다.', vocabulary: 'experience, execution 같은 실무 단어는 바로 쓸 수 있습니다.', grammar: '현재완료 진행(I’ve been -ing)이 조금 헷갈립니다.', naturalness: '속도는 안정적이고 발음은 명료합니다.' },
      mission: '다음 통화 첫 1분에 60초 자기소개를 현재완료 진행으로 다시 말하기'
    },
    critique: {
      corr: [
        { said: 'This design is not good. I think change color.', better: 'The layout is clean, but the hierarchy isn’t clear yet.', why: '막연한 평가 대신 좋은 점 → 구체적 지적 순서로.' },
        { said: 'I will fix it tomorrow until.', better: 'I’ll share an update by tomorrow.', why: '기한은 by + 시점으로 말합니다.' }
      ],
      notes: { fluency: '피드백을 두 문장으로 정리해 말하는 흐름이 좋았습니다.', vocabulary: 'What if we -ing 같은 제안 표현을 새로 익혔습니다.', grammar: '현재형과 조동사를 자연스럽게 섞었습니다.', naturalness: '억양이 단조로우니 핵심 단어에 강세를 주세요.' },
      mission: '다음 통화에서 시안 하나를 골라 What if we… 제안을 세 문장 말하기'
    },
    travel: {
      corr: [
        { said: 'I want to check in late.', better: 'Is late check-out available?', why: '호텔에서는 check-out이 맞습니다.' },
        { said: 'How much time to go there?', better: 'How long does it take to get there?', why: '걸리는 시간은 How long does it take로 묻습니다.' }
      ],
      notes: { fluency: '짧은 문장으로 필요한 것을 정확히 말했습니다.', vocabulary: 'reservation, available 등 여행 어휘가 익숙해지고 있습니다.', grammar: '의문문에서 does를 가끔 빠뜨립니다.', naturalness: '천천히 또박또박 말해 알아듣기 쉽습니다.' },
      mission: '다음 통화에서 공항 지연 상황을 가정하고 재예약 문장 세 개 말하기'
    },
    meeting: {
      corr: [
        { said: 'Please tell me your opinion.', better: 'Feel free to jump in with questions.', why: '미팅에서는 jump in이 자연스럽습니다.' },
        { said: 'I will send mail after meeting.', better: 'I’ll send a summary right after this call.', why: '정리 메일은 send a summary로 말합니다.' }
      ],
      notes: { fluency: '미팅을 여는 첫 문장이 자연스러웠습니다.', vocabulary: 'scope, timeline 같은 협상 어휘를 새로 정리했습니다.', grammar: '조건문(if we move…)을 잘 썼습니다.', naturalness: '군더더기 없이 건조하게 말하는 톤이 좋습니다.' },
      mission: '다음 통화에서 일정 연기를 조건으로 범위 조정을 제안하는 문장 세 개 말하기'
    },
    smalltalk: {
      corr: [
        { said: 'How was your weekend? I stayed house.', better: 'I mostly stayed in and watched a series.', why: '집에 있다는 stay in입니다.' },
        { said: 'Let’s meet coffee.', better: 'Let’s grab coffee sometime next week.', why: '가볍게 커피 마시자는 grab coffee.' }
      ],
      notes: { fluency: '질문과 대답을 주고받는 속도가 편안했습니다.', vocabulary: 'grab, stay in 같은 구어 표현을 새로 익혔습니다.', grammar: '과거형 문장이 안정적입니다.', naturalness: '억양이 부드럽고 반응이 자연스럽습니다.' },
      mission: '다음 통화에서 주말 이야기를 30초로 이어 말하고, 상대에게 질문 두 개 하기'
    },
    opinion: {
      corr: [
        { said: 'AI will replace designer.', better: 'AI will change the day-to-day work, but not the value of judgment.', why: '단정 대신 입장과 근거를 함께 말합니다.' },
        { said: 'I think home work is good and bad.', better: 'There’s no one-size-fits-all answer to this.', why: '양면은 one-size-fits-all answer로 정리합니다.' }
      ],
      notes: { fluency: '의견을 길게 이어 말했습니다.', vocabulary: 'judgment, cautiously optimistic 같은 표현이 새로 나왔습니다.', grammar: 'On the other hand 같은 연결어가 잘 어울렸습니다.', naturalness: '강조할 단어에 강세를 더 주면 설득력이 올라갑니다.' },
      mission: '다음 통화에서 AI와 디자인 일자리에 대한 입장을 30초로 말하고 반대 의견에 답하기'
    }
  };
  function buildExamples() {
    var days = (state.schedule.days && state.schedule.days.length ? state.schedule.days : [1, 3, 5]);
    var dates = [], d = todayYmd(), guard = 0;
    while (dates.length < 9 && guard++ < 45) { if (days.indexOf(dow(d)) >= 0) dates.push(d); d = addDays(d, -1); }
    var out = [];
    dates.forEach(function (dt, idx) {
      var tr = trackById(weekdayTrackId(dt)) || D.tracks[0];
      var sc = tr.scenarios[(idx + dow(dt)) % tr.scenarios.length];
      var ex = EXTRAS[tr.id] || EXTRAS.interview;
      var status = idx === 2 ? 'missed' : idx === 4 ? 'makeup' : 'done';
      var done = status !== 'missed';
      var score = done ? 78 + ((idx * 5) % 15) : null;
      var dur = done ? 14 + (idx % 3) * 2 : 0;
      var lvls = ['ok', 'strong', 'ok', 'weak'];
      var checklist = {};
      CHECK_KEYS.forEach(function (k, ki) { checklist[k] = { level: done ? lvls[(idx + ki) % 4] : '', note: done ? ex.notes[k] : '' }; });
      var vocab = sc.words.map(function (w, wi) { return { word: w.word, meaning: w.meaning, example: w.example, reviewed: idx > 1 && wi < 3, reviewedAt: 0 }; });
      var trs = [
        { who: 'pickle', text: 'Hi. Let’s start with today’s topic: ' + sc.title + '.' },
        { who: 'me', text: sc.patterns[0].en },
        { who: 'pickle', text: 'Good. Can you give me a concrete example from your work?' },
        { who: 'me', text: ex.corr[0].said },
        { who: 'pickle', text: 'Got it. A more natural way to say that is: ' + ex.corr[0].better },
        { who: 'me', text: ex.corr[0].better },
        { who: 'pickle', text: 'Much better. Let’s wrap up with a short mission for next time.' }
      ];
      out.push({
        id: 'ex-a-' + dt, date: dt, time: state.schedule.time || '21:00', status: status,
        trackId: tr.id, trackLabel: tr.ko, scenarioId: sc.id, title: sc.title, ko: sc.ko,
        durationMin: dur, score: score,
        summary: done ? sc.situation : '결석한 날입니다. 보강 통화로 기록을 바꿀 수 있어요.',
        checklist: checklist,
        corrections: done ? ex.corr : [],
        vocab: vocab,
        metrics: done ? { wpm: 108 + (idx * 4) % 22, filler: 2 + idx % 4, talkRatio: 46 + (idx * 3) % 12, sentences: 14 + (idx % 6) } : { wpm: 0, filler: 0, talkRatio: 0, sentences: 0 },
        transcript: done ? trs : [],
        nextMission: done ? ex.mission : '',
        example: true, deleted: false, createdAt: Date.now() - idx * 86400000, updatedAt: Date.now() - idx * 86400000
      });
    });
    return out;
  }
  function loadExamples() {
    var ex = buildExamples(), map = {};
    state.sessions.forEach(function (s) { if (!s.example) map[s.id] = s; });
    ex.forEach(function (s) { map[s.id] = normSession(s); });
    state.sessions = Object.keys(map).map(function (k) { return map[k]; });
    state.updatedAt = Date.now(); saveLocal(); renderAll();
    toast('예시 데이터를 넣었습니다. 실제 기록이 아닙니다.');
  }
  function clearExamples() {
    state.sessions = state.sessions.filter(function (s) { return !s.example; });
    state.updatedAt = Date.now(); saveLocal(); renderAll();
    toast('예시 데이터를 지웠습니다.');
  }

  /* ---------- 설정 모달 ---------- */
  function downloadJson(obj, filename) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function openSettings() {
    var body = '<div class="panel quiet" style="margin-bottom:12px"><div class="ph"><span class="ico">☁</span><h2>폰·PC 동기화</h2></div>' +
      '<p class="tiny muted" id="setSyncLine">' + (syncState === 'on' ? '연결됨 — Supabase dashboard_state · app=' + APP_KEY : '이 기기에만 저장 중 (연결 대기)') + '</p>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn sm primary" type="button" id="setSyncNow">지금 동기화</button><button class="btn sm" type="button" id="setBundled">data/sessions.json 다시 불러오기</button></div></div>' +
      '<div class="panel quiet" style="margin-bottom:12px"><div class="ph"><span class="ico">□</span><h2>예시 데이터</h2></div><p class="tiny muted">화면을 미리 볼 때만 쓰는 예시 기록입니다. 실제 기록과 섞이지 않습니다.</p>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn sm warn" type="button" id="setExOn">예시 데이터 넣기</button><button class="btn sm" type="button" id="setExOff">예시 지우기</button></div></div>' +
      '<div class="panel quiet" style="margin-bottom:12px"><div class="ph"><span class="ico">▣</span><h2>백업 · 불러오기</h2></div><p class="tiny muted">전체 기록을 JSON 파일로 내보내거나 파일에서 불러옵니다.</p>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn sm primary" type="button" id="setExport">JSON 내보내기</button><button class="btn sm" type="button" id="setImportBtn">JSON 불러오기</button><input type="file" id="setImportFile" accept="application/json,.json" hidden></div></div>' +
      '<div class="panel quiet"><div class="ph"><span class="ico">×</span><h2>처음부터 다시</h2></div><p class="tiny muted">모든 기록과 설정을 지웁니다. 되돌릴 수 없습니다.</p><button class="btn sm bad" type="button" id="setReset" style="margin-top:10px">전체 기록 지우기</button></div>';
    openModal('설정', body, '<button class="btn" type="button" data-close="1">닫기</button>');
    $id('setSyncNow').onclick = function () {
      if (!dsync) { toast('동기화 기능을 불러오지 못했습니다.'); return; }
      dsync.start().then(function (ok) {
        syncState = ok ? 'on' : 'off'; updateSyncUI();
        $id('setSyncLine').textContent = ok ? '연결됨 — Supabase dashboard_state · app=' + APP_KEY : '연결 실패 — 이 기기에만 저장';
        if (ok) { if (dsync.value('state') !== undefined) mergeRemote(dsync.value('state')); schedulePut(); }
        toast(ok ? '동기화했습니다.' : '아직 연결되지 않았습니다.');
      });
    };
    $id('setBundled').onclick = function () { fetchBundled(false); };
    $id('setExOn').onclick = function () { closeModal(); loadExamples(); };
    $id('setExOff').onclick = function () { closeModal(); clearExamples(); };
    $id('setExport').onclick = function () { downloadJson({ app: APP_KEY, exportedAt: new Date().toISOString(), state: state }, '한성-전화영어-백업-' + todayYmd().replace(/-/g, '') + '.json'); toast('백업 파일을 내려받았습니다.'); };
    $id('setImportBtn').onclick = function () { $id('setImportFile').click(); };
    $id('setImportFile').onchange = function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var data = JSON.parse(String(fr.result)), st = data && data.state ? data.state : data;
          if (st && Array.isArray(st.sessions)) {
            var merged = mergeStates(state, normState(st));
            merged.sessions = merged.sessions.concat(state.sessions.filter(function (x) { return x.example; }));
            state = merged; persist(); renderAll(); toast('백업을 불러왔습니다.');
          } else if (data && (Array.isArray(data.sessions) || data.date)) applyImport(data, { toastMsg: true });
          else toast('백업 파일 형식이 아닙니다.');
          closeModal();
        } catch (err) { toast('파일을 읽지 못했습니다.'); }
      };
      fr.readAsText(f);
    };
    $id('setReset').onclick = function () {
      if (!confirm('모든 기록과 설정을 지울까요? 되돌릴 수 없습니다.')) return;
      state = defaultState(); state.updatedAt = Date.now(); saveLocal(); schedulePut(); closeModal(); renderAll(); toast('초기화했습니다.');
    };
  }

  /* ---------- 클릭 이벤트 ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t.closest('[data-close]')) { closeModal(); return; }
    var speakEl = t.closest('[data-speak]');
    if (speakEl) { ev.stopPropagation(); speak(speakEl.dataset.speak); return; }
    var tabEl = t.closest('.navtab');
    if (tabEl) { setTab(tabEl.dataset.tab); return; }

    var actEl = t.closest('[data-act]');
    if (actEl) {
      var act = actEl.dataset.act;
      if (act === 'copy-prompt') copyText(buildPrompt(), '피클에게 보낼 요청 문구를 복사했습니다.');
      else if (act === 'goto-call') setTab('call');
      else if (act === 'goto-tracks') setTab('tracks');
      else if (act === 'goto-notes') setTab('notes');
      else if (act === 'goto-attend') setTab('attend');
      else if (act === 'goto-feedback') { fbView = { mode: 'list', id: null }; setTab('feedback'); }
      else if (act === 'open-feedback') { fbView = { mode: 'detail', id: actEl.dataset.id }; setTab('feedback'); }
      else if (act === 'feedback-back') { fbView = { mode: 'list', id: null }; renderFeedback(); window.scrollTo({ top: 0 }); }
      else if (act === 'add-session') openRecordModal({ date: actEl.dataset.date || todayYmd() });
      else if (act === 'edit-session') openRecordModal({ id: actEl.dataset.id });
      else if (act === 'delete-session') {
        var sid = actEl.dataset.id;
        if (!confirm('이 통화 기록을 삭제할까요?')) return;
        var rec = state.sessions.filter(function (x) { return x.id === sid; })[0];
        if (rec) {
          if (rec.example) state.sessions = state.sessions.filter(function (x) { return x.id !== sid; });
          else { rec.deleted = true; rec.updatedAt = Date.now(); }
          persist(); fbView = { mode: 'list', id: null }; renderAll(); toast('기록을 삭제했습니다.');
        }
      }
      else if (act === 'copy-session-json') {
        var r2 = state.sessions.filter(function (x) { return x.id === actEl.dataset.id; })[0];
        if (r2) copyText(JSON.stringify(r2, null, 2), '이 기록의 JSON을 복사했습니다.');
      }
      else if (act === 'vocab-toggle') {
        var sv = state.sessions.filter(function (x) { return x.id === actEl.dataset.sid; })[0];
        if (sv) { var vi = Number(actEl.dataset.vi), v = sv.vocab[vi]; if (v) { v.reviewed = !v.reviewed; v.reviewedAt = Date.now(); sv.updatedAt = Date.now(); persist(); renderView(currentTab); } }
      }
      else if (act === 'pick-track') { trackSel = actEl.dataset.track; renderTracks(); }
      else if (act === 'pick-scenario') { setTodayPlan(actEl.dataset.track, actEl.dataset.sc); toast('오늘 통화 시나리오로 선택했습니다.'); }
      else if (act === 'load-examples') loadExamples();
      else if (act === 'clear-examples') clearExamples();
      return;
    }

    var dayEl = t.closest('.day-chip');
    if (dayEl) { var w = Number(dayEl.dataset.day), ds = state.schedule.days.slice(), i = ds.indexOf(w); if (i >= 0) ds.splice(i, 1); else ds.push(w); ds.sort(); state.schedule.days = ds; state.schedule.updatedAt = Date.now(); persist(); renderCall(); return; }
    var minsEl = t.closest('[data-mins]');
    if (minsEl) { state.schedule.mins = Number(minsEl.dataset.mins); state.schedule.updatedAt = Date.now(); persist(); renderCall(); return; }
    var lvEl = t.closest('[data-level]');
    if (lvEl) { state.schedule.level = lvEl.dataset.level; state.schedule.updatedAt = Date.now(); persist(); renderCall(); return; }
    var spEl = t.closest('[data-speed]');
    if (spEl) { state.schedule.speed = spEl.dataset.speed; state.schedule.updatedAt = Date.now(); persist(); renderCall(); return; }
    var fbEl = t.closest('[data-fb]');
    if (fbEl) { state.schedule.feedback = fbEl.dataset.fb; state.schedule.updatedAt = Date.now(); persist(); renderCall(); return; }
    var goalEl = t.closest('[data-goal]');
    if (goalEl) { state.schedule.goalPerWeek = Number(goalEl.dataset.goal); state.schedule.updatedAt = Date.now(); persist(); renderCall(); return; }
    var calEl = t.closest('[data-cal]');
    if (calEl) { shiftMonth(Number(calEl.dataset.cal)); return; }
    var cellEl = t.closest('.cal-cell[data-date]');
    if (cellEl) { openRecordModal({ date: cellEl.dataset.date }); return; }
    var fbfEl = t.closest('[data-fb-filter]');
    if (fbfEl) { fbFilter = fbfEl.dataset.fbFilter; renderFeedback(); return; }
    var nfEl = t.closest('[data-note-filter]');
    if (nfEl) { noteFilter = nfEl.dataset.noteFilter; renderNotes(); return; }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.id === 'callTime') { state.schedule.time = t.value || '21:00'; state.schedule.updatedAt = Date.now(); persist(); renderAll(); }
    else if (t.id === 'callTrack') { state.schedule.trackMode = t.value; state.schedule.updatedAt = Date.now(); persist(); renderAll(); }
  });
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'callMemo') { state.schedule.memo = t.value; state.schedule.updatedAt = Date.now(); persist(); var pb = $id('promptBox'); if (pb) pb.textContent = buildPrompt(); }
    else if (t.id === 'fbSearch') { fbQuery = t.value; renderFeedbackList(); }
    else if (t.id === 'noteSearch') { noteQuery = t.value; renderNoteList(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !$id('modal').hidden) closeModal(); });

  /* ---------- 시작 ---------- */
  function init() {
    var theme = 'light';
    try { theme = localStorage.getItem(THEME_KEY) || 'light'; } catch (e) {}
    applyTheme(theme);
    $id('themeBtn').addEventListener('click', function () { applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); });
    $id('setBtn').addEventListener('click', openSettings);
    $id('syncPill').addEventListener('click', function () {
      if (!dsync) { toast('동기화를 쓸 수 없습니다. 이 기기에만 저장됩니다.'); return; }
      dsync.start().then(function (ok) {
        syncState = ok ? 'on' : 'off'; updateSyncUI();
        if (ok) { if (dsync.value('state') !== undefined) mergeRemote(dsync.value('state')); schedulePut(); }
        toast(ok ? '동기화 확인 완료' : '연결이 안 돼 이 기기에만 저장 중입니다.');
      });
    });
    var startTab = 'today';
    try { startTab = sessionStorage.getItem(TAB_KEY) || 'today'; } catch (e) {}
    initSync();
    var q = importFromQuery();
    renderAll();
    setTab(startTab);
    fetchBundled(true);
    if (q === 'demo' && !hasExample()) loadExamples();
    window.addEventListener('pageshow', function (e) { if (e.persisted) renderAll(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
