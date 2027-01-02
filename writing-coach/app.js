/* 글쓰기 프레임워크 코치 — 글쓰기 수정 대시보드 (무료 규칙 체크 + Google Gemini API 재작성) */
(function () {
  'use strict';

  var WC = window.WC || {};
  var FWS = WC.FRAMEWORKS || [];
  var FW = {};
  FWS.forEach(function (f) { FW[f.id] = f; });
  var PURPOSES = WC.PURPOSES || [];
  var CLICHES = WC.CLICHES || [];
  var CIRCLE = ['①', '②', '③', '④'];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 2027-01-02 공식 문서 기준 활성 Gemini 3 GA 모델 (무료 티어 사용 가능)
     · gemini-2.5-flash → gemini-3.5-flash-lite 로, gemini-2.5-pro → gemini-3.8-flash 로 Google이 자동 라우팅(2026-12-01 폐기)
     · Gemini 3.5 Flash-Lite 이후 모델은 temperature·top_p·top_k와 prefilled model 턴이 폐기돼 요청에 넣지 않는다 */
  var MODEL_DEFAULT = 'gemini-3.5-flash-lite';
  var MODEL_PRESETS = [
    { id: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (기본 · 빠름 · 무료)', desc: '가장 빠르고 무료 한도가 넉넉합니다.' },
    { id: 'gemini-3.6-flash', label: 'gemini-3.6-flash (균형)', desc: '속도와 문장 품질의 균형.' },
    { id: 'gemini-3.8-flash', label: 'gemini-3.8-flash (고품질 · 느림)', desc: '문장 품질 우선.' }
  ];
  var MODEL_LEGACY = {
    'gemini-2.5-flash': 'gemini-3.5-flash-lite',
    'gemini-2.5-pro': 'gemini-3.8-flash',
    'gemini-2.0-flash': 'gemini-3.6-flash',
    'gemini-2.0-flash-lite': 'gemini-3.5-flash-lite',
    'gemini-3.5-flash': 'gemini-3.6-flash',
    'gemini-3.7-flash': 'gemini-3.8-flash',
    'gemini-3.1-flash-lite': 'gemini-3.5-flash-lite',
    'gemini-3-pro-preview': 'gemini-3.8-flash',
    'gemini-3-flash-preview': 'gemini-3.6-flash'
  };
  var API_HOST = 'https://generativelanguage.googleapis.com/v1beta';
  function normKey(v) {
    var s = String(v == null ? '' : v).trim();
    s = s.replace(/^[\s"'\u2018\u2019\u201c\u201d]+|[\s"'\u2018\u2019\u201c\u201d]+$/g, '');
    s = s.replace(/\s+/g, '');
    return s;
  }
  function migrateModelName(m) {
    var s = String(m == null ? '' : m).trim();
    if (!s) return '';
    if (MODEL_LEGACY[s]) return MODEL_LEGACY[s];
    var low = s.toLowerCase();
    if (/^gemini-2\./.test(low)) return /pro/.test(low) ? 'gemini-3.8-flash' : 'gemini-3.5-flash-lite';
    if (low === 'gemini-3.5-flash' || low === 'gemini-3.7-flash') return low === 'gemini-3.7-flash' ? 'gemini-3.8-flash' : 'gemini-3.6-flash';
    return s;
  }
  function isLegacyModel(m) { return !!MODEL_LEGACY[String(m || '').trim()]; }

  var K = {
    key: 'wc_gemini_key_v1',
    model: 'wc_gemini_model_v1',
    hist: 'wc_history_v1',
    memo: 'wc_habit_memo_v1',
    checks: 'wc_checks_v1',
    theme: 'wc_theme_v1',
    mode: 'wc_mode_v3',     // v3: { mode, fw } — 구버전 wc_fw_v1 값은 읽지 않고 초기화한다
    legacyFw: 'wc_fw_v1',
    ignored: 'wc_ignored_v1'
  };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  var S = {
    fw: '',                // 'manual'일 때만 사용 (예: 'pixar')
    pickMode: 'auto',      // 'auto' | 'blog' | 'sns' | 'manual'
    apiApplied: null,      // { frames: ['피라미드', ...], why: '...' } — Gemini가 반영한 10종 원칙
    mode: 'edit',
    tab: 'diff',
    open: false,
    apiKey: '',
    modelSel: MODEL_DEFAULT,
    modelCustomVal: '',
    modelFetched: [],      // ListModels로 불러온 generateContent 지원 모델 ID 목록
    modelMigratedFrom: '',
    findings: [],
    notes: [],
    ignored: [],
    lastRun: null,
    busy: false,
    history: [],
    memo: '',
    checks: {},
    outDismissed: false
  };

  /* ---------- DOM ---------- */
  var el = {};
  function collectDom() {
    ['input', 'output', 'markView', 'tipBar', 'srcMeta', 'outMeta', 'outCount', 'outOrigin', 'ruleSum', 'ruleTabN',
      'stepsDone', 'histN', 'modeSeg', 'btnDirect', 'fwPanel', 'fwList', 'autoBadge', 'btnBackAuto',
      'btnSample', 'btnCheck', 'btnApiKey', 'apiDot', 'themeBtn', 'modeEdit', 'modeMarks',
      'btnRewrite', 'btnSave', 'btnCopy', 'outEmpty', 'outEmptyDesc', 'btnEmptyKey', 'btnEmptyType', 'aiStatus',
      'bottomPanel', 'bottomBody', 'btnCollapse', 'paneDiff', 'paneCoach', 'paneSteps', 'paneRules', 'paneHistory',
      'threeWay', 'twBody', 'twSub', 'apiModal', 'apiClose', 'apiKeyInput', 'btnKeyEye', 'btnKeySave', 'btnKeyDelete',
      'keyState', 'modelSelect', 'modelCustom', 'toast', 'btnApiTest', 'apiTestResult'
    ].forEach(function (id) { el[id] = document.getElementById(id); });
  }

  /* ---------- toast / status ---------- */
  var toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.hidden = true; }, 2800);
  }
  function setStatus(kind, title, detail, code) {
    el.aiStatus.hidden = false;
    el.aiStatus.className = 'ai-status ' + kind;
    if (kind === 'busy') {
      el.aiStatus.innerHTML = '<span class="spin" aria-hidden="true"></span><div class="st-body"><b>' + esc(title) + '</b>' +
        (detail ? '<div>' + esc(detail) + '</div>' : '') + '</div>';
      return;
    }
    el.aiStatus.innerHTML = '<div class="st-body"><b>' + esc(title) + '</b>' +
      (detail ? '<div>' + esc(detail) + '</div>' : '') +
      (code ? '<details><summary>자세히</summary><code>' + esc(code) + '</code></details>' : '') +
      '</div><button type="button" class="st-x" id="stClose" aria-label="닫기">×</button>';
    var c = document.getElementById('stClose');
    if (c) c.addEventListener('click', function () { el.aiStatus.hidden = true; });
  }
  function clearStatus() { el.aiStatus.hidden = true; el.aiStatus.innerHTML = ''; }

  function isIntegrated() { return S.pickMode !== 'manual'; }

  function fmtTime(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* ---------- 문장·문단 분석 ---------- */
  function pushSeg(out, text, a, b) {
    var s = a, e = b;
    while (s < e && /\s/.test(text[s])) s++;
    while (e > s && /\s/.test(text[e - 1])) e--;
    if (e > s) out.push({ start: s, end: e, text: text.slice(s, e) });
  }
  function splitSentences(text) {
    var out = [], n = text.length, start = 0, i, ch, j;
    for (i = 0; i < n; i++) {
      ch = text[i];
      if (ch === '\n') { pushSeg(out, text, start, i); start = i + 1; }
      else if (ch === '.' || ch === '!' || ch === '?' || ch === '…') {
        if (ch === '.' && /\d/.test(text[i + 1] || '')) continue;
        j = i + 1;
        while (j < n && /["”’')\]」』】]/.test(text[j])) j++;
        pushSeg(out, text, start, j);
        start = j; i = j - 1;
      }
    }
    pushSeg(out, text, start, n);
    return out;
  }
  function paragraphsOf(text) {
    var out = [], re = /\n[ \t]*\n+/g, m, start = 0;
    while ((m = re.exec(text))) { pushSeg(out, text, start, m.index); start = m.index + m[0].length; }
    pushSeg(out, text, start, text.length);
    return out;
  }
  function isExcludedSentence(text, s) {
    var ls = text.lastIndexOf('\n', s.start - 1) + 1;
    var le = text.indexOf('\n', s.start);
    if (le < 0) le = text.length;
    var line = text.slice(ls, le);
    if (/^\s*(?:[-*•·]|\d+[.)]|[①-⑩])\s+/.test(line)) return true;      // 목록 행
    if (/https?:\/\//i.test(line)) return true;                           // URL이 있는 줄(URL은 마침표에서 잘리므로 줄 전체로 확인)
    if (/^["'“「『]/.test(s.text) && /["'”」』]$/.test(s.text)) return true;  // 통째로 인용한 문장
    return false;
  }
  function analyze(text) {
    var all = [];
    if (!text || !text.trim()) return all;
    // 1) 상투어·피동 (sev: warn = 확실한 주의 / soft = 약한 제안)
    CLICHES.forEach(function (rule) {
      var re = new RegExp(rule.re.source, 'g'), m, guard = 0;
      while ((m = re.exec(text)) && guard < 300) {
        guard++;
        if (!m[0] || !m[0].length) { re.lastIndex++; continue; }
        all.push({ type: rule.type, sev: rule.sev || 'warn', ruleId: rule.id, label: rule.label, start: m.index, end: m.index + m[0].length, text: m[0], tip: rule.tip, prio: rule.type === 'cliche' ? 1 : 2 });
      }
    });
    // 2) 긴 문장 (공백 포함 80자 이상 — 인용문·목록·URL 제외: 뮤대리·지과장 오탐 반박 반영)
    var sents = splitSentences(text);
    sents.forEach(function (s) {
      if (s.text.length >= 80 && !isExcludedSentence(text, s)) {
        all.push({ type: 'long', sev: 'warn', ruleId: 'long', label: '긴 문장', start: s.start, end: s.end, text: s.text, tip: s.text.length + '자(공백 포함) — 기준 80자 이상. 한 문장에 한 가지 말만 남기고 40~50자 안팎으로 끊어 보세요. (인용문·목록·URL은 제외)', prio: 3 });
      }
    });
    // 3) 문단 5문장 이상 = '문단 나누기 후보' / 첫 문단 4문장 = 약한 제안
    paragraphsOf(text).forEach(function (p, pi) {
      var cnt = splitSentences(p.text).length;
      if (cnt >= 5) {
        all.push({ type: 'para', sev: 'warn', ruleId: 'para', label: '문단 나누기 후보', start: p.start, end: p.end, text: '', sentN: cnt, tip: '문단 나누기 후보 — 이 문단은 문장 ' + cnt + '개(' + p.text.length + '자). 3~4문장으로 나누거나 소제목·글머리 기호로 정리해 보세요.', prio: 4 });
      } else if (pi === 0 && cnt === 4) {
        all.push({ type: 'para', sev: 'soft', ruleId: 'firstpara', label: '첫 문단 4문장', start: p.start, end: p.end, text: '', sentN: cnt, tip: '제안 — 첫 문단이 4문장입니다. 첫 문단은 더 짧게(1~3문장) 두면 읽는 사람이 빨리 들어옵니다.', prio: 5 });
      }
    });
    return all;
  }
  /* 프레임워크 특화 경량 제안 (지과장 의견) — 원문 위에 칠하지 않고 규칙 탭의 '프레임워크 제안'에만 표시 */
  function fwNotes(text, fw) {
    var out = [];
    if (!text || !text.trim() || !fw) return out;
    var H = WC.FW_HINTS || {};
    var paras = paragraphsOf(text);
    var last = paras.length ? paras[paras.length - 1].text : text;
    if ((H.actionFws || []).indexOf(fw.id) >= 0) {
      if (H.actionCue && !H.actionCue.test(last)) {
        out.push({ ruleId: 'h_action_' + fw.id, label: '마지막 행동 요청', tip: fw.name + ' — 마지막 부분에 독자가 할 행동(무엇을, 언제까지)이 보이지 않습니다. 한 문장으로 분명히 적어 보세요.' });
      }
    }
    if (fw.id === H.listFw) {
      var seq = (text.match(new RegExp(H.listSeq.source, 'g')) || []).length;
      if (seq >= 2 && H.listMark && !H.listMark.test(text)) {
        out.push({ ruleId: 'h_list', label: '단계는 번호 목록으로', tip: '순서를 나타내는 말이 ' + seq + '번 나오는데 번호 목록이 없습니다 — 1. 2. 3. 목록으로 바꾸면 따라 하기 쉬워집니다.' });
      }
    }
    if (fw.id === H.footnoteFw) {
      var re = new RegExp(H.footnoteParen.source, 'g'), m, n = 0;
      while ((m = re.exec(text)) && n < 5) n++;
      if (n) out.push({ ruleId: 'h_footnote', label: '곁가지는 각주로', tip: '괄호 안 부연이 ' + n + '곳(30자 이상) 있습니다 — 각주 [1]로 옮겨 본문 흐름을 살펴보세요.' });
    }
    return out;
  }
  /* 10종 통합 무료 제안 — 단일 프레임워크에 고정하지 않고 통합 원칙 관점에서 약한 곳만 '제안'으로 짚는다. */
  function integratedNotes(text) {
    var out = [];
    if (!text || !text.trim()) return out;
    var H = WC.FW_HINTS || {};
    var sents = splitSentences(text);
    var first = sents[0];
    if (first && first.text.length >= 60) {
      out.push({ ruleId: 'hi_first', label: '① 도입 — 첫 문장 훅', tip: '첫 문장이 ' + first.text.length + '자입니다. 픽사·슈거맨의 원칙 — 첫 문장은 짧고 쉽게, 다음 문장을 읽게 만드는 역할 하나만 맡기면 좋습니다.' });
    }
    var paras = paragraphsOf(text);
    var last = paras.length ? paras[paras.length - 1].text : text;
    if (H.actionCue && !H.actionCue.test(last)) {
      out.push({ ruleId: 'hi_action', label: '③ 문제·행동 — 마무리 행동', tip: '설득·안내 글이라면 마지막에 독자가 할 다음 행동(무엇을, 언제까지)을 한 문장으로 분명히 적어 보세요. (AIDA·PAS·오길비)' });
    }
    if (H.listSeq) {
      var seq = (text.match(new RegExp(H.listSeq.source, 'g')) || []).length;
      if (seq >= 2 && H.listMark && !H.listMark.test(text)) {
        out.push({ ruleId: 'hi_list', label: '④ 문장·명확성 — 단계는 번호 목록으로', tip: '순서를 나타내는 말이 ' + seq + '번 나오는데 번호 목록이 없습니다 — 1. 2. 3. 목록으로 바꾸면 따라 하기 쉬워집니다. (구글 테크니컬)' });
      }
    }
    if (H.footnoteParen) {
      var re = new RegExp(H.footnoteParen.source, 'g'), m, n = 0;
      while ((m = re.exec(text)) && n < 5) n++;
      if (n) out.push({ ruleId: 'hi_footnote', label: '④ 문장·명확성 — 곁가지는 각주로', tip: '괄호 안 부연이 ' + n + '곳(30자 이상) 있습니다 — 각주 [1]로 옮겨 본문 흐름을 살펴보세요. (스트라이프)' });
    }
    return out;
  }
  function resolveFindings(all) {
    if (!all.length) return [];
    var nonPara = all.filter(function (f) { return f.type !== 'para'; });
    var paras = all.filter(function (f) { return f.type === 'para'; });
    nonPara.sort(function (a, b) {
      return (a.prio - b.prio) || (a.start - b.start) || ((b.end - b.start) - (a.end - a.start));
    });
    var kept = [];
    nonPara.forEach(function (f) {
      for (var i = 0; i < kept.length; i++) {
        if (f.start < kept[i].end && f.end > kept[i].start) return;
      }
      kept.push(f);
    });
    paras.forEach(function (p) {
      var overlap = kept.some(function (k) { return k.start < p.end && k.end > p.start; });
      p.markable = !overlap;
      kept.push(p);
    });
    kept.sort(function (a, b) { return (a.start - b.start) || ((b.end - b.start) - (a.end - a.start)); });
    kept.forEach(function (f, i) { f.idx = i; });
    return kept;
  }
  function snipOf(f) {
    if (f.type === 'para') return '문단 (문장 ' + f.sentN + '개)';
    var t = f.text || '';
    return '"' + t.slice(0, 32) + (t.length > 32 ? '…' : '') + '"';
  }

  /* ---------- 원문 메타·규칙 표시 ---------- */
  function updateCounts() {
    var t = el.input.value;
    el.srcMeta.textContent = t.length + '자 · ' + (t.trim() ? splitSentences(t).length : 0) + '문장';
    el.outCount.textContent = el.output.value.length + '자';
  }
  function renderRuleSum() {
    var fs = S.findings, notes = S.notes || [];
    var total = fs.length + notes.length;
    el.ruleTabN.hidden = total === 0;
    el.ruleTabN.textContent = String(total);
    if (!el.input.value.trim()) { el.ruleSum.textContent = '무료 규칙 체크 전'; return; }
    if (!total) { el.ruleSum.textContent = '규칙에 걸린 곳 없음'; return; }
    var soft = fs.filter(function (f) { return f.sev === 'soft'; }).length;
    var warn = fs.length - soft;
    var c = { cliche: 0, passive: 0, long: 0, para: 0 };
    fs.forEach(function (f) { c[f.type] = (c[f.type] || 0) + 1; });
    var parts = [];
    if (c.long) parts.push('긴 문장 ' + c.long);
    if (c.cliche) parts.push('상투어 ' + c.cliche);
    if (c.passive) parts.push('피동 ' + c.passive);
    if (c.para) parts.push('문단 ' + c.para);
    var t = '규칙 ' + fs.length + '곳' + (soft ? ' (주의 ' + warn + ' · 제안 ' + soft + ')' : '');
    if (parts.length) t += ' · ' + parts.join(' · ');
    if (notes.length) t += (isIntegrated() ? ' · 통합 제안 ' : ' · 프레임워크 제안 ') + notes.length;
    el.ruleSum.textContent = t;
  }
  function renderMarks() {
    var text = el.input.value;
    if (!text.trim()) { el.markView.innerHTML = '<p class="pane-empty">원문을 붙여넣고 [무료 규칙 체크]를 눌러 보세요.</p>'; return; }
    var fs = S.findings;
    if (!fs.length) { el.markView.innerHTML = '<p class="pane-empty">규칙에 걸린 곳이 없습니다. 긴 문장·상투어·피동·문단 길이 모두 기준 안에 있습니다.</p>'; return; }
    var out = '', pos = 0;
    fs.forEach(function (f) {
      if (f.type === 'para' && !f.markable) return;
      if (f.start < pos) return;
      out += esc(text.slice(pos, f.start));
      out += '<span class="mk mk-' + f.type + (f.sev === 'soft' ? ' mk-soft' : '') + '" data-mi="' + f.idx + '" role="button" tabindex="0" title="' + esc((f.sev === 'soft' ? '제안' : '주의') + ' · ' + f.label + ' — ' + f.tip) + '">' + esc(text.slice(f.start, f.end)) + '</span>';
      pos = f.end;
    });
    out += esc(text.slice(pos));
    el.markView.innerHTML = out;
  }
  function showTip(idx) {
    var f = S.findings[idx];
    if (!f) return;
    el.tipBar.hidden = false;
    el.tipBar.innerHTML = '<span class="t-main"><span class="t-tag">' + (f.sev === 'soft' ? '제안' : '주의') + ' · ' + esc(f.label) + '</span>' +
      '<span class="t-snip">' + esc(snipOf(f)) + '</span><span class="t-tip">' + esc(f.tip) + '</span></span>' +
      '<span class="t-btns"><button type="button" id="tipIgnore">이 규칙 무시</button><button type="button" id="tipClose" aria-label="팁 닫기">닫기</button></span>';
    var c = document.getElementById('tipClose');
    if (c) c.addEventListener('click', function () { el.tipBar.hidden = true; });
    var g = document.getElementById('tipIgnore');
    if (g) g.addEventListener('click', function () { ignoreRule(f.ruleId, f.label); });
    $$('#markView .mk').forEach(function (m) { m.classList.toggle('flash', Number(m.getAttribute('data-mi')) === idx); });
  }
  function ignoreRule(ruleId) {
    if (!ruleId) return;
    if (S.ignored.indexOf(ruleId) < 0) S.ignored.push(ruleId);
    store.set(K.ignored, S.ignored);
    el.tipBar.hidden = true;
    runCheck();
    toast('이 규칙을 무시했습니다 — 규칙 탭 아래 [무시 되돌리기]로 되돌릴 수 있습니다.');
  }
  function renderRulesPane() {
    var t = el.input.value.trim();
    if (!t) { el.paneRules.innerHTML = '<p class="pane-empty">원문을 붙여넣고 [무료 규칙 체크]를 누르면 여기에 항목별 팁이 표시됩니다.</p>'; return; }
    var fs = S.findings, notes = S.notes || [];
    var fw = isIntegrated() ? null : FW[S.fw];
    var basis = '<p class="pane-note" style="margin-top:8px">기준 정리 — 긴 문장: 공백 포함 80자 이상(인용문·목록·URL 제외) · 주의: 확실한 상투어와 이중 피동 · 제안: 다양한·전반적인·~에 있어·~에 의해, 첫 문단 4문장 · 문단 5문장 이상은 "문단 나누기 후보" · 뮤대리·지과장 오탐 반박 반영</p>';
    var html = '';
    if (!fs.length && !notes.length) {
      html += '<p class="pane-empty">규칙에 걸린 곳이 없습니다. 긴 문장·상투어·피동·문단 길이 모두 기준 안에 있습니다.</p>';
    }
    if (fs.length) {
      html += '<p class="pane-note"><b>규칙 체크 ' + fs.length + '곳</b><span>항목을 누르면 왼쪽 원문의 해당 부분을 표시합니다. · [무시]를 누른 규칙은 다시 표시하지 않습니다.</span></p>' +
        '<ul class="rules-list">' + fs.map(function (f) {
          return '<li data-ri="' + f.idx + '" tabindex="0"><span class="sev ' + (f.sev === 'soft' ? 'sev-soft' : 'sev-warn') + '">' + (f.sev === 'soft' ? '제안' : '주의') + '</span><span class="tag">' + esc(f.label) + '</span><span class="snip">' + esc(snipOf(f)) + '</span><span class="tip">' + esc(f.tip) + '</span>' +
            '<button type="button" class="ign" data-ign="' + esc(f.ruleId) + '" title="이 규칙을 무시합니다">무시</button></li>';
        }).join('') + '</ul>';
    }
    if (notes.length) {
      var notesHead = isIntegrated()
        ? '10종 통합 제안 <small>10종 통합 핵심 원칙 기준</small>'
        : '프레임워크 제안 <small>' + esc(fw.no + ' ' + fw.name) + ' 기준</small>';
      html += '<h4 class="pane-h" style="margin-top:8px">' + notesHead + '</h4>' +
        '<ul class="rules-list rules-notes">' + notes.map(function (n) {
          return '<li><span class="sev sev-soft">제안</span><span class="snip">' + esc(n.label) + '</span><span class="tip">' + esc(n.tip) + '</span>' +
            '<button type="button" class="ign" data-ign="' + esc(n.ruleId) + '" title="이 제안을 무시합니다">무시</button></li>';
        }).join('') + '</ul>';
    }
    if (S.ignored.length) {
      html += '<p class="pane-note ign-list">무시한 규칙 ' + S.ignored.length + '개 <button type="button" class="btn small ghost" id="btnUnignore">무시 되돌리기</button></p>';
    }
    html += basis;
    el.paneRules.innerHTML = html;
  }
  function runCheck(opts) {
    opts = opts || {};
    var text = el.input.value;
    var all = analyze(text).filter(function (f) { return S.ignored.indexOf(f.ruleId) < 0; });
    S.findings = resolveFindings(all);
    S.notes = (isIntegrated() ? integratedNotes(text) : fwNotes(text, FW[S.fw])).filter(function (n) { return S.ignored.indexOf(n.ruleId) < 0; });
    renderRuleSum();
    renderRulesPane();
    if (S.mode === 'marks') renderMarks();
    if (!S.findings.length) el.tipBar.hidden = true;
    if (opts.switchView) setMode('marks');
    if (opts.toast) {
      var n = S.findings.length + S.notes.length;
      toast(n ? '규칙 ' + n + '곳을 찾았습니다 — 회색 표시를 눌러 팁을 보세요.' : '규칙에 걸린 곳이 없습니다. 깔끔합니다.');
    }
  }
  function setMode(m) {
    S.mode = m;
    el.modeEdit.classList.toggle('on', m === 'edit');
    el.modeMarks.classList.toggle('on', m === 'marks');
    el.input.hidden = m !== 'edit';
    el.markView.hidden = m !== 'marks';
    if (m === 'marks') { runCheck(); }
    else { el.tipBar.hidden = true; try { el.input.focus(); } catch (e) {} }
  }

  /* ---------- 변경 비교 (diff) ---------- */
  function tokenize(t) { return t.match(/\s+|[^\s]+/g) || []; }
  function sentenceTokens(t) { return splitSentences(t).map(function (s) { return s.text; }); }
  function diffSeq(a, b) {
    var n = a.length, m = b.length, W = m + 1;
    var dp = new Uint32Array((n + 1) * W);
    var i, j;
    for (i = n - 1; i >= 0; i--) {
      for (j = m - 1; j >= 0; j--) {
        dp[i * W + j] = (a[i] === b[j]) ? (dp[(i + 1) * W + j + 1] + 1) : Math.max(dp[(i + 1) * W + j], dp[i * W + j + 1]);
      }
    }
    var ops = [], x = 0, y = 0;
    function push(t, s) { var last = ops[ops.length - 1]; if (last && last.t === t) last.s += s; else ops.push({ t: t, s: s }); }
    while (x < n && y < m) {
      if (a[x] === b[y]) { push('eq', b[y]); x++; y++; }
      else if (dp[(x + 1) * W + y] >= dp[x * W + y + 1]) { push('del', a[x]); x++; }
      else { push('ins', b[y]); y++; }
    }
    while (x < n) push('del', a[x++]);
    while (y < m) push('ins', b[y++]);
    return ops;
  }
  var diffTimer = null;
  function renderDiffSoon() { clearTimeout(diffTimer); diffTimer = setTimeout(renderDiff, 120); }
  function renderDiff() {
    var a = el.input.value, b = el.output.value;
    if (!a.trim() && !b.trim()) {
      el.paneDiff.innerHTML = '<p class="pane-empty">원문을 붙여넣고 수정본이 생기면, 빠진 말(회색 취소선)과 새로 쓴 말(녹색)을 여기서 나란히 비교합니다.</p>';
      return;
    }
    if (!b.trim()) {
      el.paneDiff.innerHTML = '<p class="pane-empty">수정본이 아직 비어 있습니다 — 오른쪽 수정본 칸에 직접 쓰거나 [재작성]을 눌러 보세요.</p>';
      return;
    }
    if (!a.trim()) {
      el.paneDiff.innerHTML = '<p class="pane-empty">원문이 비어 있어 비교할 내용이 없습니다. 왼쪽 원문 칸에 원문을 붙여넣어 주세요.</p>';
      return;
    }
    var ta = tokenize(a), tb = tokenize(b);
    var ops = (ta.length * tb.length > 5000000) ? diffSeq(sentenceTokens(a), sentenceTokens(b)) : diffSeq(ta, tb);
    var left = '', right = '', nDel = 0, nIns = 0;
    ops.forEach(function (o) {
      if (o.t === 'eq') { left += esc(o.s); right += esc(o.s); }
      else if (o.t === 'del') { if (o.s.trim()) nDel++; left += '<del class="d-del">' + esc(o.s) + '</del>'; }
      else { if (o.s.trim()) nIns++; right += '<ins class="d-ins">' + esc(o.s) + '</ins>'; }
    });
    el.paneDiff.innerHTML =
      '<p class="pane-note"><b>바뀐 부분 ' + (nDel + nIns) + '곳</b>' +
      '<span>왼쪽 원문에서 빠진 말 <del class="d-del">회색 취소선</del> · 오른쪽 수정본에서 새로 쓴 말 <ins class="d-ins">녹색</ins></span>' +
      '<span>원문 ' + a.length + '자 → 수정본 ' + b.length + '자</span></p>' +
      '<div class="diff-grid">' +
      '<div class="diff-col"><h3>원문 <small>(바뀐 곳 강조)</small></h3><div class="diff-text" id="diffLeft">' + left + '</div></div>' +
      '<div class="diff-col"><h3>수정본 <small>(새로 쓴 곳 강조)</small></h3><div class="diff-text" id="diffRight">' + right + '</div></div>' +
      '</div>';
  }

  /* ---------- 코치 피드백 ---------- */
  function renderCoach(fb, fallbackNote) {
    if (!fb) {
      el.paneCoach.innerHTML = fallbackNote
        ? '<p class="pane-empty">' + esc(fallbackNote) + '</p>'
        : '<p class="pane-empty">아직 코치 피드백이 없습니다 — API 키를 넣고 [재작성]을 누르면 여기에 적용 원칙·바꾼 내용·이유·배울 점이 표시됩니다.</p>';
      return;
    }
    var run = S.lastRun || {};
    var f = (run.fwId && FW[run.fwId]) ? FW[run.fwId] : null;
    var ch = fb.changes || [];
    var missing = fb.missing_info || [];
    var newNums = run.newNums || [];
    var runTitle = run.fwName || (f ? (f.no + ' ' + f.name) : '오토 · 10종 통합 적용');
    var appliedNote = (run.applied && run.applied.length) ? '<span class="coach-applied">적용 원칙: ' + esc(run.applied.join(' · ')) + '</span>' : '';
    el.paneCoach.innerHTML =
      '<div class="pane-note"><b>' + esc(runTitle) + '</b><span>' + esc(run.model || '') + '</span>' + (run.at ? '<span>' + esc(fmtTime(run.at)) + '</span>' : '') + appliedNote +
      (run.whyApplied ? '<span>' + esc(run.whyApplied) + '</span>' : '') +
      (run.note ? '<span class="coach-warn">' + esc(run.note) + '</span>' : '') + '</div>' +
      (newNums.length ? '<div class="num-warn" role="note"><b>원문에 없던 수치가 있습니다: ' + esc(newNums.join(', ')) + '</b><span>AI가 지어낸 수치일 수 있습니다 — 원문과 대조해 확인해 주세요.</span></div>' : '') +
      '<div class="coach-grid">' +
      '<div><h4 class="pane-h">바꾼 내용 <small>' + ch.length + '곳</small></h4>' +
      (ch.length ? '<ul class="changes">' + ch.map(function (c) {
        return '<li>' + (c.step_tag ? '<span class="cstep">' + esc(c.step_tag) + '</span>' : '') + (c.before ? '<span class="cb">' + esc(c.before) + '</span>' : '') +
          (c.before && c.after ? ' → ' : '') + (c.after ? '<span class="ca">' + esc(c.after) + '</span>' : '') +
          (c.reason ? '<span class="cr">' + esc(c.reason) + '</span>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="pane-empty">바꾼 내용 목록이 비어 있습니다.</p>') +
      (missing.length ? '<div class="missing"><b>원문에 없어 보완이 필요한 정보</b><ul>' + missing.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul><span>본문에 지어내지 않고 여기에만 적었습니다.</span></div>' : '') +
      '</div>' +
      '<div class="coach-side">' +
      '<div><h4 class="pane-h">왜 효과가 있나요</h4><p class="why">' + esc(fb.why_it_works || '—') + '</p></div>' +
      '<div class="lesson"><b>다음에 배울 점</b>' + esc(fb.lesson || '—') + '</div>' +
      '<div><h4 class="pane-h">반복되는 습관 <small>관찰 후보</small></h4>' +
      ((fb.recurring_habits && fb.recurring_habits.length) ? '<div class="habit-chips">' + fb.recurring_habits.map(function (h) { return '<span class="habit-chip">' + esc(h) + '</span>'; }).join('') + '</div>' : '<p class="pane-empty">표시할 반복 습관이 없습니다.</p>') +
      '</div></div></div>';
  }

  /* ---------- 단계 체크리스트 + Before/After ---------- */
  function activeKey() { return isIntegrated() ? 'integrated' : S.fw; }
  function activeCount() { return isIntegrated() ? ((WC.INTEGRATED_GUIDE && WC.INTEGRATED_GUIDE.checklist) ? WC.INTEGRATED_GUIDE.checklist.length : 5) : 4; }
  function checksOf(fwId, n) {
    var c = S.checks[fwId];
    if (!Array.isArray(c)) c = [];
    var out = [];
    var len = n || 4;
    for (var i = 0; i < len; i++) out.push(!!c[i]);
    return out;
  }
  function updateStepsDone() {
    var c = checksOf(activeKey(), activeCount()), n = c.filter(Boolean).length;
    el.stepsDone.textContent = n + '/' + activeCount();
  }
  function renderIntegratedSteps() {
    var G = WC.INTEGRATED_GUIDE || { checklist: [], pillars: [] };
    var ch = channelGuide();
    var chk = checksOf('integrated', G.checklist.length);
    var done = chk.filter(Boolean).length;
    var pillarsHtml = (G.pillars || []).map(function (p) {
      return '<div class="pillar"><b>' + esc(p.no + ' ' + p.title) + '</b><span class="p-src">' + esc(p.sources.join(' · ')) + '</span>' +
        '<p>' + esc(p.core) + '</p><p class="p-steps">' + esc(p.steps.join(' · ')) + '</p></div>';
    }).join('');
    el.paneSteps.innerHTML =
      '<div class="pane-note"><b>' + esc(integratedTitle()) + '</b><span>' + esc(G.core || '') + '</span></div>' +
      (ch ? '<div class="chan-box"><b>채널 가중치 — ' + esc(ch.label) + '</b><span>' + esc(ch.weights.map(function (w) { return w.name; }).join(' · ')) + '</span></div>' : '') +
      '<div class="steps-grid">' +
      '<div><h4 class="pane-h">10종 통합 체크리스트 <small id="stepsProg">' + done + '/' + G.checklist.length + '</small></h4>' +
      '<ul class="checks">' + G.checklist.map(function (c, i) {
        return '<li><label><input type="checkbox" data-step="' + i + '"' + (chk[i] ? ' checked' : '') + '><span><span class="num">' + esc(c.no) + '</span>' + esc(c.text) + '</span></label></li>';
      }).join('') + '</ul>' +
      '<div class="steps-tools"><button id="btnStepsReset" class="btn small ghost" type="button">체크 지우기</button><span style="font-size:11.5px;color:var(--ink-3)">한 체크포인트씩 원문에 적용하며 확인해 보세요.</span></div>' +
      '</div>' +
      '<div><h4 class="pane-h">10종 통합 4대 원칙 <small>전달받은 원문 원칙 그대로 종합</small></h4>' +
      '<div class="pillars">' + pillarsHtml + '</div></div>' +
      '</div>';
    updateStepsDone();
  }
  function renderStepsPane() {
    if (isIntegrated()) { renderIntegratedSteps(); return; }
    var f = FW[S.fw];
    var chk = checksOf(f.id);
    el.paneSteps.innerHTML =
      '<div class="pane-note"><b>' + esc(f.no + ' ' + f.name) + '</b><span>' + esc(f.fit) + '</span><span>' + esc(f.core) + '</span></div>' +
      stepsHtmlOf(f) +
      '<div class="steps-grid">' +
      '<div><h4 class="pane-h">단계 체크리스트 <small id="stepsProg">' + chk.filter(Boolean).length + '/4</small></h4>' +
      '<ul class="checks">' + f.steps.map(function (s, i) {
        return '<li><label><input type="checkbox" data-step="' + i + '"' + (chk[i] ? ' checked' : '') + '><span><span class="num">' + CIRCLE[i] + '</span>' + esc(s) + '</span></label></li>';
      }).join('') + '</ul>' +
      '<div class="steps-tools"><button id="btnStepsReset" class="btn small ghost" type="button">체크 지우기</button><span style="font-size:11.5px;color:var(--ink-3)">한 단계씩 원문에 적용하며 확인해 보세요.</span></div>' +
      '</div>' +
      '<div><h4 class="pane-h">Before → After 예시 <small>전달받은 원문 그대로</small></h4>' +
      '<div class="ba">' +
      '<div class="ba-card before"><h4>BEFORE</h4>' + esc(f.before) + '</div>' +
      '<div class="ba-card after"><h4>AFTER</h4>' + esc(f.after) + '</div>' +
      '</div>' +
      '<div class="ba-foot"><button id="btnUseBefore" class="btn small" type="button">Before 문장을 원문 칸에 넣기</button></div>' +
      '</div></div>';
    updateStepsDone();
  }
  function setStep(fwId, i, on) {
    var n = fwId === 'integrated' ? activeCount() : 4;
    var c = checksOf(fwId, n); c[i] = !!on; S.checks[fwId] = c; store.set(K.checks, S.checks);
    if (fwId === activeKey()) {
      updateStepsDone();
      var p = document.getElementById('stepsProg');
      if (p) p.textContent = c.filter(Boolean).length + '/' + n;
    }
  }

  /* ---------- 모드 선택 (오토 10종 통합 기본 + 블로그 포스팅 · SNS + 직접 선택 10종) ---------- */
  function integratedTitle() {
    if (S.pickMode === 'blog') return '블로그 포스팅 · 10종 통합 + 가중치';
    if (S.pickMode === 'sns') return 'SNS · 10종 통합 + 가중치';
    return '오토 · 10종 통합 적용';
  }
  function channelGuide() {
    var G = WC.INTEGRATED_GUIDE;
    if (!G || !G.channels) return null;
    return (S.pickMode === 'blog' || S.pickMode === 'sns') ? G.channels[S.pickMode] : null;
  }
  function saveModeState() {
    store.set(K.mode, { mode: S.pickMode, fw: S.pickMode === 'manual' ? S.fw : '' });
  }
  /* "06 피라미드"·"AIDA"·"구글 테크니컬" 같은 표기를 10종 short 이름으로 통일 */
  function normalizeApplied(list) {
    var out = [], seen = {};
    (list || []).forEach(function (x) {
      var raw = String(x == null ? '' : x).trim();
      if (!raw) return;
      var digits = raw.replace(/[^0-9]/g, '');
      var hit = matchFramework(digits, raw) || matchFramework('', raw);
      var name = hit ? (hit.short || hit.name) : (raw.replace(/^\d+\s*\/?\s*\d*\s*/, '').trim() || raw);
      if (name && !seen[name]) { seen[name] = 1; out.push(name); }
    });
    return out.slice(0, 4);
  }

  function renderFwList() {
    el.fwList.innerHTML = FWS.map(function (f) {
      return '<button type="button" class="fw-item' + (S.pickMode === 'manual' && S.fw === f.id ? ' on' : '') + '" data-fw="' + f.id + '">' +
        '<span class="n">' + esc(f.num) + '</span><span>' + esc(f.name) + '</span><span class="use">' + esc(f.type.split('·')[0].trim()) + '</span></button>';
    }).join('');
  }

  function applyPickMode() {
    S.apiApplied = null;
    saveModeState();
    updateFwUi();
    renderBrief();
    renderStepsPane();
    runCheck();
  }

  function updateFwUi() {
    $$('.seg-btn', el.modeSeg).forEach(function (b) {
      var on = b.getAttribute('data-mode') === S.pickMode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var manual = S.pickMode === 'manual';
    var f = manual ? FW[S.fw] : null;
    $$('.fw-item', el.fwList).forEach(function (b) {
      b.classList.toggle('on', manual && b.getAttribute('data-fw') === S.fw);
    });
    el.btnDirect.classList.toggle('on', manual);
    if (el.btnBackAuto) el.btnBackAuto.hidden = !manual;
    var html = '';
    if (manual && f) {
      html = '<b>수동 고정: ' + esc(f.num + ' ' + (f.short || f.name)) + '</b><span>' + esc(f.core) + '</span>';
    } else {
      var ch = channelGuide();
      var sub;
      if (S.apiApplied && S.apiApplied.frames && S.apiApplied.frames.length) {
        sub = '적용 원칙: ' + S.apiApplied.frames.join(' · ') + (S.apiApplied.why ? ' — ' + S.apiApplied.why : '');
      } else if (ch) {
        sub = ch.weights.map(function (w) { return w.name; }).join(' · ');
      } else {
        sub = '10종 핵심 원칙을 글 문맥에 맞게 종합 (한 프레임워크에 고정하지 않음)';
      }
      html = '<b>' + esc(integratedTitle()) + '</b><span>' + esc(sub) + '</span>';
    }
    el.autoBadge.innerHTML = html;
  }

  function stepsHtmlOf(f) {
    return '<ol class="fw-steps">' + f.steps.map(function (s, i) {
      return '<li><b>' + CIRCLE[i] + '</b><span>' + esc(s) + '</span></li>';
    }).join('') + '</ol>';
  }
  function renderBrief() { /* 상단 바는 간결하게 — 단계 상세는 하단 단계 체크리스트 패널에 표시 */ }

  function selectFw(id, opts) {
    if (!FW[id]) return;
    S.fw = id;
    S.pickMode = 'manual';
    S.apiApplied = null;
    saveModeState();
    updateFwUi();
    renderBrief();
    renderStepsPane();
    runCheck();
    if (opts && opts.toast) toast('수동 고정: ' + FW[id].num + ' ' + (FW[id].short || FW[id].name) + ' — 옆의 [오토로 복귀]로 되돌릴 수 있습니다.');
  }

  /* ---------- 하단 탭 ---------- */
  function setTab(tab) {
    S.tab = tab;
    $$('.bottom-tabs button[role="tab"]').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.tab-pane', el.bottomBody).forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== tab; });
  }
  function setOpen(open) {
    S.open = !!open;
    el.bottomPanel.dataset.open = S.open ? '1' : '0';
    el.btnCollapse.textContent = S.open ? '접기' : '펼치기';
    el.btnCollapse.setAttribute('aria-expanded', S.open ? 'true' : 'false');
  }

  /* ---------- 기록·습관 ---------- */
  function habitCounts() {
    var map = {}, out = [];
    S.history.forEach(function (h) {
      (h.habits || []).forEach(function (x) { if (x) map[x] = (map[x] || 0) + 1; });
    });
    Object.keys(map).forEach(function (k) { out.push([k, map[k]]); });
    out.sort(function (a, b) { return b[1] - a[1]; });
    return out;
  }
  function updateHistCount() { el.histN.textContent = String(S.history.length); }
  function renderHistory() {
    var counts = habitCounts();
    var items = S.history.map(function (h) {
      var orig = (h.original || '').replace(/\s+/g, ' ').trim();
      return '<li class="hist-item" data-hid="' + esc(h.id) + '">' +
        '<div class="hist-main"><span class="hist-meta">' + esc(fmtTime(h.at)) + ' · ' + esc(h.fwName || h.fwId || '') + '</span>' +
        '<span class="hist-orig">' + esc(orig.slice(0, 70) + (orig.length > 70 ? '…' : '')) + '</span>' +
        (h.lesson ? '<span class="hist-lesson">배울 점: ' + esc(h.lesson) + '</span>' : '') +
        '</div>' +
        '<span class="hist-btns"><button class="btn small" type="button" data-act="load">불러오기</button><button class="btn small ghost" type="button" data-act="del">삭제</button></span></li>';
    }).join('');
    el.paneHistory.innerHTML =
      '<div class="hist-head"><h3 class="pane-h">최근 교정 기록 <small>' + S.history.length + '/20</small></h3><span class="spacer"></span>' +
      '<button id="btnExport" class="btn small" type="button">JSON 내보내기</button>' +
      '<button id="btnImport" class="btn small" type="button">JSON 가져오기</button>' +
      '<input id="importFile" type="file" accept=".json,application/json" hidden></div>' +
      (S.history.length ? '<ul class="hist-list">' + items + '</ul>'
        : '<p class="pane-empty">저장한 기록이 없습니다 — 수정본을 만든 뒤 [기록 저장]을 누르면 최근 20건을 여기 보관합니다.</p>') +
      '<div class="habits-box"><h4 class="pane-h">반복되는 약점 메모 <small>Gemini 재작성 때 함께 전달</small></h4>' +
      (counts.length ? '<div class="habit-chips">' + counts.slice(0, 12).map(function (c) { return '<span class="habit-chip">' + esc(c[0]) + ' ×' + c[1] + '</span>'; }).join('') + '</div>' : '<p class="pane-empty">아직 쌓인 습관이 없습니다. 재작성 결과의 [반복되는 습관]이 여기 자동으로 모입니다.</p>') +
      '<div class="memo-row"><textarea id="habitMemo" placeholder="반복해서 나오는 약점을 적어 두세요. 예) 긴 문장을 자주 쓴다, &#39;~에 대해&#39;를 자주 붙인다">' + esc(S.memo) + '</textarea>' +
      '<button id="btnMemoSave" class="btn small" type="button">메모 저장</button></div></div>';
    updateHistCount();
  }
  function saveHistory() {
    var single = S.pickMode === 'manual';
    var f = single ? FW[S.fw] : null;
    var original = el.input.value.trim();
    var revised = el.output.value.trim();
    if (!original && !revised) { toast('저장할 원문이나 수정본이 없습니다.'); return; }
    var curId = single ? S.fw : 'integrated';
    var sameRun = S.lastRun && S.lastRun.fwId === curId && S.lastRun.pickMode === S.pickMode;
    var fb = (sameRun && S.lastRun.feedback) ? S.lastRun.feedback : null;
    var item = {
      id: 'h' + Date.now() + Math.floor(Math.random() * 1000),
      at: new Date().toISOString(),
      fwId: curId,
      fwName: single ? (f.no + ' ' + f.name) : integratedTitle(),
      pickMode: S.pickMode,
      applied: (!single && S.apiApplied) ? S.apiApplied.frames : [],
      whyApplied: (!single && S.apiApplied) ? S.apiApplied.why : '',
      original: original,
      revised: revised,
      lesson: fb ? (fb.lesson || '') : '',
      why: fb ? (fb.why_it_works || '') : '',
      changes: fb ? (fb.changes || []) : [],
      missing: fb ? (fb.missing_info || []) : [],
      habits: fb ? (fb.recurring_habits || []) : [],
      newNums: (sameRun && S.lastRun.newNums) ? S.lastRun.newNums : []
    };
    S.history.unshift(item);
    if (S.history.length > 20) S.history.length = 20;
    store.set(K.hist, S.history);
    renderHistory();
    toast('최근 교정 기록에 저장했습니다 (' + S.history.length + '/20).');
  }
  function loadHistory(id) {
    var h = S.history.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    el.input.value = h.original || '';
    el.output.value = h.revised || '';
    if (el.output.value.trim()) { el.outEmpty.hidden = true; S.outDismissed = true; }
    var isInt = h.fwId === 'integrated' || !h.fwId || !FW[h.fwId];
    if (isInt) {
      S.pickMode = (h.pickMode === 'blog' || h.pickMode === 'sns') ? h.pickMode : 'auto';
      S.fw = '';
      S.apiApplied = (h.applied && h.applied.length) ? { frames: h.applied, why: h.whyApplied || '' } : null;
    } else {
      S.pickMode = 'manual';
      S.fw = h.fwId;
      S.apiApplied = null;
    }
    saveModeState(); updateFwUi(); renderStepsPane(); runCheck();
    var hFw = isInt ? null : FW[h.fwId];
    S.lastRun = {
      at: h.at, fwId: isInt ? 'integrated' : h.fwId, fwName: h.fwName || (isInt ? integratedTitle() : (hFw.no + ' ' + hFw.name)),
      pickMode: S.pickMode, applied: h.applied || [], whyApplied: h.whyApplied || '',
      model: '기록에서 불러옴', original: h.original || '', rewritten: h.revised || '',
      newNums: h.newNums || [], note: '',
      feedback: (h.lesson || (h.changes && h.changes.length) || h.why)
        ? { rewritten: h.revised || '', changes: h.changes || [], missing_info: h.missing || [], why_it_works: h.why || '', lesson: h.lesson || '', recurring_habits: h.habits || [], applied_frameworks: h.applied || [], why_applied: h.whyApplied || '' }
        : null
    };
    el.outOrigin.textContent = '기록 불러옴 · ' + fmtTime(h.at);
    setMode('edit');
    runCheck();
    renderDiff();
    renderCoach(S.lastRun.feedback);
    updateCounts();
    clearStatus();
    toast('기록을 불러왔습니다 — 원문과 수정본을 채웠습니다.');
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
  }
  function deleteHistory(id) {
    S.history = S.history.filter(function (x) { return x.id !== id; });
    store.set(K.hist, S.history);
    renderHistory();
    toast('기록 한 건을 삭제했습니다.');
  }
  function exportJson() {
    var data = { app: 'writing-coach', version: 1, exportedAt: new Date().toISOString(), history: S.history, habitMemo: S.memo };
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    var name = 'writing-coach-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '.json';
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('기록을 ' + name + ' 파일로 내보냈습니다.');
  }
  function importJson(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result || ''));
        var list = Array.isArray(data) ? data : (data && Array.isArray(data.history) ? data.history : null);
        if (!list) throw new Error('history 배열이 없습니다');
        var clean = list.filter(function (x) { return x && typeof x === 'object' && (typeof x.original === 'string' || typeof x.revised === 'string'); }).map(function (x) {
          var validFw = FW[x.fwId] ? x.fwId : 'integrated';
          return {
            id: String(x.id || ('h' + Date.now() + Math.floor(Math.random() * 1e6))),
            at: x.at || new Date().toISOString(),
            fwId: validFw,
            fwName: x.fwName || (FW[validFw] ? (FW[validFw].no + ' ' + FW[validFw].name) : '오토 · 10종 통합 적용'),
            pickMode: ['auto', 'blog', 'sns', 'manual'].indexOf(x.pickMode) >= 0 ? x.pickMode : (FW[validFw] ? 'manual' : 'auto'),
            applied: Array.isArray(x.applied) ? x.applied : [],
            whyApplied: x.whyApplied || '',
            original: x.original || '', revised: x.revised || '',
            lesson: x.lesson || '', why: x.why || '',
            changes: Array.isArray(x.changes) ? x.changes : [],
            missing: Array.isArray(x.missing) ? x.missing : [],
            habits: Array.isArray(x.habits) ? x.habits : [],
            newNums: Array.isArray(x.newNums) ? x.newNums : []
          };
        });
        var seen = {}, merged = [];
        clean.concat(S.history).forEach(function (x) {
          if (seen[x.id]) return; seen[x.id] = 1; merged.push(x);
        });
        S.history = merged.slice(0, 20);
        if (data && typeof data.habitMemo === 'string') S.memo = data.habitMemo;
        store.set(K.hist, S.history);
        store.set(K.memo, S.memo);
        renderHistory();
        toast('기록 ' + clean.length + '건을 가져왔습니다 (총 ' + S.history.length + '/20).');
      } catch (e) {
        toast('JSON 파일을 읽지 못했습니다. 이 사이트에서 내보낸 파일인지 확인해 주세요.');
      }
    };
    reader.readAsText(file);
  }

  /* ---------- 3자 설계 메모 ---------- */
  function renderThreeParty() {
    var tp = WC.THREE_PARTY;
    if (!tp) return;
    var dec = tp.decisions || [];
    el.twBody.innerHTML = (tp.rows || []).map(function (r) {
      return '<div class="tw-row"><span class="tw-who">' + esc(r.who) + '</span>' +
        '<span class="tw-badge ' + (r.state === 'done' ? 'done' : '') + '">' + esc(r.badge || '') + '</span>' +
        '<ul class="tw-lines">' + (r.lines || []).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
    }).join('') +
      (dec.length ? '<div class="tw-dec"><b class="tw-dec-h">3자 합의 — 반영한 것 · 보류한 것</b><ul class="tw-lines">' + dec.map(function (d) {
        return '<li><span class="tw-badge ' + (d.state === 'done' ? 'done' : '') + '">' + (d.state === 'done' ? '반영' : '보류') + '</span> <b>' + esc(d.what) + '</b> — ' + esc(d.text) + '</li>';
      }).join('') + '</ul></div>' : '') +
      '<div class="tw-link">의견 공유 드라이브 폴더: <a href="' + esc(tp.driveFolder) + '" target="_blank" rel="noopener noreferrer">글쓰기_프레임워크_코치_20270102</a> · 기준일 ' + esc(tp.asOf) + '</div>';
    var doneN = dec.filter(function (d) { return d.state === 'done'; }).length;
    el.twSub.textContent = '피클 초안 + ' + (tp.rows || []).map(function (r) { return r.who.split(' ')[0] + (r.state === 'done' ? ' 의견 반영' : ' 회수 대기'); }).join(' · ') + (dec.length ? ' · 합의 ' + doneN + '건 반영 / ' + (dec.length - doneN) + '건 보류' : '');
  }

  /* ---------- API 키·모델 ---------- */
  function maskKey(k) { return k.length <= 10 ? (k.slice(0, 3) + '…') : (k.slice(0, 5) + '…' + k.slice(-4)); }
  function saveModelPrefs() { store.set(K.model, { select: S.modelSel, custom: S.modelCustomVal }); }
  function currentModel() {
    var m = S.modelSel === '__custom' ? S.modelCustomVal.trim() : S.modelSel;
    return migrateModelName(m) || MODEL_DEFAULT;
  }
  function modelOptions() {
    var list = MODEL_PRESETS.slice();
    var seen = {};
    list.forEach(function (x) { seen[x.id] = 1; });
    (S.modelFetched || []).forEach(function (id) {
      if (!id || seen[id]) return; seen[id] = 1;
      list.push({ id: id, label: id + ' (불러온 모델)' });
    });
    var cur = currentModel();
    if (cur && !seen[cur]) list.push({ id: cur, label: cur + ' (직접 입력)' });
    return list;
  }
  function renderModelOptions() {
    if (!el.modelSelect) return;
    var opts = modelOptions();
    el.modelSelect.innerHTML = opts.map(function (o) {
      return '<option value="' + esc(o.id) + '">' + esc(o.label) + '</option>';
    }).join('') + '<option value="__custom">직접 입력…</option>';
  }
  function syncModelUi() {
    var sel = el.modelSelect;
    renderModelOptions();
    var known = modelOptions().map(function (o) { return o.id; });
    if (known.indexOf(S.modelSel) < 0) {
      sel.value = '__custom';
      el.modelCustom.hidden = false;
      el.modelCustom.value = S.modelCustomVal || (S.modelSel !== '__custom' ? S.modelSel : '');
    } else {
      sel.value = S.modelSel;
      el.modelCustom.hidden = true;
      el.modelCustom.value = S.modelCustomVal;
    }
  }
  function updateApiUi() {
    var has = !!S.apiKey;
    el.apiDot.classList.toggle('on', has);
    var m = currentModel() || MODEL_DEFAULT;
    el.keyState.textContent = has ? ('저장됨 · ' + maskKey(S.apiKey) + ' · ' + m) : '저장된 키 없음';
    el.keyState.classList.toggle('on', has);
    el.outEmptyDesc.textContent = has
      ? '원문을 붙여넣고 [재작성]을 누르면 오토(10종 통합)에서는 10종 원칙을 종합해 다시 써 이 칸에 넣습니다. 직접 고쳐 써도 됩니다.'
      : '키 없이도 왼쪽 원문을 규칙 체크로 다듬고, 이 칸에 직접 고쳐 쓸 수 있습니다. Google Gemini API 키를 넣으면 10종 원칙을 종합해 통째로 다시 써 줍니다.';
    el.btnEmptyKey.hidden = has;
    updateThreePartyNote();
  }
  function updateThreePartyNote() { /* 상태 표시는 renderThreeParty에서 처리 */ }
  function openApiModal() {
    el.apiModal.hidden = false;
    if (el.apiTestResult) { el.apiTestResult.hidden = true; el.apiTestResult.textContent = ''; }
    el.apiKeyInput.value = S.apiKey || '';
    el.apiKeyInput.type = 'password';
    el.btnKeyEye.textContent = '보기';
    el.btnKeyEye.setAttribute('aria-pressed', 'false');
    syncModelUi();
    updateApiUi();
    setTimeout(function () { try { el.apiKeyInput.focus(); } catch (e) {} }, 30);
  }
  function closeApiModal() {
    el.apiModal.hidden = true;
    /* 키 칸에 입력만 하고 저장하지 않은 값은 남기지 않는다 */
    el.apiKeyInput.value = '';
    el.apiKeyInput.type = 'password';
    el.btnKeyEye.textContent = '보기';
  }

  /* ---------- Gemini API ---------- */
  function AppError(title, detail, code) { this.name = 'AppError'; this.title = title; this.detail = detail; this.code = code; this.message = title; }
  AppError.prototype = Object.create(Error.prototype);

  function apiErrorReasons(data) {
    var err = (data && data.error) || {};
    var d = Array.isArray(err.details) ? err.details : [];
    var out = [];
    d.forEach(function (x) {
      if (x && x.reason) out.push(String(x.reason));
    });
    if (err.status && out.indexOf(String(err.status)) < 0 && String(err.status) !== 'INVALID_ARGUMENT') out.push(String(err.status));
    return out;
  }
  function apiErrorRaw(data) {
    var err = (data && data.error) || {};
    var parts = [];
    if (err.code) parts.push('HTTP ' + err.code);
    if (err.status) parts.push(String(err.status));
    var rs = apiErrorReasons(data);
    if (rs.length) parts.push(rs.join(', '));
    if (err.message) parts.push(String(err.message));
    return parts.join(' · ').slice(0, 500);
  }
  function isKeyFormatError(status, data, low) {
    var rs = apiErrorReasons(data).join(' ').toLowerCase();
    return status === 400 && (low.indexOf('api_key_invalid') >= 0 || low.indexOf('api key not valid') >= 0 || low.indexOf('api key expired') >= 0 || rs.indexOf('api_key_invalid') >= 0)
      || status === 401 && (low.indexOf('access_token_type_unsupported') >= 0 || low.indexOf('access token') >= 0 || rs.indexOf('access_token_type_unsupported') >= 0);
  }

  function mapHttpError(status, data, model) {
    var err = (data && data.error) || {};
    var msg = String(err.message || '');
    var st = String(err.status || '');
    var reasons = apiErrorReasons(data);
    var code = apiErrorRaw(data) || ((status + ' ' + st).trim() + (msg ? ' · ' + msg.slice(0, 300) : ''));
    var low = msg.toLowerCase();
    var title, detail;
    if (isKeyFormatError(status, data, low)) {
      title = 'API 키 인증 형식이 맞지 않습니다.';
      detail = '키가 잘렸거나 전체가 아닐 수 있습니다. Google AI Studio에서 [API 키 복사]로 신형 AQ.…(또는 AIza…) 키 전체를 다시 복사해 붙여넣어 주세요. 키는 x-goog-api-key 헤더로만 보냅니다(Authorization: Bearer 방식이 아닙니다).';
    } else if (status === 400) {
      title = '요청 형식이 올바르지 않아 거절됐습니다.';
      detail = '모델을 ' + MODEL_DEFAULT + '(으)로 바꿔 다시 시도해 보세요. 아래 자세히에 Google이 보낸 원문이 있습니다.';
    } else if (status === 401) {
      title = 'API 키 인증에 실패했습니다.';
      detail = '키를 다시 확인해 주세요. 해결되지 않으면 Google AI Studio에서 새 키를 만들어 주세요.';
    } else if (status === 403) {
      title = '이 키로는 요청할 수 없습니다.';
      detail = '키가 사용 중지되었거나 선택한 모델을 쓸 권한이 없습니다. Google AI Studio에서 키 상태를 확인하거나 새 키를 만들어 주세요.';
    } else if (status === 404) {
      title = '선택한 모델을 찾을 수 없습니다.';
      detail = "'" + model + "'은(는) Google AI Studio에서 더 이상 제공되지 않거나 이름이 다릅니다. 모델을 " + MODEL_DEFAULT + "로 바꾸거나 [연결 테스트 · 모델 목록 불러오기]를 눌러 지금 쓸 수 있는 모델을 채워 주세요.";
    } else if (status === 429) {
      title = '무료 사용 한도를 넘었습니다.';
      detail = '대기 시간 안내가 있으면 그 뒤 다시 시도하거나 다른 모델(예: ' + MODEL_DEFAULT + ')을 골라 주세요.';
    } else if (status >= 500) {
      title = 'Google 서버가 잠시 바쁩니다.';
      detail = '잠시 후 다시 시도해 주세요. 같은 문제가 이어지면 모델을 ' + MODEL_DEFAULT + '(으)로 바꿔 보세요.';
    } else {
      title = '요청을 처리하지 못했습니다 (HTTP ' + status + ').';
      detail = '잠시 후 다시 시도하고, 이어지면 [연결 테스트 · 모델 목록 불러오기]로 키와 모델을 확인해 주세요.';
    }
    var e = new AppError(title, detail, code);
    e.httpStatus = status;
    e.apiMessage = msg;
    e.apiReasons = reasons;
    return e;
  }

  function callGemini(model, key, body) {
    var url = API_HOST + '/models/' + encodeURIComponent(model) + ':generateContent';
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 90000);
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': normKey(key) },
      body: JSON.stringify(body),
      signal: ctl.signal
    }).then(function (res) {
      clearTimeout(timer);
      return res.json().catch(function () { return null; }).then(function (data) {
        if (!res.ok) throw mapHttpError(res.status, data, model);
        return data;
      });
    }, function (e) {
      clearTimeout(timer);
      if (e && e.name === 'AbortError') throw new AppError('응답이 오래 걸려 멈췄습니다.', '90초 안에 답이 오지 않았습니다. 잠시 후 다시 시도하거나 더 빠른 모델(' + MODEL_DEFAULT + ')을 골라 주세요.', 'timeout');
      throw new AppError('Google 서버에 연결하지 못했습니다.', '인터넷 연결을 확인하고, 광고 차단기나 방화벽이 이 페이지를 막고 있다면 잠시 꺼 주세요. (generativelanguage.googleapis.com)', 'network');
    });
  }
  /* [연결 테스트 · 모델 목록 불러오기] — GET /v1beta/models (x-goog-api-key) */
  function listGeminiModels(key) {
    var k = normKey(key);
    if (!k) return Promise.resolve({ ok: false, status: 0, message: 'API 미연결 — 저장된 키가 없습니다.', reasons: [], models: [] });
    var all = [];
    var first = null;
    function page(token) {
      var url = API_HOST + '/models?pageSize=1000' + (token ? '&pageToken=' + encodeURIComponent(token) : '');
      return fetch(url, { method: 'GET', headers: { 'x-goog-api-key': k } }).then(function (res) {
        return res.json().catch(function () { return null; }).then(function (data) {
          if (!res.ok) {
            var info = { ok: false, status: res.status, message: apiErrorRaw(data) || ('HTTP ' + res.status), reasons: apiErrorReasons(data), models: [] };
            if (isKeyFormatError(res.status, data, String(((data || {}).error || {}).message || '').toLowerCase())) {
              info.hint = '키가 잘렸거나 전체가 아닙니다. Google AI Studio에서 신형 AQ.… 키 전체를 다시 복사해 붙여넣어 주세요. (x-goog-api-key 헤더로 전송)'; 
            }
            return info;
          }
          if (!first) first = res.status;
          var arr = (data && data.models) || [];
          arr.forEach(function (m) {
            var methods = m.supportedGenerationMethods || m.supportedActions || [];
            if (methods.indexOf('generateContent') < 0) return;
            var id = String(m.name || '').replace(/^models\//, '');
            if (!id) return;
            if (/tts|image|embedding|embed|live|transcribe|audio|vision|computer-use|native-audio|learnlm|aqa/i.test(id)) return;
            all.push(id);
          });
          var nt = data && data.nextPageToken;
          if (nt && all.length < 400) return page(nt);
          return { ok: true, status: first, message: '', reasons: [], models: all };
        });
      }).catch(function (e) {
        return { ok: false, status: 0, message: 'Google 서버에 연결하지 못했습니다. (' + String((e && e.message) || e) + ')', reasons: [], models: [] };
      });
    }
    return page('');
  }
  function generate(model, key, body) {
    return callGemini(model, key, body).catch(function (err) {
      if (err && err.httpStatus === 400 && body.generationConfig && body.generationConfig.thinkingConfig) {
        var b2 = JSON.parse(JSON.stringify(body));
        delete b2.generationConfig.thinkingConfig;
        return callGemini(model, key, b2);
      }
      throw err;
    });
  }
  function readCandidateText(data) {
    var pf = data && data.promptFeedback;
    if (pf && pf.blockReason) {
      throw new AppError('이 원문은 Google의 안전 정책으로 처리되지 않았습니다.', '다른 표현으로 고치거나 원문을 다듬어 다시 시도해 주세요.', 'block: ' + pf.blockReason);
    }
    var cand = data && data.candidates && data.candidates[0];
    if (!cand) throw new AppError('Google이 빈 응답을 보냈습니다.', '잠시 후 다시 시도해 주세요.', 'no-candidate');
    var parts = (cand.content && cand.content.parts) || [];
    var text = parts.filter(function (p) { return p && !p.thought && typeof p.text === 'string'; }).map(function (p) { return p.text; }).join('').trim();
    var fr = cand.finishReason || '';
    if (!text && (fr === 'SAFETY' || fr === 'PROHIBITED_CONTENT' || fr === 'BLOCKLIST')) {
      throw new AppError('이 원문은 Google의 안전 정책으로 처리되지 않았습니다.', '다른 표현으로 고치거나 원문을 다듬어 다시 시도해 주세요.', 'block: ' + fr);
    }
    if (!text) throw new AppError('Google이 빈 응답을 보냈습니다.', '원문이 너무 길거나 잠시 문제가 생겼을 수 있습니다. 잠시 후 다시 시도해 주세요.', 'empty');
    return { text: text, finishReason: fr };
  }

  var SCHEMA = {
    type: 'OBJECT',
    properties: {
      rewritten: { type: 'STRING' },
      applied_frameworks: { type: 'ARRAY', items: { type: 'STRING' } },
      why_applied: { type: 'STRING' },
      selected_framework: { type: 'STRING' },
      framework_name: { type: 'STRING' },
      reason: { type: 'STRING' },
      changes: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: { before: { type: 'STRING' }, after: { type: 'STRING' }, step_tag: { type: 'STRING' }, reason: { type: 'STRING' } },
          required: ['before', 'after', 'step_tag', 'reason']
        }
      },
      missing_info: { type: 'ARRAY', items: { type: 'STRING' } },
      why_it_works: { type: 'STRING' },
      lesson: { type: 'STRING' },
      recurring_habits: { type: 'ARRAY', items: { type: 'STRING' } }
    },
    required: ['rewritten', 'applied_frameworks', 'why_applied', 'selected_framework', 'framework_name', 'reason', 'changes', 'missing_info', 'why_it_works', 'lesson', 'recurring_habits'],
    propertyOrdering: ['rewritten', 'applied_frameworks', 'why_applied', 'selected_framework', 'framework_name', 'reason', 'changes', 'missing_info', 'why_it_works', 'lesson', 'recurring_habits']
  };

  function numberedSteps(fw) { return fw.steps.map(function (s, i) { return CIRCLE[i] + ' ' + s; }).join(' '); }
  function buildSystemPrompt(cands, pickMode) {
    var single = cands.length === 1;
    var L = [];
    var ch = null;
    if (single) {
      var fw = cands[0];
      L.push('당신은 한국어 글쓰기 코치다. 아래 글쓰기 프레임워크의 단계를 충실히 따라, 원문을 한국어로 통째로 다시 쓴다.');
      L.push('');
      L.push('[선택한 프레임워크 — 수동 고정]');
      L.push(fw.no + ' ' + fw.name + ' — 적합: ' + fw.fit);
      L.push('- 한 줄 핵심: ' + fw.core);
      L.push('- 단계: ' + numberedSteps(fw));
      L.push('- 참고 Before: ' + fw.before.replace(/\n/g, ' / '));
      L.push('- 참고 After: ' + fw.after.replace(/\n/g, ' / '));
    } else {
      var G = WC.INTEGRATED_GUIDE || {};
      ch = (G.channels && (pickMode === 'blog' || pickMode === 'sns')) ? G.channels[pickMode] : null;
      L.push('당신은 한국어 글쓰기 코치다. 아래 10종 글쓰기 프레임워크 전체의 핵심 원칙을 종합해 원문을 한국어로 통째로 다시 쓴다.');
      L.push('어느 하나의 프레임워크에 가두지 말고, 글의 목적·문맥에 가장 잘 맞는 원칙들을 10종 전체에서 골라 종합적으로 섞어 적용하라.');
      L.push('');
      L.push('[10종 프레임워크 전체 — 핵심 원칙]');
      FWS.forEach(function (f) {
        L.push('- ' + f.no + ' ' + f.name + ' — 적합: ' + f.fit + ' · 핵심: ' + f.core + ' · 단계: ' + numberedSteps(f));
      });
      if (G.pillars) {
        L.push('');
        L.push('[10종 통합 4대 원칙]');
        G.pillars.forEach(function (p) {
          L.push(p.no + ' ' + p.title + ' (' + p.sources.join(' · ') + ') — ' + p.core + ' / ' + p.steps.join(' · '));
        });
      }
      if (ch) {
        L.push('');
        L.push('[채널 가중치 — ' + ch.label + ']');
        ch.weights.forEach(function (w) { L.push('- ' + w.name + ': ' + w.text); });
      }
    }
    L.push('');
    L.push('[공통 원칙]');
    if (single) {
      L.push('1. 선택한 프레임워크의 4단계를 글 전체에 반영해 다시 쓴다.');
    } else {
      L.push('1. 10종 프레임워크 전체의 핵심 원칙 중 이 글의 목적·문맥에 가장 잘 맞는 것을 골라 종합적으로 반영한다. 한 프레임워크의 단계만 기계적으로 따르지 않는다.' + (ch ? ' 채널 가중치(' + ch.weights.map(function (w) { return w.name; }).join('·') + ')를 우선 고려한다.' : ''));
    }
    L.push('2. 원문 작성자의 고유한 어투와 핵심 의도를 유지한다. 원문의 주장과 정보 범위를 넘지 않는다. 종결 어투(해요체·하십시오체·평어)를 임의로 바꾸지 않는다.');
    L.push('3. 원문에 없는 사실·수치·기간·이름·사례·혜택·성과를 절대 지어내지 않는다. 원문에 없는 숫자를 새로 넣지 않는다. 원문에 없는 정보가 필요해 보이면 본문에 지어내지 말고 2단계의 missing_info에만 적는다.');
    L.push('4. 약한 문장, 불필요한 복잡성, 기계적인 표현(상투어·이중 피동·군더더기)을 없앤다.');
    L.push('5. 과장·미사여구 없이 담백한 실무자 톤으로 쓴다.');
    L.push('6. 설명·인사말·머리표·코드 블록 없이 수정본 본문만 출력한다.');
    L.push('7. 원문 분량의 1.3배를 넘겨 임의로 늘리지 않는다.');
    if (single) {
      L.push('8. 2단계 JSON의 applied_frameworks에는 ["' + cands[0].num + ' ' + (cands[0].short || cands[0].name) + '"], why_applied에는 "수동 고정", selected_framework에는 "' + cands[0].num + '", framework_name에는 "' + cands[0].name + '", reason에는 "수동 고정"을 적는다.');
    } else {
      L.push('8. 2단계 JSON의 applied_frameworks에는 실제로 반영한 원칙의 출처 프레임워크를 2~4개("06 피라미드" 형식, 예: ["06 피라미드", "02 오길비", "11 AIDA"]), why_applied에는 왜 그 원칙들을 골랐는지 한 줄, selected_framework에는 가장 중심이 된 프레임워크 번호 2자리(예: "06"), framework_name에는 그 이름, reason에는 적용 이유 한 줄을 적는다.');
    }
    return L.join('\n');
  }
  function stage1Body(cands, original, model, pickMode) {
    var g = { maxOutputTokens: 8192 };
    if (/^gemini-2\./i.test(model)) g.thinkingConfig = { thinkingBudget: 0 };
    var ask = cands.length === 1
      ? "위 원문을 '" + cands[0].no + ' ' + cands[0].name + "' 프레임워크에 맞게 전체를 다시 써 주세요. 수정본 본문만 출력하세요."
      : '위 원문을 10종 프레임워크 전체의 핵심 원칙을 종합해(어느 하나에 가두지 말고 글 문맥에 가장 잘 맞는 원칙들을 골라 섞어) 전체를 다시 써 주세요. 수정본 본문만 출력하세요.' +
        (pickMode === 'blog' ? ' (블로그 포스팅 가중치 적용)' : pickMode === 'sns' ? ' (SNS 가중치 적용)' : '');
    return {
      systemInstruction: { parts: [{ text: buildSystemPrompt(cands, pickMode) }] },
      contents: [{ role: 'user', parts: [{ text: '[원문]\n' + original + '\n\n' + ask }] }],
      generationConfig: g
    };
  }
  function stage2Body(cands, original, draft, model, pickMode) {
    var habits = habitCounts().slice(0, 8).map(function (h) { return '- ' + h[0] + ' (' + h[1] + '회)'; });
    var memo = (S.memo || '').trim();
    var single = cands.length === 1;
    var sys = buildSystemPrompt(cands, pickMode) + '\n\n' + [
      '[2단계 — 코칭 JSON]',
      '지금은 2단계다. 원문과 1차 수정본을 비교해 아래 키를 가진 JSON 객체 하나만 출력한다(마크다운 코드 블록·설명 금지).',
      '- rewritten: string — 최종 수정본 전문. 1차 수정본을 그대로 쓰거나 표현만 다듬는다. 내용·구조를 새로 바꾸지 않는다.',
      '- applied_frameworks: array of string — ' + (single ? '["' + cands[0].num + ' ' + (cands[0].short || cands[0].name) + '"] 고정.' : '실제로 반영한 원칙의 출처 프레임워크 2~4개("06 피라미드" 형식, 예: ["06 피라미드", "02 오길비", "11 AIDA"]).'),
      '- why_applied: string — ' + (single ? '"수동 고정" 고정.' : '그 원칙들을 골라 섞어 적용한 이유 한 줄.'),
      '- selected_framework: string — ' + (single ? '프레임워크 번호 "' + cands[0].num + '" 고정.' : '가장 중심이 된 프레임워크 번호 2자리(예: "06").'),
      '- framework_name: string — ' + (single ? '"' + cands[0].name + '" 고정.' : '그 프레임워크 이름(예: "피라미드 원칙").'),
      '- reason: string — ' + (single ? '"수동 고정" 고정.' : '10종 통합 관점에서 그 원칙들을 적용한 이유 한 줄.'),
      '- changes: array(최대 6개). 각 항목은 {before, after, step_tag, reason}. before는 원문에 실제로 있던 표현, after는 최종 수정본에 실제로 있는 표현, step_tag는 적용한 원칙·단계(예: "① 도입 훅", "③ 마무리 행동", "④ 문장 다듬기"), reason은 바꾼 이유 한 문장. reason이 비는 항목은 넣지 않는다.',
      '- missing_info: array of string — 원문에 없어서 지어내면 안 되는 정보(수치·날짜·마감·사례 등). 본문에 지어내지 말고 여기에만 적는다. 없으면 빈 배열.',
      '- why_it_works: string — 적용한 10종 원칙 관점에서 왜 효과가 있는지 2~3문장.',
      '- lesson: string — 다음 글에 바로 적용할 배울 점 1~2문장.',
      '- recurring_habits: array of string — 이번 글에서 보인 반복되는 약점·습관 후보 1~3개(짧은 구, 단정하지 말 것). 없으면 빈 배열.',
      'rewritten에도 원문에 없는 사실·수치를 넣지 않는다.'
    ].join('\n');
    var content = [
      '[원문]', original, '',
      '[1차 수정본]', draft, '',
      '[지금까지 관찰된 반복 습관]', habits.length ? habits.join('\n') : '- (아직 없음)', '',
      '[사용자 약점 메모]', memo || '(없음)', '',
      '위 원문과 1차 수정본을 비교해 JSON으로 답하세요.'
    ].join('\n');
    var g = { responseMimeType: 'application/json', responseSchema: SCHEMA, maxOutputTokens: 8192 };
    if (/^gemini-2\./i.test(model)) g.thinkingConfig = { thinkingBudget: 0 };
    return {
      systemInstruction: { parts: [{ text: sys }] },
      contents: [{ role: 'user', parts: [{ text: content }] }],
      generationConfig: g
    };
  }
  function normStr(v) { return typeof v === 'string' ? v.trim() : ''; }
  function normFeedback(o) {
    if (!o || typeof o !== 'object') return null;
    var rewritten = normStr(o.rewritten);
    if (!rewritten) return null;
    var changes = Array.isArray(o.changes) ? o.changes.filter(function (c) { return c && typeof c === 'object'; }).map(function (c) {
      return { before: normStr(c.before), after: normStr(c.after), step_tag: normStr(c.step_tag), reason: normStr(c.reason) };
    }).filter(function (c) { return (c.before || c.after) && c.reason; }).slice(0, 6) : [];
    var habits = Array.isArray(o.recurring_habits) ? o.recurring_habits.map(normStr).filter(Boolean).slice(0, 3) : [];
    var missing = Array.isArray(o.missing_info) ? o.missing_info.map(normStr).filter(Boolean).slice(0, 5) : [];
    var applied = Array.isArray(o.applied_frameworks) ? o.applied_frameworks.map(normStr).filter(Boolean).slice(0, 4) : [];
    return {
      rewritten: rewritten,
      applied_frameworks: applied,
      why_applied: normStr(o.why_applied),
      selected_framework: normStr(o.selected_framework),
      framework_name: normStr(o.framework_name),
      reason: normStr(o.reason),
      changes: changes,
      missing_info: missing,
      why_it_works: normStr(o.why_it_works),
      lesson: normStr(o.lesson),
      recurring_habits: habits
    };
  }
  function parseFeedback(text) {
    if (!text) return null;
    var t = String(text).trim();
    var tries = [t];
    var m = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (m) tries.push(m[1].trim());
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) tries.push(t.slice(a, b + 1));
    for (var i = 0; i < tries.length; i++) {
      try { var fb = normFeedback(JSON.parse(tries[i])); if (fb) return fb; } catch (e) {}
    }
    return null;
  }

  /* 2차 rewritten이 1차 수정본과 크게 다른지 검사 (글자 2-gram 유사도) */
  function bigramSim(a, b) {
    function grams(x) {
      x = String(x || '').replace(/\s+/g, '');
      var m = {}, i, g;
      for (i = 0; i < x.length - 1; i++) { g = x.slice(i, i + 2); m[g] = (m[g] || 0) + 1; }
      return m;
    }
    var ga = grams(a), gb = grams(b), keys = {}, k, inter = 0, uni = 0;
    Object.keys(ga).forEach(function (x) { keys[x] = 1; });
    Object.keys(gb).forEach(function (x) { keys[x] = 1; });
    for (k in keys) { var x = ga[k] || 0, y = gb[k] || 0; inter += Math.min(x, y); uni += Math.max(x, y); }
    return uni ? inter / uni : 0;
  }
  /* 원문에 없던 숫자가 수정본에 생겼는지 (목록 번호 "1." "2."는 제외) */
  function numbersOf(str) {
    var t = String(str || '').replace(/(^|\n)\s*(?:\d+[.)]|[①-⑩])\s+/g, '$1 ');
    return (t.match(/\d+(?:[.,]\d+)*/g) || []).map(function (x) { return x.replace(/,/g, ''); });
  }
  function newNumbers(original, revised) {
    var o = {}, seen = {}, out = [];
    numbersOf(original).forEach(function (n) { o[n] = 1; });
    numbersOf(revised).forEach(function (n) { if (!o[n] && !seen[n]) { seen[n] = 1; out.push(n); } });
    return out.slice(0, 6);
  }

  function candidatesForPick() {
    if (S.pickMode === 'manual') return FW[S.fw] ? [FW[S.fw]] : [];
    return FWS.slice();
  }
  function matchFramework(num, name) {
    var n = String(num == null ? '' : num).trim();
    var nm = String(name == null ? '' : name).trim();
    var hit = null;
    if (n) hit = FWS.filter(function (f) { return f.num === n || f.no === n || f.id === n || f.no.indexOf(n) === 0; })[0];
    if (!hit && nm) hit = FWS.filter(function (f) { return nm.indexOf(f.name) >= 0 || nm.indexOf(f.short) >= 0 || f.name.indexOf(nm) >= 0; })[0];
    return hit || null;
  }

  function rewrite() {
    if (S.busy) return;
    var original = el.input.value.trim();
    if (!original) { toast('먼저 왼쪽 원문 칸에 글을 붙여넣어 주세요.'); setMode('edit'); el.input.focus(); return; }
    var key = S.apiKey;
    if (!key) {
      openApiModal();
      setStatus('error', 'API 미연결 — 먼저 API 키를 넣어 주세요.', 'Google AI Studio에서 무료로 발급받은 키를 붙여넣고 [저장]을 누른 뒤 다시 눌러 주세요. 키가 이미 있다면 [연결 테스트 · 모델 목록 불러오기]로 연결 상태를 확인하세요.');
      return;
    }
    var model = currentModel();
    if (!model) { toast('모델 이름을 입력해 주세요.'); openApiModal(); return; }
    var cands = candidatesForPick();
    var single = S.pickMode === 'manual';
    var fw = single ? FW[S.fw] : null;
    var guideTitle = single ? (fw.no + ' ' + fw.name) : integratedTitle();
    var curMode = S.pickMode;
    var runId = single ? fw.id : 'integrated';
    S.busy = true;
    el.btnRewrite.disabled = true;
    el.btnRewrite.textContent = '재작성 중…';
    setStatus('busy', '1/2 · ' + (single ? fw.no + ' ' + fw.name + ' 프레임워크로 다시 쓰는 중…' : '10종 통합 원칙으로 다시 쓰는 중…'), 'Google Gemini에 보내고 있습니다.');
    var draft = '';
    generate(model, key, stage1Body(cands, original, model, curMode)).then(function (d1) {
      var r1 = readCandidateText(d1);
      draft = r1.text;
      if (r1.finishReason === 'MAX_TOKENS') toast('응답이 길어 일부가 잘렸습니다. 원문을 나눠 시도해 보세요.');
      setStatus('busy', '2/2 · 적용 원칙과 바꾼 내용·배울 점을 정리하는 중…', '');
      return generate(model, key, stage2Body(cands, original, draft, model, curMode)).then(function (d2) {
        var r2 = readCandidateText(d2);
        return { fb: parseFeedback(r2.text) };
      }, function (e2) {
        return { fb: null, stage2Error: e2 };
      });
    }).then(function (res2) {
      var fb = res2.fb;
      var rewritten = draft;
      var fallbackNote = '';
      var note = '';
      var runApplied = [];
      var runWhy = '';
      if (fb) {
        /* 2차 rewritten이 1차 수정본과 크게 다르면(글자 2-gram 유사도 0.30 미만) 1차를 최종본으로 유지 — 뮤대리·지과장 불일치 지적 반영 */
        if (fb.rewritten && bigramSim(draft, fb.rewritten) >= 0.30) rewritten = fb.rewritten;
        else if (fb.rewritten && fb.rewritten.replace(/\s+/g, '') !== draft.replace(/\s+/g, '')) note = '2차 rewritten이 1차 수정본과 크게 달라 1차 수정본을 최종본으로 유지했습니다.';
        fb.rewritten = rewritten;
        if (!single) {
          runApplied = normalizeApplied(fb.applied_frameworks);
          if (!runApplied.length && fb.framework_name) runApplied = normalizeApplied([fb.framework_name]);
          runWhy = fb.why_applied || fb.reason || '';
          fb.applied_frameworks = runApplied;
          fb.why_applied = runWhy;
          if (curMode === S.pickMode) {
            S.apiApplied = (runApplied.length || runWhy) ? { frames: runApplied, why: runWhy } : null;
            updateFwUi();
            renderStepsPane();
          }
        } else {
          S.apiApplied = null;
        }
      } else {
        fallbackNote = res2.stage2Error
          ? ('2차 코칭 정리는 실패했습니다(' + (res2.stage2Error.title || '오류') + '). 1차 수정본은 그대로 표시합니다 — 코치 피드백을 보려면 다시 시도해 주세요.')
          : '코칭 설명 형식이 맞지 않아 1차 수정본만 표시했습니다. 다시 시도해 보면 코칭이 함께 나옵니다.';
        if (!single && S.apiApplied) { runApplied = S.apiApplied.frames; runWhy = S.apiApplied.why; }
      }
      el.output.value = rewritten;
      el.outEmpty.hidden = true;
      S.outDismissed = true;
      S.lastRun = { at: Date.now(), fwId: runId, fwName: guideTitle, pickMode: curMode, model: model, original: original, rewritten: rewritten, feedback: fb || null, applied: single ? [] : runApplied, whyApplied: single ? '' : runWhy, newNums: newNumbers(original, rewritten), note: note };
      el.outOrigin.textContent = 'AI 재작성 · ' + model + ' · ' + fmtTime(S.lastRun.at);
      clearStatus();
      updateCounts();
      renderDiff();
      renderCoach(fb || null, fallbackNote);
      setTab(fb ? 'coach' : 'diff');
      setOpen(true);
      if (!fb) setStatus('error', '수정본은 채웠지만 코치 피드백은 나오지 않았습니다.', fallbackNote, '');
      toast('수정본을 채웠습니다 — 오른쪽 칸에서 바로 고쳐 쓸 수 있습니다.');
    }).catch(function (err) {
      if (draft) {
        el.output.value = draft;
        el.outEmpty.hidden = true;
        S.outDismissed = true;
        S.lastRun = { at: Date.now(), fwId: runId, fwName: guideTitle, pickMode: curMode, model: model, original: original, rewritten: draft, feedback: null, applied: single ? [] : (S.apiApplied ? S.apiApplied.frames : []), whyApplied: single ? '' : (S.apiApplied ? S.apiApplied.why : ''), newNums: newNumbers(original, draft), note: '' };
        el.outOrigin.textContent = 'AI 재작성(1차) · ' + model;
        updateCounts(); renderDiff();
      }
      if (err && err.title) setStatus('error', (err.httpStatus ? ('API 호출 오류 [' + err.httpStatus + '] ') : '') + err.title, err.detail, err.code);
      else setStatus('error', '요청을 끝내지 못했습니다.', String((err && err.message) || err), 'unknown');
    }).then(function () {
      S.busy = false;
      el.btnRewrite.disabled = false;
      el.btnRewrite.textContent = '재작성';
    });
  }

  /* ---------- 테마 ---------- */
  function applyTheme(theme) {
    var t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    el.themeBtn.textContent = t === 'dark' ? '라이트' : '다크';
    el.themeBtn.setAttribute('aria-label', t === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
    store.set(K.theme, t);
  }

  /* ---------- 샘플 ---------- */
  var SAMPLE = '안녕하세요. 이번에 저희 팀에서 새로 준비한 온라인 강의 오픈과 관련하여 안내드리고자 합니다. 많은 공들였습니다. 강의는 다양한 분야의 전반적인 내용을 다루고 있으며, 초보자도 쉽게 따라할 수 있을 것으로 생각됩니다. 그리고 이번 강의는 현장에서 바로 활용할 수 있는 실습 예제와 함께 수강생 개개인의 수준에 맞추어 진행 상황을 꼼꼼하게 확인해 드리는 맞춤형 피드백까지 모두 포함되어 있어서 처음 시작하시는 분들도 부담 없이 끝까지 수강하실 수 있도록 준비하였습니다. 수강 신청은 아래 링크에서 가능하며, 기간 내에 신청해 주시면 감사하겠습니다.';

  function loadSample() {
    el.input.value = SAMPLE;
    S.apiApplied = null;
    updateFwUi();
    setMode('edit');
    runCheck();
    updateCounts();
    renderDiff();
    el.input.focus();
    toast('샘플 원문을 넣었습니다. [무료 규칙 체크]를 누르면 표시가 나타납니다.');
  }

  /* ---------- 이벤트 ---------- */
  var tIn = null;
  function bind() {
    el.input.addEventListener('input', function () {
      updateCounts();
      if (S.apiApplied) { S.apiApplied = null; updateFwUi(); }
      clearTimeout(tIn);
      tIn = setTimeout(function () { runCheck(); }, 300);
      renderDiffSoon();
    });
    el.input.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); if (el.input.value.trim()) runCheck({ switchView: true, toast: true }); }
    });
    el.output.addEventListener('input', function () {
      var has = !!el.output.value.trim();
      if (has) {
        el.outEmpty.hidden = true; S.outDismissed = true;
        var org = el.outOrigin.textContent || '';
        if (!org || org === '아직 수정본 없음') el.outOrigin.textContent = '직접 편집';
      } else { el.outEmpty.hidden = false; el.outOrigin.textContent = '아직 수정본 없음'; }
      updateCounts();
      renderDiffSoon();
    });
    el.btnSample.addEventListener('click', loadSample);
    el.btnCheck.addEventListener('click', function () {
      if (!el.input.value.trim()) { toast('먼저 원문을 붙여넣어 주세요.'); setMode('edit'); el.input.focus(); return; }
      runCheck({ switchView: true, toast: true });
    });
    el.modeEdit.addEventListener('click', function () { setMode('edit'); });
    el.modeMarks.addEventListener('click', function () { setMode('marks'); });
    el.markView.addEventListener('click', function (e) {
      var m = e.target.closest ? e.target.closest('.mk') : null;
      if (m) showTip(Number(m.getAttribute('data-mi')));
    });
    el.markView.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var m = e.target.closest ? e.target.closest('.mk') : null;
      if (m) { e.preventDefault(); showTip(Number(m.getAttribute('data-mi'))); }
    });
    el.btnRewrite.addEventListener('click', rewrite);
    el.btnSave.addEventListener('click', saveHistory);
    el.btnCopy.addEventListener('click', function () {
      var t = el.output.value;
      if (!t.trim()) { toast('복사할 수정본이 없습니다.'); return; }
      var done = function () { toast('수정본을 복사했습니다.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(done, function () { el.output.select(); try { document.execCommand('copy'); done(); } catch (e) {} });
      } else { el.output.select(); try { document.execCommand('copy'); done(); } catch (e) {} }
    });
    el.btnEmptyKey.addEventListener('click', openApiModal);
    el.btnEmptyType.addEventListener('click', function () { el.outEmpty.hidden = true; S.outDismissed = true; el.output.focus(); });
    el.btnApiKey.addEventListener('click', openApiModal);
    el.apiClose.addEventListener('click', closeApiModal);
    el.apiModal.addEventListener('click', function (e) { if (e.target === el.apiModal) closeApiModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !el.apiModal.hidden) closeApiModal(); });

    el.btnKeyEye.addEventListener('click', function () {
      var show = el.apiKeyInput.type === 'password';
      el.apiKeyInput.type = show ? 'text' : 'password';
      el.btnKeyEye.textContent = show ? '숨기기' : '보기';
      el.btnKeyEye.setAttribute('aria-pressed', show ? 'true' : 'false');
    });
    el.btnKeySave.addEventListener('click', function () {
      var v = normKey(el.apiKeyInput.value);
      if (!v) { toast('API 키를 입력해 주세요.'); el.apiKeyInput.focus(); return; }
      S.apiKey = v; store.set(K.key, v); updateApiUi();
      el.apiKeyInput.value = '';
      el.apiKeyInput.type = 'password';
      el.btnKeyEye.textContent = '보기'; el.btnKeyEye.setAttribute('aria-pressed', 'false');
      toast('API 키를 이 브라우저에만 저장했습니다.');
    });
    el.btnKeyDelete.addEventListener('click', function () {
      S.apiKey = ''; store.del(K.key); el.apiKeyInput.value = ''; updateApiUi();
      toast('저장된 API 키를 삭제했습니다.');
    });
    if (el.btnApiTest) el.btnApiTest.addEventListener('click', function () {
      var typed = normKey(el.apiKeyInput.value);
      var key = typed || S.apiKey;
      var box = el.apiTestResult;
      if (!key) {
        if (box) { box.hidden = false; box.textContent = 'API 미연결 — 저장된 키가 없습니다. 위에 Gemini API 키를 붙여넣고 [저장]을 누른 뒤 다시 시도해 주세요.'; }
        return;
      }
      if (typed && typed !== S.apiKey) { S.apiKey = typed; store.set(K.key, typed); updateApiUi(); }
      if (box) { box.hidden = false; box.textContent = '연결 테스트 중… GET /v1beta/models'; }
      el.btnApiTest.disabled = true;
      listGeminiModels(key).then(function (r) {
        el.btnApiTest.disabled = false;
        if (r.ok) {
          S.modelFetched = r.models.slice();
          var cur = currentModel();
          renderModelOptions();
          if (S.modelFetched.indexOf(cur) >= 0) { S.modelSel = cur; }
          else if (S.modelFetched.indexOf(MODEL_DEFAULT) >= 0) { S.modelSel = MODEL_DEFAULT; S.modelCustomVal = ''; saveModelPrefs(); }
          syncModelUi();
          updateApiUi();
          var names = r.models.slice(0, 40).join('\n');
          if (box) box.textContent = '연결 성공 · HTTP ' + r.status + ' · generateContent 지원 모델 ' + r.models.length + '개\n' + names + (r.models.length > 40 ? '\n… 외 ' + (r.models.length - 40) + '개' : '');
          toast('연결 테스트 성공 — 모델 ' + r.models.length + '개를 불러왔습니다.');
        } else {
          var lines = ['연결 실패 · ' + (r.status ? 'HTTP ' + r.status : '네트워크 오류'), r.message || ''].filter(Boolean);
          if (r.reasons && r.reasons.length) lines.push('reason: ' + r.reasons.join(', '));
          if (r.hint) lines.push(r.hint);
          if (box) box.textContent = lines.join('\n');
          toast('연결 테스트 실패 — 아래 결과를 확인해 주세요.');
        }
      });
    });
    el.modelSelect.addEventListener('change', function () {
      S.modelSel = el.modelSelect.value;
      if (S.modelSel === '__custom') { el.modelCustom.hidden = false; el.modelCustom.focus(); }
      else { el.modelCustom.hidden = true; S.modelCustomVal = el.modelCustom.value; }
      saveModelPrefs(); updateApiUi();
    });
    el.modelCustom.addEventListener('input', function () {
      S.modelCustomVal = el.modelCustom.value; saveModelPrefs(); updateApiUi();
    });

    el.themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });

    el.modeSeg.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.seg-btn') : null;
      if (!b) return;
      var m = b.getAttribute('data-mode');
      if (m === S.pickMode) return;
      S.pickMode = m;
      el.fwPanel.hidden = true; el.btnDirect.setAttribute('aria-expanded', 'false');
      applyPickMode();
      toast(m === 'auto' ? '오토(10종 통합) — 10종 핵심 원칙을 글 문맥에 맞게 종합합니다.' : (m === 'blog' ? '블로그 포스팅 — 10종 통합 원칙에 포스팅 가중치(도입 훅·이야기 흐름·결론 선제시·소제목/목록 가독성)를 엊습니다.' : 'SNS — 10종 통합 원칙에 SNS 가중치(첫 줄 훅·짧은 문장·감정/공감·마무리 행동)를 엊습니다.'));
    });
    if (el.btnBackAuto) el.btnBackAuto.addEventListener('click', function () {
      if (S.pickMode !== 'manual') return;
      S.pickMode = 'auto';
      S.fw = '';
      applyPickMode();
      toast('오토(10종 통합)로 복귀했습니다.');
    });
    el.btnDirect.addEventListener('click', function (e) {
      e.stopPropagation();
      var opening = el.fwPanel.hidden;
      el.fwPanel.hidden = !opening;
      el.btnDirect.setAttribute('aria-expanded', opening ? 'true' : 'false');
      if (opening) renderFwList();
    });
    el.fwList.addEventListener('click', function (e) {
      var it = e.target.closest ? e.target.closest('.fw-item[data-fw]') : null;
      if (!it) return;
      el.fwPanel.hidden = true; el.btnDirect.setAttribute('aria-expanded', 'false');
      selectFw(it.getAttribute('data-fw'), { toast: true });
    });
    document.addEventListener('click', function (e) {
      if (!el.fwPanel.hidden && !el.fwPanel.contains(e.target) && e.target !== el.btnDirect) {
        el.fwPanel.hidden = true; el.btnDirect.setAttribute('aria-expanded', 'false');
      }
    });
    $$('.bottom-tabs button[role="tab"]').forEach(function (b) {
      b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
    });
    el.btnCollapse.addEventListener('click', function () { setOpen(!S.open); });

    el.paneSteps.addEventListener('change', function (e) {
      var cb = e.target.closest ? e.target.closest('input[data-step]') : null;
      if (cb) setStep(activeKey(), Number(cb.getAttribute('data-step')), cb.checked);
    });
    el.paneSteps.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('button') : null;
      if (!t) return;
      if (t.id === 'btnStepsReset') {
        var n = activeCount();
        S.checks[activeKey()] = Array.apply(null, Array(n)).map(function () { return false; });
        store.set(K.checks, S.checks); renderStepsPane();
        toast('단계 체크를 지웠습니다.');
      } else if (t.id === 'btnUseBefore') {
        if (S.pickMode !== 'manual' || !FW[S.fw]) return;
        el.input.value = FW[S.fw].before; setMode('edit'); runCheck(); updateCounts(); renderDiff(); el.input.focus();
        toast('Before 문장을 원문 칸에 넣었습니다.');
      }
    });
    el.paneRules.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      var ign = e.target.closest('button[data-ign]');
      if (ign) { ignoreRule(ign.getAttribute('data-ign')); return; }
      if (e.target.closest('#btnUnignore')) {
        S.ignored = []; store.set(K.ignored, S.ignored); runCheck();
        toast('무시한 규칙을 되돌렸습니다.');
        return;
      }
      var li = e.target.closest('li[data-ri]');
      if (li) revealFinding(Number(li.getAttribute('data-ri')));
    });
    el.paneRules.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      if (!e.target.closest) return;
      var li = e.target.closest('li[data-ri]');
      if (li) { e.preventDefault(); revealFinding(Number(li.getAttribute('data-ri'))); }
    });
    el.paneHistory.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      if (b.id === 'btnExport') { exportJson(); return; }
      if (b.id === 'btnImport') { var f = document.getElementById('importFile'); if (f) f.click(); return; }
      if (b.id === 'btnMemoSave') {
        var m = document.getElementById('habitMemo');
        S.memo = m ? m.value : ''; store.set(K.memo, S.memo);
        toast('약점 메모를 저장했습니다.');
        return;
      }
      var item = b.closest ? b.closest('.hist-item') : null;
      if (!item) return;
      var id = item.getAttribute('data-hid');
      if (b.getAttribute('data-act') === 'load') loadHistory(id);
      else if (b.getAttribute('data-act') === 'del') deleteHistory(id);
    });
    el.paneHistory.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'importFile') { importJson(e.target.files && e.target.files[0]); e.target.value = ''; }
    });
    el.paneHistory.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'habitMemo') S.memo = e.target.value;
    });
  }
  function revealFinding(idx) {
    if (S.mode !== 'marks') setMode('marks');
    showTip(idx);
    var elmk = el.markView.querySelector('.mk[data-mi="' + idx + '"]');
    if (elmk && elmk.scrollIntoView) elmk.scrollIntoView({ block: 'center' });
    var li = el.paneRules.querySelector('li[data-ri="' + idx + '"]');
    if (li) li.classList.add('flash');
  }

  /* ---------- 초기화 ---------- */
  function init() {
    collectDom();
    applyTheme(store.get(K.theme, 'light'));

    var key = store.get(K.key, '');
    S.apiKey = normKey(typeof key === 'string' ? key : '');
    if (S.apiKey !== (typeof key === 'string' ? key : '')) store.set(K.key, S.apiKey);
    var mp = store.get(K.model, null);
    var rawSel = '', rawCustom = '';
    if (mp && typeof mp === 'object') {
      rawSel = String(mp.select || '');
      rawCustom = String(mp.custom || '');
    } else if (typeof mp === 'string' && mp) {
      rawSel = mp;
    }
    var pick = rawSel === '__custom' ? (rawCustom || '').trim() : rawSel;
    var migrated = migrateModelName(pick);
    if (!migrated) migrated = MODEL_DEFAULT;
    if (pick && migrated !== pick) S.modelMigratedFrom = pick;
    var knownIds = MODEL_PRESETS.map(function (x) { return x.id; });
    if (knownIds.indexOf(migrated) >= 0) {
      S.modelSel = migrated; S.modelCustomVal = '';
    } else {
      S.modelSel = '__custom'; S.modelCustomVal = migrated;
    }
    if (mp != null && (rawSel !== S.modelSel || rawCustom !== S.modelCustomVal)) saveModelPrefs();
    var hs = store.get(K.hist, []);
    S.history = Array.isArray(hs) ? hs.filter(function (x) { return x && typeof x === 'object'; }).slice(0, 20) : [];
    var memo = store.get(K.memo, '');
    S.memo = typeof memo === 'string' ? memo : '';
    var ck = store.get(K.checks, {});
    S.checks = (ck && typeof ck === 'object') ? ck : {};
    var ig = store.get(K.ignored, []);
    S.ignored = Array.isArray(ig) ? ig.filter(function (x) { return typeof x === 'string'; }) : [];
    /* v3: 새 버전 키(wc_mode_v3)만 읽는다. 구버전 wc_fw_v1(v1 기본 'pixar' 저장 → v2에서 수동 고정으로 복원)은
       무시하고 지워, 기존 사용자도 항상 '오토 · 10종 통합 적용'으로 안전하게 시작한다. */
    var saved = store.get(K.mode, null);
    if (saved && typeof saved === 'object') {
      if (['auto', 'blog', 'sns'].indexOf(saved.mode) >= 0) S.pickMode = saved.mode;
      else if (saved.mode === 'manual' && FW[saved.fw]) { S.pickMode = 'manual'; S.fw = saved.fw; }
    }
    store.del(K.legacyFw);

    renderFwList();
    renderThreeParty();
    applyPickMode();
    renderHistory();
    renderCoach(null);
    renderDiff();
    renderRulesPane();
    setTab('diff');
    setOpen(false);
    syncModelUi();
    updateApiUi();
    updateCounts();
    runCheck();
    bind();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
