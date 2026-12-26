/* ============================================================
   POP 글씨 스튜디오 — app.js
   4탭: 제작·프롬프트 빌더 / 작업 회차 내역(13회차) / 품목·단가 견적표 / 스타일·출력 가이드
   저장: localStorage (popStudio.*) · 폰·PC 동기화 없음
   ============================================================ */
(function () {
  'use strict';
  var D = window.POP_DATA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var LS = { theme: 'popStudio.theme', builder: 'popStudio.builder', rounds: 'popStudio.rounds', quote: 'popStudio.quote' };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function fmt(n) { return Number(n).toLocaleString('ko-KR'); }

  /* ---------- 토스트 ---------- */
  var toastTimer = null;
  function showToast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 1900);
  }

  /* ---------- 복사 ---------- */
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '0'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.focus(); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  function copyText(text, okMsg) {
    var done = function (ok) { showToast(ok ? (okMsg || '복사됨') : '복사에 실패했어요. 프롬프트를 직접 선택해 복사하세요.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else { done(legacyCopy(text)); }
  }

  /* ---------- 테마 ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
    lsSet(LS.theme, t === 'dark' ? 'dark' : 'light');
  }
  applyTheme(lsGet(LS.theme, 'light'));
  $('#themeBtn').addEventListener('click', function () {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ---------- 탭 전환 ---------- */
  function setTab(name) {
    $$('.tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['make', 'history', 'quote', 'guide'].forEach(function (n) {
      $('#tab-' + n).hidden = n !== name;
    });
    if (name === 'make') fitPreviewScale();
    window.scrollTo(0, 0);
  }
  $$('.tab').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
  });

  /* ============================================================
     1. 제작 · 프롬프트 빌더
     ============================================================ */
  var DEFAULT_BUILDER = {
    stage: 'board9', pos: '1행 1열', phrase: '연희김치음식백화점',
    mods: [], customMods: [], ill: [], customIlls: [],
    style: { pop: true, outline: true, hi: true, sparkle: true, heart: true, white: true, rings: ['yellow', 'white'], palette: 'kimchi' }
  };
  var state = {
    builder: (function () {
      var s = lsGet(LS.builder, null) || {};
      var b = clone(DEFAULT_BUILDER);
      Object.keys(b).forEach(function (k) { if (s[k] !== undefined && k !== 'style') b[k] = s[k]; });
      if (s.style) Object.keys(b.style).forEach(function (k) { if (s.style[k] !== undefined) b.style[k] = s.style[k]; });
      return b;
    })(),
    ai: 'gemini',
    rounds: [],
    filter: 'all',
    query: '',
    quote: null,
    dz: null
  };

  function saveBuilder() { lsSet(LS.builder, state.builder); }
  function getLines() { return state.builder.phrase.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); }
  function getPalette() {
    var p = D.palettes.filter(function (x) { return x.id === state.builder.style.palette; })[0];
    return p || D.palettes[0];
  }
  function ringHex(id) { var r = D.ringColors.filter(function (c) { return c.id === id; })[0]; return r ? r.hex : '#FFD84D'; }
  function ringName(id) { var r = D.ringColors.filter(function (c) { return c.id === id; })[0]; return r ? r.name : id; }
  function stageObj(id) { return D.stages.filter(function (s) { return s.id === id; })[0] || D.stages[0]; }

  /* ---------- 단계 카드 ---------- */
  function renderStages() {
    var g = $('#stageGrid');
    g.innerHTML = D.stages.map(function (s) {
      return '<button type="button" class="stage-card" data-stage="' + s.id + '" aria-pressed="' + (state.builder.stage === s.id) + '">' +
        '<span class="s-no">' + s.no + '</span>' +
        '<span class="s-name">' + esc(s.name) + '</span>' +
        '<span class="s-desc">' + esc(s.desc) + '</span>' +
        '<span class="s-res">실측 ' + esc(s.res) + '</span>' +
        '</button>';
    }).join('');
    var sel = $('#posSel');
    if (!sel.options.length) sel.innerHTML = D.positions.map(function (p) { return '<option>' + p + '</option>'; }).join('');
    sel.value = state.builder.pos;
    $('#posRow').hidden = state.builder.stage === 'board9';
  }
  $('#stageGrid').addEventListener('click', function (e) {
    var b = e.target.closest('.stage-card');
    if (!b) return;
    state.builder.stage = b.getAttribute('data-stage');
    saveBuilder(); renderStages(); onBuilderChange();
  });
  $('#posSel').addEventListener('change', function (e) {
    state.builder.pos = e.target.value; saveBuilder(); onBuilderChange();
  });

  /* ---------- 수식어 칩 ---------- */
  function renderMods() {
    var all = D.modifiers.concat(state.builder.customMods.filter(function (x) { return D.modifiers.indexOf(x) < 0; }));
    $('#modChips').innerHTML = all.map(function (m) {
      return '<button type="button" class="chip" data-mod="' + esc(m) + '" aria-pressed="' + (state.builder.mods.indexOf(m) >= 0) + '">' + esc(m) + '</button>';
    }).join('');
  }
  $('#modChips').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    var m = c.getAttribute('data-mod');
    var i = state.builder.mods.indexOf(m);
    if (i >= 0) state.builder.mods.splice(i, 1); else state.builder.mods.push(m);
    saveBuilder(); renderMods(); onBuilderChange();
  });
  function addCustom(kind, val) {
    var v = (val || '').trim(); if (!v) { showToast('내용을 입력하세요'); return; }
    if (kind === 'mod') {
      if (state.builder.customMods.indexOf(v) < 0 && D.modifiers.indexOf(v) < 0) state.builder.customMods.push(v);
      if (state.builder.mods.indexOf(v) < 0) state.builder.mods.push(v);
      $('#modInput').value = ''; renderMods();
    } else {
      if (state.builder.customIlls.indexOf(v) < 0 && D.illustrations.indexOf(v) < 0) state.builder.customIlls.push(v);
      if (state.builder.ill.indexOf(v) < 0) state.builder.ill.push(v);
      $('#illInput').value = ''; renderIlls();
    }
    saveBuilder(); onBuilderChange();
  }
  $('#modAdd').addEventListener('click', function () { addCustom('mod', $('#modInput').value); });
  $('#modInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addCustom('mod', e.target.value); } });

  /* ---------- 겹 테두리 색 ---------- */
  function renderRings() {
    $('#ringChips').innerHTML = D.ringColors.map(function (c) {
      var on = state.builder.style.rings.indexOf(c.id) >= 0;
      return '<button type="button" class="chip" data-ring="' + c.id + '" aria-pressed="' + on + '"><i class="sw" style="background:' + c.hex + '"></i>' + c.name + '</button>';
    }).join('');
  }
  $('#ringChips').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    var id = c.getAttribute('data-ring'); var arr = state.builder.style.rings; var i = arr.indexOf(id);
    if (i >= 0) { if (arr.length === 1) { showToast('겹 테두리 색은 하나 이상 남겨 둡니다'); return; } arr.splice(i, 1); }
    else arr.push(id);
    saveBuilder(); renderRings(); onBuilderChange();
  });

  /* ---------- 팔레트 ---------- */
  function renderPalettes() {
    $('#paletteGrid').innerHTML = D.palettes.map(function (p) {
      var on = state.builder.style.palette === p.id;
      return '<button type="button" class="pal" data-pal="' + p.id + '" aria-pressed="' + on + '">' +
        '<span class="dots"><i style="background:' + p.main + '"></i><i style="background:' + p.sub + '"></i><i style="background:' + p.hi + '"></i></span>' +
        '<span><b>' + p.name + '</b><span>' + esc(p.desc) + '</span></span></button>';
    }).join('');
  }
  $('#paletteGrid').addEventListener('click', function (e) {
    var b = e.target.closest('.pal'); if (!b) return;
    state.builder.style.palette = b.getAttribute('data-pal');
    saveBuilder(); renderPalettes(); onBuilderChange();
  });

  /* ---------- 삽화 ---------- */
  function renderIlls() {
    var all = D.illustrations.concat(state.builder.customIlls.filter(function (x) { return D.illustrations.indexOf(x) < 0; }));
    $('#illChips').innerHTML = all.map(function (m) {
      return '<button type="button" class="chip" data-ill="' + esc(m) + '" aria-pressed="' + (state.builder.ill.indexOf(m) >= 0) + '">' + esc(m) + '</button>';
    }).join('');
  }
  $('#illChips').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    var m = c.getAttribute('data-ill'); var i = state.builder.ill.indexOf(m);
    if (i >= 0) state.builder.ill.splice(i, 1); else state.builder.ill.push(m);
    saveBuilder(); renderIlls(); onBuilderChange();
  });
  $('#illAdd').addEventListener('click', function () { addCustom('ill', $('#illInput').value); });
  $('#illInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addCustom('ill', e.target.value); } });

  /* ---------- 스위치 ---------- */
  var switchMap = { togPop: 'pop', togOutline: 'outline', togHi: 'hi', togSparkle: 'sparkle', togHeart: 'heart', togWhite: 'white' };
  function renderSwitches() {
    Object.keys(switchMap).forEach(function (id) { $('#' + id).checked = !!state.builder.style[switchMap[id]]; });
  }
  Object.keys(switchMap).forEach(function (id) {
    $('#' + id).addEventListener('change', function (e) {
      state.builder.style[switchMap[id]] = e.target.checked;
      saveBuilder(); onBuilderChange();
    });
  });
  $('#mainPhrase').addEventListener('input', function (e) {
    state.builder.phrase = e.target.value; saveBuilder(); onBuilderChange();
  });

  /* ---------- 문구 조각 ---------- */
  var ILL_EMOJI = { '포기김치': '🥬', '장독대': '🫙', '고추': '🌶️', '뚝배기': '🍲', '국자': '🥄', '식혜 그릇': '🥣', '들깨·기름병': '🫗', '전통 주전자': '🫖' };
  function emojiFor(name) { return ILL_EMOJI[name] || '✏️'; }

  function styleBits(st) {
    var parts = [];
    if (st.pop) parts.push('굵고 둥근 POP 손글씨(자·모 크기 변화 큼)');
    else parts.push('굵은 고딕풍 입체 글씨');
    if (st.outline) parts.push('두꺼운 검은 외곽선');
    if (st.rings.length) parts.push('겹 테두리(' + st.rings.map(ringName).join('·') + ')');
    if (st.hi) parts.push('흰색 하이라이트로 입체감');
    return parts.join(', ');
  }
  function decorText(st) {
    var a = [];
    if (st.sparkle) a.push('노란 반짝이(4갈래 별)');
    if (st.heart) a.push('하트');
    return a.join(', ');
  }
  function linesSpec(lines) {
    if (lines.length > 1) {
      return lines.map(function (l, i) { return "'" + l + "' " + (i === 0 ? '크게' : i === lines.length - 1 ? '아래 작게' : '중간 크기'); }).join(' / ') + ' (' + lines.length + '줄)';
    }
    return "'" + (lines[0] || '') + "'";
  }
  function stageSpec(stage) {
    if (stage === 'board9') return { name: '1단계 · 3×3 시안 9안 보드', how: 'A4 가로 한 장을 3행 3열로 나눠 9안, 칸마다 서체·색·겹 테두리·삽화를 다르게', ask: 'A4 가로 사이즈, POP글씨 스타일로 시안 3x3 만들어' };
    if (stage === 'grid4') return { name: '2단계 · 2×2 4장 분리', how: 'A4 가로 한 장을 2행 2열로 나눠 4안, 구분선 없음(컷팅용), 각 칸 독립 인쇄용', ask: '왼쪽 상단부터 1~4 이미지 각각 고화질 A4 사이즈로 흰색 배경으로만 이미지 출력해' };
    return { name: '3단계 · 단품 A4 가로 고화질', how: 'A4 가로 단품 한 장, 흰 배경 #FFFFFF 인쇄용', ask: '' };
  }

  /* ---------- AI별 프롬프트 ---------- */
  function promptGemini() {
    var b = state.builder, st = b.style, pal = getPalette(), lines = getLines(), ss = stageSpec(b.stage);
    var L = [];
    if (b.stage === 'board9') L.push(lines.join(' / ') + ' POP 글씨 시안 3x3 만들어.\nA4 가로 사이즈(297×210mm), POP글씨 스타일.');
    else if (b.stage === 'grid4') L.push('왼쪽 상단부터 1~4 이미지 각각 고화질 A4 사이즈로 흰색 배경으로만 이미지 출력해.\n(직전 3×3 시안에서 고른 4안을 2×2로 분리)');
    else L.push('「' + (lines.join(' ') || '') + '」 ' + b.pos + ' 고화질 이미지 출력. 출력용이라 시안 그대로 만들어.' + (st.white ? ' 배경은 순수 흰색으로만.' : ''));
    L.push('');
    L.push('· 문구: ' + linesSpec(lines));
    if (b.mods.length) L.push("· 수식어: '" + b.mods.join("', '") + "' — 손글씨 또는 노란 말풍선");
    L.push('· 글씨: ' + styleBits(st));
    L.push('· 주조색: ' + pal.name + ' (' + pal.desc + ')');
    if (b.ill.length) L.push('· 삽화: ' + b.ill.join(', ') + ' — 귀여운 2D 손그림');
    var dec = decorText(st); if (dec) L.push('· 장식: ' + dec);
    L.push('· 배경: ' + (st.white ? '순수 흰색 #FFFFFF, 종이 질감·그림자 없음' : '연한 배경 허용'));
    if (b.stage !== 'single') L.push('· 형태: ' + ss.how);
    return L.join('\n');
  }

  function promptPickle() {
    var b = state.builder, st = b.style, pal = getPalette(), lines = getLines(), ss = stageSpec(b.stage);
    var L = [];
    L.push('[요청] POP 손글씨 간판(배너) 이미지');
    L.push('[단계] ' + ss.name + ' · A4 가로 297×210mm' + (b.stage === 'single' ? ' · ' + b.pos : ''));
    L.push('[문구]');
    lines.forEach(function (l, i) { L.push('  · ' + (i === 0 ? '메인' : '') + ' "' + l + '"' + (lines.length > 1 ? ' (' + (i + 1) + '줄, ' + (i === 0 ? '크게' : '작게') + ')' : '')); });
    if (b.mods.length) L.push('  · 수식어: "' + b.mods.join('", "') + '" — 손글씨 캘리그래피 또는 노란 말풍선');
    L.push('[스타일]');
    L.push('  · 글씨체: ' + (st.pop ? '굵고 둥근 POP 손글씨, 자·모 크기 변화를 크게' : '굵은 고딕풍 입체 글씨'));
    if (st.outline) L.push('  · 외곽선: 두꺼운 검은색 외곽선');
    if (st.rings.length) L.push('  · 테두리: 겹 테두리 — ' + st.rings.map(ringName).join(', '));
    if (st.hi) L.push('  · 입체: 흰색 하이라이트');
    L.push('  · 색: ' + pal.name + ' (' + pal.desc + ')');
    if (b.ill.length) L.push('  · 삽화: ' + b.ill.join(', ') + ' — 귀여운 2D 손그림');
    var dec = decorText(st); if (dec) L.push('  · 장식: ' + dec);
    L.push('[구성]');
    L.push('  · ' + ss.how + (b.stage === 'board9' ? '' : b.stage === 'grid4' ? '' : ' — 단품 가운데 배치, ' + b.pos + ' 안 그대로'));
    L.push('[출력]');
    L.push('  · 배경 ' + (st.white ? '#FFFFFF' : '연한 배경') + ', 종이 질감·그림자 없음, 인쇄용 고화질');
    L.push('[피할 것]');
    L.push('  · 사진 실사, 3D 렌더, 종이 질감, 그림자, 워터마크, 배경 소품, 여분의 문장');
    return L.join('\n');
  }

  function promptMuse() {
    var b = state.builder, st = b.style, pal = getPalette(), lines = getLines(), ss = stageSpec(b.stage);
    var L = [];
    var first = lines[0] || '';
    L.push('POP sign-painting lettering illustration, print-ready for A4 landscape (297×210 mm).');
    L.push('');
    L.push('Layout: ' + (b.stage === 'board9' ? '3×3 sample board with 9 different designs on one A4 landscape sheet (each tile: different lettering style, color, ring border and illustration)' : b.stage === 'grid4' ? '2×2 grid of 4 designs on one A4 landscape sheet, no divider lines, cut-ready' : 'single design, centered, ' + b.pos + ' from the board, enlarged 1:1') + '.');
    L.push('Main lettering: "' + lines.join(' / ') + '"' + (lines.length > 1 ? ' — line 1 "' + lines[0] + '" large, line 2 "' + lines[lines.length - 1] + '" smaller below' : '') + '.');
    if (b.mods.length) L.push('Sub copy: "' + b.mods.join('", "') + '" as small handwritten Korean lettering or a yellow speech bubble.');
    L.push('Lettering style: ' + (st.pop ? 'very thick, round Korean POP hand-lettering with big size contrast between strokes' : 'bold block-letter sign lettering with 3D volume') + (st.outline ? ', heavy black outline' : '') + (st.rings.length ? ', layered ring border (' + st.rings.join(', ') + ')' : '') + (st.hi ? ', white glossy highlights' : '') + '.');
    L.push('Color palette: ' + pal.name + ' — main ' + pal.main + ', secondary ' + pal.sub + ', highlight ' + pal.hi + ' (' + pal.desc + ').');
    if (b.ill.length) L.push('Illustrations: cute flat 2D hand-drawn ' + b.ill.join(', ') + ' placed at the corners.');
    var dec = decorText(st); if (dec) L.push('Decor: yellow 4-point sparkles, small hearts.');
    L.push('Background: ' + (st.white ? 'pure white #FFFFFF, no paper texture, no shadow' : 'soft light background') + ', crisp edges, high resolution.');
    L.push('Avoid: photorealism, 3D render, paper texture, drop shadow, watermark, extra props, extra sentences.');
    return L.join('\n');
  }

  function promptChatGPT() {
    var b = state.builder, st = b.style, pal = getPalette(), lines = getLines(), ss = stageSpec(b.stage);
    var L = [];
    L.push('A4 가로(297×210mm) 인쇄용 POP 손글씨 이미지를 만들어 줘.');
    L.push('');
    L.push('■ 이미지 안에 들어갈 글자 (정확히 이 글자만)');
    if (lines.length > 1) lines.forEach(function (l, i) { L.push('- ' + (i + 1) + '줄: "' + l + '"' + (i === 0 ? ' (크게)' : ' (아래 작게)')); });
    else L.push('- "' + lines[0] + '" 한 줄');
    if (b.mods.length) L.push('- 수식어: "' + b.mods.join('", "') + '"');
    L.push('');
    L.push('■ 단계: ' + ss.name);
    L.push('- ' + ss.how + (b.stage === 'single' ? ' (' + b.pos + ' 안 그대로)' : ''));
    L.push('');
    L.push('■ 글씨 스타일');
    L.push('- 굵고 둥근 POP 손글씨' + (st.outline ? ', 두꺼운 검은 외곽선' : '') + (st.rings.length ? ', 겹 테두리 ' + st.rings.map(ringName).join('·') : '') + (st.hi ? ', 흰색 하이라이트로 입체감' : ''));
    L.push('- 주조색: ' + pal.name + ' (' + pal.desc + ')');
    if (b.ill.length) L.push('- 삽화: ' + b.ill.join(', ') + ' (귀여운 2D 손그림)');
    var dec = decorText(st); if (dec) L.push('- 장식: ' + dec);
    L.push('');
    L.push('■ 배경·출력');
    L.push('- ' + (st.white ? '순수 흰색 #FFFFFF, 종이 질감·그림자 없음' : '연한 배경 허용'));
    L.push('- A4 가로 비율 그대로, 인쇄해도 글자가 깨지지 않게 고화질로');
    return L.join('\n');
  }

  var PROMPTS = { gemini: promptGemini, pickle: promptPickle, muse: promptMuse, chatgpt: promptChatGPT };
  var AI_NOTE = {
    gemini: '지과장(Gemini) 채팅방에 그대로 붙여넣기 · 짧은 명령형이 잘 통함',
    pickle: '피클 이미지 생성용 · 규격과 스타일을 항목으로 나눠 지정',
    muse: '뮤대리(Muse)용 영문 프롬프트 · 스타일 레퍼런스를 함께 주면 좋음',
    chatgpt: '챗GPT 이미지 생성용 · 들어갈 글자를 정확히 고정'
  };
  function currentPrompt() { return (PROMPTS[state.ai] || promptGemini)(); }

  function renderPrompt() {
    $('#promptOut').value = currentPrompt();
    $('#aiNote').textContent = AI_NOTE[state.ai] || '';
  }
  $$('.ai-tab').forEach(function (b) {
    b.addEventListener('click', function () {
      state.ai = b.getAttribute('data-ai');
      $$('.ai-tab').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      renderPrompt();
    });
  });
  $('#copyPrompt').addEventListener('click', function () { copyText($('#promptOut').value, '프롬프트를 복사했습니다'); });

  /* ---------- 미리보기 ---------- */
  var OUT_DIRS = [[1, 0], [0.71, 0.71], [0, 1], [-0.71, 0.71], [-1, 0], [-0.71, -0.71], [0, -1], [0.71, -0.71]];
  var RING_COMBOS = [['yellow', 'white'], ['green', 'white'], ['pink', 'yellow'], ['yellow', 'green'], ['white', 'pink'], ['green', 'yellow']];
  var CN = 1122, CH = 794;

  function wordShadow(px, ringsHex, hi) {
    var out = [];
    if (hi) out.push((-px * 0.22).toFixed(1) + 'px ' + (-px * 0.22).toFixed(1) + 'px 0 rgba(255,255,255,.92)');
    OUT_DIRS.forEach(function (d) { out.push((d[0] * px).toFixed(1) + 'px ' + (d[1] * px).toFixed(1) + 'px 0 #1c1c1c'); });
    ringsHex.forEach(function (hex, i) {
      var r = px * (1.95 + i * 0.62);
      OUT_DIRS.forEach(function (d) { out.push((d[0] * r).toFixed(1) + 'px ' + (d[1] * r).toFixed(1) + 'px 0 ' + hex); });
    });
    return out.join(',');
  }

  function cellHTML(o) {
    var st = state.builder.style;
    var lines = o.lines, pal = o.pal, w = o.w, h = o.h, single = o.mode === 'single';
    var maxLen = Math.max.apply(null, lines.map(function (l) { return Array.from(l).length; }).concat([1]));
    var pad = single ? 54 : Math.min(w, h) * 0.07;
    var subBlock = o.sub ? (single ? h * 0.17 : h * 0.2) : 0;
    var availH = h - pad * 2 - subBlock;
    var fs = Math.min(w * (single ? 0.86 : 0.84) / maxLen, availH * 0.84 / (Math.max(lines.length, 1) * 1.06));
    fs = Math.max(12, fs);
    var px = Math.max(2.2, fs * 0.052);
    var ringHexes = st.outline ? o.rings.map(ringHex) : [];
    var sh = st.outline ? wordShadow(px, ringHexes, st.hi) : (st.hi ? '-2px -2px 0 rgba(0,0,0,.08)' : 'none');
    var gf = single ? Math.max(14, fs * 0.2) : Math.max(11, fs * 0.34);
    var em = single ? Math.max(26, fs * 0.7) : Math.max(16, Math.min(w, h) * 0.17);

    var out = [];
    out.push('<div class="pv-cell' + (single ? ' single' : '') + '" style="' + (single ? 'width:' + w + 'px;height:' + h + 'px;border:none;padding:0;' : '') + '">');
    if (st.sparkle) {
      out.push('<span class="pv-spark" style="right:' + (single ? '7%' : '8%') + ';top:' + (single ? '8%' : '6%') + ';font-size:' + (em * (single ? 0.95 : 0.8)).toFixed(1) + 'px">✦</span>');
      out.push('<span class="pv-spark" style="left:' + (single ? '13%' : '10%') + ';bottom:' + (single ? '9%' : '8%') + ';font-size:' + (em * 0.5).toFixed(1) + 'px;opacity:.9">✦</span>');
    }
    if (st.heart) {
      out.push('<span class="pv-heart" style="left:' + (single ? '6%' : '7%') + ';top:' + (single ? '30%' : '22%') + ';font-size:' + (em * 0.62).toFixed(1) + 'px;color:' + (pal.main === '#E2382E' ? '#E2382E' : '#E2382E') + '">♥</span>');
    }
    if (o.sub) {
      out.push('<div class="pv-sub bubble" style="max-width:88%;font-size:' + gf.toFixed(1) + 'px;background:#FFD84D;color:#1c1c1c;margin-bottom:' + (single ? '1.6%' : '4%') + ';transform:rotate(-2deg)">' + esc(o.sub) + '</div>');
    }
    lines.forEach(function (l, i) {
      var color = i === 0 ? pal.main : pal.sub;
      out.push('<div class="pv-word" style="font-size:' + fs.toFixed(1) + 'px;color:' + color + ';text-shadow:' + sh + ';font-weight:' + (st.pop ? 900 : 800) + ';letter-spacing:' + (st.pop ? '-0.03em' : '0') + '">' + esc(l) + '</div>');
    });
    if (o.ills && o.ills.length) {
      out.push('<span class="pv-ill" style="left:' + (single ? '6%' : '6%') + ';bottom:' + (single ? '5%' : '5%') + ';font-size:' + em.toFixed(1) + 'px">' + o.ills.slice(0, 3).map(emojiFor).join(' ') + '</span>');
    }
    out.push('</div>');
    return out.join('');
  }

  function fitPreviewScale() {
    var f = $('#previewFrame');
    var c = f.querySelector('.pv-canvas');
    if (!c) return;
    var k = f.clientWidth / CN;
    c.style.transform = 'scale(' + k + ')';
  }

  function smartSplit(l) {
    var chars = Array.from(l);
    if (chars.length < 6) return [l];
    var mid = chars.length / 2;
    var cands = [];
    for (var i = 2; i < chars.length - 2; i++) { if (chars[i] === ' ' && chars[i - 1] !== ' ') cands.push(i); }
    if (!cands.length) return [chars.slice(0, Math.floor(mid)).join('').trim(), chars.slice(Math.floor(mid)).join('').trim()];
    cands.sort(function (a, b) { return Math.abs(a - mid) - Math.abs(b - mid); });
    var k = cands[0];
    return [chars.slice(0, k).join('').trim(), chars.slice(k + 1).join('').trim()].filter(Boolean);
  }

  function renderPreview() {
    var frame = $('#previewFrame');
    var b = state.builder, st = b.style;
    var rawLines = getLines();
    var lines = rawLines.length ? (rawLines.length === 1 ? smartSplit(rawLines[0]) : rawLines) : [' '];
    var pal = getPalette();
    var rings = st.rings.slice();
    var html = '';
    if (b.stage === 'board9' || b.stage === 'grid4') {
      var n = b.stage === 'board9' ? 9 : 4, cols = b.stage === 'board9' ? 3 : 2;
      var cw = (CN - 48 - 12 * (cols - 1)) / cols, ch = (CH - 48 - 12 * (cols - 1)) / cols;
      var cells = [];
      for (var i = 0; i < n; i++) {
        var pi = D.palettes.indexOf(pal);
        var p = i === 0 ? pal : D.palettes[(pi + i) % D.palettes.length];
        var rc = i === 0 ? rings : RING_COMBOS[i % RING_COMBOS.length];
        var sub = b.mods.length ? b.mods[i % b.mods.length] : '';
        var ill = i === 0 ? b.ill : (b.ill.length || i < 4 ? b.ill.slice(0, 2) : []);
        cells.push(cellHTML({ w: cw, h: ch, lines: lines, pal: p, rings: rc, sub: sub, ills: ill, mode: 'grid' }));
      }
      html = '<div class="pv-grid ' + (b.stage === 'board9' ? 'g9' : 'g4') + '" style="padding:24px;gap:12px">' + cells.join('') + '</div>';
    } else {
      html = cellHTML({ w: CN, h: CH, lines: lines, pal: pal, rings: rings, sub: b.mods.join('  '), ills: b.ill, mode: 'single' });
    }
    frame.innerHTML = '<div class="pv-canvas">' + html + '</div>';
    fitPreviewScale();
  }

  function onBuilderChange() { renderPrompt(); renderPreview(); }

  /* ---------- 완성 이미지 드롭 / 인쇄 ---------- */
  function handleFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { showToast('이미지 파일만 불러옵니다'); return; }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      if (state.dz && state.dz.url) URL.revokeObjectURL(state.dz.url);
      state.dz = { url: url, name: file.name, w: img.naturalWidth, h: img.naturalHeight };
      $('#dzImg').src = url;
      $('#dzMeta').textContent = file.name + ' · ' + img.naturalWidth + '×' + img.naturalHeight + 'px';
      $('#dzPreview').hidden = false;
      fitPreviewScale();
    };
    img.onerror = function () { showToast('이미지를 열지 못했습니다'); };
    img.src = url;
  }
  $('#pickFile').addEventListener('click', function (e) { e.stopPropagation(); $('#fileInput').click(); });
  $('#dropzone').addEventListener('click', function (e) { if (e.target.closest('button')) return; $('#fileInput').click(); });
  $('#fileInput').addEventListener('change', function (e) { handleFile(e.target.files[0]); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach(function (ev) {
    $('#dropzone').addEventListener(ev, function (e) { e.preventDefault(); $('#dropzone').classList.add('over'); });
    $('#previewFrame').addEventListener(ev, function (e) { e.preventDefault(); });
  });
  $('#dropzone').addEventListener('dragleave', function () { $('#dropzone').classList.remove('over'); });
  $('#dropzone').addEventListener('drop', function (e) {
    e.preventDefault(); $('#dropzone').classList.remove('over');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });
  $('#previewFrame').addEventListener('drop', function (e) {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });
  $('#dzClear').addEventListener('click', function () {
    if (state.dz && state.dz.url) URL.revokeObjectURL(state.dz.url);
    state.dz = null; $('#dzPreview').hidden = true; $('#dzImg').removeAttribute('src'); $('#dzMeta').textContent = '';
  });

  $('#printBtn').addEventListener('click', function () {
    var sheet = $('#printSheet');
    if (state.dz) {
      sheet.innerHTML = '<img class="print-img" src="' + state.dz.url + '" alt="">';
    } else {
      var c = $('#previewFrame .pv-canvas');
      if (!c) return;
      var cp = c.cloneNode(true);
      cp.style.transform = 'none';
      sheet.innerHTML = '<div class="preview-frame">' + cp.outerHTML + '</div>';
    }
    window.print();
  });

  /* ============================================================
     2. 작업 회차 · 내역
     ============================================================ */
  function defaultRounds() { return clone(D.rounds); }
  function loadRounds() {
    var arr = lsGet(LS.rounds, null);
    if (Array.isArray(arr) && arr.length) { state.rounds = arr; }
    else { state.rounds = defaultRounds(); }
    state.rounds.sort(function (a, b) { return a.no - b.no; });
  }
  function saveRounds() { lsSet(LS.rounds, state.rounds); }

  var FILTERS = [
    { id: 'all', label: '전체' }, { id: '상호', label: '상호' }, { id: '품목', label: '품목' },
    { id: '3×3', label: '3×3' }, { id: '2×2', label: '2×2' }, { id: '단품', label: '단품 고화질' }
  ];
  function stageLabel(s) { return s === '3×3' ? '3×3 시안' : s === '2×2' ? '2×2 분리' : '단품 고화질'; }
  function roundMatches(r) {
    var f = state.filter;
    if (f !== 'all') {
      if (f === '상호' || f === '품목') { if (r.kind !== f) return false; }
      else if (r.stage !== f) return false;
    }
    var q = state.query.trim().toLowerCase();
    if (q) {
      var hay = [String(r.no), r.no + '회차', r.kind, r.stage, r.phrase, r.prompt, r.result, r.res].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  }
  function countFor(id) {
    return state.rounds.filter(function (r) { return id === 'all' || (id === '상호' || id === '품목' ? r.kind === id : r.stage === id); }).length;
  }
  function renderFilters() {
    $('#filterChips').innerHTML = FILTERS.map(function (f) {
      return '<button type="button" class="chip" data-filter="' + f.id + '" aria-pressed="' + (state.filter === f.id) + '">' + f.label + ' ' + countFor(f.id) + '</button>';
    }).join('');
  }
  function renderRounds() {
    var list = state.rounds.filter(roundMatches);
    $('#roundCount').textContent = '전체 ' + state.rounds.length + '회차' + (list.length !== state.rounds.length ? ' · 표시 ' + list.length : '');
    var tabBtn = $('#tabBtn-history');
    tabBtn.innerHTML = tabBtn.innerHTML.replace(/작업 회차 \d+/, '작업 회차 ' + state.rounds.length);
    renderFilters();
    var el = $('#roundList');
    if (!list.length) { el.innerHTML = '<div class="empty">조건에 맞는 회차가 없습니다.</div>'; return; }
    el.innerHTML = list.map(function (r) {
      var img = r.image ? '<button type="button" class="thumb" data-lb="' + esc(r.image) + '" data-cap="' + esc(r.no + '회차 · ' + r.phrase) + '"><img src="' + esc(r.image) + '" alt="' + esc(r.no + '회차 ' + r.phrase) + '"></button>' : '';
      return '<article class="round" data-id="' + esc(r.id) + '">' +
        '<div class="round-head">' +
        '<span class="rno">' + esc(r.no) + '회차</span>' +
        '<span class="tag k-' + esc(r.kind) + '">' + esc(r.kind) + '</span>' +
        '<span class="tag">' + stageLabel(r.stage) + '</span>' +
        (r.res ? '<span class="rmeta">' + esc(r.res) + '</span>' : '') +
        '<span class="rphrase">' + esc(r.phrase) + '</span>' +
        '<a class="rlink" href="' + esc(r.link || D.chatUrl) + '" target="_blank" rel="noopener">원본 채팅방 ↗</a>' +
        '<span class="round-tools"><button class="btn sm ghost" type="button" data-edit="' + esc(r.id) + '">수정</button><button class="btn sm ghost danger" type="button" data-del-round="' + esc(r.id) + '">삭제</button></span>' +
        '</div>' +
        '<p class="rprompt">' + esc(r.prompt) + '</p>' +
        (r.result ? '<p class="rresult">' + esc(r.result) + '</p>' : '') +
        img +
        '</article>';
    }).join('');
  }
  $('#filterChips').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    state.filter = c.getAttribute('data-filter'); renderRounds();
  });
  $('#roundSearch').addEventListener('input', function (e) { state.query = e.target.value; renderRounds(); });

  $('#roundList').addEventListener('click', function (e) {
    var lb = e.target.closest('[data-lb]');
    if (lb) { openLightbox(lb.getAttribute('data-lb'), lb.getAttribute('data-cap')); return; }
    var ed = e.target.closest('[data-edit]');
    if (ed) { openRoundModal(state.rounds.filter(function (r) { return r.id === ed.getAttribute('data-edit'); })[0]); return; }
    var del = e.target.closest('[data-del-round]');
    if (del) {
      var id = del.getAttribute('data-del-round');
      state.rounds = state.rounds.filter(function (r) { return r.id !== id; });
      saveRounds(); renderRounds(); showToast('회차를 삭제했습니다 · 기본 13회차로 되돌리기 가능');
    }
  });

  /* ---------- 회차 추가/편집 모달 ---------- */
  function nextNo() { return state.rounds.reduce(function (m, r) { return Math.max(m, Number(r.no) || 0); }, 0) + 1; }
  function openRoundModal(r, preset) {
    var m = $('#roundModal');
    if (r) {
      $('#rmTitle').textContent = r.no + '회차 수정';
      $('#rmId').value = r.id; $('#rmNo').value = r.no; $('#rmKind').value = r.kind; $('#rmStage').value = r.stage;
      $('#rmRes').value = r.res || ''; $('#rmPhrase').value = r.phrase || ''; $('#rmPrompt').value = r.prompt || '';
      $('#rmResult').value = r.result || ''; $('#rmLink').value = r.link || D.chatUrl;
    } else {
      var p = preset || {};
      $('#rmTitle').textContent = '회차 추가';
      $('#rmId').value = ''; $('#rmNo').value = p.no || nextNo(); $('#rmKind').value = p.kind || '품목'; $('#rmStage').value = p.stage || '단품';
      $('#rmRes').value = p.res || '1200×896'; $('#rmPhrase').value = p.phrase || ''; $('#rmPrompt').value = p.prompt || '';
      $('#rmResult').value = p.result || ''; $('#rmLink').value = p.link || D.chatUrl;
    }
    m.hidden = false;
    setTimeout(function () { $('#rmPrompt').focus(); }, 30);
  }
  function closeRoundModal() { $('#roundModal').hidden = true; }
  $('#addRoundBtn').addEventListener('click', function () { openRoundModal(null); });
  $('#rmCancel').addEventListener('click', closeRoundModal);
  $('#roundModal').addEventListener('click', function (e) { if (e.target === $('#roundModal')) closeRoundModal(); });
  $('#roundForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var id = $('#rmId').value || ('u' + Date.now().toString(36));
    var obj = {
      id: id, no: Number($('#rmNo').value) || nextNo(), kind: $('#rmKind').value, stage: $('#rmStage').value,
      phrase: $('#rmPhrase').value.trim(), prompt: $('#rmPrompt').value.trim(), result: $('#rmResult').value.trim(),
      res: $('#rmRes').value.trim(), link: $('#rmLink').value.trim() || D.chatUrl
    };
    var old = state.rounds.filter(function (r) { return r.id === id; })[0];
    if (old) { if (old.image) obj.image = old.image; state.rounds = state.rounds.map(function (r) { return r.id === id ? obj : r; }); }
    else state.rounds.push(obj);
    state.rounds.sort(function (a, b) { return a.no - b.no; });
    saveRounds(); renderRounds(); closeRoundModal(); showToast(old ? '회차를 수정했습니다' : obj.no + '회차를 추가했습니다');
  });
  $('#resetRounds').addEventListener('click', function () {
    try { localStorage.removeItem(LS.rounds); } catch (e) {}
    state.rounds = defaultRounds(); state.filter = 'all'; state.query = ''; $('#roundSearch').value = '';
    renderRounds(); showToast('기본 13회차로 되돌렸습니다');
  });
  $('#chatLink').href = D.chatUrl;

  // 제작 탭 → 작업 내역에 기록
  $('#saveRoundBtn').addEventListener('click', function () {
    var b = state.builder, so = stageObj(b.stage);
    var kind = /연희|음식백화점/.test(b.phrase) ? '상호' : '품목';
    openRoundModal(null, {
      no: nextNo(), kind: kind,
      stage: b.stage === 'board9' ? '3×3' : b.stage === 'grid4' ? '2×2' : '단품',
      res: so.res, phrase: getLines().join(' / '), prompt: currentPrompt(), result: '', link: D.chatUrl
    });
  });

  /* ============================================================
     3. 품목 · 단가 견적표
     ============================================================ */
  function charCount(s) { return String(s || '').replace(/\s+/g, '').length; }
  function defaultQuote() {
    return { basis: 'item', rows: D.quoteDefaults.map(function (r, i) {
      return { id: 'q' + (i + 1), item: r.item, type: r.type, round: r.round, unitPrice: '', qty: 1, status: r.status, memo: '' };
    }) };
  }
  function loadQuote() {
    var q = lsGet(LS.quote, null);
    if (q && Array.isArray(q.rows)) {
      state.quote = {
        basis: q.basis === 'char' ? 'char' : 'item',
        rows: q.rows.map(function (r, i) {
          return {
            id: r.id || ('q' + Date.now().toString(36) + i), item: r.item || '', type: D.quoteTypes.indexOf(r.type) >= 0 ? r.type : '단품 A4',
            round: r.round || '', unitPrice: r.unitPrice === 0 ? '0' : (r.unitPrice == null ? '' : String(r.unitPrice)), qty: r.qty == null || r.qty === '' ? 1 : r.qty,
            status: D.quoteStatuses.indexOf(r.status) >= 0 ? r.status : '요청', memo: r.memo || ''
          };
        })
      };
    } else state.quote = defaultQuote();
  }
  function saveQuote() { lsSet(LS.quote, state.quote); }

  function rowAmount(r) {
    if (r.unitPrice === '' || r.unitPrice == null) return null;
    var p = parseFloat(r.unitPrice); if (isNaN(p)) return null;
    var q = parseFloat(r.qty); if (isNaN(q) || q < 0) q = 0;
    if (state.quote.basis === 'char') return Math.round(p * charCount(r.item) * q);
    return Math.round(p * q);
  }
  function options(arr, cur) { return arr.map(function (x) { return '<option' + (x === cur ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join(''); }

  function renderQuote() {
    $$('#basisSeg button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-basis') === state.quote.basis ? 'true' : 'false'); });
    $('#basisHint').textContent = state.quote.basis === 'char' ? '글자당: 금액 = 단가 × 글자 수(공백 제외) × 수량' : '건당(장당): 금액 = 단가 × 수량';
    $('#quoteBody').innerHTML = state.quote.rows.map(function (r) {
      return '<tr data-id="' + esc(r.id) + '">' +
        '<td class="col-item" data-label="품목/문구"><input type="text" data-f="item" value="' + esc(r.item) + '" placeholder="품목 또는 문구" aria-label="품목/문구"></td>' +
        '<td class="col-cc" data-label="글자 수"><span class="cc" data-cc>' + charCount(r.item) + '</span></td>' +
        '<td class="col-type" data-label="유형"><select data-f="type" aria-label="유형">' + options(D.quoteTypes, r.type) + '</select></td>' +
        '<td class="col-round" data-label="시안 회차"><input type="text" data-f="round" value="' + esc(r.round) + '" aria-label="시안 회차"></td>' +
        '<td class="col-price num" data-label="단가(원)"><input type="number" inputmode="numeric" min="0" step="100" data-f="unitPrice" value="' + esc(r.unitPrice) + '" placeholder="직접 입력" aria-label="단가"></td>' +
        '<td class="col-qty num" data-label="수량"><input type="number" inputmode="numeric" min="1" data-f="qty" value="' + esc(r.qty) + '" aria-label="수량"></td>' +
        '<td class="col-amt num" data-label="금액(원)"><span class="amt" data-amt>—</span></td>' +
        '<td class="col-status" data-label="상태"><select data-f="status" aria-label="상태">' + options(D.quoteStatuses, r.status) + '</select></td>' +
        '<td class="col-memo" data-label="메모"><input type="text" data-f="memo" value="' + esc(r.memo) + '" aria-label="메모"></td>' +
        '<td class="col-del"><button type="button" class="del-btn" data-del="' + esc(r.id) + '" aria-label="행 삭제">×</button></td>' +
        '</tr>';
    }).join('');
    updateQuoteNumbers();
  }
  function updateQuoteNumbers() {
    var supply = 0, any = false;
    state.quote.rows.forEach(function (r) {
      var tr = $('#quoteBody tr[data-id="' + r.id + '"]'); if (!tr) return;
      var cc = tr.querySelector('[data-cc]'); if (cc) cc.textContent = charCount(r.item);
      var amt = rowAmount(r), amtEl = tr.querySelector('[data-amt]');
      if (amtEl) amtEl.textContent = amt == null ? '—' : fmt(amt) + '원';
      if (amt != null) { supply += amt; any = true; }
    });
    var vat = Math.round(supply * 0.1), total = supply + vat;
    $('#sumSupply').textContent = any ? fmt(supply) + '원' : '—';
    $('#sumVat').textContent = any ? fmt(vat) + '원' : '—';
    $('#sumTotal').textContent = any ? fmt(total) + '원' : '—';
    return { any: any, supply: supply, vat: vat, total: total };
  }

  $('#quoteBody').addEventListener('input', function (e) {
    var f = e.target.getAttribute('data-f'); if (!f) return;
    var tr = e.target.closest('tr'); var id = tr.getAttribute('data-id');
    var r = state.quote.rows.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    r[f] = e.target.value;
    saveQuote(); updateQuoteNumbers();
  });
  $('#quoteBody').addEventListener('change', function (e) {
    var f = e.target.getAttribute('data-f'); if (!f) return;
    var tr = e.target.closest('tr'); var id = tr.getAttribute('data-id');
    var r = state.quote.rows.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    r[f] = e.target.value; saveQuote(); updateQuoteNumbers();
  });
  $('#quoteBody').addEventListener('click', function (e) {
    var b = e.target.closest('[data-del]'); if (!b) return;
    var id = b.getAttribute('data-del');
    state.quote.rows = state.quote.rows.filter(function (r) { return r.id !== id; });
    saveQuote(); renderQuote();
  });
  $('#addRow').addEventListener('click', function () {
    state.quote.rows.push({ id: 'q' + Date.now().toString(36) + Math.floor(Math.random() * 1000), item: '', type: '단품 A4', round: '', unitPrice: '', qty: 1, status: '요청', memo: '' });
    saveQuote(); renderQuote();
    var rows = $$('#quoteBody tr'); var last = rows[rows.length - 1];
    if (last) { var inp = last.querySelector('input[data-f="item"]'); if (inp) inp.focus(); }
  });
  $$('#basisSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      state.quote.basis = b.getAttribute('data-basis'); saveQuote(); renderQuote();
    });
  });
  $('#bulkApply').addEventListener('click', function () {
    var v = $('#bulkPrice').value;
    if (v === '' || isNaN(parseFloat(v))) { showToast('일괄 단가를 먼저 입력하세요'); return; }
    state.quote.rows.forEach(function (r) { r.unitPrice = String(v); });
    saveQuote(); renderQuote(); showToast('전체 ' + state.quote.rows.length + '개 품목에 단가 ' + fmt(parseFloat(v)) + '원을 적용했습니다');
  });

  function quoteSummary() {
    var t = updateQuoteNumbers();
    var L = [];
    L.push('[POP 글씨 견적 요약 · ' + (state.quote.basis === 'char' ? '글자당 단가' : '건당(장당) 단가') + ']');
    state.quote.rows.forEach(function (r, i) {
      var amt = rowAmount(r);
      var unit = r.unitPrice === '' ? '—' : fmt(parseFloat(r.unitPrice)) + '원';
      L.push((i + 1) + '. ' + (r.item || '(품목 없음)') + ' (' + charCount(r.item) + '자) · ' + r.type + (r.round ? ' · 시안 ' + r.round : '') + ' · ' + (r.qty || 0) + '장 · 단가 ' + unit + ' · 금액 ' + (amt == null ? '—' : fmt(amt) + '원') + ' · ' + r.status + (r.memo ? ' · ' + r.memo : ''));
    });
    L.push('');
    L.push('공급가 합계: ' + (t.any ? fmt(t.supply) + '원' : '—'));
    L.push('부가세 (10%): ' + (t.any ? fmt(t.vat) + '원' : '—'));
    L.push('총액 (부가세 포함): ' + (t.any ? fmt(t.total) + '원' : '—'));
    return L.join('\n');
  }
  $('#copyQuote').addEventListener('click', function () { copyText(quoteSummary(), '견적 요약을 복사했습니다'); });

  function downloadFile(name, content, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }
  function stamp() { var d = new Date(); var p = function (n) { return (n < 10 ? '0' : '') + n; }; return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()); }
  function csvCell(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }
  function quoteCsv() {
    var t = updateQuoteNumbers();
    var rows = [['품목/문구', '글자 수', '유형', '시안 회차', '단가(원)', '수량', '금액(원)', '상태', '메모']];
    state.quote.rows.forEach(function (r) {
      var amt = rowAmount(r);
      rows.push([r.item, charCount(r.item), r.type, r.round, r.unitPrice === '' ? '' : r.unitPrice, r.qty, amt == null ? '' : amt, r.status, r.memo]);
    });
    rows.push([]);
    rows.push(['공급가 합계', '', '', '', '', '', t.any ? t.supply : '', '', '']);
    rows.push(['부가세(10%)', '', '', '', '', '', t.any ? t.vat : '', '', '']);
    rows.push(['총액(부가세 포함)', '', '', '', '', '', t.any ? t.total : '', '', '']);
    rows.push(['계산 기준', state.quote.basis === 'char' ? '글자당 단가' : '건당(장당) 단가', '', '', '', '', '', '', '']);
    return '\ufeff' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
  }
  $('#csvBtn').addEventListener('click', function () {
    downloadFile('POP_견적표_' + stamp() + '.csv', quoteCsv(), 'text/csv;charset=utf-8');
    showToast('CSV 파일을 내려받았습니다');
  });
  $('#jsonBtn').addEventListener('click', function () {
    downloadFile('POP_견적_백업_' + stamp() + '.json', JSON.stringify({ app: 'pop-studio', kind: 'quote', exportedAt: new Date().toISOString(), basis: state.quote.basis, rows: state.quote.rows }, null, 2), 'application/json');
    showToast('JSON 백업을 내려받았습니다');
  });
  $('#jsonLoadBtn').addEventListener('click', function () { $('#jsonInput').click(); });
  $('#jsonInput').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var o = JSON.parse(rd.result);
        var rows = Array.isArray(o) ? o : o.rows;
        if (!Array.isArray(rows)) throw new Error('rows 없음');
        state.quote = {
          basis: (o.basis === 'char') ? 'char' : 'item',
          rows: rows.map(function (r, i) {
            return { id: r.id || ('j' + Date.now().toString(36) + i), item: r.item || '', type: D.quoteTypes.indexOf(r.type) >= 0 ? r.type : '단품 A4', round: r.round || '', unitPrice: r.unitPrice == null ? '' : String(r.unitPrice), qty: r.qty == null || r.qty === '' ? 1 : r.qty, status: D.quoteStatuses.indexOf(r.status) >= 0 ? r.status : '요청', memo: r.memo || '' };
          })
        };
        saveQuote(); renderQuote(); showToast('견적을 불러왔습니다 (' + state.quote.rows.length + '개 품목)');
      } catch (err) { showToast('JSON을 읽지 못했습니다'); }
    };
    rd.readAsText(f); e.target.value = '';
  });

  /* ============================================================
     4. 라이트박스
     ============================================================ */
  function openLightbox(src, cap) {
    $('#lbImg').src = src; $('#lbCap').textContent = cap || '';
    $('#lightbox').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    $('#lightbox').hidden = true; $('#lbImg').removeAttribute('src'); $('#lbCap').textContent = '';
    document.body.style.overflow = '';
  }
  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lightbox').addEventListener('click', function (e) { if (e.target === $('#lightbox') || e.target === $('#lbImg')) closeLightbox(); });
  var lbY = null;
  $('#lightbox').addEventListener('touchstart', function (e) { lbY = e.touches[0].clientY; }, { passive: true });
  $('#lightbox').addEventListener('touchmove', function (e) {
    if (lbY == null) return;
    var dy = e.touches[0].clientY - lbY;
    if (dy > 80) { lbY = null; closeLightbox(); }
  }, { passive: true });
  var mdY = null;
  $('#roundModal').addEventListener('touchstart', function (e) { mdY = (e.target === $('#roundModal')) ? e.touches[0].clientY : null; }, { passive: true });
  $('#roundModal').addEventListener('touchmove', function (e) {
    if (mdY == null) return;
    if (e.touches[0].clientY - mdY > 90) { mdY = null; closeRoundModal(); }
  }, { passive: true });
  $$('.sample-open').forEach(function (b) {
    b.addEventListener('click', function () { openLightbox(b.getAttribute('data-img'), b.getAttribute('data-cap')); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('#lightbox').hidden) { closeLightbox(); return; }
    if (!$('#roundModal').hidden) closeRoundModal();
  });

  /* ============================================================
     초기화
     ============================================================ */
  renderStages(); renderMods(); renderRings(); renderPalettes(); renderIlls(); renderSwitches();
  $('#mainPhrase').value = state.builder.phrase;
  renderPrompt(); renderPreview();
  loadRounds(); renderRounds();
  loadQuote(); renderQuote();

  if (window.ResizeObserver) {
    try { new ResizeObserver(function () { fitPreviewScale(); }).observe($('#previewFrame')); } catch (e) {}
  }
  window.addEventListener('resize', fitPreviewScale);
})();
