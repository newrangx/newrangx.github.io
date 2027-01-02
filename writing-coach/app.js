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

  var K = {
    key: 'wc_gemini_key_v1',
    model: 'wc_gemini_model_v1',
    hist: 'wc_history_v1',
    memo: 'wc_habit_memo_v1',
    checks: 'wc_checks_v1',
    theme: 'wc_theme_v1',
    fw: 'wc_fw_v1',
    ignored: 'wc_ignored_v1'
  };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  var S = {
    fw: 'ogilvy',
    pickMode: 'auto',      // 'auto' | 'blog' | 'sns' | 'manual'
    autoReason: '',
    apiPick: null,         // { num, name, reason } — Gemini API 오토 선택 결과
    mode: 'edit',
    tab: 'diff',
    open: false,
    apiKey: '',
    modelSel: 'gemini-2.5-flash',
    modelCustomVal: '',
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
      'stepsDone', 'histN', 'modeSeg', 'btnDirect', 'fwPanel', 'fwList', 'autoBadge',
      'btnSample', 'btnCheck', 'btnApiKey', 'apiDot', 'themeBtn', 'modeEdit', 'modeMarks',
      'btnRewrite', 'btnSave', 'btnCopy', 'outEmpty', 'outEmptyDesc', 'btnEmptyKey', 'btnEmptyType', 'aiStatus',
      'bottomPanel', 'bottomBody', 'btnCollapse', 'paneDiff', 'paneCoach', 'paneSteps', 'paneRules', 'paneHistory',
      'threeWay', 'twBody', 'twSub', 'apiModal', 'apiClose', 'apiKeyInput', 'btnKeyEye', 'btnKeySave', 'btnKeyDelete',
      'keyState', 'modelSelect', 'modelCustom', 'toast'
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
    if (notes.length) t += ' · 프레임워크 제안 ' + notes.length;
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
    var fw = FW[S.fw];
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
      html += '<h4 class="pane-h" style="margin-top:8px">프레임워크 제안 <small>' + esc(fw.no + ' ' + fw.name) + ' 기준</small></h4>' +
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
    if (S.pickMode !== 'manual' && !S.apiPick) {
      var pick = detectFramework(text, S.pickMode);
      S.autoReason = pick.reason;
      if (pick.id !== S.fw && FW[pick.id]) { S.fw = pick.id; renderBrief(); renderStepsPane(); }
      updateFwUi();
    }
    var all = analyze(text).filter(function (f) { return S.ignored.indexOf(f.ruleId) < 0; });
    S.findings = resolveFindings(all);
    S.notes = fwNotes(text, FW[S.fw]).filter(function (n) { return S.ignored.indexOf(n.ruleId) < 0; });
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
      el.paneDiff.innerHTML = '<p class="pane-empty">수정본이 아직 비어 있습니다 — 오른쪽 수정본 칸에 직접 쓰거나 [프레임워크로 재작성]을 눌러 보세요.</p>';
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
        : '<p class="pane-empty">아직 코치 피드백이 없습니다 — API 키를 넣고 [프레임워크로 재작성]을 누르면 여기에 바꾼 내용·이유·배울 점이 표시됩니다.</p>';
      return;
    }
    var run = S.lastRun || {};
    var f = FW[run.fwId] || FW[S.fw];
    var ch = fb.changes || [];
    var missing = fb.missing_info || [];
    var newNums = run.newNums || [];
    el.paneCoach.innerHTML =
      '<div class="pane-note"><b>' + esc(run.fwName || (f.no + ' ' + f.name)) + '</b><span>' + esc(run.model || '') + '</span>' + (run.at ? '<span>' + esc(fmtTime(run.at)) + '</span>' : '') +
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
  function checksOf(fwId) {
    var c = S.checks[fwId];
    if (!Array.isArray(c)) c = [];
    var out = [];
    for (var i = 0; i < 4; i++) out.push(!!c[i]);
    return out;
  }
  function updateStepsDone() {
    var c = checksOf(S.fw), n = c.filter(Boolean).length;
    el.stepsDone.textContent = n + '/4';
  }
  function renderStepsPane() {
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
    var c = checksOf(fwId); c[i] = !!on; S.checks[fwId] = c; store.set(K.checks, S.checks);
    if (fwId === S.fw) {
      updateStepsDone();
      var p = document.getElementById('stepsProg');
      if (p) p.textContent = c.filter(Boolean).length + '/4';
    }
  }

  /* ---------- 프레임워크 선택 (오토 기본 + 블로그 포스팅 · SNS + 직접 선택 10종) ---------- */
  var BLOG_PREF = ['pyramid', 'ogilvy', 'stripe', 'googletech', 'pas', 'scqa', 'aida', 'pg'];
  var SNS_PREF = ['pixar', 'sugarman', 'pg', 'aida', 'pas'];
  var PRIORITY = {
    auto: ['ogilvy', 'pyramid', 'aida', 'pas', 'googletech', 'stripe', 'pg', 'scqa', 'pixar', 'sugarman'],
    blog: ['pyramid', 'ogilvy', 'stripe', 'googletech', 'aida', 'pas', 'scqa', 'pg', 'pixar', 'sugarman'],
    sns: ['sugarman', 'pixar', 'pg', 'aida', 'pas', 'ogilvy', 'scqa', 'pyramid', 'googletech', 'stripe']
  };

  function textSignals(t) {
    function cnt(re) { return (t.match(re) || []).length; }
    var all = splitSentences(t);
    var firstSent = all[0];
    return {
      len: t.replace(/\s/g, '').length, paras: paragraphsOf(t).length, sents: all.length,
      q: cnt(/\?/g), excl: cnt(/!/g),
      story: cnt(/어느\s*날|그때|그날|그러다|결국|처음에|옛날|이야기|스토리|매일/g),
      review: cnt(/후기|리뷰|사용해\s*보니|써\s*보니|다녀왔|먹어\s*봤|느꼈|솔직히/g),
      sell: cnt(/제안|문의|신청|구매|주문|할인|무료|체험|혜택|가격|출시|오픈|상담|클릭|링크|지금/g),
      problem: cnt(/문제|힘들|걱정|실패|밀리고|않나요|어렵|고민|불편/g),
      compare: cnt(/비교|차이|장단점|반면|달리|vs\.?|VS/g),
      guide: cnt(/안내|방법|사용법|설치|절차|단계|다음과\s*같이|확인하세요|참고|매뉴얼/g),
      steps: cnt(/(?:^|\n)\s*(?:\d+[.)]|[①-⑩]|[-*•])\s+/g) + cnt(/먼저|그\s*다음|다음으로|마지막으로/g),
      report: cnt(/결론|요약|보고|결과|정리하면|시사점|답변|근거/g),
      memo: cnt(/안녕하세요|부탁드립니다|회신|첨부|제목\s*:|확인\s*부탁|드립니다/g),
      essay: cnt(/생각|에세이|의견|관점|왜|이유/g),
      news: cnt(/업데이트|공지|릴리스|배포|변경|문서|API/g),
      shortFirst: firstSent ? firstSent.text.length <= 30 : false
    };
  }

  function scoreFramework(id, sig, pickMode) {
    var short = sig.len <= 320, mid = sig.len > 320 && sig.len < 700, long = sig.len >= 700;
    var s = 0;
    switch (id) {
      case 'ogilvy': s = sig.memo * 3 + (short ? 2 : 0); break;
      case 'stripe': s = sig.news * 3 + sig.steps + (mid ? 1 : 0) + (sig.paras >= 2 ? 1 : 0); break;
      case 'pyramid': s = sig.report * 3 + (long ? 2 : 0) + (mid ? 1 : 0); break;
      case 'pg': s = sig.essay * 2 + (mid ? 1 : 0) + (long ? 1 : 0) + (sig.review ? 1 : 0); break;
      case 'aida': s = sig.sell * 2 + (sig.problem ? 1 : 0) + (mid ? 1 : 0); break;
      case 'sugarman': s = (short ? 3 : 0) + sig.q * 1.5 + sig.excl + (sig.shortFirst ? 1 : 0); break;
      case 'pas': s = sig.problem * 3 + sig.sell + (short ? 1 : 0); break;
      case 'scqa': s = sig.compare + sig.q * 2 + (sig.report ? 1 : 0) + (mid ? 1 : 0) + (sig.essay ? 1 : 0); break;
      case 'googletech': s = sig.guide * 3 + sig.steps * 2 + (mid ? 1 : 0); break;
      case 'pixar': s = sig.story * 3 + sig.review + (mid ? 1 : 0); break;
    }
    if (pickMode === 'blog') s += BLOG_PREF.indexOf(id) >= 0 ? 2 : -2;
    else if (pickMode === 'sns') s += SNS_PREF.indexOf(id) >= 0 ? 2 : -2;
    else { if (long && BLOG_PREF.indexOf(id) >= 0) s += 1; if (short && SNS_PREF.indexOf(id) >= 0) s += 1; }
    return s;
  }

  function detectFramework(text, pickMode) {
    var mode = (pickMode === 'blog' || pickMode === 'sns') ? pickMode : 'auto';
    var sig = textSignals(text || '');
    var best = null, bestS = -1e9;
    (PRIORITY[mode] || PRIORITY.auto).forEach(function (id) {
      var sc = scoreFramework(id, sig, mode);
      if (sc > bestS) { bestS = sc; best = id; }
    });
    if (!text || !text.trim()) return { id: best || 'ogilvy', reason: '원문을 넣으면 문맥에 맞는 프레임워크를 고릅니다' };
    return { id: best, score: bestS, reason: reasonFor(best, sig, mode) };
  }

  function reasonFor(id, sig, pickMode) {
    var r = '';
    if (id === 'ogilvy') r = sig.memo ? '메모·요청 표현이 있어 — 원하는 행동을 분명하게' : '짧고 담백하게 — 핵심만 분명하게';
    else if (id === 'stripe') r = '업데이트·문서 신호 — 곁가지는 각주로, 문단은 짧게';
    else if (id === 'pyramid') r = '결론·요약 표현과 긴 분량 — 답을 먼저, 근거를 뒤에';
    else if (id === 'pg') r = '생각·의견 중심 — 친구에게 말하듯 자연스럽게';
    else if (id === 'aida') r = '판매·신청 표현 — 주목→흥미→욕구→행동';
    else if (id === 'sugarman') r = '짧은 글·질문·느낌표 — 첫 문장 훅으로 끝까지 읽게';
    else if (id === 'pas') r = '문제·불편 표현 — 문제 제기→해결책 제시';
    else if (id === 'scqa') r = '질문·비교 신호 — 상황→변화→질문→답';
    else if (id === 'googletech') r = '방법·절차 신호 — 핵심부터, 단계는 번호 목록으로';
    else if (id === 'pixar') r = '이야기·경험 흐름 — 뼈대로 사건을 이야기로';
    if (pickMode === 'blog') r = '블로그 포스팅 · ' + r;
    else if (pickMode === 'sns') r = 'SNS · ' + r;
    return r;
  }

  function coreShort(f) {
    var c = String(f.core || '').split(/[.。]/)[0].trim();
    return c.length > 26 ? c.slice(0, 26) + '…' : c;
  }

  function renderFwList() {
    el.fwList.innerHTML = FWS.map(function (f) {
      return '<button type="button" class="fw-item' + (S.pickMode === 'manual' && S.fw === f.id ? ' on' : '') + '" data-fw="' + f.id + '">' +
        '<span class="n">' + esc(f.num) + '</span><span>' + esc(f.name) + '</span><span class="use">' + esc(f.type.split('·')[0].trim()) + '</span></button>';
    }).join('');
  }

  function applyPickMode(recompute) {
    if (S.pickMode !== 'manual' && recompute) {
      var pick = detectFramework(el.input ? el.input.value : '', S.pickMode);
      S.fw = pick.id;
      S.autoReason = pick.reason;
      S.apiPick = null;
    }
    store.set(K.fw, { mode: S.pickMode, fw: S.fw });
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
    var f = FW[S.fw];
    $$('.fw-item', el.fwList).forEach(function (b) {
      b.classList.toggle('on', S.pickMode === 'manual' && b.getAttribute('data-fw') === S.fw);
    });
    el.btnDirect.classList.toggle('on', S.pickMode === 'manual');
    var html = '';
    if (S.pickMode === 'manual') {
      html = '<b>수동 고정: ' + esc(f.num + ' ' + f.name) + '</b><span>' + esc(f.core) + '</span>';
    } else if (S.apiPick) {
      html = '<b>AI 선택: ' + esc(S.apiPick.num + ' ' + S.apiPick.name) + '</b><span>' + esc(S.apiPick.reason || '') + '</span>';
    } else {
      var prefix = S.pickMode === 'auto' ? '자동 적용' : (S.pickMode === 'blog' ? '자동 적용 · 블로그 포스팅' : '자동 적용 · SNS');
      html = '<b>' + esc(prefix + ': ' + f.num + ' ' + (f.short || f.name) + ' · ' + coreShort(f)) + '</b><span>' + esc(S.autoReason || '') + '</span>';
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
    store.set(K.fw, { mode: S.pickMode, fw: S.fw });
    updateFwUi();
    renderBrief();
    renderStepsPane();
    runCheck();
    if (opts && opts.toast) toast(FW[id].no + ' ' + FW[id].name + ' 프레임워크를 선택했습니다.');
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
    var f = FW[S.fw];
    var original = el.input.value.trim();
    var revised = el.output.value.trim();
    if (!original && !revised) { toast('저장할 원문이나 수정본이 없습니다.'); return; }
    var fb = (S.lastRun && S.lastRun.fwId === S.fw && S.lastRun.feedback) ? S.lastRun.feedback : null;
    var item = {
      id: 'h' + Date.now() + Math.floor(Math.random() * 1000),
      at: new Date().toISOString(),
      fwId: S.fw,
      fwName: f.no + ' ' + f.name,
      original: original,
      revised: revised,
      lesson: fb ? (fb.lesson || '') : '',
      why: fb ? (fb.why_it_works || '') : '',
      changes: fb ? (fb.changes || []) : [],
      missing: fb ? (fb.missing_info || []) : [],
      habits: fb ? (fb.recurring_habits || []) : [],
      newNums: (S.lastRun && S.lastRun.fwId === S.fw && S.lastRun.newNums) ? S.lastRun.newNums : []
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
    if (FW[h.fwId]) { S.pickMode = 'manual'; S.apiPick = null; selectFw(h.fwId); }
    S.lastRun = {
      at: h.at, fwId: h.fwId, fwName: h.fwName, model: '기록에서 불러옴',
      original: h.original || '', rewritten: h.revised || '',
      newNums: h.newNums || [], note: '',
      feedback: (h.lesson || (h.changes && h.changes.length) || h.why)
        ? { rewritten: h.revised || '', changes: h.changes || [], missing_info: h.missing || [], why_it_works: h.why || '', lesson: h.lesson || '', recurring_habits: h.habits || [] }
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
          return {
            id: String(x.id || ('h' + Date.now() + Math.floor(Math.random() * 1e6))),
            at: x.at || new Date().toISOString(),
            fwId: FW[x.fwId] ? x.fwId : 'pixar',
            fwName: x.fwName || (FW[x.fwId] ? (FW[x.fwId].no + ' ' + FW[x.fwId].name) : ''),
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
  function currentModel() { return S.modelSel === '__custom' ? S.modelCustomVal.trim() : S.modelSel; }
  function syncModelUi() {
    var sel = el.modelSelect;
    var known = ['gemini-2.5-flash', 'gemini-2.5-pro'];
    if (known.indexOf(S.modelSel) < 0) {
      sel.value = '__custom';
      el.modelCustom.hidden = false;
      el.modelCustom.value = S.modelCustomVal || (S.modelSel !== '__custom' && S.modelSel !== 'gemini-2.5-flash' ? S.modelSel : '');
    } else {
      sel.value = S.modelSel;
      el.modelCustom.hidden = true;
      el.modelCustom.value = S.modelCustomVal;
    }
  }
  function updateApiUi() {
    var has = !!S.apiKey;
    el.apiDot.classList.toggle('on', has);
    var m = currentModel() || 'gemini-2.5-flash';
    el.keyState.textContent = has ? ('저장됨 · ' + maskKey(S.apiKey) + ' · ' + m) : '저장된 키 없음';
    el.keyState.classList.toggle('on', has);
    el.outEmptyDesc.textContent = has
      ? '원문을 붙여넣고 [프레임워크로 재작성]을 누르면 선택한 프레임워크대로 다시 써 이 칸에 넣습니다. 이 칸에서 직접 고쳐 써도 됩니다.'
      : '키 없이도 왼쪽 원문을 규칙 체크로 다듬고, 이 칸에 직접 고쳐 쓸 수 있습니다. Google Gemini API 키를 넣으면 선택한 프레임워크대로 통째로 다시 써 줍니다.';
    el.btnEmptyKey.hidden = has;
    updateThreePartyNote();
  }
  function updateThreePartyNote() { /* 상태 표시는 renderThreeParty에서 처리 */ }
  function openApiModal() {
    el.apiModal.hidden = false;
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

  function mapHttpError(status, data, model) {
    var err = (data && data.error) || {};
    var msg = String(err.message || '');
    var st = String(err.status || '');
    var code = (status + ' ' + st).trim() + (msg ? ' · ' + msg.slice(0, 180) : '');
    var low = msg.toLowerCase();
    var title, detail;
    if (status === 400 && (low.indexOf('api_key_invalid') >= 0 || low.indexOf('api key not valid') >= 0 || low.indexOf('api key expired') >= 0)) {
      title = 'API 키가 올바르지 않습니다.';
      detail = 'Google AI Studio에서 복사한 키 전체(AIza로 시작)를 다시 붙여넣어 주세요. 앞뒤 공백이 없는지도 확인해 주세요.';
    } else if (status === 400) {
      title = '요청 형식이 올바르지 않아 거절됐습니다.';
      detail = '모델 이름을 확인하거나 모델을 gemini-2.5-flash로 바꿔 다시 시도해 주세요.';
    } else if (status === 401) {
      title = 'API 키 인증에 실패했습니다.';
      detail = '키를 다시 확인해 주세요. 해결되지 않으면 Google AI Studio에서 새 키를 만들어 주세요.';
    } else if (status === 403) {
      title = '이 키로는 요청할 수 없습니다.';
      detail = '키가 사용 중지되었거나 선택한 모델을 쓸 권한이 없습니다. Google AI Studio에서 키 상태를 확인하거나 새 키를 만들어 주세요.';
    } else if (status === 404) {
      title = '선택한 모델을 찾을 수 없습니다.';
      detail = "'" + model + "' 이름을 확인하거나 모델을 gemini-2.5-flash로 바꿔 보세요.";
    } else if (status === 429) {
      title = '무료 사용 한도를 넘었습니다.';
      detail = '잠시 뒤(수십 초~하루) 다시 시도하거나 다른 모델(gemini-2.5-flash 등)을 골라 주세요.';
    } else if (status >= 500) {
      title = 'Google 서버가 잠시 바쁩니다.';
      detail = '잠시 후 다시 시도해 주세요. 같은 문제가 이어지면 모델을 gemini-2.5-flash로 바꿔 보세요.';
    } else {
      title = '요청을 처리하지 못했습니다 (오류 ' + status + ').';
      detail = '잠시 후 다시 시도하고, 이어지면 API 키와 모델을 확인해 주세요.';
    }
    var e = new AppError(title, detail, code);
    e.httpStatus = status;
    return e;
  }

  function callGemini(model, key, body) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 90000);
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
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
      if (e && e.name === 'AbortError') throw new AppError('응답이 오래 걸려 멈췄습니다.', '90초 안에 답이 오지 않았습니다. 잠시 후 다시 시도하거나 더 빠른 모델(gemini-2.5-flash)을 골라 주세요.', 'timeout');
      throw new AppError('Google 서버에 연결하지 못했습니다.', '인터넷 연결을 확인하고, 광고 차단기나 방화벽이 이 페이지를 막고 있다면 잠시 꺼 주세요. (generativelanguage.googleapis.com)', 'network');
    });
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
    required: ['rewritten', 'selected_framework', 'framework_name', 'reason', 'changes', 'missing_info', 'why_it_works', 'lesson', 'recurring_habits'],
    propertyOrdering: ['rewritten', 'selected_framework', 'framework_name', 'reason', 'changes', 'missing_info', 'why_it_works', 'lesson', 'recurring_habits']
  };

  function numberedSteps(fw) { return fw.steps.map(function (s, i) { return CIRCLE[i] + ' ' + s; }).join(' '); }
  function buildSystemPrompt(cands, pickMode) {
    var single = cands.length === 1;
    var L = [];
    if (single) {
      var fw = cands[0];
      L.push('당신은 한국어 글쓰기 코치다. 아래 글쓰기 프레임워크의 단계를 충실히 따라, 원문을 한국어로 통째로 다시 쓴다.');
      L.push('');
      L.push('[선택한 프레임워크]');
      L.push(fw.no + ' ' + fw.name + ' — 적합: ' + fw.fit);
      L.push('- 한 줄 핵심: ' + fw.core);
      L.push('- 단계: ' + numberedSteps(fw));
      L.push('- 참고 Before: ' + fw.before.replace(/\n/g, ' / '));
      L.push('- 참고 After: ' + fw.after.replace(/\n/g, ' / '));
    } else {
      L.push('당신은 한국어 글쓰기 코치다. 아래 글쓰기 프레임워크 후보 중 이 글의 목적·문맥에 가장 잘 맞는 것 1개를 스스로 고르고, 그 프레임워크의 단계를 충실히 따라 원문을 한국어로 통째로 다시 쓴다.' + (pickMode === 'blog' ? ' (블로그 포스팅용 후보)' : pickMode === 'sns' ? ' (SNS용 후보)' : ''));
      L.push('');
      L.push('[프레임워크 후보 ' + cands.length + '개]');
      cands.forEach(function (f) {
        L.push('- ' + f.no + ' ' + f.name + ' — 적합: ' + f.fit + ' · 핵심: ' + f.core + ' · 단계: ' + numberedSteps(f));
      });
    }
    L.push('');
    L.push('[공통 원칙]');
    L.push('1. ' + (single ? '선택한' : '고른') + ' 프레임워크의 4단계를 글 전체에 반영해 다시 쓴다.');
    L.push('2. 원문 작성자의 고유한 어투와 핵심 의도를 유지한다. 원문의 주장과 정보 범위를 넘지 않는다. 종결 어투(해요체·하십시오체·평어)를 임의로 바꾸지 않는다.');
    L.push('3. 원문에 없는 사실·수치·기간·이름·사례·혜택·성과를 절대 지어내지 않는다. 원문에 없는 숫자를 새로 넣지 않는다. 원문에 없는 정보가 필요해 보이면 본문에 지어내지 말고 2단계의 missing_info에만 적는다.');
    L.push('4. 약한 문장, 불필요한 복잡성, 기계적인 표현(상투어·이중 피동·군더더기)을 없앤다.');
    L.push('5. 과장·미사여구 없이 담백한 실무자 톤으로 쓴다.');
    L.push('6. 설명·인사말·머리표·코드 블록 없이 수정본 본문만 출력한다.');
    L.push('7. 원문 분량의 1.3배를 넘겨 임의로 늘리지 않는다.');
    if (single) {
      L.push('8. 2단계 JSON의 selected_framework에는 "' + cands[0].num + '", framework_name에는 "' + cands[0].name + '", reason에는 "수동 고정"을 적는다.');
    } else {
      L.push('8. 2단계 JSON의 selected_framework에는 실제로 적용한 프레임워크 번호 2자리(예: "01"), framework_name에는 그 이름, reason에는 그 프레임워크를 고른 이유 한 줄을 적는다.');
    }
    return L.join('\n');
  }
  function stage1Body(cands, original, model, pickMode) {
    var g = { temperature: 0.7, maxOutputTokens: 8192 };
    if (/flash/i.test(model)) g.thinkingConfig = { thinkingBudget: 0 };
    var ask = cands.length === 1
      ? "위 원문을 '" + cands[0].no + ' ' + cands[0].name + "' 프레임워크에 맞게 전체를 다시 써 주세요. 수정본 본문만 출력하세요."
      : '위 원문에 가장 잘 맞는 프레임워크를 후보 중에서 하나 골라, 그 프레임워크에 맞게 전체를 다시 써 주세요. 수정본 본문만 출력하세요.';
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
      '- selected_framework: string — ' + (single ? '프레임워크 번호 "' + cands[0].num + '" 고정.' : '1단계에서 실제로 적용한 프레임워크 번호 2자리(후보 중 하나, 예: "02").'),
      '- framework_name: string — ' + (single ? '"' + cands[0].name + '" 고정.' : '그 프레임워크 이름(예: "오길비의 사내 메모").'),
      '- reason: string — ' + (single ? '"수동 고정" 고정.' : '오토 모드에서 그 프레임워크를 고른 이유 한 줄.'),
      '- changes: array(최대 6개). 각 항목은 {before, after, step_tag, reason}. before는 원문에 실제로 있던 표현, after는 최종 수정본에 실제로 있는 표현, step_tag는 적용한 단계(예: "① 뼈대", "③ 덜어내고 합치기"), reason은 바꾼 이유 한 문장. reason이 비는 항목은 넣지 않는다.',
      '- missing_info: array of string — 원문에 없어서 지어내면 안 되는 정보(수치·날짜·마감·사례 등). 본문에 지어내지 말고 여기에만 적는다. 없으면 빈 배열.',
      '- why_it_works: string — 선택한 프레임워크 관점에서 왜 효과가 있는지 2~3문장.',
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
    var g = { responseMimeType: 'application/json', responseSchema: SCHEMA, temperature: 0.2, maxOutputTokens: 8192 };
    if (/flash/i.test(model)) g.thinkingConfig = { thinkingBudget: 0 };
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
    return {
      rewritten: rewritten,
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
    if (S.pickMode === 'blog') return BLOG_PREF.map(function (id) { return FW[id]; }).filter(Boolean);
    if (S.pickMode === 'sns') return SNS_PREF.map(function (id) { return FW[id]; }).filter(Boolean);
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
      setStatus('error', '먼저 API 키를 넣어 주세요.', 'Google AI Studio에서 무료로 발급받은 키를 붙여넣고 [저장]을 누른 뒤 다시 눌러 주세요.');
      return;
    }
    var model = currentModel();
    if (!model) { toast('모델 이름을 입력해 주세요.'); openApiModal(); return; }
    var cands = candidatesForPick();
    var fw = FW[S.fw];
    var single = cands.length === 1;
    S.busy = true;
    el.btnRewrite.disabled = true;
    el.btnRewrite.textContent = '재작성 중…';
    setStatus('busy', '1/2 · ' + (single ? fw.no + ' ' + fw.name + ' 프레임워크로 다시 쓰는 중…' : '문맥에 맞는 프레임워크를 고르고 다시 쓰는 중…'), 'Google Gemini에 보내고 있습니다.');
    var draft = '';
    generate(model, key, stage1Body(cands, original, model, S.pickMode)).then(function (d1) {
      var r1 = readCandidateText(d1);
      draft = r1.text;
      if (r1.finishReason === 'MAX_TOKENS') toast('응답이 길어 일부가 잘렸습니다. 원문을 나눠 시도해 보세요.');
      setStatus('busy', '2/2 · 바꾼 내용과 배울 점을 정리하는 중…', '');
      return generate(model, key, stage2Body(cands, original, draft, model, S.pickMode)).then(function (d2) {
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
      if (fb) {
        /* 2차 rewritten이 1차 수정본과 크게 다르면(글자 2-gram 유사도 0.30 미만) 1차를 최종본으로 유지 — 뮤대리·지과장 불일치 지적 반영 */
        if (fb.rewritten && bigramSim(draft, fb.rewritten) >= 0.30) rewritten = fb.rewritten;
        else if (fb.rewritten && fb.rewritten.replace(/\s+/g, '') !== draft.replace(/\s+/g, '')) note = '2차 rewritten이 1차 수정본과 크게 달라 1차 수정본을 최종본으로 유지했습니다.';
        fb.rewritten = rewritten;
        if (!single) {
          var picked = matchFramework(fb.selected_framework, fb.framework_name);
          if (picked) {
            S.fw = picked.id;
            S.apiPick = { num: picked.num, name: picked.short || picked.name, reason: fb.reason || '' };
          } else {
            S.apiPick = { num: (fb.selected_framework || fw.num), name: (fb.framework_name || fw.short), reason: fb.reason || '' };
          }
          renderBrief(); renderStepsPane(); updateFwUi();
        } else {
          S.apiPick = null;
        }
      } else {
        fallbackNote = res2.stage2Error
          ? ('2차 코칭 정리는 실패했습니다(' + (res2.stage2Error.title || '오류') + '). 1차 수정본은 그대로 표시합니다 — 코치 피드백을 보려면 다시 시도해 주세요.')
          : '코칭 설명 형식이 맞지 않아 1차 수정본만 표시했습니다. 다시 시도해 보면 코칭이 함께 나옵니다.';
      }
      el.output.value = rewritten;
      el.outEmpty.hidden = true;
      S.outDismissed = true;
      var finalFw = FW[S.fw] || fw;
      S.lastRun = { at: Date.now(), fwId: finalFw.id, fwName: finalFw.no + ' ' + finalFw.name, model: model, original: original, rewritten: rewritten, feedback: fb || null, newNums: newNumbers(original, rewritten), note: note };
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
        var finalFwC = FW[S.fw] || fw;
        S.lastRun = { at: Date.now(), fwId: finalFwC.id, fwName: finalFwC.no + ' ' + finalFwC.name, model: model, original: original, rewritten: draft, feedback: null, newNums: newNumbers(original, draft), note: '' };
        el.outOrigin.textContent = 'AI 재작성(1차) · ' + model;
        updateCounts(); renderDiff();
      }
      if (err && err.title) setStatus('error', err.title, err.detail, err.code);
      else setStatus('error', '요청을 끝내지 못했습니다.', String((err && err.message) || err), 'unknown');
    }).then(function () {
      S.busy = false;
      el.btnRewrite.disabled = false;
      el.btnRewrite.textContent = '프레임워크로 재작성';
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
    S.apiPick = null;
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
      S.apiPick = null;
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
      var v = el.apiKeyInput.value.trim();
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
      S.pickMode = m; S.apiPick = null;
      el.fwPanel.hidden = true; el.btnDirect.setAttribute('aria-expanded', 'false');
      applyPickMode(true);
      toast(m === 'auto' ? '오토 모드 — 글 문맥에 맞는 프레임워크를 자동으로 고릅니다.' : (m === 'blog' ? '블로그 포스팅 모드 — 포스팅에 맞는 프레임워크를 자동으로 고릅니다.' : 'SNS 모드 — SNS에 맞는 프레임워크를 자동으로 고릅니다.'));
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
      S.pickMode = 'manual'; S.apiPick = null;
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
      if (cb) setStep(S.fw, Number(cb.getAttribute('data-step')), cb.checked);
    });
    el.paneSteps.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('button') : null;
      if (!t) return;
      if (t.id === 'btnStepsReset') {
        S.checks[S.fw] = [false, false, false, false]; store.set(K.checks, S.checks); renderStepsPane();
        toast('단계 체크를 지웠습니다.');
      } else if (t.id === 'btnUseBefore') {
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
    S.apiKey = (typeof key === 'string') ? key : '';
    var mp = store.get(K.model, null);
    if (mp && typeof mp === 'object') {
      S.modelSel = mp.select || 'gemini-2.5-flash';
      S.modelCustomVal = mp.custom || '';
    } else if (typeof mp === 'string' && mp) {
      S.modelSel = mp;
    }
    var hs = store.get(K.hist, []);
    S.history = Array.isArray(hs) ? hs.filter(function (x) { return x && typeof x === 'object'; }).slice(0, 20) : [];
    var memo = store.get(K.memo, '');
    S.memo = typeof memo === 'string' ? memo : '';
    var ck = store.get(K.checks, {});
    S.checks = (ck && typeof ck === 'object') ? ck : {};
    var ig = store.get(K.ignored, []);
    S.ignored = Array.isArray(ig) ? ig.filter(function (x) { return typeof x === 'string'; }) : [];
    var saved = store.get(K.fw, null);
    if (typeof saved === 'string' && FW[saved]) { S.pickMode = 'manual'; S.fw = saved; }
    else if (saved && typeof saved === 'object') {
      if (['auto', 'blog', 'sns', 'manual'].indexOf(saved.mode) >= 0) S.pickMode = saved.mode;
      if (FW[saved.fw]) S.fw = saved.fw;
    }

    renderFwList();
    renderThreeParty();
    applyPickMode(S.pickMode !== 'manual');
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
