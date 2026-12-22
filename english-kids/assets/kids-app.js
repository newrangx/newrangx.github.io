/* ============================================================
   한사랑 전화영어 — kids-app.js
   상태: localStorage('english_kids_state_v1') + dsync.js
        (Supabase dashboard_state · app='english-kids' · key='state')
   통화 기록: data/sessions.json 자동 불러오기 · ?import= · JSON 붙여넣기
   ============================================================ */
(function () {
  'use strict';

  var D = window.KIDS_DATA;
  var APP_KEY = 'english-kids';
  var STORE_KEY = 'english_kids_state_v1';
  var THEME_KEY = 'english_kids_theme';
  var TAB_KEY = 'english_kids_tab';

  /* ---------- 작은 유틸 ---------- */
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
  function arrStr(x) { return arr(x).map(function (v) { return String(v == null ? '' : v).trim(); }).filter(Boolean); }
  function str(x) { return x == null ? '' : String(x); }
  function tOf(v) { if (typeof v === 'number') return v; var t = Date.parse(v); return isFinite(t) ? t : 0; }
  function topicById(id) { for (var i = 0; i < D.topics.length; i++) if (D.topics[i].id === id) return D.topics[i]; return null; }
  function $id(id) { return document.getElementById(id); }

  /* ---------- 상태 ---------- */
  function defaultSchedule() {
    var s = D.defaultSchedule;
    return { days: s.days.slice(), time: s.time, mins: s.mins, level: s.level, topicMode: s.topicMode, memo: s.memo || '', startDate: todayYmd(), updatedAt: 0 };
  }
  function defaultState() {
    return { v: 1, updatedAt: 0, schedule: defaultSchedule(), sessions: [], todayTopic: {} };
  }
  function normSchedule(raw) {
    var s = raw && typeof raw === 'object' ? raw : {};
    var d = defaultSchedule();
    var days = Array.isArray(s.days) ? s.days.map(Number).filter(function (x) { return x >= 0 && x <= 6; }) : d.days;
    return {
      days: days,
      time: /^\d{2}:\d{2}$/.test(s.time || '') ? s.time : d.time,
      mins: num(s.mins, d.mins) || d.mins,
      level: (function () { for (var i = 0; i < D.levels.length; i++) if (D.levels[i].id === s.level) return s.level; return d.level; })(),
      topicMode: s.topicMode === 'auto' || !s.topicMode ? 'auto' : (topicById(s.topicMode) ? s.topicMode : 'auto'),
      memo: str(s.memo),
      startDate: /^\d{4}-\d{2}-\d{2}$/.test(s.startDate || '') ? s.startDate : d.startDate,
      updatedAt: num(s.updatedAt, 0)
    };
  }
  function normSession(raw) {
    var s = raw && typeof raw === 'object' ? raw : {};
    var date = /^\d{4}-\d{2}-\d{2}$/.test(str(s.date)) ? s.date : todayYmd();
    var status = ['done', 'makeup', 'missed', 'planned'].indexOf(s.status) >= 0 ? s.status : 'done';
    var m = s.metrics && typeof s.metrics === 'object' ? s.metrics : {};
    var topic = topicById(s.topicId);
    var id = str(s.id) || ('k-' + date.replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6));
    var t = tOf(s.updatedAt) || tOf(s.date + 'T23:59:00') || Date.now();
    return {
      id: id,
      date: date,
      time: str(s.time),
      status: status,
      topicId: topic ? topic.id : (str(s.topicId)),
      topicLabel: str(s.topicLabel) || (topic ? topic.ko : ''),
      emoji: str(s.emoji) || (topic ? topic.emoji : '📞'),
      title: str(s.title) || (topic ? topic.en : 'English Call'),
      durationMin: Math.max(0, num(s.durationMin, 0)),
      stars: clamp(Math.round(num(s.stars, 0)), 0, 5),
      score: (s.score === null || s.score === undefined || s.score === '') ? null : clamp(Math.round(num(s.score, 0)), 0, 100),
      summary: str(s.summary),
      parentNote: str(s.parentNote),
      good: arrStr(s.good),
      corrections: arr(s.corrections).map(function (c) {
        c = c && typeof c === 'object' ? c : {};
        return { said: str(c.said), better: str(c.better || c.best || c.natural), why: str(c.why || c.reason) };
      }).filter(function (c) { return c.said || c.better; }),
      vocab: arr(s.vocab || s.words).map(function (v) {
        if (typeof v === 'string') return { word: v.trim(), meaning: '', example: '', reviewed: false, reviewedAt: 0 };
        v = v && typeof v === 'object' ? v : {};
        return { word: str(v.word).trim(), meaning: str(v.meaning), example: str(v.example), reviewed: !!v.reviewed, reviewedAt: num(v.reviewedAt, 0) };
      }).filter(function (v) { return v.word; }),
      metrics: { sentences: Math.max(0, num(m.sentences, 0)), wpm: Math.max(0, num(m.wpm, 0)), filler: Math.max(0, num(m.filler, 0)) },
      transcript: arr(s.transcript).map(function (x) {
        x = x && typeof x === 'object' ? x : {};
        return { who: /^(me|나|student|아이)$/i.test(str(x.who)) ? 'me' : 'pickle', text: str(x.text) };
      }).filter(function (x) { return x.text; }),
      example: !!s.example,
      deleted: !!s.deleted,
      createdAt: num(s.createdAt, 0) || t,
      updatedAt: t
    };
  }
  function normState(raw) {
    var s = raw && typeof raw === 'object' ? raw : {};
    var st = defaultState();
    st.updatedAt = num(s.updatedAt, 0);
    st.schedule = normSchedule(s.schedule);
    st.sessions = arr(s.sessions).filter(function (x) { return x && x.id; }).map(normSession);
    var tt = s.todayTopic && typeof s.todayTopic === 'object' ? s.todayTopic : {};
    st.todayTopic = {};
    Object.keys(tt).forEach(function (d) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && tt[d] && typeof tt[d] === 'object') {
        st.todayTopic[d] = { topicId: str(tt[d].topicId), updatedAt: num(tt[d].updatedAt, 0) };
      }
    });
    return st;
  }
  function loadLocal() {
    try { var raw = localStorage.getItem(STORE_KEY); return raw ? normState(JSON.parse(raw)) : defaultState(); }
    catch (e) { return defaultState(); }
  }
  var state = loadLocal();

  function activeSessions() { return state.sessions.filter(function (s) { return !s.deleted; }); }
  function exampleSessions() { return state.sessions.filter(function (s) { return !s.deleted && s.example; }); }
  function allSessions() { return state.sessions.filter(function (s) { return !s.deleted; }); }
  function hasExample() { return exampleSessions().length > 0; }

  function exportSyncState() {
    return {
      v: 1, updatedAt: state.updatedAt, schedule: state.schedule, todayTopic: state.todayTopic,
      sessions: state.sessions.filter(function (s) { return !s.example; })
    };
  }
  function saveLocal() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }

  /* ---------- 동기화 (dsync.js) ---------- */
  var dsync = null, syncState = 'wait', putTimer = null, syncNote = '';
  function mergeStates(local, remote) {
    var out = normState(local);
    var r = normState(remote);
    if ((r.schedule.updatedAt || 0) > (out.schedule.updatedAt || 0)) out.schedule = r.schedule;
    var map = {};
    out.sessions.forEach(function (s) { map[s.id] = s; });
    r.sessions.forEach(function (s) {
      if (s.example) return;
      var cur = map[s.id];
      if (!cur || (s.updatedAt || 0) > (cur.updatedAt || 0)) map[s.id] = s;
    });
    out.sessions = Object.keys(map).map(function (k) { return map[k]; });
    Object.keys(r.todayTopic).forEach(function (d) {
      var a = out.todayTopic[d], b = r.todayTopic[d];
      if (!a || (b.updatedAt || 0) > (a.updatedAt || 0)) out.todayTopic[d] = b;
    });
    out.updatedAt = Math.max(out.updatedAt || 0, r.updatedAt || 0);
    return out;
  }
  function schedulePut() {
    if (putTimer) clearTimeout(putTimer);
    putTimer = setTimeout(function () {
      putTimer = null;
      if (dsync && dsync.status() === 'on') {
        try { dsync.put('state', exportSyncState()); } catch (e) {}
      }
    }, 600);
  }
  function persist() {
    state.updatedAt = Date.now();
    saveLocal();
    schedulePut();
  }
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
        if (ok) {
          if (dsync.value('state') !== undefined) mergeRemote(dsync.value('state'));
          else schedulePut();
        }
      });
      setInterval(function () {
        if (dsync && dsync.status() !== 'on') {
          dsync.start().then(function (ok) { if (ok) { syncState = 'on'; updateSyncUI(); } });
        }
      }, 20000);
    } catch (e) { dsync = null; syncState = 'off'; updateSyncUI(); }
  }
  function updateSyncUI() {
    var p = $id('syncPill'), t = $id('syncText');
    if (!p || !t) return;
    p.classList.toggle('on', syncState === 'on');
    t.textContent = syncState === 'on' ? '폰·태블릿 동기화' : (syncState === 'wait' ? '연결 중' : '이 기기에만 저장');
    p.title = syncState === 'on' ? '폰·태블릿·PC와 동기화됨 (' + APP_KEY + ')' : '연결이 안 되면 이 기기에만 저장됩니다';
  }

  /* ---------- 테마 · 토스트 · 탭 ---------- */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    var b = $id('themeBtn'); if (b) b.textContent = theme === 'dark' ? '☀' : '☾';
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', theme === 'dark' ? '#19152A' : '#FFF8F6');
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $id('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }
  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text;
      ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove(); toast(ok ? okMsg : '복사가 안 됐어요. 길게 눌러서 복사해 주세요.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else fallback();
  }

  var currentTab = 'today';
  var reportView = { mode: 'list', id: null };
  var wordFilter = 'all';
  var flipped = {};
  var calYM = todayYmd().slice(0, 7);

  function setTab(name) {
    if (['today', 'call', 'report', 'words', 'attend'].indexOf(name) < 0) name = 'today';
    currentTab = name;
    try { sessionStorage.setItem(TAB_KEY, name); } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      var on = b.dataset.tab === name; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.view'), function (v) {
      v.classList.toggle('on', v.id === 'view-' + name);
    });
    renderView(name);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function renderView(name) {
    if (name === 'today') renderToday();
    else if (name === 'call') renderCall();
    else if (name === 'report') renderReport();
    else if (name === 'words') renderWords();
    else if (name === 'attend') renderAttend();
  }
  function renderAll() {
    renderBanner(); updateSyncUI(); applyTheme(document.documentElement.dataset.theme || 'light');
    ['today', 'call', 'report', 'words', 'attend'].forEach(renderView);
  }

  /* ---------- 소리 읽기 (Web Speech API) ---------- */
  var voices = [];
  function loadVoices() { try { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() || [] : []; } catch (e) { voices = []; } }
  if (window.speechSynthesis) { loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices; }
  function speak(text, slow) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { toast('이 브라우저는 소리 읽기를 지원하지 않아요.'); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      var en = voices.filter(function (v) { return /^en/i.test(v.lang); });
      var pref = null;
      for (var i = 0; i < en.length && !pref; i++) if (/en-US/i.test(en[i].lang) && /Samantha|Google US English|Jenny|Aria|Zira/i.test(en[i].name)) pref = en[i];
      if (!pref) for (var j = 0; j < en.length && !pref; j++) if (/en-US/i.test(en[j].lang)) pref = en[j];
      if (!pref) for (var k = 0; k < en.length && !pref; k++) if (/en-GB/i.test(en[k].lang)) pref = en[k];
      if (!pref && en.length) pref = en[0];
      if (pref) { u.voice = pref; u.lang = pref.lang; } else u.lang = 'en-US';
      u.rate = slow ? 0.82 : 0.92; u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) { toast('소리를 재생할 수 없어요.'); }
  }

  /* ---------- 주제 · 다음 전화 · 문구 ---------- */
  function todayTopic() {
    var today = todayYmd();
    var override = state.todayTopic[today];
    if (override && override.topicId && topicById(override.topicId)) return topicById(override.topicId);
    if (state.schedule.topicMode !== 'auto' && topicById(state.schedule.topicMode)) return topicById(state.schedule.topicMode);
    for (var i = 0; i < D.topics.length; i++) if (D.topics[i].weekday === dow(today)) return D.topics[i];
    return D.topics[0];
  }
  function levelInfo(id) { for (var i = 0; i < D.levels.length; i++) if (D.levels[i].id === id) return D.levels[i]; return D.levels[0]; }
  function nextCall() {
    var sch = state.schedule;
    var days = (sch.days || []).slice().sort();
    if (!days.length) return null;
    var today = todayYmd();
    var todayDone = activeSessions().some(function (s) { return s.date === today && (s.status === 'done' || s.status === 'makeup'); });
    var d = today;
    for (var i = 0; i < 15; i++) {
      var wd = dow(d);
      if (days.indexOf(wd) >= 0) {
        if (!(d === today && todayDone)) return { date: d, time: sch.time, mins: sch.mins, level: sch.level, isToday: d === today, daysAhead: i };
      }
      d = addDays(d, 1);
    }
    return null;
  }
  function latestCorrection() {
    var list = activeSessions().slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.updatedAt - a.updatedAt; });
    for (var i = 0; i < list.length; i++) if (list[i].corrections.length) return list[i].corrections[0];
    return null;
  }
  function buildPrompt() {
    var t = todayTopic(), sch = state.schedule, today = todayYmd();
    var nc = nextCall();
    var callDate = nc ? nc.date : today;
    var lv = levelInfo(sch.level);
    var last = latestCorrection();
    var lines = [
      '[한사랑 전화영어 요청]',
      '· 누구: 한사랑 (초등 4학년, 10살) — 밝고 참을성 있는 코치 톤, 쉬운 영어로 천천히, 칭찬과 힌트 많이',
      '· 전화: ' + fmtKoDate(callDate) + ' ' + sch.time + ' · 약 ' + sch.mins + '분',
      '· 오늘 주제: ' + t.en + ' (' + t.ko + ') · 난이도 ' + t.level + ' · ' + lv.label + ' (' + lv.desc + ')',
      '· 상황: ' + t.situation,
      '· 오늘의 핵심 표현 5개:'
    ];
    t.expressions.forEach(function (e, i) { lines.push('  ' + (i + 1) + '. ' + e.en + ' — ' + e.ko); });
    lines.push('· 오늘의 단어: ' + t.words.map(function (w) { return w.word + '(' + w.meaning + ')'; }).join(', '));
    if (last) lines.push('· 다시 말해 볼 문장: "' + last.said + '" → "' + last.better + '"');
    if (sch.memo && sch.memo.trim()) lines.push('· 엄마·아빠 메모: ' + sch.memo.trim());
    lines.push('· 통화 후 기록: 별점(1~5), 잘한 점, 교정 문장(내가 말한 문장 → 자연스러운 표현 → 이유), 새 단어 5개, 피클 선생님 한마디를 남겨 줘.');
    return lines.join('\n');
  }

  /* ---------- 출석 계산 ---------- */
  function effectiveStart() {
    var st = state.schedule.startDate || todayYmd();
    var dates = allSessions().map(function (s) { return s.date; }).sort();
    if (dates.length && dates[0] < st) st = dates[0];
    return st;
  }
  function dayStatusMap(from, to) {
    var days = (state.schedule.days || []).map(Number);
    var today = todayYmd();
    var eff = effectiveStart();
    var byDate = {};
    allSessions().forEach(function (s) { (byDate[s.date] = byDate[s.date] || []).push(s); });
    var map = {};
    var d = from, guard = 0;
    while (d <= to && guard++ < 800) {
      var rs = byDate[d] || [];
      var done = null, mk = null, ms = null, pl = null;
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
    var first = ym + '-01';
    var lastDate = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0);
    var last = ym + '-' + pad(lastDate.getDate());
    var map = dayStatusMap(first, last);
    var att = 0, miss = 0, planned = 0;
    Object.keys(map).forEach(function (d) {
      var k = map[d].kind;
      if (k === 'done' || k === 'makeup') att++;
      else if (k === 'missed' || k === 'auto-missed') miss++;
      else planned++;
    });
    return { att: att, miss: miss, planned: planned, rate: (att + miss) ? Math.round(att / (att + miss) * 100) : null };
  }
  function allStats() {
    var first = effectiveStart(), today = todayYmd();
    var map = dayStatusMap(first, today);
    var att = 0, miss = 0;
    Object.keys(map).forEach(function (d) {
      var k = map[d].kind;
      if (k === 'done' || k === 'makeup') att++;
      else if (k === 'missed' || k === 'auto-missed') miss++;
    });
    return { att: att, miss: miss, rate: (att + miss) ? Math.round(att / (att + miss) * 100) : null };
  }
  function streak() {
    var today = todayYmd(), eff = effectiveStart();
    var map = dayStatusMap(eff, today);
    var n = 0, d = today, guard = 0;
    while (d >= eff && guard++ < 800) {
      var st = map[d];
      if (st) {
        if (st.kind === 'done' || st.kind === 'makeup') n++;
        else if (st.kind === 'missed' || st.kind === 'auto-missed') break;
      }
      d = addDays(d, -1);
    }
    return n;
  }
  function weekStart(s) {
    var d = parseYmd(s), wd = d.getDay();
    var diff = wd === 6 ? -6 : 0; /* 월요일 시작: getDay 일=0, 월=1 ... */
    diff = wd === 0 ? -6 : 1 - wd;
    d.setDate(d.getDate() + diff);
    return ymd(d);
  }
  function weeklyStats(nWeeks) {
    var cur = weekStart(todayYmd());
    var list = activeSessions().filter(function (s) { return s.status === 'done' || s.status === 'makeup'; });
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
    var list = activeSessions().filter(function (s) { return s.status === 'done' || s.status === 'makeup'; });
    var totalMin = list.reduce(function (a, s) { return a + (s.durationMin || 0); }, 0);
    var sentences = list.reduce(function (a, s) { return a + (s.metrics.sentences || 0); }, 0);
    var words = 0, reviewed = 0;
    activeSessions().forEach(function (s) { s.vocab.forEach(function (v) { words++; if (v.reviewed) reviewed++; }); });
    return { calls: list.length, totalMin: totalMin, avgMin: list.length ? Math.round(totalMin / list.length) : 0, sentences: sentences, words: words, reviewed: reviewed };
  }

  /* ---------- 배너 ---------- */
  function renderBanner() {
    var host = $id('demoBanner');
    if (!hasExample()) { host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false;
    host.innerHTML = '<div class="in"><span>🧪 지금 <b>예시 데이터</b>를 보고 있어요. 실제 통화 기록이 아니에요.</span>' +
      '<button class="btn sm butter" type="button" data-act="clear-examples">예시 지우기</button></div>';
  }

  /* ---------- 오늘 ---------- */
  function starsHtml(n) {
    var h = '';
    for (var i = 1; i <= 5; i++) h += i <= n ? '★' : '<span class="off">★</span>';
    return '<span class="stars" aria-label="별점 ' + n + '점">' + h + '</span>';
  }
  function statusLabel(st) { return st === 'done' ? '출석' : st === 'makeup' ? '보강 출석' : st === 'missed' ? '결석' : '예정'; }
  function statusPill(st) {
    var cls = st === 'done' ? 'butter' : st === 'makeup' ? 'sky' : st === 'missed' ? 'coral' : '';
    return '<span class="pill ' + cls + '">' + statusLabel(st) + '</span>';
  }
  function topicEmojiHtml(t) { return '<span class="topic-emoji c-' + esc(t.id) + '" aria-hidden="true">' + esc(t.emoji) + '</span>'; }

  function renderToday() {
    var host = $id('view-today');
    var t = todayTopic(), today = todayYmd(), wd = dow(today), sch = state.schedule;
    var isCallDay = (sch.days || []).indexOf(wd) >= 0;
    var next = nextCall();
    var todaySess = activeSessions().filter(function (s) { return s.date === today; }).sort(function (a, b) { return b.updatedAt - a.updatedAt; })[0];
    var doneSess = todaySess && (todaySess.status === 'done' || todaySess.status === 'makeup') ? todaySess : null;
    var lastCorr = latestCorrection();

    var h = '';
    h += '<div class="today-line"><span class="eyebrow">' + fmtKoLong(today) + '</span>' +
      (isCallDay ? '<span class="pill butter">📞 오늘은 전화하는 날</span>' : '<span class="pill">오늘은 전화 없는 날</span>') + '</div>';

    /* 오늘의 주제 */
    h += '<section class="card hero">';
    h += '<div class="topic-top">' + topicEmojiHtml(t) + '<div class="topic-title"><div class="en">' + esc(t.en) + '</div>' +
      '<div class="ko">' + esc(t.ko) + ' <span class="pill lav">' + esc(t.level) + '</span><span class="pill">' + D.weekdays[t.weekday] + '요일 주제</span></div></div></div>';
    h += '<p class="topic-goal">' + esc(t.goal) + '</p>';
    h += '<p class="sec-note" style="margin-top:4px">' + esc(t.situation) + '</p>';
    h += '<hr class="divider">';
    h += '<div class="sec-head"><span class="ico">💡</span><h2>오늘의 핵심 표현 5개</h2><span class="right tiny muted">🔊 눌러서 들어 봐요</span></div>';
    h += '<div class="expr-list">';
    t.expressions.forEach(function (e, i) {
      h += '<div class="expr"><span class="num">' + (i + 1) + '</span><div class="body"><div class="en">' + esc(e.en) + '</div><div class="ko">' + esc(e.ko) + '</div><div class="tip">' + esc(e.tip) + '</div></div>' +
        '<button class="speak-btn" type="button" data-speak="' + esc(e.en) + '" aria-label="듣기">🔊</button></div>';
    });
    h += '</div>';
    h += '<hr class="divider">';
    h += '<div class="sec-head"><span class="ico">🔤</span><h2>오늘의 단어</h2></div><div class="word-chips">';
    t.words.forEach(function (w) {
      h += '<button class="word-chip" type="button" data-speak="' + esc(w.word) + '">' + esc(w.word) + ' <small>' + esc(w.meaning) + '</small> 🔊</button>';
    });
    h += '</div></section>';

    /* 다음 전화 */
    h += '<section class="card">';
    h += '<div class="sec-head"><span class="ico">📞</span><h2>피클 선생님 전화</h2></div>';
    if (next) {
      var when = next.isToday ? '오늘 (' + D.weekdays[dow(next.date)] + ') ' + next.time : fmtKoDate(next.date) + ' ' + next.time;
      h += '<div class="next-call"><div><div class="big">' + esc(when) + '</div>' +
        '<div class="tiny muted" style="margin-top:3px">약 ' + next.mins + '분 · ' + esc(levelInfo(next.level).label) + ' 난이도 · ' + esc(t.en) + '</div></div>' +
        '<span class="countdown">' + (next.isToday ? '오늘 전화!' : 'D-' + next.daysAhead) + '</span></div>';
    } else {
      h += '<div class="empty">전화 요일이 아직 없어요. <b>[전화]</b> 탭에서 요일과 시간을 골라 주세요.</div>';
    }
    h += '<div class="btn-row" style="margin-top:12px"><button class="btn primary" type="button" style="flex:1" data-act="copy-prompt">📋 피클에게 보낼 요청 문구 복사</button>' +
      '<button class="btn" type="button" data-act="goto-call">전화 설정</button></div></section>';

    /* 다시 말해 볼 문장 */
    if (lastCorr) {
      h += '<section class="card soft"><div class="sec-head"><span class="ico">🔁</span><h2>지난 통화에서 다시 말해 볼 문장</h2></div>' +
        '<div class="corr-card"><div class="said">' + esc(lastCorr.said) + '</div><div class="arrow">→ 이렇게 말해요</div>' +
        '<div class="better">' + esc(lastCorr.better) + '</div>' + (lastCorr.why ? '<div class="why">' + esc(lastCorr.why) + '</div>' : '') + '</div>' +
        '<button class="btn sm mint" type="button" data-speak="' + esc(lastCorr.better) + '">🔊 자연스러운 표현 듣기</button></section>';
    }

    /* 오늘 기록 */
    h += '<section class="card">';
    h += '<div class="sec-head"><span class="ico">✅</span><h2>오늘의 통화 기록</h2></div>';
    if (doneSess) {
      h += '<div class="result-inline"><div><div class="score-big">' + (doneSess.score != null ? doneSess.score + '<small>점</small>' : '') + '</div>' + starsHtml(doneSess.stars) + '</div>' +
        '<div style="min-width:0;flex:1"><div class="tiny muted">' + fmtKoDate(doneSess.date) + ' · ' + doneSess.durationMin + '분 · ' + esc(doneSess.topicLabel || doneSess.title) + '</div>' +
        '<div style="font-weight:800;font-size:16px;margin-top:2px">' + esc(doneSess.title) + '</div>' +
        (doneSess.summary ? '<div class="tiny muted" style="margin-top:3px">' + esc(doneSess.summary) + '</div>' : '') + '</div></div>';
      h += '<div class="btn-row" style="margin-top:12px"><button class="btn primary" type="button" style="flex:1" data-act="open-report" data-id="' + esc(doneSess.id) + '">📒 피드백 보기</button>' +
        '<button class="btn" type="button" data-act="edit-session" data-id="' + esc(doneSess.id) + '">수정</button></div>';
    } else if (todaySess && todaySess.status === 'missed') {
      h += '<div class="empty">오늘은 결석으로 기록돼 있어요. 보강 통화를 했다면 기록을 고쳐 주세요.<div style="margin-top:10px"><button class="btn sm primary" type="button" data-act="edit-session" data-id="' + esc(todaySess.id) + '">기록 고치기</button></div></div>';
    } else {
      h += '<div class="empty"><div class="big">☎️</div>아직 오늘 통화 기록이 없어요.<br>피클 선생님이 전화한 뒤 아래에서 기록을 남겨요.<div style="margin-top:12px"><button class="btn sm primary" type="button" data-act="add-session" data-date="' + today + '">＋ 오늘 통화 기록 추가</button></div></div>';
    }
    h += '</section>';

    host.innerHTML = h;
  }

  /* ---------- 전화 탭 ---------- */
  function renderCall() {
    var host = $id('view-call');
    var sch = state.schedule, next = nextCall(), t = todayTopic();
    var h = '';

    h += '<section class="card hero"><div class="sec-head"><span class="ico">📅</span><h2>다음 전화</h2></div>';
    if (next) {
      var when = next.isToday ? '오늘 (' + D.weekdays[dow(next.date)] + ') ' + next.time : fmtKoDate(next.date) + ' ' + next.time;
      h += '<div class="next-call"><div><div class="big">' + esc(when) + '</div>' +
        '<div class="tiny muted" style="margin-top:4px">약 ' + next.mins + '분 · ' + esc(levelInfo(next.level).label) + ' · 오늘 주제 ' + esc(t.en) + '</div></div>' +
        '<span class="countdown">' + (next.isToday ? '오늘 전화!' : 'D-' + next.daysAhead) + '</span></div>';
    } else {
      h += '<div class="empty">전화 요일을 하나 이상 골라 주세요.</div>';
    }
    h += '</section>';

    h += '<section class="card"><div class="sec-head"><span class="ico">⚙️</span><h2>전화 설정</h2></div>';
    h += '<div class="field"><label>전화하는 요일 (여러 개 고를 수 있어요)</label><div class="day-chips">';
    for (var w = 0; w < 7; w++) h += '<button type="button" class="day-chip' + (sch.days.indexOf(w) >= 0 ? ' on' : '') + '" data-day="' + w + '">' + D.weekdays[w] + '</button>';
    h += '</div></div>';
    h += '<div class="form-grid">';
    h += '<div class="field"><label for="callTime">전화 시간</label><input id="callTime" type="time" value="' + esc(sch.time) + '"></div>';
    h += '<div class="field"><label>통화 길이</label><div class="seg" id="callMins">' + D.lengths.map(function (m) { return '<button type="button" data-mins="' + m + '" class="' + (sch.mins === m ? 'on' : '') + '">' + m + '분</button>'; }).join('') + '</div></div>';
    h += '</div>';
    h += '<div class="field"><label>말하기 난이도</label><div class="seg" id="callLevel">' + D.levels.map(function (l) { return '<button type="button" data-level="' + l.id + '" class="' + (sch.level === l.id ? 'on' : '') + '">' + l.label + '</button>'; }).join('') + '</div><div class="hint">' + esc(levelInfo(sch.level).desc) + '</div></div>';
    h += '<div class="field"><label for="callTopic">오늘의 주제</label><select id="callTopic"><option value="auto">자동 — 요일마다 정해진 주제</option>' +
      D.topics.map(function (tp) { return '<option value="' + tp.id + '"' + (sch.topicMode === tp.id ? ' selected' : '') + '>' + tp.emoji + ' ' + esc(tp.en) + ' · ' + esc(tp.ko) + ' (' + D.weekdays[tp.weekday] + ')</option>'; }).join('') + '</select></div>';
    h += '<div class="field"><label for="callMemo">엄마·아빠 메모 (피클에게 전할 말)</label><textarea id="callMemo" placeholder="예) 오늘은 조금 피곤해요. 5분만 짧게 해 주세요.">' + esc(sch.memo) + '</textarea></div>';
    h += '<div class="field"><label>요일별 주제</label><div class="word-chips">' + D.topics.map(function (tp) { return '<span class="word-chip">' + tp.emoji + ' ' + D.weekdays[tp.weekday] + ' · ' + esc(tp.ko) + '</span>'; }).join('') + '</div></div>';
    h += '</section>';

    h += '<section class="card"><div class="sec-head"><span class="ico">📋</span><h2>피클에게 보낼 요청 문구</h2></div>' +
      '<p class="sec-note" style="margin-bottom:10px">복사해서 피클에게 보내면 이 내용대로 전화해 줘요.</p>' +
      '<pre class="prompt-box" id="promptBox">' + esc(buildPrompt()) + '</pre>' +
      '<button class="btn primary block" type="button" style="margin-top:12px" data-act="copy-prompt">📋 요청 문구 복사</button></section>';

    h += '<section class="card soft"><div class="sec-head"><span class="ico">📝</span><h2>통화 후 기록</h2></div>' +
      '<p class="sec-note">통화가 끝나면 피클이 기록을 넣어 주거나, [기록] 탭에서 직접 추가할 수 있어요.</p>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn primary" type="button" data-act="add-session" data-date="' + todayYmd() + '">＋ 오늘 통화 기록 추가</button>' +
      '<button class="btn" type="button" data-act="goto-report">기록 보기</button></div></section>';

    host.innerHTML = h;
  }

  /* ---------- 기록 (목록 + 상세) ---------- */
  function renderReport() {
    var host = $id('view-report');
    if (reportView.mode === 'detail') {
      var s = state.sessions.filter(function (x) { return x.id === reportView.id && !x.deleted; })[0];
      if (s) { host.innerHTML = detailHtml(s); return; }
      reportView = { mode: 'list', id: null };
    }
    var list = allSessions().slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.updatedAt - a.updatedAt; });
    var h = '<div class="sec-head" style="margin:2px 2px 12px"><span class="ico">📒</span><h2>통화 기록</h2>' +
      '<span class="right"><button class="btn sm primary" type="button" data-act="add-session">＋ 기록 추가</button></span></div>';
    if (!list.length) {
      h += '<div class="card"><div class="empty"><div class="big">📭</div>아직 통화 기록이 없어요.<br>오늘 통화를 마치면 피클 선생님의 피드백이 여기에 쌓여요.' +
        '<div class="btn-row" style="justify-content:center;margin-top:14px"><button class="btn primary" type="button" data-act="add-session">＋ 오늘 통화 기록 추가</button>' +
        '<button class="btn butter" type="button" data-act="load-examples">🧪 예시로 미리 보기</button></div></div></div>';
    } else {
      h += '<div class="rec-list">';
      list.forEach(function (s) {
        var grey = s.status === 'missed' || s.status === 'planned';
        h += '<button type="button" class="rec-item' + (s.example ? ' ex' : '') + '" data-act="open-report" data-id="' + esc(s.id) + '">' +
          '<span class="re c-' + esc(s.topicId || '') + '" aria-hidden="true" style="background:var(--surface3)">' + esc(s.emoji || '📞') + '</span>' +
          '<span class="rm"><span class="dt">' + fmtKoDate(s.date) + ' ' + statusPill(s.status) + (s.example ? '<span class="pill">예시</span>' : '') + '</span>' +
          '<span class="ti">' + esc(s.title) + '</span>' +
          '<span class="tiny muted">' + (s.durationMin ? s.durationMin + '분 · ' : '') + esc(s.topicLabel || '') + (s.summary ? ' · ' + esc(s.summary.slice(0, 26)) + (s.summary.length > 26 ? '…' : '') : '') + '</span></span>' +
          '<span class="rt">' + (s.score != null ? '<div class="sc">' + s.score + '점</div>' : '') + (s.stars ? '<div class="ss">' + '★'.repeat(s.stars) + '<span style="color:var(--line2)">' + '★'.repeat(5 - s.stars) + '</span></div>' : '') + '</span></button>';
      });
      h += '</div>';
    }
    host.innerHTML = h;
  }

  function detailHtml(s) {
    var h = '<button class="back-btn" type="button" data-act="report-back">← 기록 목록</button>';
    h += '<section class="card hero"><div class="detail-head">' +
      '<span class="topic-emoji" aria-hidden="true" style="background:var(--lav-s);border-color:var(--lav)">' + esc(s.emoji || '📞') + '</span>' +
      '<div style="min-width:0;flex:1"><div class="topic-title"><div class="en">' + esc(s.title) + '</div><div class="ko">' + esc(s.topicLabel || '') + '</div></div>' +
      '<div class="detail-meta"><span class="pill">' + fmtKoDate(s.date) + '</span>' + statusPill(s.status) +
      (s.durationMin ? '<span class="pill">⏱ ' + s.durationMin + '분</span>' : '') + (s.example ? '<span class="pill butter">🧪 예시 데이터</span>' : '') + '</div></div></div>';
    h += '<div class="result-inline" style="margin-top:14px">';
    if (s.score != null) h += '<div class="score-big">' + s.score + '<small>점</small></div>';
    h += '<div>' + starsHtml(s.stars) + (s.summary ? '<div style="font-weight:700;margin-top:6px;font-size:15.5px">' + esc(s.summary) + '</div>' : '') + '</div></div>';
    h += '<div class="btn-row" style="margin-top:14px"><button class="btn sm primary" type="button" data-act="edit-session" data-id="' + esc(s.id) + '">✏️ 수정</button>' +
      '<button class="btn sm coral" type="button" data-act="delete-session" data-id="' + esc(s.id) + '">삭제</button>' +
      (s.example ? '' : '<button class="btn sm" type="button" data-act="copy-session-json" data-id="' + esc(s.id) + '">JSON 복사</button>') + '</div></section>';

    /* 잘한 점 */
    h += '<section class="card"><div class="sec-head"><span class="ico">🌟</span><h2>잘한 점</h2></div>';
    if (s.good.length) { s.good.forEach(function (g) { h += '<div class="quote-block">' + esc(g) + '</div>'; }); }
    else h += '<p class="sec-note">잘한 점 기록이 없어요. 기록을 수정해서 채워 넣을 수 있어요.</p>';
    h += '</section>';

    /* 교정 */
    h += '<section class="card"><div class="sec-head"><span class="ico">✏️</span><h2>이렇게 말하면 더 좋아요</h2></div>';
    if (s.corrections.length) {
      s.corrections.forEach(function (c) {
        h += '<div class="corr-card"><div class="said">' + esc(c.said) + '</div><div class="arrow">→ 이렇게 말해요</div>' +
          '<div class="better">' + esc(c.better) + '</div>' + (c.why ? '<div class="why">' + esc(c.why) + '</div>' : '') +
          '<button class="btn sm mint" type="button" style="margin-top:8px" data-speak="' + esc(c.better) + '">🔊 듣기</button></div>';
      });
    } else h += '<p class="sec-note">교정할 문장이 없었어요. 오늘 아주 잘했어요! 🎉</p>';
    h += '</section>';

    /* 새 단어 */
    h += '<section class="card"><div class="sec-head"><span class="ico">🔤</span><h2>새로 배운 단어</h2><span class="right tiny muted">' + s.vocab.filter(function (v) { return v.reviewed; }).length + ' / ' + s.vocab.length + ' 복습</span></div>';
    if (s.vocab.length) {
      h += '<div class="vocab-list">';
      s.vocab.forEach(function (v, i) {
        h += '<div class="vocab-row"><div style="min-width:0;flex:1"><div class="vw">' + esc(v.word) + '</div>' +
          (v.meaning ? '<div class="vm">' + esc(v.meaning) + '</div>' : '') + (v.example ? '<div class="ve">' + esc(v.example) + '</div>' : '') + '</div>' +
          '<button class="speak-btn sm" type="button" data-speak="' + esc(v.word) + '" aria-label="듣기">🔊</button>' +
          '<button class="btn sm ' + (v.reviewed ? 'mint' : '') + '" type="button" data-act="vocab-toggle" data-sid="' + esc(s.id) + '" data-vi="' + i + '">' + (v.reviewed ? '외웠어요 ✓' : '복습 전') + '</button></div>';
      });
      h += '</div>';
    } else h += '<p class="sec-note">새 단어 기록이 없어요.</p>';
    h += '</section>';

    /* 말하기 기록 */
    if (s.metrics.sentences || s.metrics.wpm || s.metrics.filler) {
      h += '<section class="card"><div class="sec-head"><span class="ico">📈</span><h2>말하기 기록</h2></div><div class="metric-row">' +
        '<div class="metric"><div class="v">' + s.metrics.sentences + '<small>개</small></div><div class="k">말한 문장</div></div>' +
        '<div class="metric"><div class="v">' + s.metrics.wpm + '<small>WPM</small></div><div class="k">말하기 속도</div></div>' +
        '<div class="metric"><div class="v">' + s.metrics.filler + '<small>번</small></div><div class="k">필러 (음·어…)</div></div></div></section>';
    }

    /* 한마디 */
    if (s.parentNote) {
      h += '<section class="card soft"><div class="sec-head"><span class="ico">💌</span><h2>피클 선생님 한마디</h2></div><div class="quote-block" style="border-left-color:var(--a)">' + esc(s.parentNote) + '</div></section>';
    }

    /* 대화 */
    if (s.transcript.length) {
      h += '<section class="card"><div class="transcript"><details><summary>💬 오늘의 통화 대화 펼쳐 보기 (' + s.transcript.length + '줄)</summary>';
      s.transcript.forEach(function (t) {
        h += '<div class="tr-line ' + (t.who === 'pickle' ? 'pickle' : 'me') + '"><span class="who">' + (t.who === 'pickle' ? '피클' : '나') + '</span><span>' + esc(t.text) + '</span></div>';
      });
      h += '</details></div></section>';
    }
    return h;
  }

  /* ---------- 단어장 ---------- */
  function flatVocab() {
    var out = [];
    allSessions().slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).forEach(function (s) {
      s.vocab.forEach(function (v, i) {
        out.push({ sid: s.id, vi: i, word: v.word, meaning: v.meaning, example: v.example, reviewed: v.reviewed, date: s.date, isExample: !!s.example });
      });
    });
    return out;
  }
  function renderWords() {
    var host = $id('view-words');
    var all = flatVocab();
    var reviewed = all.filter(function (v) { return v.reviewed; }).length;
    var list = all.filter(function (v) { return wordFilter === 'all' ? true : wordFilter === 'todo' ? !v.reviewed : v.reviewed; });
    var h = '<div class="sec-head" style="margin:2px 2px 12px"><span class="ico">🔤</span><h2>단어장</h2><span class="right tiny muted">' + reviewed + ' / ' + all.length + ' 외웠어요</span></div>';
    if (!all.length) {
      h += '<div class="card"><div class="empty"><div class="big">🔤</div>아직 단어장이 비어 있어요.<br>통화 기록을 추가하면 새 단어가 여기에 모여요.' +
        '<div class="btn-row" style="justify-content:center;margin-top:14px"><button class="btn primary" type="button" data-act="add-session">＋ 통화 기록 추가</button>' +
        '<button class="btn butter" type="button" data-act="load-examples">🧪 예시로 미리 보기</button></div></div></div>';
      host.innerHTML = h; return;
    }
    h += '<div class="card soft"><div class="word-toolbar">' +
      '<button class="wf-chip' + (wordFilter === 'all' ? ' on' : '') + '" type="button" data-wf="all">전체 ' + all.length + '</button>' +
      '<button class="wf-chip' + (wordFilter === 'todo' ? ' on' : '') + '" type="button" data-wf="todo">복습 전 ' + (all.length - reviewed) + '</button>' +
      '<button class="wf-chip' + (wordFilter === 'done' ? ' on' : '') + '" type="button" data-wf="done">외운 단어 ' + reviewed + '</button></div>' +
      '<p class="sec-note">카드를 누르면 뒤집혀서 뜻이 보여요. 🔊를 누르면 발음을 들을 수 있어요.</p></div>';
    if (!list.length) {
      h += '<div class="card"><div class="empty">' + (wordFilter === 'todo' ? '복습할 단어가 없어요. 모두 외웠어요! 🎉' : '아직 외운 단어가 없어요.') + '</div></div>';
    } else {
      h += '<div class="flip-grid">';
      list.forEach(function (v, idx) {
        var key = v.sid + '::' + v.vi;
        var isFlip = !!flipped[key];
        h += '<div class="flip' + (isFlip ? ' flipped' : '') + '" data-flip="' + esc(key) + '" tabindex="0" role="button" aria-label="' + esc(v.word) + ' 단어 카드 뒤집기">' +
          '<div class="flip-inner">' +
          '<div class="flip-face front"><span class="word-done-flag">' + (v.reviewed ? '✅' : '') + '</span>' +
          '<div class="toprow"><button class="speak-btn sm" type="button" data-speak="' + esc(v.word) + '" data-stop="1" aria-label="듣기">🔊</button></div>' +
          '<div class="w">' + esc(v.word) + '</div><div class="hint">눌러서 뜻 보기</div></div>' +
          '<div class="flip-face back"><div class="toprow"><button class="speak-btn sm" type="button" data-speak="' + esc(v.example || v.word) + '" data-stop="1" aria-label="예문 듣기">🔊</button></div>' +
          '<div class="m">' + esc(v.meaning || '—') + '</div><div class="ex">' + esc(v.example || '') + '</div></div></div></div>';
      });
      h += '</div>';
    }
    host.innerHTML = h;
  }

  /* ---------- 출석 ---------- */
  function renderAttend() {
    var host = $id('view-attend');
    var ym = calYM;
    var ms = monthStats(ym), all = allStats(), stk = streak(), wk = weeklyStats(8), cum = cumulative();
    var y = ym.slice(0, 4), m = Number(ym.slice(5, 7));
    var h = '';

    h += '<div class="card"><div class="cal-head"><button class="cal-nav" type="button" data-cal="-1" aria-label="이전 달">‹</button>' +
      '<div class="ym">' + y + '년 ' + m + '월 출석</div><button class="cal-nav" type="button" data-cal="1" aria-label="다음 달">›</button></div>';
    h += '<div class="stat-grid"><div class="stat a"><div class="v">' + (ms.rate == null ? '—' : ms.rate) + (ms.rate == null ? '' : '<small>%</small>') + '</div><div class="k">이번 달 출석률</div></div>' +
      '<div class="stat b"><div class="v">' + stk + '<small>회</small></div><div class="k">연속 출석</div></div>' +
      '<div class="stat m"><div class="v">' + ms.att + '<small>회</small></div><div class="k">이번 달 통화</div></div></div>';
    h += '<p class="sec-note" style="margin-top:8px;text-align:center">출석 ' + ms.att + ' · 결석 ' + ms.miss + ' · 예정 ' + ms.planned + ' · 출석률 = 출석 ÷ (출석 + 결석)</p>';
    h += '<hr class="divider">';
    h += '<div class="cal-grid">' + renderCalendar(ym) + '</div>';
    h += '<div class="legend"><span><i class="leg-done"></i>⭐ 출석</span><span><i class="leg-makeup"></i>🔄 보강</span><span><i class="leg-missed"></i>✕ 결석</span><span><i class="leg-planned"></i>○ 예정</span></div>';
    h += '<p class="sec-note" style="margin-top:10px">날짜를 누르면 그날 기록을 넣거나 고칠 수 있어요.</p></div>';

    /* 주간 그래프 */
    var maxC = 1;
    wk.forEach(function (w) { if (w.count > maxC) maxC = w.count; });
    h += '<section class="card"><div class="sec-head"><span class="ico">📊</span><h2>최근 8주 통화</h2><span class="right tiny muted">평균 ' + cum.avgMin + '분 · 총 ' + cum.calls + '회</span></div><div class="bars">';
    wk.forEach(function (w) {
      var pct = Math.round(w.count / maxC * 100);
      h += '<div class="bar-col' + (w.count ? ' has' : '') + (w.cur ? ' cur' : '') + '"><span class="cnt">' + w.count + '회</span>' +
        '<div class="bar" style="height:' + Math.max(4, Math.round(pct * 0.72)) + '%"></div>' +
        '<span class="avg">' + (w.count ? w.avg + '분' : '') + '</span><span class="lbl">' + w.label + '</span></div>';
    });
    h += '</div></section>';

    /* 누적 */
    h += '<section class="card"><div class="sec-head"><span class="ico">🏅</span><h2>누적 기록</h2></div><div class="stat-grid">' +
      '<div class="stat a"><div class="v">' + cum.calls + '<small>회</small></div><div class="k">누적 통화</div></div>' +
      '<div class="stat m"><div class="v">' + cum.totalMin + '<small>분</small></div><div class="k">총 통화 시간</div></div>' +
      '<div class="stat b"><div class="v">' + cum.avgMin + '<small>분</small></div><div class="k">평균 통화 시간</div></div></div>' +
      '<div class="stat-grid" style="margin-top:8px"><div class="stat a"><div class="v">' + cum.sentences + '<small>문장</small></div><div class="k">말한 문장</div></div>' +
      '<div class="stat m"><div class="v">' + cum.words + '<small>개</small></div><div class="k">모은 단어</div></div>' +
      '<div class="stat b"><div class="v">' + (cum.words ? Math.round(cum.reviewed / cum.words * 100) : 0) + '<small>%</small></div><div class="k">단어 복습률</div></div></div>' +
      '<p class="sec-note" style="margin-top:10px">전체 출석률 ' + (all.rate == null ? '—' : all.rate + '%') + ' (출석 ' + all.att + ' · 결석 ' + all.miss + ')</p></section>';

    host.innerHTML = h;
  }
  function renderCalendar(ym) {
    var y = Number(ym.slice(0, 4)), m = Number(ym.slice(5, 7));
    var startDow = new Date(y, m - 1, 1).getDay();
    var daysInMonth = new Date(y, m, 0).getDate();
    var map = dayStatusMap(ym + '-01', ym + '-' + pad(daysInMonth));
    var h = '';
    D.weekdays.forEach(function (w, i) { h += '<div class="cal-dow' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + '">' + w + '</div>'; });
    for (var b = 0; b < startDow; b++) h += '<div class="cal-cell blank"></div>';
    var today = todayYmd();
    for (var d = 1; d <= daysInMonth; d++) {
      var ds = ym + '-' + pad(d), st = map[ds], cls = '', mk = '', title = '';
      if (st) {
        if (st.kind === 'done') { cls = 'st-done'; mk = '⭐'; title = '출석'; }
        else if (st.kind === 'makeup') { cls = 'st-makeup'; mk = '🔄'; title = '보강 출석'; }
        else if (st.kind === 'missed') { cls = 'st-missed'; mk = '✕'; title = '결석'; }
        else if (st.kind === 'auto-missed') { cls = 'st-missed faint'; mk = '✕'; title = '결석 (기록 없음)'; }
        else if (st.kind === 'planned' || st.kind === 'auto-planned') { cls = 'st-planned'; mk = '○'; title = '예정'; }
        else if (st.kind === 'auto-today') { cls = 'st-planned'; mk = '○'; title = '오늘 전화 예정'; }
      }
      if (ds === today) cls += ' st-today';
      h += '<button type="button" class="cal-cell ' + cls + '" data-date="' + ds + '" title="' + esc(title) + '" aria-label="' + d + '일 ' + esc(title) + '"><span class="d">' + d + '</span><span class="mk">' + mk + '</span></button>';
    }
    return h;
  }
  function shiftMonth(dir) {
    var y = Number(calYM.slice(0, 4)), m = Number(calYM.slice(5, 7));
    var d = new Date(y, m - 1 + dir, 1);
    calYM = d.getFullYear() + '-' + pad(d.getMonth() + 1);
    renderAttend();
  }

  /* ---------- 기록 모달 ---------- */
  var modalCloseFn = null;
  function openModal(title, bodyHtml, footHtml) {
    $id('sheetTitle').textContent = title;
    $id('sheetBody').innerHTML = bodyHtml;
    $id('sheetFoot').innerHTML = footHtml || '';
    $id('modal').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    $id('modal').hidden = true;
    document.body.style.overflow = '';
    modalCloseFn = null;
  }
  function splitFirst(s, seps) {
    for (var i = 0; i < s.length; i++) if (seps.indexOf(s[i]) >= 0) return [s.slice(0, i), s.slice(i + 1)];
    return [s, ''];
  }
  function parseCorrText(txt) {
    return str(txt).split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var p = l.split(/\s*=>\s*/);
      return { said: (p[0] || '').trim(), better: (p[1] || '').trim(), why: p.slice(2).join(' => ').trim() };
    }).filter(function (c) { return c.said || c.better; });
  }
  function parseVocabText(txt) {
    return str(txt).split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var a = splitFirst(l, ':：'); var word = a[0].trim(); var rest = a[1].trim();
      var b = splitFirst(rest, ':：');
      return { word: word, meaning: b[0].trim(), example: b[1].trim(), reviewed: false };
    }).filter(function (v) { return v.word; });
  }
  function parseTranscriptText(txt) {
    return str(txt).split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var a = splitFirst(l, ':：');
      if (a[1] && /^(피클|선생님|pickle|p)$/i.test(a[0].trim())) return { who: 'pickle', text: a[1].trim() };
      if (a[1] && /^(나|한사랑|사랑|me|i)$/i.test(a[0].trim())) return { who: 'me', text: a[1].trim() };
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
    if (!editing && opts.date) {
      editing = activeSessions().filter(function (x) { return x.date === opts.date; })[0] || null;
    }
    var s = editing || normSession({ date: opts.date || todayYmd(), status: 'done', topicId: todayTopic().id, topicLabel: todayTopic().ko, emoji: todayTopic().emoji, title: todayTopic().en, durationMin: state.schedule.mins, updatedAt: Date.now() });
    var isEdit = !!editing;

    var body = '<div class="seg" id="recModeTabs" style="margin-bottom:14px"><button type="button" class="on" data-rmode="form">기본 입력</button><button type="button" data-rmode="json">JSON 붙여넣기</button></div>' +
      '<div id="recForm">' +
      '<div class="form-grid">' +
      '<div class="field"><label for="f-date">날짜</label><input id="f-date" type="date" value="' + esc(s.date) + '"></div>' +
      '<div class="field"><label for="f-status">상태</label><select id="f-status">' +
      '<option value="done"' + (s.status === 'done' ? ' selected' : '') + '>출석 (통화 완료)</option>' +
      '<option value="makeup"' + (s.status === 'makeup' ? ' selected' : '') + '>보강 출석</option>' +
      '<option value="missed"' + (s.status === 'missed' ? ' selected' : '') + '>결석</option>' +
      '<option value="planned"' + (s.status === 'planned' ? ' selected' : '') + '>예정</option></select></div>' +
      '<div class="field"><label for="f-topic">주제</label><select id="f-topic">' +
      D.topics.map(function (tp) { return '<option value="' + tp.id + '"' + (s.topicId === tp.id ? ' selected' : '') + '>' + tp.emoji + ' ' + esc(tp.en) + ' · ' + esc(tp.ko) + '</option>'; }).join('') +
      '<option value="__custom"' + (!topicById(s.topicId) ? ' selected' : '') + '>직접 입력</option></select></div>' +
      '<div class="field"><label for="f-dur">통화 시간 (분)</label><input id="f-dur" type="number" min="0" max="120" value="' + (s.durationMin || '') + '"></div>' +
      '<div class="field full"><label for="f-title">제목</label><input id="f-title" type="text" value="' + esc(s.title) + '"></div>' +
      '<div class="field"><label for="f-stars">별점</label><select id="f-stars">' + [0, 1, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '"' + (s.stars === n ? ' selected' : '') + '>' + (n ? '★'.repeat(n) + ' ' + n + '점' : '아직 없음') + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="f-score">점수 (0~100, 비워도 됨)</label><input id="f-score" type="number" min="0" max="100" value="' + (s.score == null ? '' : s.score) + '"></div>' +
      '<div class="field full"><label for="f-summary">오늘 한 줄 요약</label><textarea id="f-summary" style="min-height:64px" placeholder="예) 좋아하는 음식과 맛을 영어로 말했어요.">' + esc(s.summary) + '</textarea></div>' +
      '<div class="field full"><label for="f-good">잘한 점 (한 줄에 하나씩)</label><textarea id="f-good" placeholder="I like pizza with cheese.">' + esc(s.good.join('\n')) + '</textarea></div>' +
      '<div class="field full"><label for="f-corr">교정할 문장 (내 문장 => 자연스러운 표현 => 이유)</label><textarea id="f-corr" placeholder="I go to school by walk. => I walk to school. => ‘걸어서 가다’는 walk를 동사로 써요.">' + esc(corrToText(s.corrections)) + '</textarea></div>' +
      '<div class="field full"><label for="f-vocab">새 단어 (word : 뜻 : 예문)</label><textarea id="f-vocab" placeholder="spicy : 매운 : It’s a little spicy.">' + esc(vocabToText(s.vocab)) + '</textarea></div>' +
      '<div class="field full"><label for="f-parent">피클 선생님 한마디</label><textarea id="f-parent" style="min-height:64px">' + esc(s.parentNote) + '</textarea></div>' +
      '<div class="field"><label for="f-sent">말한 문장 수</label><input id="f-sent" type="number" min="0" value="' + (s.metrics.sentences || '') + '"></div>' +
      '<div class="field"><label for="f-wpm">말하기 속도 (WPM)</label><input id="f-wpm" type="number" min="0" value="' + (s.metrics.wpm || '') + '"></div>' +
      '<div class="field"><label for="f-filler">필러 횟수 (음·어…)</label><input id="f-filler" type="number" min="0" value="' + (s.metrics.filler || '') + '"></div>' +
      '<div class="field full"><label for="f-transcript">통화 대화 (피클: … / 나: …)</label><textarea id="f-transcript" placeholder="피클: What’s your favorite food?&#10;나: I like pizza with cheese.">' + esc(transcriptToText(s.transcript)) + '</textarea></div>' +
      '</div></div>' +
      '<div id="recJson" hidden>' +
      '<p class="sec-note" style="margin-bottom:8px">피클이 만든 기록 JSON을 그대로 붙여넣어도 돼요. 하나의 객체, 배열, { "sessions": [...] } 모두 됩니다.</p>' +
      '<div class="field"><label for="f-json">기록 JSON</label><textarea id="f-json" style="min-height:220px;font-size:13.5px" placeholder=\'{"date":"2026-12-22","status":"done","topicId":"food","title":"My Favorite Food","stars":5,"score":92,"good":["..."],"corrections":[{"said":"...","better":"...","why":"..."}],"vocab":[{"word":"spicy","meaning":"매운","example":"..."}]}\'></textarea></div>' +
      '<p class="sec-note">형식은 저장소의 <b>README.md</b>에 정리돼 있어요.</p></div>';

    var foot = '<button class="btn" type="button" data-close="1">취소</button>' +
      '<button class="btn primary" type="button" id="recSave">' + (isEdit ? '수정 저장' : '기록 추가') + '</button>';

    openModal(isEdit ? '통화 기록 수정' : '통화 기록 추가', body, foot);

    /* 모달 내부 동작 */
    var saveBtn = $id('recSave');
    var mode = 'form';
    Array.prototype.forEach.call(document.querySelectorAll('#recModeTabs button'), function (b) {
      b.addEventListener('click', function () {
        mode = b.dataset.rmode;
        Array.prototype.forEach.call(document.querySelectorAll('#recModeTabs button'), function (x) { x.classList.toggle('on', x === b); });
        $id('recForm').hidden = mode !== 'form';
        $id('recJson').hidden = mode !== 'json';
        saveBtn.textContent = mode === 'json' ? 'JSON 기록 추가' : (isEdit ? '수정 저장' : '기록 추가');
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
      var topicVal = $id('f-topic').value;
      var tp = topicById(topicVal);
      var out = {
        id: isEdit ? s.id : undefined,
        date: $id('f-date').value || todayYmd(),
        status: $id('f-status').value,
        topicId: tp ? tp.id : '',
        topicLabel: tp ? tp.ko : '',
        emoji: tp ? tp.emoji : '📞',
        title: $id('f-title').value.trim() || (tp ? tp.en : 'English Call'),
        durationMin: num($id('f-dur').value, 0),
        stars: num($id('f-stars').value, 0),
        score: $id('f-score').value === '' ? null : num($id('f-score').value, 0),
        summary: $id('f-summary').value.trim(),
        good: $id('f-good').value.split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean),
        corrections: parseCorrText($id('f-corr').value),
        vocab: parseVocabText($id('f-vocab').value),
        parentNote: $id('f-parent').value.trim(),
        metrics: { sentences: num($id('f-sent').value, 0), wpm: num($id('f-wpm').value, 0), filler: num($id('f-filler').value, 0) },
        transcript: parseTranscriptText($id('f-transcript').value),
        example: isEdit ? s.example : false,
        deleted: false,
        createdAt: isEdit ? s.createdAt : Date.now(),
        updatedAt: Date.now()
      };
      var id = isEdit ? s.id : (opts.date ? 'k-' + opts.date.replace(/-/g, '') : 'k-' + out.date.replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 5));
      out.id = id;
      out.time = isEdit ? s.time : (state.schedule.time || '');
      var rec = normSession(out);
      /* 같은 날짜의 다른 기록이 있으면 그대로 두고 id 기준으로 합친다 */
      var found = false;
      state.sessions = state.sessions.map(function (x) { if (x.id === rec.id) { found = true; return rec; } return x; });
      if (!found) state.sessions.push(rec);
      persist();
      closeModal();
      renderAll();
      if (isEdit && reportView.mode === 'detail' && reportView.id === rec.id) renderReport();
      toast(isEdit ? '기록을 고쳤어요.' : '통화 기록을 저장했어요.');
    });
  }

  /* ---------- 가져오기 · 내보내기 · 예시 ---------- */
  function applyImport(input, opts) {
    opts = opts || {};
    var list = Array.isArray(input) ? input : (input && Array.isArray(input.sessions) ? input.sessions : [input]);
    var added = 0, updated = 0;
    var map = {};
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
      var msg = (added ? '새 기록 ' + added + '개' : '') + (added && updated ? ', ' : '') + (updated ? '고친 기록 ' + updated + '개' : '') + '를 불러왔어요.';
      if (opts.toastMsg !== false) toast(msg);
    } else if (opts.toastMsg === 'always') {
      toast('새로 불러올 기록이 없어요.');
    }
    return added + updated;
  }
  function fetchBundled(silent) {
    if (typeof fetch !== 'function') return Promise.resolve(0);
    return fetch('data/sessions.json?ts=' + Date.now(), { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      var list = Array.isArray(data) ? data : (data && Array.isArray(data.sessions) ? data.sessions : []);
      var n = applyImport(list, { toastMsg: !silent });
      if (!silent && !n) toast('data/sessions.json에 새 기록이 없어요.');
      return n;
    }).catch(function () { if (!silent) toast('data/sessions.json을 읽지 못했어요.'); return 0; });
  }
  function importFromQuery() {
    var q = '';
    try {
      var sp = new URLSearchParams(location.search);
      q = sp.get('import') || '';
      if (!q && location.hash.indexOf('#import=') === 0) q = decodeURIComponent(location.hash.slice(8));
      var demo = sp.get('demo');
      if (demo === '1') return 'demo';
    } catch (e) { return ''; }
    if (!q) return '';
    try {
      if (/^https?:\/\//i.test(q)) { fetch(q, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { applyImport(d, { toastMsg: true }); }).catch(function () { toast('URL에서 기록을 읽지 못했어요.'); }); }
      else { var parsed = JSON.parse(q); applyImport(parsed, { toastMsg: true }); }
    } catch (e) { toast('import 값이 올바른 JSON이 아니에요.'); }
    try { history.replaceState(null, '', location.pathname + location.hash.replace(/#import=.*/, '')); } catch (e2) {}
    return '';
  }

  /* ---------- 예시 데이터 ---------- */
  var EXTRAS = {
    school: {
      good: ['My favorite subject is art.', 'I eat lunch with my friends.'],
      corr: [
        { said: 'I go to school by walk.', better: 'I walk to school.', why: '‘걸어서 가다’는 walk를 동사로 써요.' },
        { said: 'My classroom is two floor.', better: 'My classroom is on the second floor.', why: '층은 on the + 서수(second)로 말해요.' }
      ],
      note: '좋아하는 과목을 자신 있게 말했어요. 다음에는 왜 좋아하는지 한 문장만 더 붙여 봐요.'
    },
    food: {
      good: ['I like pizza with cheese.', 'It’s a little spicy.'],
      corr: [
        { said: 'I like pizza cheese.', better: 'I like pizza with cheese.', why: '‘치즈가 들어간’은 with cheese로 이어요.' },
        { said: 'Can I have a water?', better: 'Can I have some water, please?', why: '물은 셀 수 없어서 a water 대신 some water라고 해요.' }
      ],
      note: '맛을 나타내는 단어를 세 개나 썼어요! ‘조금 매워요’를 아주 자연스럽게 말했어요.'
    },
    hobby: {
      good: ['I like drawing cartoons.', 'Let’s play together!'],
      corr: [
        { said: 'I am good in Lego.', better: 'I’m good at Lego.', why: '잘하는 것은 good at을 써요.' },
        { said: 'I like draw cartoons.', better: 'I like drawing cartoons.', why: 'like 뒤에는 동사+ing를 써요.' }
      ],
      note: '취미를 말할 때 동사+ing를 잘 썼어요. 다음에는 얼마나 자주 하는지도 말해 봐요.'
    },
    animal: {
      good: ['My favorite animal is a panda.', 'It has long ears.'],
      corr: [
        { said: 'Dogs is very friendly.', better: 'Dogs are very friendly.', why: '여러 마리(복수)는 are를 써요.' },
        { said: 'It like eating bamboo.', better: 'It likes eating bamboo.', why: '주어가 It이면 동사에 s를 붙여요.' }
      ],
      note: '동물의 생김새를 it has로 잘 설명했어요. 좋아하는 이유도 한 문장 말해 봐요.'
    },
    travel: {
      good: ['I’m going to the zoo this Saturday.', 'Let’s take the subway.'],
      corr: [
        { said: 'How long it take?', better: 'How long does it take?', why: '질문할 때 does를 꼭 넣어요.' },
        { said: 'I want go to the beach.', better: 'I want to go to the beach.', why: 'want 뒤에는 to를 붙여요.' }
      ],
      note: '주말 계획을 be going to로 멋지게 말했어요. ‘얼마나 걸려요?’를 꼭 기억해요.'
    },
    diary: {
      good: ['It’s sunny and warm today.', 'I played with my friend.'],
      corr: [
        { said: 'I wake up at seven yesterday.', better: 'I woke up at seven yesterday.', why: '어제 일은 과거형 woke를 써요.' },
        { said: 'It was very fun.', better: 'It was so much fun.', why: '‘정말 재미있었어요’는 so much fun이 자연스러워요.' }
      ],
      note: '오늘 한 일을 차례대로 말했어요. 과거형 동사를 아주 잘 썼어요!'
    },
    freetalk: {
      good: ['The best thing was my art class.', 'I learned a new word.'],
      corr: [
        { said: 'I don’t know this word.', better: 'Can you say it again, please?', why: '모를 때는 다시 말해 달라고 공손히 물어봐도 돼요.' },
        { said: 'I want try again.', better: 'I want to try again.', why: 'want 뒤에는 to를 붙여요.' }
      ],
      note: '이번 주 이야기를 스스로 길게 말했어요. 다음 주에 또 만나요!'
    }
  };
  function buildExamples() {
    var days = (state.schedule.days && state.schedule.days.length ? state.schedule.days : [2, 4, 6]);
    var dates = [], d = todayYmd(), i, guard = 0;
    while (dates.length < 9 && guard++ < 45) { if (days.indexOf(dow(d)) >= 0) dates.push(d); d = addDays(d, -1); }
    var out = [];
    dates.forEach(function (dt, idx) {
      var tp = null;
      for (var k = 0; k < D.topics.length; k++) if (D.topics[k].weekday === dow(dt)) tp = D.topics[k];
      if (!tp) tp = D.topics[0];
      var ex = EXTRAS[tp.id] || EXTRAS.food;
      var status = idx === 2 ? 'missed' : idx === 4 ? 'makeup' : 'done';
      var stars = status === 'missed' ? 0 : (idx % 3 === 0 ? 5 : 4);
      var score = status === 'missed' ? null : (82 + ((idx * 5) % 15));
      var dur = status === 'missed' ? 0 : 9 + (idx % 4);
      var vocab = tp.words.map(function (w, wi) { return { word: w.word, meaning: w.meaning, example: w.example, reviewed: idx > 1 && wi < 3, reviewedAt: 0 }; });
      var tr = [
        { who: 'pickle', text: 'Hello, Sarang! It’s Pickle. Are you ready for our English call?' },
        { who: 'me', text: 'Yes! I’m ready.' },
        { who: 'pickle', text: 'Great. Today we’re talking about ' + tp.en + '. ' + tp.expressions[0].en.replace(/\.$/, '?') },
        { who: 'me', text: ex.good[0] },
        { who: 'pickle', text: 'Nice sentence! Can you say one more thing?' },
        { who: 'me', text: ex.good[1] },
        { who: 'pickle', text: 'Awesome job today. See you next time!' }
      ];
      out.push({
        id: 'ex-k-' + dt, date: dt, time: state.schedule.time || '19:30', status: status,
        topicId: tp.id, topicLabel: tp.ko, emoji: tp.emoji, title: tp.en, durationMin: dur,
        stars: stars, score: score,
        summary: tp.goal.replace(/해요\.$/, '') + (status === 'missed' ? ' (결석한 날)' : '했어요.'),
        good: status === 'missed' ? [] : ex.good,
        corrections: status === 'missed' ? [] : ex.corr,
        vocab: vocab,
        metrics: { sentences: status === 'missed' ? 0 : 10 + (idx % 5), wpm: status === 'missed' ? 0 : 72 + (idx % 12), filler: status === 'missed' ? 0 : 3 + (idx % 3) },
        parentNote: status === 'missed' ? '' : ex.note,
        transcript: status === 'missed' ? [] : tr,
        example: true, deleted: false,
        createdAt: Date.now() - idx * 86400000, updatedAt: Date.now() - idx * 86400000
      });
    });
    return out;
  }
  function loadExamples() {
    var ex = buildExamples();
    var map = {};
    state.sessions.forEach(function (s) { if (!s.example) map[s.id] = s; });
    ex.forEach(function (s) { map[s.id] = normSession(s); });
    state.sessions = Object.keys(map).map(function (k) { return map[k]; });
    state.updatedAt = Date.now(); saveLocal(); renderAll();
    toast('예시 데이터를 넣었어요. 실제 기록이 아니에요!');
  }
  function clearExamples() {
    state.sessions = state.sessions.filter(function (s) { return !s.example; });
    state.updatedAt = Date.now(); saveLocal(); renderAll();
    toast('예시 데이터를 지웠어요.');
  }

  /* ---------- 설정 모달 ---------- */
  function downloadJson(obj, filename) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function openSettings() {
    var body = '<div class="card soft" style="margin-bottom:14px"><div class="sec-head"><span class="ico">☁️</span><h2>폰·태블릿 동기화</h2></div>' +
      '<p class="sec-note" id="setSyncLine">' + (syncState === 'on' ? '연결됨 — Supabase dashboard_state · app=' + APP_KEY : '이 기기에만 저장 중 (연결 대기)') + '</p>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn sm primary" type="button" id="setSyncNow">지금 동기화</button>' +
      '<button class="btn sm" type="button" id="setBundled">data/sessions.json 다시 불러오기</button></div></div>' +
      '<div class="card soft" style="margin-bottom:14px"><div class="sec-head"><span class="ico">🧪</span><h2>예시 데이터</h2></div>' +
      '<p class="sec-note">화면을 미리 볼 때만 쓰는 예시 기록이에요. 실제 기록과 섞이지 않아요.</p>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn sm butter" type="button" id="setExOn">예시 데이터 넣기</button>' +
      '<button class="btn sm" type="button" id="setExOff">예시 지우기</button></div></div>' +
      '<div class="card soft" style="margin-bottom:14px"><div class="sec-head"><span class="ico">💾</span><h2>백업 · 불러오기</h2></div>' +
      '<p class="sec-note">전체 기록을 JSON 파일 하나로 내보내거나, 파일에서 불러올 수 있어요.</p>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn sm primary" type="button" id="setExport">JSON 내보내기</button>' +
      '<button class="btn sm" type="button" id="setImportBtn">JSON 불러오기</button>' +
      '<input type="file" id="setImportFile" accept="application/json,.json" hidden></div></div>' +
      '<div class="card soft"><div class="sec-head"><span class="ico">🧹</span><h2>처음부터 다시</h2></div>' +
      '<p class="sec-note">모든 기록·설정을 지웁니다. 되돌릴 수 없어요.</p>' +
      '<button class="btn sm coral" type="button" id="setReset" style="margin-top:10px">전체 기록 지우기</button></div>';
    openModal('설정', body, '<button class="btn" type="button" data-close="1">닫기</button>');
    $id('setSyncNow').onclick = function () {
      if (dsync) { dsync.start().then(function (ok) { syncState = ok ? 'on' : 'off'; updateSyncUI(); $id('setSyncLine').textContent = ok ? '연결됨 — Supabase dashboard_state · app=' + APP_KEY : '연결 실패 — 이 기기에만 저장'; if (ok) { if (dsync.value('state') !== undefined) mergeRemote(dsync.value('state')); schedulePut(); } toast(ok ? '동기화했어요.' : '아직 연결되지 않았어요.'); }); }
      else toast('동기화 기능을 불러오지 못했어요.');
    };
    $id('setBundled').onclick = function () { fetchBundled(false); };
    $id('setExOn').onclick = function () { closeModal(); loadExamples(); };
    $id('setExOff').onclick = function () { closeModal(); clearExamples(); };
    $id('setExport').onclick = function () {
      downloadJson({ app: APP_KEY, exportedAt: new Date().toISOString(), state: state }, '한사랑-전화영어-백업-' + todayYmd().replace(/-/g, '') + '.json');
      toast('백업 파일을 내려받았어요.');
    };
    $id('setImportBtn').onclick = function () { $id('setImportFile').click(); };
    $id('setImportFile').onchange = function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var data = JSON.parse(String(fr.result));
          var st = data && data.state ? data.state : data;
          if (st && Array.isArray(st.sessions)) {
            var merged = mergeStates(state, normState(st));
            merged.sessions = merged.sessions.concat(state.sessions.filter(function (x) { return x.example; }));
            state = merged; persist(); renderAll(); toast('백업을 불러왔어요.');
          } else if (data && (Array.isArray(data.sessions) || data.date)) {
            applyImport(data, { toastMsg: true });
          } else toast('백업 파일 형식이 아니에요.');
          closeModal();
        } catch (err) { toast('파일을 읽지 못했어요.'); }
      };
      fr.readAsText(f);
    };
    $id('setReset').onclick = function () {
      if (!confirm('모든 기록과 설정을 지울까요? 되돌릴 수 없어요.')) return;
      state = defaultState(); state.updatedAt = Date.now(); saveLocal(); schedulePut(); closeModal(); renderAll(); toast('초기화했어요.');
    };
  }

  /* ---------- 전역 클릭 처리 ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var closeEl = t.closest('[data-close]');
    if (closeEl) { closeModal(); return; }

    var speakEl = t.closest('[data-speak]');
    if (speakEl) { ev.stopPropagation(); speak(speakEl.dataset.speak); return; }

    var tabEl = t.closest('.tab');
    if (tabEl) { setTab(tabEl.dataset.tab); return; }

    var actEl = t.closest('[data-act]');
    if (actEl) {
      var act = actEl.dataset.act;
      if (act === 'copy-prompt') copyText(buildPrompt(), '피클에게 보낼 요청 문구를 복사했어요.');
      else if (act === 'goto-call') setTab('call');
      else if (act === 'goto-report') { reportView = { mode: 'list', id: null }; setTab('report'); }
      else if (act === 'open-report') { reportView = { mode: 'detail', id: actEl.dataset.id }; setTab('report'); }
      else if (act === 'report-back') { reportView = { mode: 'list', id: null }; renderReport(); window.scrollTo({ top: 0 }); }
      else if (act === 'add-session') openRecordModal({ date: actEl.dataset.date || todayYmd() });
      else if (act === 'edit-session') openRecordModal({ id: actEl.dataset.id });
      else if (act === 'delete-session') {
        var sid = actEl.dataset.id;
        if (!confirm('이 통화 기록을 삭제할까요?')) return;
        var rec = state.sessions.filter(function (x) { return x.id === sid; })[0];
        if (rec) {
          if (rec.example) state.sessions = state.sessions.filter(function (x) { return x.id !== sid; });
          else { rec.deleted = true; rec.updatedAt = Date.now(); }
          persist(); reportView = { mode: 'list', id: null }; renderAll(); toast('기록을 삭제했어요.');
        }
      }
      else if (act === 'copy-session-json') {
        var r2 = state.sessions.filter(function (x) { return x.id === actEl.dataset.id; })[0];
        if (r2) copyText(JSON.stringify(r2, null, 2), '이 기록의 JSON을 복사했어요.');
      }
      else if (act === 'vocab-toggle') {
        var sv = state.sessions.filter(function (x) { return x.id === actEl.dataset.sid; })[0];
        if (sv) {
          var vi = Number(actEl.dataset.vi); var v = sv.vocab[vi];
          if (v) { v.reviewed = !v.reviewed; v.reviewedAt = Date.now(); sv.updatedAt = Date.now(); persist(); renderView(currentTab); }
        }
      }
      else if (act === 'load-examples') loadExamples();
      else if (act === 'clear-examples') clearExamples();
      return;
    }

    var dayEl = t.closest('.day-chip');
    if (dayEl) {
      var w = Number(dayEl.dataset.day), arrD = state.schedule.days.slice(), i = arrD.indexOf(w);
      if (i >= 0) arrD.splice(i, 1); else arrD.push(w);
      arrD.sort();
      state.schedule.days = arrD; state.schedule.updatedAt = Date.now(); persist(); renderCall(); return;
    }
    var minsEl = t.closest('[data-mins]');
    if (minsEl) { state.schedule.mins = Number(minsEl.dataset.mins); state.schedule.updatedAt = Date.now(); persist(); renderCall(); return; }
    var lvEl = t.closest('[data-level]');
    if (lvEl) { state.schedule.level = lvEl.dataset.level; state.schedule.updatedAt = Date.now(); persist(); renderCall(); return; }

    var calEl = t.closest('[data-cal]');
    if (calEl) { shiftMonth(Number(calEl.dataset.cal)); return; }
    var cellEl = t.closest('.cal-cell[data-date]');
    if (cellEl) { openRecordModal({ date: cellEl.dataset.date }); return; }

    var wfEl = t.closest('[data-wf]');
    if (wfEl) { wordFilter = wfEl.dataset.wf; renderWords(); return; }

    var flipEl = t.closest('[data-flip]');
    if (flipEl) {
      if (t.closest('[data-stop]')) return;
      var key = flipEl.dataset.flip;
      flipped[key] = !flipped[key];
      flipEl.classList.toggle('flipped', !!flipped[key]);
      return;
    }
  });

  /* 입력 · 변경 (전화 설정) */
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.id === 'callTime') { state.schedule.time = t.value || '19:30'; state.schedule.updatedAt = Date.now(); persist(); refreshPromptAndNext(); }
    else if (t.id === 'callTopic') { state.schedule.topicMode = t.value; state.schedule.updatedAt = Date.now(); persist(); renderCall(); }
  });
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'callMemo') {
      state.schedule.memo = t.value; state.schedule.updatedAt = Date.now(); persist();
      var pb = $id('promptBox'); if (pb) pb.textContent = buildPrompt();
    }
  });
  function refreshPromptAndNext() {
    var pb = $id('promptBox'); if (pb) pb.textContent = buildPrompt();
    renderToday();
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !$id('modal').hidden) closeModal();
    if ((ev.key === 'Enter' || ev.key === ' ') && document.activeElement && document.activeElement.dataset && document.activeElement.dataset.flip) {
      ev.preventDefault(); document.activeElement.click();
    }
  });

  /* ---------- 시작 ---------- */
  function init() {
    var theme = 'light';
    try { theme = localStorage.getItem(THEME_KEY) || 'light'; } catch (e) {}
    applyTheme(theme);
    $id('themeBtn').addEventListener('click', function () {
      applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    });
    $id('setBtn').addEventListener('click', openSettings);
    $id('syncPill').addEventListener('click', function () {
      if (!dsync) { toast('동기화를 쓸 수 없어요. 이 기기에만 저장돼요.'); return; }
      dsync.start().then(function (ok) {
        syncState = ok ? 'on' : 'off'; updateSyncUI();
        if (ok) { if (dsync.value('state') !== undefined) mergeRemote(dsync.value('state')); schedulePut(); }
        toast(ok ? '동기화 확인 완료' : '연결이 안 돼 이 기기에만 저장 중이에요.');
      });
    });

    var startTab = 'today';
    try { startTab = sessionStorage.getItem(TAB_KEY) || 'today'; } catch (e) {}

    initSync();
    var qdemo = importFromQuery();
    renderAll();
    setTab(startTab);
    fetchBundled(true);
    if (qdemo === 'demo' && !hasExample()) loadExamples();
    window.addEventListener('pageshow', function (e) { if (e.persisted) renderAll(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
