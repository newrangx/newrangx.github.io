/* ============================================================
   POP 글씨 메이커 — app.js (v4 · 2026-12-28)
   4탭: 제작·프롬프트 작업대 / 작업 회차(목록·칸반·썸네일 보드 + 편집 드로어) / 단가·견적표(시장 벤치마킹·패키지·전환 카피) / 스타일·출력 가이드
   상단: 컴팩트 KPI 요약 스트립
   저장: localStorage (popStudio.*) · 폰·PC 동기화 없음
   BYOK: Gemini API 키는 이 브라우저 localStorage(popStudio.geminiKey)에만 저장, 서버 전송 없음
   ============================================================ */
(function () {
  'use strict';
  var D = window.POP_DATA;
  var R = window.POP_REFS || null;
  var G = window.POP_GLOBAL14 || null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var LS = {
    theme: 'popStudio.theme', builder: 'popStudio.builder', rounds: 'popStudio.rounds',
    quote: 'popStudio.quote', view: 'popStudio.roundView', genKey: 'popStudio.geminiKey',
    refs: 'popStudio.refs', fb: 'popStudio.feedback'
  };
  var PRS_KEY = 'prs-gemini-key'; // 프롬프트 분석 스튜디오(prompt-reverse-studio)가 쓰는 키 — 읽기 전용으로만 본다

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function fmt(n) { return Number(n).toLocaleString('ko-KR'); }
  function tail4(k) { return k && k.length >= 4 ? k.slice(-4) : ''; }
  function stamp() { var d = new Date(); var p = function (n) { return (n < 10 ? '0' : '') + n; }; return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()); }
  function stampDay() { var d = new Date(); var p = function (n) { return (n < 10 ? '0' : '') + n; }; return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()); }

  /* ---------- 토스트 ---------- */
  var toastTimer = null;
  function showToast(msg, act) {
    var t = $('#toast');
    t.textContent = msg;
    if (act && act.label) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tact'; b.textContent = act.label;
      b.addEventListener('click', function () { t.classList.remove('on'); if (act.fn) act.fn(); });
      t.appendChild(b);
    }
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, act ? 4200 : 2100);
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
    var done = function (ok) { showToast(ok ? (okMsg || '복사됨') : '복사에 실패했어요. 내용을 직접 선택해 복사하세요.'); };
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
    var tabs = ['refs', 'make', 'history', 'quote', 'guide'];
    if (tabs.indexOf(name) < 0) name = 'refs';
    $$('.tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    tabs.forEach(function (n) {
      var el = $('#tab-' + n); if (el) el.hidden = n !== name;
    });
    var kpi = $('#kpiStrip'); if (kpi) kpi.hidden = name === 'refs';
    state.tab = name;
    if (name === 'refs' && typeof renderRefs === 'function') renderRefs();
    if (name === 'make' && typeof renderAppliedRef === 'function') { renderAppliedRef(); renderPrompt(); renderLive(); }
    window.scrollTo(0, 0);
  }
  $$('.tab').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
  });

  /* ---------- 상태 ---------- */
  var DEFAULT_BUILDER = {
    preset: 'yeonhui', title: '연희김치 / 음식백화점', sub: '', badge: '',
    icons: [], customIcons: [], bg: 'white', ratio: 'a4l', paletteId: '', sparkle: true, heart: true,
    refPalette: null, refId: '', fbDo: true, fbAvoid: true
  };
  var state = {
    builder: (function () {
      var s = lsGet(LS.builder, null) || {};
      var b = clone(DEFAULT_BUILDER);
      Object.keys(b).forEach(function (k) { if (s[k] !== undefined && s[k] !== null) b[k] = s[k]; });
      if (!s.title && s.phrase) b.title = s.phrase; // v1 저장값 이전
      if (!Array.isArray(b.icons)) b.icons = [];
      if (!Array.isArray(b.customIcons)) b.customIcons = [];
      if (!b.refPalette || typeof b.refPalette !== 'object' || !b.refPalette.main) b.refPalette = null;
      if (!b.refId) b.refId = '';
      return b;
    })(),
    ai: 'gemini',
    rounds: [],
    filter: 'all',
    roundView: 'list',
    query: '',
    quote: null,
    dz: null,
    draggedRow: null,
    tab: 'refs',
    phraseCat: 0
  };
  var AI_LABEL = { gemini: '제미나이', chatgpt: '챗GPT', muse: '뮤즈', pickle: '피클' };
  var AI_NOTE = {
    gemini: '제미나이 채팅에 그대로 붙여넣기 · 연희김치 샘플 2장을 참고 이미지로 함께 올리면 DNA가 더 잘 붙는다',
    chatgpt: '챗GPT 이미지 생성용 · 들어갈 글자를 정확히 고정',
    muse: '뮤즈(영문 이미지 모델)용 · 스타일 레퍼런스를 함께 주면 좋음',
    pickle: '피클 이미지 생성용 · 규격과 스타일을 항목으로 나눠 지정'
  };

  function saveBuilder() { lsSet(LS.builder, state.builder); }
  function allPresets() {
    if (!R) return D.presets.slice();
    return [].concat(D.presets || [], R.styles || [], R.recipes || [], R.globalStyles || [], (G && G.newStyles) || []);
  }
  function presetById(id) {
    var list = allPresets();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function curPreset() {
    return presetById(state.builder.preset) || D.presets[0];
  }
  function curRatio() {
    return D.ratios.filter(function (r) { return r.id === state.builder.ratio; })[0] || D.ratios[0];
  }
  function getLines() {
    return String(state.builder.title || '').split(/[\n\/]+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function getPalette() {
    var preset = curPreset();
    var base = preset.palette;
    if (state.builder.paletteId) {
      var p = D.palettes.filter(function (x) { return x.id === state.builder.paletteId; })[0];
      if (p) return { main: p.main, sub: p.sub, hi: p.hi, ink: p.ink || base.ink, ring: base.ring, badge: base.badge, bg: base.bg };
    }
    if (state.builder.refPalette) {
      return { main: state.builder.refPalette.main, sub: state.builder.refPalette.sub, hi: state.builder.refPalette.hi || base.hi, ink: state.builder.refPalette.ink || base.ink, ring: state.builder.refPalette.ring || base.ring, bg: state.builder.refPalette.bg || base.bg, badge: state.builder.refPalette.badge || base.badge };
    }
    return base;
  }
  function iconsOf() {
    return state.builder.icons.map(function (label) {
      var chip = D.iconChips.filter(function (c) { return c.label === label; })[0];
      return { label: label, emoji: chip ? chip.emoji : '✏️' };
    });
  }
  function charCount(s) { return String(s || '').replace(/\s+/g, '').length; }

  /* ============================================================
     상단 KPI 요약 스트립
     ============================================================ */
  function updateKpi() {
    var rs = state.rounds || [];
    var cnt = { '시안': 0, '컨펌': 0, '완료': 0 };
    rs.forEach(function (r) { cnt[r.status] = (cnt[r.status] || 0) + 1; });
    $('#kpiRounds').textContent = rs.length + '회차';
    $('#kpiRoundsSub').textContent = '상호 ' + rs.filter(function (r) { return r.kind === '상호'; }).length + ' · 품목 ' + rs.filter(function (r) { return r.kind === '품목'; }).length;
    $('#kpiStatus').textContent = '시안 ' + cnt['시안'] + ' · 컨펌 ' + cnt['컨펌'] + ' · 완료 ' + cnt['완료'];
    $('#kpiStatusSub').textContent = '납품 칸반에서 변경';

    var q = state.quote;
    if (!q || !Array.isArray(q.rows)) { $('#kpiPrice').textContent = '미입력'; $('#kpiPriceSub').textContent = ''; return; }
    var filled = q.rows.filter(function (r) { return r.unitPrice !== '' && r.unitPrice != null && !isNaN(parseFloat(r.unitPrice)); });
    if (!filled.length) {
      $('#kpiPrice').textContent = '미입력';
      $('#kpiPriceSub').textContent = '품목 0/' + q.rows.length + ' 단가 입력 · 금액 미확정';
    } else {
      var supply = 0;
      q.rows.forEach(function (r) { var a = rowAmount(r); if (a != null) supply += a; });
      $('#kpiPrice').textContent = '입력 ' + filled.length + '/' + q.rows.length;
      $('#kpiPriceSub').textContent = '공급가 ' + fmt(supply) + '원 · 부가세 별도';
    }
  }

  /* ============================================================
     1. 제작 · 프롬프트 작업대
     ============================================================ */
  function renderPresets() {
    var first = D.presets[0];
    $('#heroDna').innerHTML = first.dna.map(function (d) {
      return '<li><span class="dl-k">' + esc(d[0]) + '</span><span class="dl-v">' + esc(d[1]) + '</span></li>';
    }).join('');
    $('#presetGrid').innerHTML = D.presets.map(function (p) {
      var on = state.builder.preset === p.id;
      return '<button type="button" class="preset-card" data-preset="' + esc(p.id) + '" aria-pressed="' + on + '">' +
        '<span class="pc-top"><span class="pc-no">' + p.no + '</span><b>' + esc(p.name) + '</b><span class="pc-tag' + (p.confirmed ? ' is-confirmed' : '') + '">' + esc(p.badge) + '</span></span>' +
        '<span class="pc-dna">' + esc(p.dnaShort) + '</span>' +
        '</button>';
    }).join('');
    renderPresetDetail();
  }
  function presetSourceLabel(p) {
    if ((D.presets || []).some(function (x) { return x.id === p.id; })) return '뮤대리 추천 레시피(v2)';
    if (R && (R.styles || []).some(function (x) { return x.id === p.id; })) return '지과장 12스타일 라이브러리' + (p.no ? ' · ' + p.no + '번' : '');
    if (R && (R.recipes || []).some(function (x) { return x.id === p.id; })) return '뮤대리 스타일 레시피 6개';
    if (R && (R.globalStyles || []).some(function (x) { return x.id === p.id; })) return '해외 스타일 DNA';
    return '';
  }
  function renderPresetDetail() {
    var p = curPreset(); var box = $('#presetDetail');
    if (p.id === 'yeonhui') { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    var isLegacy = (D.presets || []).some(function (x) { return x.id === p.id; });
    var src = presetSourceLabel(p);
    var extra = '';
    if (p.sample) extra = '<div class="pd-sample"><img src="' + esc(p.sample) + '" alt="' + esc(p.name) + ' 샘플" loading="lazy"><span class="thin">' + esc(p.sampleBy || '') + '</span></div>';
    box.innerHTML = '<div class="pd-head"><b>' + esc(p.name) + '</b><span class="tag' + (p.confirmed ? ' confirmed' : ' rec') + '">' + esc(p.badge || '레시피') + '</span><span class="thin">' + esc(src) + (isLegacy ? ' · 참고용 프롬프트 레시피' : '') + '</span></div>' +
      '<ul class="dna-list">' + p.dna.map(function (d) { return '<li><span class="dl-k">' + esc(d[0]) + '</span><span class="dl-v">' + esc(d[1]) + '</span></li>'; }).join('') + '</ul>' + extra;
  }
  $('#presetGrid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-preset]'); if (!b) return;
    state.builder.preset = b.getAttribute('data-preset');
    state.builder.paletteId = '';
    state.builder.refPalette = null;
    state.builder.refId = '';
    saveBuilder(); renderPresets(); renderPalettes(); renderAppliedRef(); onBuilderChange();
  });

  /* ---------- 소재 아이콘 칩 ---------- */
  function renderIcons() {
    var all = D.iconChips.map(function (c) { return c.label; }).concat(state.builder.customIcons.filter(function (x) {
      return !D.iconChips.some(function (c) { return c.label === x; });
    }));
    $('#iconChips').innerHTML = all.map(function (label) {
      var chip = D.iconChips.filter(function (c) { return c.label === label; })[0];
      var emoji = chip ? chip.emoji : '✏️';
      return '<button type="button" class="chip" data-icon="' + esc(label) + '" aria-pressed="' + (state.builder.icons.indexOf(label) >= 0) + '"><span aria-hidden="true">' + emoji + '</span>' + esc(label) + '</button>';
    }).join('');
  }
  $('#iconChips').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    var v = c.getAttribute('data-icon'); var i = state.builder.icons.indexOf(v);
    if (i >= 0) state.builder.icons.splice(i, 1); else state.builder.icons.push(v);
    saveBuilder(); renderIcons(); onBuilderChange();
  });
  function addIcon() {
    var v = ($('#iconInput').value || '').trim();
    if (!v) { showToast('소재 아이콘을 입력하세요'); return; }
    if (state.builder.customIcons.indexOf(v) < 0 && !D.iconChips.some(function (c) { return c.label === v; })) state.builder.customIcons.push(v);
    if (state.builder.icons.indexOf(v) < 0) state.builder.icons.push(v);
    $('#iconInput').value = ''; renderIcons(); saveBuilder(); onBuilderChange();
  }
  $('#iconAdd').addEventListener('click', addIcon);
  $('#iconInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addIcon(); } });

  /* ---------- 배경 ---------- */
  function renderBgSeg() {
    $('#bgSeg').innerHTML = D.backgrounds.map(function (b) {
      return '<button type="button" data-bg="' + b.id + '" aria-pressed="' + (state.builder.bg === b.id) + '"><b>' + esc(b.name) + '</b><span>' + esc(b.sub) + '</span></button>';
    }).join('');
  }
  $('#bgSeg').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bg]'); if (!b) return;
    state.builder.bg = b.getAttribute('data-bg'); saveBuilder(); renderBgSeg(); onBuilderChange();
  });

  /* ---------- 비율 ---------- */
  function renderRatioSeg() {
    $('#ratioSeg').innerHTML = D.ratios.map(function (r) {
      return '<button type="button" data-ratio="' + r.id + '" aria-pressed="' + (state.builder.ratio === r.id) + '"><b>' + esc(r.name) + '</b><span>' + esc(r.sub) + '</span></button>';
    }).join('');
  }
  $('#ratioSeg').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ratio]'); if (!b) return;
    state.builder.ratio = b.getAttribute('data-ratio'); saveBuilder(); renderRatioSeg(); onBuilderChange();
  });

  /* ---------- 팔레트 ---------- */
  function renderPalettes() {
    var basePal = curPreset().palette;
    var rp = state.builder.refPalette;
    var first = rp ? { id: '', name: '레퍼런스 색 (적용 카드)', desc: '레퍼런스에서 뽑은 주조·보조·배지색', main: rp.main, sub: rp.sub, hi: rp.hi || basePal.hi }
                   : { id: '', name: '프리셋 색 그대로', desc: '선택한 스타일 DNA의 주조색', main: basePal.main, sub: basePal.sub, hi: basePal.hi };
    var items = [first].concat(D.palettes);
    $('#paletteGrid').innerHTML = items.map(function (p) {
      var on = state.builder.paletteId === p.id;
      return '<button type="button" class="pal" data-pal="' + p.id + '" aria-pressed="' + on + '">' +
        '<span class="dots"><i style="background:' + p.main + '"></i><i style="background:' + p.sub + '"></i><i style="background:' + p.hi + '"></i></span>' +
        '<span><b>' + esc(p.name) + '</b><span>' + esc(p.desc) + '</span></span></button>';
    }).join('');
  }
  $('#paletteGrid').addEventListener('click', function (e) {
    var b = e.target.closest('.pal'); if (!b) return;
    state.builder.paletteId = b.getAttribute('data-pal');
    state.builder.refPalette = null;
    saveBuilder(); renderPalettes(); onBuilderChange();
  });

  /* ---------- 스위치 ---------- */
  $('#togSparkle').checked = !!state.builder.sparkle;
  $('#togHeart').checked = !!state.builder.heart;
  $('#togSparkle').addEventListener('change', function (e) { state.builder.sparkle = e.target.checked; saveBuilder(); onBuilderChange(); });
  $('#togHeart').addEventListener('change', function (e) { state.builder.heart = e.target.checked; saveBuilder(); onBuilderChange(); });

  /* ---------- 텍스트 입력 ---------- */
  ['mainTitle', 'subCopy', 'badgeText'].forEach(function (id) {
    var map = { mainTitle: 'title', subCopy: 'sub', badgeText: 'badge' };
    var el = $('#' + id);
    el.value = state.builder[map[id]] || '';
    el.addEventListener('input', function (e) { state.builder[map[id]] = e.target.value; saveBuilder(); onBuilderChange(); });
  });

  /* ---------- 프롬프트 조립 ---------- */
  function linesKo() {
    var lines = getLines(); if (!lines.length) return '(메인 타이틀 미입력)';
    if (lines.length === 1) return '"' + lines[0] + '" 한 줄';
    return lines.map(function (l, i) {
      return '"' + l + '"' + (i === 0 ? ' (1줄, 크게)' : i === lines.length - 1 ? ' (아래 줄, 작게)' : ' (중간 줄)');
    }).join(' / ');
  }
  function linesEn() {
    var lines = getLines(); if (!lines.length) return '(empty)';
    return lines.map(function (l, i) {
      return '"' + l + '"' + (lines.length > 1 ? (i === 0 ? ' (line 1, large)' : i === lines.length - 1 ? ' (bottom line, smaller)' : ' (middle line)') : ' (single line)');
    }).join(' / ');
  }
  function lockKo() {
    var b = state.builder; var s = '이미지 안 한글은 다음 글자만 정확히 쓴다: ' + linesKo();
    if (b.sub) s += ' · 서브 문구 "' + b.sub + '"';
    if (b.badge) s += ' · 뱃지 "' + b.badge + '"';
    s += '. 띄어쓰기·철자·오탈자 금지, 다른 글자·문장을 추가하지 않는다.';
    return s;
  }
  function lockEn() {
    var b = state.builder; var s = 'Render only this exact Korean text, spelled correctly: ' + linesEn();
    if (b.sub) s += '; sub copy "' + b.sub + '"';
    if (b.badge) s += '; badge "' + b.badge + '"';
    s += '. No misspellings, no extra words or sentences.';
    return s;
  }
  function bgKo() {
    var p = curPreset();
    return state.builder.bg === 'white' ? '순수 흰색 #FFFFFF 배경 (종이 질감·그림자 없음, 컷팅·출력용 누끼)' : '컬러 배경 — ' + p.name + ' 대표 배경색 ' + p.palette.bg;
  }
  function bgEn() {
    var p = curPreset();
    return state.builder.bg === 'white' ? 'pure white #FFFFFF background, no paper texture, no shadow, cut-ready' : 'colored flat background (' + p.palette.bg + ' tone)';
  }
  function boardKo() {
    if (state.builder.ratio !== 'board9') return '';
    return 'A4 가로 한 장을 3행 3열(3×3)로 나눠 서로 다른 9안을 한 번에. 칸마다 색·장식·일러스트만 조금씩 다르게 하고 문구는 모두 같게.';
  }
  function paletteKo() {
    var b = state.builder, pal = getPalette();
    var auto = b.paletteId ? '' : ' (프리셋 자동)';
    return '주조색 ' + pal.main + ' · 보조 ' + pal.sub + ' · 하이라이트 ' + pal.hi + ' · 겹 테두리 ' + pal.ring + auto;
  }
  function paletteEn() {
    var pal = getPalette();
    return 'main ' + pal.main + ', secondary ' + pal.sub + ', highlight ' + pal.hi + ', ring border ' + pal.ring;
  }
  function dnaKo() {
    return curPreset().dna.map(function (d) { return d[0] + ': ' + d[1]; }).join(' / ');
  }
  function iconsKo() { return iconsOf().map(function (i) { return i.label; }).join(', '); }
  function iconsEn() { return iconsOf().map(function (i) { return i.label; }).join(', '); }
  function decorKo() {
    var a = []; if (state.builder.sparkle) a.push('노란 4갈래 반짝이'); if (state.builder.heart) a.push('작은 하트');
    return a.join(', ');
  }
  function decorEn() {
    var a = []; if (state.builder.sparkle) a.push('yellow 4-point sparkles'); if (state.builder.heart) a.push('tiny hearts');
    return a.join(', ');
  }
  function countKo() { return state.builder.ratio === 'board9' ? '3×3 9안 보드 1장' : '1장'; }

  function promptGemini() {
    var b = state.builder, p = curPreset(), r = curRatio(); var L = [];
    L.push('[제미나이용 POP 글씨 이미지 요청]');
    L.push('아래 문구로 ' + r.prompt + ' POP 글씨 이미지를 ' + countKo() + ' 만들어 줘.');
    L.push('');
    L.push('· 문구(정확히 이 글자만): ' + linesKo());
    if (b.sub) L.push('· 서브 문구: "' + b.sub + '" — 작은 손글씨 또는 노란 말풍선');
    if (b.badge) L.push('· 가격·강조 뱃지: "' + b.badge + '" — 별/리본 뱃지에 흰 글씨');
    L.push('· 스타일 DNA (' + p.name + '): ' + dnaKo());
    L.push('· 색: ' + paletteKo());
    fbPromptLines('ko').forEach(function (ln) { L.push('· ' + ln); });
    if (iconsOf().length) L.push('· 소재 일러스트: ' + iconsKo() + ' — 작은 2D 손그림');
    if (decorKo()) L.push('· 장식: ' + decorKo());
    L.push('· 배경: ' + bgKo());
    L.push('· 비율: ' + r.name + ' (' + r.sub + ')');
    if (boardKo()) L.push('· 구성: ' + boardKo());
    L.push('· 철자 잠금: ' + lockKo());
    L.push('· 피할 것: ' + p.avoid + ', 여분의 문장');
    return L.join('\n');
  }

  function promptChatGPT() {
    var b = state.builder, p = curPreset(), r = curRatio(); var L = [];
    L.push(r.prompt + ' POP 손글씨 이미지를 만들어 줘.');
    L.push('');
    L.push('■ 이미지 안에 들어갈 글자 (정확히 이 글자만)');
    getLines().forEach(function (l, i) {
      var lines = getLines();
      L.push('- ' + (lines.length > 1 ? (i === 0 ? '1줄(크게)' : i === lines.length - 1 ? '아래 줄(작게)' : (i + 1) + '줄') : '한 줄') + ': "' + l + '"');
    });
    if (b.sub) L.push('- 서브 문구: "' + b.sub + '"');
    if (b.badge) L.push('- 강조 뱃지: "' + b.badge + '"');
    L.push('');
    L.push('■ 글씨 스타일 DNA (' + p.name + ')');
    L.push('- ' + dnaKo());
    L.push('- 색: ' + paletteKo());
    fbPromptLines('ko').forEach(function (ln) { L.push('- ' + ln); });
    if (iconsOf().length) L.push('- 소재 일러스트: ' + iconsKo() + ' (귀여운 2D 손그림)');
    if (decorKo()) L.push('- 장식: ' + decorKo());
    L.push('');
    L.push('■ 배경·비율·출력');
    L.push('- ' + bgKo());
    L.push('- 비율: ' + r.name + ' (' + r.sub + ')');
    if (boardKo()) L.push('- 구성: ' + boardKo());
    L.push('');
    L.push('■ 철자 잠금');
    L.push('- ' + lockKo());
    L.push('- 피할 것: ' + p.avoid);
    return L.join('\n');
  }

  function promptMuse() {
    var b = state.builder, p = curPreset(), r = curRatio(); var L = [];
    L.push('Korean POP sign-painting lettering image, ' + (r.id === 'board9' ? '3×3 sample board on one A4 landscape sheet' : r.id === 'a4p' ? 'A4 portrait (210×297 mm)' : r.id === 'sq' ? 'square 1:1' : 'A4 landscape (297×210 mm)') + '.');
    L.push('');
    L.push('Exact Korean text (render letter-for-letter): ' + linesEn() + '.');
    if (b.sub) L.push('Sub copy: "' + b.sub + '" as small handwritten Korean lettering or a yellow speech bubble.');
    if (b.badge) L.push('Price / emphasis badge: "' + b.badge + '" in a starburst or ribbon badge with white lettering.');
    L.push('Style DNA (' + p.name + '): ' + p.enDna + '.');
    L.push('Palette: ' + paletteEn() + '.');
    fbPromptLines('en').forEach(function (ln) { L.push(ln); });
    if (iconsOf().length) L.push('Small flat 2D hand-drawn accents: ' + iconsEn() + '.');
    if (decorEn()) L.push('Decor: ' + decorEn() + '.');
    L.push('Background: ' + bgEn() + '.');
    if (state.builder.ratio === 'board9') L.push('Layout: one A4 landscape sheet divided into 3 rows × 3 columns, nine different variations of the same text, each tile varying only color, accents and illustration.');
    L.push('Text lock: ' + lockEn());
    L.push('Avoid: ' + p.avoid + '.');
    return L.join('\n');
  }

  function promptPickle() {
    var b = state.builder, p = curPreset(), r = curRatio(); var L = [];
    L.push('[요청] POP 손글씨 이미지 · 스타일 DNA 프리셋 기반');
    L.push('[프리셋] ' + p.name + ' (' + p.badge + ')');
    L.push('[문구]');
    getLines().forEach(function (l, i) { var lines = getLines(); L.push('  · ' + (lines.length > 1 ? (i === 0 ? '메인' : '아래') : '메인') + ' "' + l + '"' + (lines.length > 1 ? (i === 0 ? ' (크게)' : ' (작게)') : '')); });
    if (b.sub) L.push('  · 서브 문구: "' + b.sub + '"');
    if (b.badge) L.push('  · 강조 뱃지: "' + b.badge + '"');
    L.push('[스타일 DNA]');
    p.dna.forEach(function (d) { L.push('  · ' + d[0] + ': ' + d[1]); });
    L.push('  · 색: ' + paletteKo());
    fbPromptLines('ko').forEach(function (ln) { L.push('  · ' + ln); });
    if (iconsOf().length) L.push('  · 소재 일러스트: ' + iconsKo() + ' — 귀여운 2D 손그림');
    if (decorKo()) L.push('  · 장식: ' + decorKo());
    L.push('[구성·출력]');
    L.push('  · 비율: ' + r.name + ' (' + r.sub + ') · ' + countKo());
    if (boardKo()) L.push('  · ' + boardKo());
    L.push('  · 배경: ' + bgKo());
    L.push('  · 철자 잠금: ' + lockKo());
    L.push('[피할 것]');
    L.push('  · ' + p.avoid);
    return L.join('\n');
  }

  var PROMPTS = { gemini: promptGemini, chatgpt: promptChatGPT, muse: promptMuse, pickle: promptPickle };
  function promptFor(ai) { return (PROMPTS[ai] || promptGemini)(); }
  function currentPrompt() { return promptFor(state.ai); }

  function renderPrompt() {
    $('#promptOut').value = currentPrompt();
    $('#aiNote').textContent = AI_NOTE[state.ai] || '';
    if (typeof renderFbOptNote === 'function') renderFbOptNote();
  }
  $$('.ai-tab').forEach(function (b) {
    b.addEventListener('click', function () {
      state.ai = b.getAttribute('data-ai');
      $$('.ai-tab').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      renderPrompt();
    });
  });
  $('#copyPrompt').addEventListener('click', function () { copyText(currentPrompt(), AI_LABEL[state.ai] + ' 프롬프트를 복사했습니다'); });
  $('#aiCopyRow').addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy-ai]'); if (!b) return;
    var ai = b.getAttribute('data-copy-ai');
    copyText(promptFor(ai), AI_LABEL[ai] + ' 프롬프트를 복사했습니다');
  });
  if ($('#optFbDo')) $('#optFbDo').addEventListener('change', function (e) { state.builder.fbDo = e.target.checked; saveBuilder(); renderPrompt(); });
  if ($('#optFbAvoid')) $('#optFbAvoid').addEventListener('change', function (e) { state.builder.fbAvoid = e.target.checked; saveBuilder(); renderPrompt(); });

  function askSentence() {
    var r = curRatio(), p = curPreset();
    var tgt = r.id === 'board9' ? 'A4 가로 한 장에 3×3 9안 POP 글씨 보드 1장'
      : r.id === 'a4p' ? 'A4 세로 POP 글씨 이미지 1장'
      : r.id === 'sq' ? '정사각 1:1 POP 글씨 이미지 1장'
      : 'A4 가로 POP 글씨 이미지 1장';
    var lead = p.confirmed ? '첨부한 스타일 참고해서 ' : '';
    return lead + '아래 문구로 ' + tgt + ' 만들어 줘.\n\n' + currentPrompt();
  }
  $('#copyAskBtn').addEventListener('click', function () { copyText(askSentence(), 'AI에 시키기 문장을 복사했습니다'); });

  /* ---------- 실시간 구도·배치 미리보기 (Canvas) ---------- */
  var liveCanvas = $('#liveCanvas');
  var FONT_STACK = 'Pretendard, "Pretendard Variable", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  var EMOJI_STACK = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function star4(ctx, cx, cy, R, color) {
    ctx.save(); ctx.fillStyle = color; ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 4;
      var rad = i % 2 === 0 ? R : R * 0.32;
      var px = cx + Math.cos(ang) * rad, py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function dot(ctx, x, y, r, color) { ctx.save(); ctx.fillStyle = color || 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }

  function paletteVariant(idx, preset) {
    var p = D.palettes[idx % D.palettes.length];
    var base = preset.palette;
    return { main: p.main, sub: p.sub, hi: p.hi, ink: '#1C1C1C', ring: base.ring, badge: base.badge, bg: base.bg };
  }

  function drawCell(ctx, x, y, w, h, o) {
    var pal = o.pal, b = o.builder || state.builder;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = o.bgColor; ctx.fillRect(x, y, w, h);
    if (o.cellBorder) {
      ctx.strokeStyle = o.cellBorder; ctx.lineWidth = Math.max(1.2, w * 0.005);
      ctx.setLineDash([w * 0.022, w * 0.022]);
      ctx.strokeRect(x + w * 0.014, y + w * 0.014, w - w * 0.028, h - w * 0.028);
      ctx.setLineDash([]);
    }
    ctx.translate(x, y);
    var cx = w / 2, margin = w * 0.055;
    var hasSub = !!o.sub, hasBadge = !!o.badge;
    var icons = o.icons || [];
    var lines = (o.lines && o.lines.length) ? o.lines : ['문구 입력'];
    var topBand = hasSub ? h * 0.135 : 0;
    if (hasBadge && !hasSub) topBand = Math.max(topBand, h * 0.1);
    if (hasSub && hasBadge) topBand = h * 0.185;
    var bottomBand = icons.length ? h * 0.165 : 0;
    var areaTop = margin + topBand;
    var areaH = Math.max(10, h - areaTop - bottomBand - margin * 0.5);
    var maxLen = Math.max.apply(null, lines.map(function (l) { return Array.from(l).length; }).concat([1]));
    var fs = Math.min((w - margin * 2) / (maxLen * 0.98), areaH / (lines.length * 1.14));
    fs = Math.max(10, fs);

    // ── 반짝이·하트 (글자 뒤) ──
    if (b.sparkle) {
      star4(ctx, w - margin * 0.95, areaTop + fs * 0.75, fs * 0.19, '#FFD84D');
      star4(ctx, margin * 0.95, h - bottomBand - fs * 0.15, fs * 0.12, '#FFC400');
      star4(ctx, w * 0.72, margin * 0.7 + topBand * 0.2, fs * 0.085, '#FFE680');
    }
    if (b.heart) {
      ctx.save(); ctx.fillStyle = pal.badge; ctx.font = '900 ' + (fs * 0.34).toFixed(1) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('♥', margin * 1.1, areaTop + fs * 0.1); ctx.restore();
    }

    // ── 메인 타이틀: 스타일 fx(기울기·외곽선 겹 수·그림자·하이라이트) + 입체 그림자 + 2중 외곽선 ──
    var fx = o.fx || {};
    var olLayers = fx.ol == null ? 2 : fx.ol;
    var shadowMul = fx.shadow == null ? 1 : fx.shadow;
    var slantRad = (fx.slant || 0) * Math.PI / 180;
    var hiMode = fx.hi || 'dot';
    var shadowCol = fx.shadowCol || pal.ink;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 ' + fs.toFixed(1) + 'px ' + FONT_STACK;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var lh = fs * 1.14;
    var blockH = lh * lines.length;
    var startCy = areaTop + areaH / 2 - blockH / 2 + lh / 2;
    var midCy = areaTop + areaH / 2;
    ctx.save();
    ctx.translate(cx, midCy); ctx.rotate(-slantRad);
    lines.forEach(function (l, i) {
      var cy = startCy + i * lh - midCy;
      var color = i === 0 ? pal.main : pal.sub;
      if (shadowMul > 0) {
        var ext = Math.max(1, Math.round(fs * 0.075 * shadowMul));
        ctx.fillStyle = shadowCol;
        for (var k = ext; k >= 1; k--) ctx.fillText(l, k * 0.52, cy + k * 0.74);
      }
      if (olLayers >= 2) { ctx.strokeStyle = pal.ring; ctx.lineWidth = fs * 0.25; ctx.strokeText(l, 0, cy); }
      if (olLayers >= 1) {
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = fs * (olLayers >= 2 ? 0.16 : 0.2); ctx.strokeText(l, 0, cy);
        ctx.strokeStyle = pal.ink; ctx.lineWidth = fs * (olLayers >= 2 ? 0.065 : 0.08); ctx.strokeText(l, 0, cy);
      }
      ctx.fillStyle = color; ctx.fillText(l, 0, cy);
      var tw = Math.min(ctx.measureText(l).width, w - margin * 2);
      if (hiMode === 'dot') {
        dot(ctx, -tw * 0.33, cy - fs * 0.26, fs * 0.05);
        dot(ctx, -tw * 0.25, cy - fs * 0.31, fs * 0.03);
      } else if (hiMode === 'bar') {
        ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.9)';
        rr(ctx, -tw * 0.40, cy - fs * 0.36, Math.max(10, tw * 0.22), Math.max(2, fs * 0.055), fs * 0.03); ctx.fill(); ctx.restore();
      } else if (hiMode === 'line') {
        ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1.5, fs * 0.03); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-tw * 0.40, cy - fs * 0.33); ctx.lineTo(-tw * 0.40 + tw * 0.18, cy - fs * 0.33); ctx.stroke(); ctx.restore();
      }
    });
    ctx.restore();

    // ── 서브 문구 말풍선 ──
    if (hasSub) {
      var fs2 = Math.max(10, Math.min(fs * 0.3, h * 0.058, w * 0.06));
      ctx.save();
      ctx.font = '800 ' + fs2.toFixed(1) + 'px ' + FONT_STACK;
      var tw2 = ctx.measureText(o.sub).width;
      var bw = Math.min(tw2 + fs2 * 1.3, w - margin * 2), bh = fs2 * 1.55;
      ctx.translate(cx, margin + bh / 2); ctx.rotate(-0.035);
      rr(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2);
      ctx.fillStyle = '#FFD84D'; ctx.fill();
      ctx.strokeStyle = '#1C1C1C'; ctx.lineWidth = Math.max(1.5, fs2 * 0.09); ctx.stroke();
      ctx.fillStyle = '#1C1C1C'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.sub, 0, fs2 * 0.05);
      ctx.restore();
    }

    // ── 가격·강조 뱃지 ──
    if (hasBadge) {
      var fs3 = Math.max(10, Math.min(fs * 0.27, h * 0.05, w * 0.055));
      ctx.save();
      ctx.font = '900 ' + fs3.toFixed(1) + 'px ' + FONT_STACK;
      var tw3 = ctx.measureText(o.badge).width;
      var bw3 = Math.min(tw3 + fs3 * 1.3, w - margin * 2), bh3 = fs3 * 1.55;
      var by3 = margin + bh3 / 2 + (hasSub ? h * 0.135 : 0);
      ctx.translate(w - margin - bw3 / 2, by3); ctx.rotate(0.07);
      rr(ctx, -bw3 / 2, -bh3 / 2, bw3, bh3, bh3 * 0.3);
      ctx.fillStyle = pal.badge; ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2, fs3 * 0.14); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.badge, 0, fs3 * 0.05);
      ctx.restore();
    }

    // ── 소재 아이콘 (이모지 간이 표시) ──
    if (icons.length) {
      var fsi = Math.min(w, h) * 0.15;
      ctx.save();
      ctx.font = fsi.toFixed(1) + 'px ' + EMOJI_STACK;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var iy = h - margin * 0.65 - fsi * 0.55;
      ctx.fillText(icons[0].emoji, margin * 0.55 + fsi * 0.6, iy);
      if (icons.length > 1) ctx.fillText(icons[1].emoji, w - margin * 0.55 - fsi * 0.6, iy);
      if (icons.length > 2) ctx.fillText(icons[2].emoji, cx, iy - fsi * 0.04);
      ctx.restore();
    }
    ctx.restore();
  }

  function renderLive() {
    if (!liveCanvas) return;
    var b = state.builder, ratio = curRatio(), preset = curPreset(), pal = getPalette();
    var W = ratio.w, H = ratio.h;
    liveCanvas.width = W; liveCanvas.height = H;
    var ctx = liveCanvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = b.bg === 'white' ? '#FFFFFF' : pal.bg;
    ctx.fillRect(0, 0, W, H);
    var icons = iconsOf();
    var lines = getLines();
    var fx = (preset && preset.fx) || null;
    if (ratio.id === 'board9') {
      var pad = W * 0.024, gap = W * 0.012;
      var cw = (W - pad * 2 - gap * 2) / 3, ch = (H - pad * 2 - gap * 2) / 3;
      for (var r = 0; r < 3; r++) {
        for (var c = 0; c < 3; c++) {
          var idx = r * 3 + c;
          var p2 = idx === 0 ? pal : paletteVariant(idx, preset);
          drawCell(ctx, pad + c * (cw + gap), pad + r * (ch + gap), cw, ch, {
            lines: lines, sub: b.sub, badge: b.badge, icons: icons.slice(0, 3),
            pal: p2, bgColor: b.bg === 'white' ? '#FFFFFF' : p2.bg, cellBorder: '#D5DCE5', fx: fx
          });
        }
      }
    } else {
      drawCell(ctx, 0, 0, W, H, {
        lines: lines, sub: b.sub, badge: b.badge, icons: icons.slice(0, 3),
        pal: pal, bgColor: b.bg === 'white' ? '#FFFFFF' : pal.bg, fx: fx
      });
    }
  }

  function saveDraftPng() {
    if (!liveCanvas) return;
    if (liveCanvas.toBlob) {
      liveCanvas.toBlob(function (blob) {
        if (!blob) { showToast('PNG 저장에 실패했습니다'); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = 'POP_구도배치_초안_' + stamp() + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        showToast('구도·배치 초안 PNG를 저장했습니다 · AI 최종 아트 아님(배치 참고용)');
      }, 'image/png');
    } else {
      var a2 = document.createElement('a');
      a2.href = liveCanvas.toDataURL('image/png'); a2.download = 'POP_구도배치_초안_' + stamp() + '.png';
      document.body.appendChild(a2); a2.click(); a2.remove();
    }
  }
  $('#saveDraftPng').addEventListener('click', saveDraftPng);

  function onBuilderChange() {
    renderPrompt();
    renderLive();
    if (typeof renderTaste === 'function') renderTaste();
    if (typeof renderAppliedRef === 'function') renderAppliedRef();
  }

  /* ---------- 결과 이미지 드롭 / 인쇄 미리보기 ---------- */
  function setDz(url, name, revoke) {
    var img = new Image();
    img.onload = function () {
      $('#dzImg').src = url;
      $('#dzMeta').textContent = name + ' · ' + img.naturalWidth + '×' + img.naturalHeight + 'px · A4 가로(297×210mm) 인쇄 미리보기';
      $('#dzPreview').hidden = false;
    };
    img.onerror = function () { showToast('이미지를 열지 못했습니다'); };
    img.src = url;
    state.dz = { url: url, name: name, revoke: !!revoke };
  }
  function handleFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { showToast('이미지 파일만 불러옵니다'); return; }
    var url = URL.createObjectURL(file);
    setDz(url, file.name, true);
    setTimeout(function () {
      var img = $('#dzImg');
      if (img.naturalWidth) $('#dzMeta').textContent = file.name + ' · ' + img.naturalWidth + '×' + img.naturalHeight + 'px · A4 가로(297×210mm) 인쇄 미리보기';
    }, 300);
  }
  $('#pickFile').addEventListener('click', function (e) { e.stopPropagation(); $('#fileInput').click(); });
  $('#dropzone').addEventListener('click', function (e) { if (e.target.closest('button')) return; $('#fileInput').click(); });
  $('#fileInput').addEventListener('change', function (e) { handleFile(e.target.files[0]); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach(function (ev) {
    $('#dropzone').addEventListener(ev, function (e) { e.preventDefault(); $('#dropzone').classList.add('over'); });
  });
  $('#dropzone').addEventListener('dragleave', function () { $('#dropzone').classList.remove('over'); });
  $('#dropzone').addEventListener('drop', function (e) {
    e.preventDefault(); $('#dropzone').classList.remove('over');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });
  $('#dzClear').addEventListener('click', function () {
    if (state.dz && state.dz.revoke && state.dz.url) URL.revokeObjectURL(state.dz.url);
    state.dz = null; $('#dzPreview').hidden = true; $('#dzImg').removeAttribute('src'); $('#dzMeta').textContent = '';
  });
  $('#printBtn').addEventListener('click', function () {
    var sheet = $('#printSheet');
    if (state.dz) {
      sheet.innerHTML = '<img class="print-img" src="' + state.dz.url + '" alt="">';
    } else {
      if (!liveCanvas) return;
      sheet.innerHTML = '<img class="print-img" src="' + liveCanvas.toDataURL('image/png') + '" alt="구도·배치 초안">';
    }
    window.print();
  });

  /* ============================================================
     내 Gemini API 키로 바로 생성 (BYOK)
     ============================================================ */
  var GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';
  var byok = { ownKey: '', prsKey: '', models: [], busy: false, lastImage: null };
  var FALLBACK_GUIDE = "현재 API 키에서 이미지 생성 모델이 열려 있지 않거나 한도 초과예요. 위 '구도·배치 PNG' + 완성 프롬프트를 제미나이·챗GPT·뮤즈에 붙여 넣어 주세요";

  function readKeys() {
    try { byok.ownKey = localStorage.getItem(LS.genKey) || ''; byok.prsKey = localStorage.getItem(PRS_KEY) || ''; }
    catch (e) { byok.ownKey = ''; byok.prsKey = ''; }
  }
  function effectiveKey() { return byok.ownKey || byok.prsKey; }
  function renderKeyStatus() {
    var el = $('#keyStatus');
    if (byok.ownKey) el.textContent = '키 저장됨 · 이 사이트 전용 (끝자리 ' + tail4(byok.ownKey) + ') — 이 브라우저 localStorage에만 저장, 서버·저장소 전송 없음';
    else if (byok.prsKey) el.textContent = '프롬프트 분석 스튜디오에 저장된 키를 읽기 전용으로 사용 중 (끝자리 ' + tail4(byok.prsKey) + ') — 덮어쓰지 않음. 이 사이트 전용으로 바꾸려면 위에 붙여 넣고 키 저장.';
    else el.textContent = '저장된 키 없음 — 키를 넣거나, 위 완성 프롬프트를 복사해 AI 앱에 붙여 넣으세요.';
  }
  function redactKey(s, key) {
    if (!s) return '';
    var t = String(s); if (!key) return t;
    t = t.split(String(key)).join('[KEY]');
    try { t = t.split(encodeURIComponent(key)).join('[KEY]'); } catch (e) {}
    return t.replace(/([?&]key=)[^&\s"']+/gi, '$1[KEY]');
  }
  function apiFieldMsg(data) { return (data && data.error && data.error.message) || (data && data.message) || ''; }
  function geminiErrorText(status, data, key) {
    var raw = redactKey(apiFieldMsg(data), key).replace(/\s+/g, ' ').trim();
    var short = raw.length > 130 ? raw.slice(0, 130) + '…' : raw;
    if (!status) return '네트워크에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.';
    if (status === 400) {
      if (/api[\s_-]?key|API_KEY_INVALID/i.test(raw)) return 'API 키가 올바르지 않습니다. Google AI Studio에서 발급한 키인지 확인해 주세요.';
      return '요청이 올바르지 않습니다(400)' + (short ? ': ' + short : '');
    }
    if (status === 401) return 'API 키가 올바르지 않습니다. 키를 다시 확인해 주세요. (401)';
    if (status === 403) return '이 API 키로는 Gemini API를 사용할 수 없습니다(403). AI Studio에서 API 사용 설정을 확인해 주세요.' + (short ? ' · ' + short : '');
    if (status === 404) return '모델을 찾을 수 없습니다(404). 모델 이름을 확인해 주세요.' + (short ? ' · ' + short : '');
    if (status === 429) return '요청 한도를 초과했습니다(429). 잠시 후 다시 시도해 주세요.' + (short ? ' · ' + short : '');
    if (status >= 500) return 'Gemini 서버 오류입니다(' + status + '). 잠시 후 다시 시도해 주세요.';
    return 'Gemini 호출에 실패했습니다(' + status + ')' + (short ? ': ' + short : '');
  }

  function imageModelInfo(m) {
    var name = String((m && m.name) || '').replace(/^models\//, '');
    var methods = (m && m.supportedGenerationMethods) || [];
    if (!name) return null;
    if (/embedding|veo|tts|audio|live|lyria|robotics|computer-use|transcribe|aqa|deep-research|gemma/i.test(name)) return null;
    if (/^imagen/i.test(name) && (methods.indexOf('predict') !== -1 || methods.indexOf('predictLongRunning') !== -1)) return { name: name, kind: 'predict' };
    if (methods.indexOf('generateContent') !== -1) {
      if (/image|nano-banana|banana/i.test(name)) return { name: name, kind: 'generateContent' };
      var outs = (m.outputModalities || m.supportedOutputModalities || m.output_modalities || []).map(function (x) { return String(x).toUpperCase(); });
      if (outs.indexOf('IMAGE') !== -1) return { name: name, kind: 'generateContent' };
    }
    return null;
  }

  function hideGenGuide() { var g = $('#genGuide'); g.hidden = true; g.innerHTML = ''; }
  function showGenGuide(msg) {
    var g = $('#genGuide'); g.hidden = false;
    g.innerHTML = '<p class="gg-text">' + esc(msg).replace(/\n/g, '<br>') + '</p>' +
      '<div class="gg-actions"><button class="btn sm primary" type="button" data-gg-copy="prompt">완성 프롬프트 복사</button>' +
      '<button class="btn sm" type="button" data-gg-copy="ask">AI에 시키기 문장 복사</button></div>';
  }
  $('#genGuide').addEventListener('click', function (e) {
    var b = e.target.closest('[data-gg-copy]'); if (!b) return;
    if (b.getAttribute('data-gg-copy') === 'prompt') copyText(currentPrompt(), '완성 프롬프트를 복사했습니다');
    else copyText(askSentence(), 'AI에 시키기 문장을 복사했습니다');
  });

  async function refreshModels(silent) {
    var key = effectiveKey(); var sel = $('#modelSelect');
    hideGenGuide();
    if (!key) {
      sel.innerHTML = '<option value="">키를 넣으면 이미지 모델을 조회합니다</option>';
      $('#genStatus').textContent = '';
      return;
    }
    sel.innerHTML = '<option value="">이미지 모델 조회 중…</option>';
    $('#genStatus').textContent = 'ListModels 조회 중…';
    try {
      var found = []; var pageToken = '';
      for (var pg = 0; pg < 5; pg++) {
        var url = GEMINI_BASE + '/models?pageSize=100&key=' + encodeURIComponent(key) + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');
        var res;
        try { res = await fetch(url, { method: 'GET' }); } catch (e) { var ne = new Error('network'); ne.network = true; throw ne; }
        var data = null; try { data = await res.json(); } catch (e) {}
        if (!res.ok) { var er = new Error('http'); er.status = res.status; er.data = data; throw er; }
        var list = (data && Array.isArray(data.models)) ? data.models : [];
        list.forEach(function (m) { var c = imageModelInfo(m); if (c && !found.some(function (x) { return x.name === c.name; })) found.push(c); });
        pageToken = (data && data.nextPageToken) || '';
        if (!pageToken) break;
      }
      byok.models = found;
      if (!found.length) {
        sel.innerHTML = '<option value="">이미지 생성 모델 없음</option>';
        $('#genStatus').textContent = 'ListModels 응답에 imagen/* 또는 image 출력 gemini-* 모델이 없습니다.';
        if (!silent) showGenGuide(FALLBACK_GUIDE);
        return;
      }
      found.sort(function (a, b) { return a.name.localeCompare(b.name); });
      sel.innerHTML = found.map(function (c) {
        return '<option value="' + esc(c.name) + '">' + esc(c.name) + ' — ' + (c.kind === 'predict' ? 'Imagen · predict' : 'Gemini · generateContent (IMAGE)') + '</option>';
      }).join('');
      sel.value = found[0].name;
      $('#genStatus').textContent = 'ListModels에서 이미지 생성 모델 ' + found.length + '개를 찾았습니다.';
    } catch (err) {
      sel.innerHTML = '<option value="">목록 조회 실패 — 아래에 모델 이름 직접 입력</option>';
      var msg;
      if (err && err.network) msg = '네트워크에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.';
      else if (err && (err.status === 400 || err.status === 401)) msg = 'API 키가 올바르지 않습니다. Google AI Studio에서 발급한 키인지 확인해 주세요.';
      else msg = geminiErrorText(err && err.status, err && err.data, key);
      $('#genStatus').textContent = '모델 목록 조회 실패: ' + msg;
    }
  }

  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      var rd = new FileReader();
      rd.onload = function () { var s = String(rd.result || ''); resolve(s.slice(s.indexOf(',') + 1)); };
      rd.onerror = function () { reject(new Error('파일을 읽지 못했습니다')); };
      rd.readAsDataURL(blob);
    });
  }
  function extractGeminiImage(data) {
    var cand = data && data.candidates && data.candidates[0];
    var parts = (cand && cand.content && cand.content.parts) || [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i] || {};
      var idata = p.inlineData || p.inline_data;
      if (idata && idata.data) return { mime: idata.mimeType || idata.mime_type || 'image/png', b64: idata.data };
    }
    return null;
  }
  function extractGeminiText(data) {
    var cand = data && data.candidates && data.candidates[0];
    var parts = (cand && cand.content && cand.content.parts) || [];
    return parts.map(function (p) { return (p && p.text) || ''; }).join(' ').trim();
  }

  async function callImagenPredict(key, model, prompt, ratio) {
    var url = GEMINI_BASE + '/models/' + encodeURIComponent(model) + ':predict?key=' + encodeURIComponent(key);
    var body = { instances: [{ prompt: prompt }], parameters: { sampleCount: 1, aspectRatio: ratio.imagen || '4:3' } };
    var res;
    try { res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error('네트워크에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.'); }
    var data = null; try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error(geminiErrorText(res.status, data, key));
    var preds = (data && data.predictions) || [];
    var p0 = preds[0] || {};
    if (p0.raiFilteredReason) throw new Error('이미지가 안전 필터로 거부되었습니다: ' + p0.raiFilteredReason);
    var b64 = p0.bytesBase64Encoded || (p0.image && p0.image.bytesBase64Encoded) || '';
    if (!b64) throw new Error('응답에 이미지 데이터가 없습니다. 이 모델이 이미지 생성을 지원하지 않거나 프롬프트가 거부됐을 수 있습니다.');
    return { mime: p0.mimeType || 'image/png', b64: b64 };
  }

  async function callGeminiImage(key, model, prompt, preset) {
    var parts = [];
    var refUsed = false;
    if ($('#useRefChk').checked && preset.confirmed && preset.refs && preset.refs.length) {
      try {
        var rb = await fetch(preset.refs[0].src).then(function (r) { return r.blob(); });
        var b64ref = await blobToBase64(rb);
        parts.push({ inlineData: { mimeType: rb.type || 'image/webp', data: b64ref } });
        refUsed = true;
      } catch (e) { refUsed = false; }
    }
    var text = (refUsed ? '첨부한 이미지는 연희김치 3D 손글씨 POP 스타일 참고 샘플이다. 이 스타일 그대로 아래 문구로 새 이미지를 만들어 줘.\n\n' : '') + prompt;
    parts.push({ text: text });
    var url = GEMINI_BASE + '/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(key);
    var configs = [{ responseModalities: ['TEXT', 'IMAGE'] }, { responseModalities: ['IMAGE'] }, null];
    var lastErr = '';
    for (var i = 0; i < configs.length; i++) {
      var body = { contents: [{ role: 'user', parts: parts }] };
      if (configs[i]) body.generationConfig = configs[i];
      var res;
      try { res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
      catch (e) { throw new Error('네트워크에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.'); }
      var data = null; try { data = await res.json(); } catch (e) {}
      if (res.ok) {
        var parsed = extractGeminiImage(data);
        if (parsed) return parsed;
        var txt = extractGeminiText(data);
        var fr = data && data.candidates && data.candidates[0] && data.candidates[0].finishReason;
        throw new Error('응답에 이미지가 없습니다.' + (txt ? ' 모델 응답: ' + txt.slice(0, 140) : '') + (fr ? ' (finishReason: ' + fr + ')' : '') + ' — 모델이 이미지 출력을 지원하지 않거나 안전 필터로 차단됐을 수 있습니다.');
      }
      var msg400 = apiFieldMsg(data);
      lastErr = geminiErrorText(res.status, data, key);
      if (res.status === 400 && /responseModalities|response_modalities|modality|generationConfig|Unknown name|Invalid JSON payload/i.test(msg400)) continue;
      break;
    }
    throw new Error(lastErr || 'Gemini 이미지 생성 호출에 실패했습니다.');
  }

  function showGenResult(dataUrl, model, secs, kb) {
    var box = $('#genResult'); box.hidden = false;
    box.innerHTML = '<div class="gr-head"><b>' + esc(model) + '</b><span class="rmeta">' + esc(secs) + '초 · ' + kb + 'KB</span></div>' +
      '<img src="' + dataUrl + '" alt="Gemini 이미지 생성 결과">' +
      '<div class="gg-actions"><button class="btn sm primary" type="button" data-gr="use">A4 가로 인쇄 미리보기에 다시 올리기</button>' +
      '<button class="btn sm" type="button" data-gr="open">새 창에서 원본 열기</button></div>';
    byok.lastImage = { url: dataUrl, model: model };
    setDz(dataUrl, 'gemini-' + model + '.png', false);
  }
  $('#genResult').addEventListener('click', function (e) {
    var b = e.target.closest('[data-gr]'); if (!b || !byok.lastImage) return;
    var act = b.getAttribute('data-gr');
    if (act === 'use') { setDz(byok.lastImage.url, 'gemini-' + byok.lastImage.model + '.png', false); showToast('A4 가로 인쇄 미리보기에 올렸습니다'); }
    else if (act === 'open') {
      fetch(byok.lastImage.url).then(function (r) { return r.blob(); }).then(function (blob) {
        var u = URL.createObjectURL(blob); window.open(u, '_blank', 'noopener');
        setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      }).catch(function () { showToast('원본을 열지 못했습니다'); });
    }
  });

  async function runGenerate() {
    if (byok.busy) return;
    var key = effectiveKey();
    if (!key) {
      showGenGuide('먼저 Gemini API 키를 넣어 주세요. 키 없이도 위 완성 프롬프트를 복사해 제미나이·챗GPT·뮤즈에 붙여 넣으면 됩니다.');
      return;
    }
    var selVal = $('#modelSelect').value;
    var manual = ($('#manualModel').value || '').trim();
    var model = manual || selVal;
    if (!model) { $('#genStatus').textContent = '이미지 생성 모델이 없습니다. 목록 새로고침 또는 모델 이름 직접 입력.'; showGenGuide(FALLBACK_GUIDE); return; }
    var info = byok.models.filter(function (x) { return x.name === model; })[0];
    var kind = info ? info.kind : (/^imagen/i.test(model) ? 'predict' : 'generateContent');
    var preset = curPreset(), ratio = curRatio();
    var prompt = promptGemini();
    byok.busy = true; $('#genBtn').disabled = true; hideGenGuide();
    var t0 = Date.now();
    $('#genStatus').textContent = model + (kind === 'predict' ? ' · Imagen predict 호출 중…' : ' · Gemini generateContent 호출 중…');
    try {
      var out = kind === 'predict'
        ? await callImagenPredict(key, model, prompt, ratio)
        : await callGeminiImage(key, model, prompt, preset);
      var secs = ((Date.now() - t0) / 1000).toFixed(1);
      var kb = Math.max(1, Math.round(out.b64.length * 0.75 / 1024));
      var dataUrl = 'data:' + out.mime + ';base64,' + out.b64;
      showGenResult(dataUrl, model, secs, kb);
      $('#genStatus').textContent = model + ' 생성 완료 · ' + secs + '초 · A4 가로 인쇄 미리보기로 올렸습니다';
      showToast('이미지를 생성해 A4 가로 인쇄 미리보기에 올렸습니다');
    } catch (err) {
      $('#genStatus').textContent = '생성 실패';
      showGenGuide((err && err.message ? err.message : '이미지 생성에 실패했습니다.') + '\n\n' + FALLBACK_GUIDE);
    } finally {
      byok.busy = false; $('#genBtn').disabled = false;
    }
  }

  $('#keySaveBtn').addEventListener('click', function () {
    var v = ($('#apiKeyInput').value || '').trim();
    if (v.length < 10) { showToast('API 키를 입력해 주세요 (Google AI Studio 발급)'); $('#apiKeyInput').focus(); return; }
    try { localStorage.setItem(LS.genKey, v); } catch (e) {}
    byok.ownKey = v; $('#apiKeyInput').value = '';
    renderKeyStatus(); showToast('키를 이 브라우저에 저장했습니다 · 서버 전송 없음');
    refreshModels(false);
  });
  $('#apiKeyInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('#keySaveBtn').click(); } });
  $('#keyDelBtn').addEventListener('click', function () {
    try { localStorage.removeItem(LS.genKey); } catch (e) {}
    byok.ownKey = ''; renderKeyStatus(); refreshModels(true);
    showToast(byok.prsKey ? '이 사이트 전용 키를 삭제했습니다 · 프롬프트 분석 스튜디오 키로 자동 전환' : '저장된 키를 삭제했습니다');
  });
  $('#modelRefreshBtn').addEventListener('click', function () { refreshModels(false); });
  $('#modelSelect').addEventListener('change', function () { hideGenGuide(); $('#manualModel').value = ''; });
  $('#genBtn').addEventListener('click', runGenerate);

  function initByok() {
    readKeys(); renderKeyStatus();
    if (effectiveKey()) refreshModels(true);
  }

  /* ============================================================
     2. 작업 회차 · 내역 (목록 · 납품 칸반 · 썸네일 보드 · 편집 드로어)
     ============================================================ */
  var ROUND_STATUS = ['시안', '컨펌', '완료'];
  var BOARD_COLORS = ['#FEF9C3', '#DCFCE7', '#FCE7F3', '#E0F2FE', '#FFEDD5', '#EDE9FE'];
  function defaultRounds() { return clone(D.rounds); }
  function normalizeRound(r) {
    if (ROUND_STATUS.indexOf(r.status) < 0) r.status = '시안';
    return r;
  }
  function loadRounds() {
    var arr = lsGet(LS.rounds, null);
    if (Array.isArray(arr) && arr.length) { state.rounds = arr.map(normalizeRound); }
    else { state.rounds = defaultRounds().map(normalizeRound); }
    state.rounds.sort(function (a, b) { return a.no - b.no; });
    var sv = lsGet(LS.view, 'list');
    state.roundView = ['list', 'kanban', 'board'].indexOf(sv) >= 0 ? sv : 'list';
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
      var hay = [String(r.no), r.no + '회차', r.kind, r.stage, r.status, r.phrase, r.prompt, r.result, r.res].join(' ').toLowerCase();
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
  function stClass(s) { return s === '완료' ? 'st-done' : s === '컨펌' ? 'st-confirm' : 'st-draft'; }
  function roundRowHtml(r) {
    var img = r.image ? '<button type="button" class="thumb sm" data-lb="' + esc(r.image) + '" data-cap="' + esc(r.no + '회차 · ' + r.phrase) + '"><img src="' + esc(r.image) + '" alt="' + esc(r.no + '회차 ' + r.phrase) + '"></button>' : '';
    return '<article class="round row-card" data-open-round="' + esc(r.id) + '" tabindex="0" role="button" aria-label="' + esc(r.no) + '회차 편집 드로어 열기">' +
      '<div class="round-head">' +
        '<span class="rno">' + esc(r.no) + '회차</span>' +
        '<span class="tag k-' + esc(r.kind) + '">' + esc(r.kind) + '</span>' +
        '<span class="tag">' + stageLabel(r.stage) + '</span>' +
        '<span class="st-badge ' + stClass(r.status) + '">' + esc(r.status) + '</span>' +
        (r.res ? '<span class="rmeta">' + esc(r.res) + '</span>' : '') +
        '<span class="rphrase">' + esc(r.phrase) + '</span>' +
        '<span class="rmeta row-cc">' + charCount(r.phrase) + '자</span>' +
        '<span class="row-go">편집 ›</span>' +
      '</div>' +
      '<p class="rprompt">' + esc(r.prompt) + '</p>' +
      img +
      '</article>';
  }
  function kanbanHtml(list) {
    return '<div class="kanban">' + ROUND_STATUS.map(function (st) {
      var items = list.filter(function (r) { return r.status === st; });
      return '<section class="lane lane-' + stClass(st) + '" aria-label="' + esc(st) + '">' +
        '<h3 class="lane-head"><span>' + esc(st) + '</span><span class="lane-count">' + items.length + '</span></h3>' +
        '<div class="lane-body">' +
        items.map(function (r) {
          return '<article class="kcard" data-open-round="' + esc(r.id) + '" tabindex="0" role="button" aria-label="' + esc(r.no) + '회차 편집 드로어 열기">' +
            '<div class="kcard-top"><span class="rno">' + esc(r.no) + '회차</span><span class="tag k-' + esc(r.kind) + '">' + esc(r.kind) + '</span><span class="rmeta">' + stageLabel(r.stage) + '</span></div>' +
            '<b class="kcard-phrase">' + esc(r.phrase) + '</b>' +
            '<span class="rmeta">' + esc(r.res || '') + ' · ' + charCount(r.phrase) + '자</span>' +
            '<select class="kcard-move" data-move-round="' + esc(r.id) + '" aria-label="' + esc(r.no) + '회차 납품 상태 변경">' +
              ROUND_STATUS.map(function (s) { return '<option' + (s === r.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
            '</select>' +
            '</article>';
        }).join('') +
        (items.length ? '' : '<p class="lane-empty">없음</p>') +
        '</div></section>';
    }).join('') + '</div>';
  }
  function boardHtml(list) {
    if (!list.length) return '<div class="empty">조건에 맞는 회차가 없습니다.</div>';
    return '<div class="board-grid">' + list.map(function (r, i) {
      var cap = r.no + '회차 · ' + r.phrase;
      if (r.image) {
        return '<article class="bcard has-img" data-open-round="' + esc(r.id) + '" tabindex="0" role="button">' +
          '<button type="button" class="bcard-img" data-lb="' + esc(r.image) + '" data-cap="' + esc(cap) + '" aria-label="' + esc(cap) + ' 크게 보기"><img src="' + esc(r.image) + '" alt="' + esc(cap) + '"></button>' +
          '<div class="bcard-meta"><span class="rno">' + esc(r.no) + '회차</span><span class="st-badge ' + stClass(r.status) + '">' + esc(r.status) + '</span></div>' +
          '<b class="bcard-phrase">' + esc(r.phrase) + '</b><span class="rmeta">' + stageLabel(r.stage) + ' · 실제 캡처</span></article>';
      }
      return '<article class="bcard" data-open-round="' + esc(r.id) + '" tabindex="0" role="button" style="--bc:' + BOARD_COLORS[i % BOARD_COLORS.length] + '">' +
        '<div class="bcard-typo"><span class="rmeta">' + esc(r.kind) + ' · ' + stageLabel(r.stage) + '</span><b>' + esc(r.phrase) + '</b><span class="rmeta">' + charCount(r.phrase) + '자</span></div>' +
        '<div class="bcard-meta"><span class="rno">' + esc(r.no) + '회차</span><span class="st-badge ' + stClass(r.status) + '">' + esc(r.status) + '</span></div></article>';
    }).join('') + '</div>';
  }
  function renderRounds() {
    var list = state.rounds.filter(roundMatches);
    $('#roundCount').textContent = '전체 ' + state.rounds.length + '회차' + (list.length !== state.rounds.length ? ' · 표시 ' + list.length : '');
    var tabBtn = $('#tabBtn-history');
    tabBtn.innerHTML = tabBtn.innerHTML.replace(/작업 회차 \d+/, '작업 회차 ' + state.rounds.length);
    renderFilters();
    $$('#roundViewToggle [data-rview]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-rview') === state.roundView ? 'true' : 'false');
    });
    var el = $('#roundList');
    el.className = 'round-list view-' + state.roundView;
    if (state.roundView === 'kanban') el.innerHTML = kanbanHtml(list);
    else if (state.roundView === 'board') el.innerHTML = boardHtml(list);
    else el.innerHTML = list.length ? list.map(roundRowHtml).join('') : '<div class="empty">조건에 맞는 회차가 없습니다.</div>';
    $('#roundHint').textContent = state.roundView === 'kanban'
      ? '칸반 카드의 상태 셀렉트로 시안·컨펌·완료를 옮긴다. 카드를 누르면 편집 드로어가 열린다.'
      : state.roundView === 'board'
        ? '썸네일 보드: 실제 캡처 2장(4·13회차)과 문구 카드 11장. 이미지를 누르면 크게 보고, 카드를 누르면 편집 드로어가 열린다.'
        : '행을 누르면 오른쪽 편집 드로어가 열린다. 기본 납품 상태는 전부 시안 — 확정한 회차만 컨펌·완료로 바꾼다.';
    updateKpi();
  }
  $('#roundViewToggle').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rview]'); if (!b) return;
    state.roundView = b.getAttribute('data-rview'); lsSet(LS.view, state.roundView); renderRounds();
  });
  $('#filterChips').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    state.filter = c.getAttribute('data-filter'); renderRounds();
  });
  $('#roundSearch').addEventListener('input', function (e) { state.query = e.target.value; renderRounds(); });

  $('#roundList').addEventListener('click', function (e) {
    var lb = e.target.closest('[data-lb]');
    if (lb) { e.stopPropagation(); openLightbox(lb.getAttribute('data-lb'), lb.getAttribute('data-cap')); return; }
    if (e.target.closest('.kcard-move')) return;
    var op = e.target.closest('[data-open-round]');
    if (op) openDrawer(op.getAttribute('data-open-round'));
  });
  $('#roundList').addEventListener('change', function (e) {
    var sel = e.target.closest('[data-move-round]'); if (!sel) return;
    var r = state.rounds.filter(function (x) { return x.id === sel.getAttribute('data-move-round'); })[0];
    if (!r) return;
    r.status = sel.value; saveRounds(); renderRounds();
    showToast(r.no + '회차를 ' + r.status + '(으)로 옮겼습니다');
  });
  $('#roundList').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.target.closest('.kcard-move')) return;
    var op = e.target.closest('[data-open-round]');
    if (op && e.target === op) { e.preventDefault(); openDrawer(op.getAttribute('data-open-round')); }
  });

  /* ---------- 회차 편집 드로어 ---------- */
  function nextNo() { return state.rounds.reduce(function (m, r) { return Math.max(m, Number(r.no) || 0); }, 0) + 1; }
  function openDrawer(id, preset) {
    var d = $('#roundDrawer');
    var r = id ? state.rounds.filter(function (x) { return x.id === id; })[0] : null;
    if (id && !r) return;
    if (r) {
      $('#rdTitle').textContent = r.no + '회차 편집';
      $('#rdSub').textContent = '행 클릭으로 연 편집 드로어 · 바꾸고 저장하면 목록·칸반·썸네일 보드와 KPI가 바로 갱신된다.';
      $('#rmId').value = r.id; $('#rmNo').value = r.no; $('#rmKind').value = r.kind; $('#rmStage').value = r.stage;
      $('#rmStatus').value = ROUND_STATUS.indexOf(r.status) >= 0 ? r.status : '시안';
      $('#rmRes').value = r.res || ''; $('#rmPhrase').value = r.phrase || ''; $('#rmPrompt').value = r.prompt || '';
      $('#rmResult').value = r.result || ''; $('#rmLink').value = r.link || D.chatUrl;
      $('#rmDelete').hidden = false;
    } else {
      var p = preset || {};
      $('#rdTitle').textContent = '새 회차 추가';
      $('#rdSub').textContent = '제작 탭에서 기록하면 현재 문구·프롬프트가 미리 채워진다.';
      $('#rmId').value = ''; $('#rmNo').value = p.no || nextNo(); $('#rmKind').value = p.kind || '품목'; $('#rmStage').value = p.stage || '단품';
      $('#rmStatus').value = '시안';
      $('#rmRes').value = p.res || '1200×896'; $('#rmPhrase').value = p.phrase || ''; $('#rmPrompt').value = p.prompt || '';
      $('#rmResult').value = p.result || ''; $('#rmLink').value = p.link || D.chatUrl;
      $('#rmDelete').hidden = true;
    }
    d.classList.add('open'); $('#drawerBackdrop').classList.add('open');
    d.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    setTimeout(function () { try { $('#rmPhrase').focus(); } catch (e) {} }, 60);
  }
  function closeDrawer() {
    $('#roundDrawer').classList.remove('open'); $('#drawerBackdrop').classList.remove('open');
    $('#roundDrawer').setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
  }
  $('#addRoundBtn').addEventListener('click', function () { openDrawer(null); });
  $('#rdClose').addEventListener('click', closeDrawer);
  $('#rmCancel').addEventListener('click', closeDrawer);
  $('#drawerBackdrop').addEventListener('click', closeDrawer);
  $('#rmDelete').addEventListener('click', function () {
    var id = $('#rmId').value; if (!id) return;
    state.rounds = state.rounds.filter(function (r) { return r.id !== id; });
    saveRounds(); renderRounds(); closeDrawer(); showToast('회차를 삭제했습니다 · 기본 13회차로 되돌리기 가능');
  });
  $('#roundForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var id = $('#rmId').value || ('u' + Date.now().toString(36));
    var obj = {
      id: id, no: Number($('#rmNo').value) || nextNo(), kind: $('#rmKind').value, stage: $('#rmStage').value,
      status: ROUND_STATUS.indexOf($('#rmStatus').value) >= 0 ? $('#rmStatus').value : '시안',
      phrase: $('#rmPhrase').value.trim(), prompt: $('#rmPrompt').value.trim(), result: $('#rmResult').value.trim(),
      res: $('#rmRes').value.trim(), link: $('#rmLink').value.trim() || D.chatUrl
    };
    var old = state.rounds.filter(function (r) { return r.id === id; })[0];
    if (old) { if (old.image) obj.image = old.image; state.rounds = state.rounds.map(function (r) { return r.id === id ? obj : r; }); }
    else state.rounds.push(obj);
    state.rounds.sort(function (a, b) { return a.no - b.no; });
    saveRounds(); renderRounds(); closeDrawer(); showToast(old ? '회차를 수정했습니다' : obj.no + '회차를 추가했습니다');
  });
  $('#resetRounds').addEventListener('click', function () {
    try { localStorage.removeItem(LS.rounds); } catch (e) {}
    state.rounds = defaultRounds().map(normalizeRound); state.filter = 'all'; state.query = ''; $('#roundSearch').value = '';
    renderRounds(); showToast('기본 13회차로 되돌렸습니다');
  });
  $('#chatLink').href = D.chatUrl;

  // 제작 탭 → 작업 내역에 기록
  $('#saveRoundBtn').addEventListener('click', function () {
    var b = state.builder, r = curRatio(), lines = getLines();
    var title = lines[0] || '';
    var kind = /연희|음식백화점/.test(b.title || '') ? '상호' : '품목';
    openDrawer(null, {
      no: nextNo(), kind: kind,
      stage: b.ratio === 'board9' ? '3×3' : '단품',
      res: r.id === 'a4p' ? '990×1400' : r.id === 'sq' ? '1200×1200' : r.id === 'board9' ? '1232×864' : '1200×896',
      phrase: lines.join(' / ') || title, prompt: promptGemini(), result: '', link: D.chatUrl
    });
  });

  /* ============================================================
     3. 품목 · 단가 견적표
     ============================================================ */
  function defaultQuote() {
    return {
      basis: 'item', rows: D.quoteDefaults.map(function (r, i) {
        return { id: 'q' + (i + 1), item: r.item, type: r.type, round: r.round, unitPrice: '', qty: 1, status: r.status, memo: '' };
      })
    };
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
    if (state.quote && state.quote.basis === 'char') return Math.round(p * charCount(r.item) * q);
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
    updateKpi();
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
    downloadFile('POP_견적표_' + stampDay() + '.csv', quoteCsv(), 'text/csv;charset=utf-8');
    showToast('CSV 파일을 내려받았습니다');
  });
  $('#jsonBtn').addEventListener('click', function () {
    downloadFile('POP_견적_백업_' + stampDay() + '.json', JSON.stringify({ app: 'pop-studio', kind: 'quote', exportedAt: new Date().toISOString(), basis: state.quote.basis, rows: state.quote.rows }, null, 2), 'application/json');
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

  /* ---------- 시장 벤치마킹 · 추천 패키지 · 전환 카피 ---------- */
  function renderBench() {
    var B = D.benchmark;
    $('#benchStats').innerHTML = [
      { k: '크몽', v: B.counts.kmong + '건', s: '파일형 5,000원~30,000원' },
      { k: '아이디어스', v: B.counts.idus + '건', s: '실물 코팅 3,500원~13,000원' },
      { k: '숨고', v: '평균 ' + fmt(B.soomgo.average) + '원', s: fmt(B.soomgo.min) + '~' + fmt(B.soomgo.max) + '원 · 견적요청 ' + fmt(B.soomgo.requests) + '건' },
      { k: '인스타그램', v: B.counts.instagram + '건', s: '판매 방식 미확인' },
      { k: '스마트스토어 원문', v: '미확인', s: '상품 URL 확보 실패', unknown: true }
    ].map(function (x) {
      return '<div class="bench-stat' + (x.unknown ? ' is-unknown' : '') + '"><span class="bs-k">' + esc(x.k) + '</span><b class="bs-v">' + esc(x.v) + '</b><span class="bs-s">' + esc(x.s) + '</span></div>';
    }).join('');
    $('#benchNote').textContent = '작성 ' + B.author + ' · 확인일 ' + B.checkedOn + ' · ' + B.smartstoreNote;

    $('#pkgGrid').innerHTML = B.packages.map(function (p) {
      return '<article class="pkg' + (p.recommended ? ' is-rec' : '') + '">' +
        '<div class="pkg-head"><b>' + esc(p.name) + '</b>' + (p.recommended ? '<span class="tag rec">추천</span>' : '') + '</div>' +
        '<div class="pkg-price">' + fmt(p.price) + '원</div>' +
        '<ul class="pkg-inc">' + p.includes.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' +
        '<p class="ai-note">인쇄·코팅·배송 별도</p>' +
        '<button class="btn sm' + (p.recommended ? ' primary' : '') + '" type="button" data-pkg="' + esc(p.id) + '">견적표에 불러오기</button>' +
        '</article>';
    }).join('');
    $('#pkgNote').textContent = B.packageNote;

    $('#benchTable').innerHTML = '<thead><tr><th>플랫폼</th><th>판매자 · 상품</th><th>기본가</th><th>옵션·구성</th><th>평점·리뷰·거래</th><th>원문</th></tr></thead><tbody>' +
      B.entries.map(function (e) {
        return '<tr><td data-label="플랫폼"><b>' + esc(e.platform) + '</b></td>' +
          '<td data-label="판매자·상품">' + esc(e.seller) + ' · ' + esc(e.product) + '</td>' +
          '<td data-label="기본가"><b>' + esc(e.price) + '</b></td>' +
          '<td data-label="옵션·구성">' + esc(e.options) + '</td>' +
          '<td data-label="평점·리뷰·거래">' + esc(e.stats) + '</td>' +
          '<td data-label="원문"><a class="rlink" href="' + esc(e.url) + '" target="_blank" rel="noopener">원문 ↗</a></td></tr>';
      }).join('') + '</tbody>';

    $('#benchBands').innerHTML = '<div class="band-list">' + B.bands.map(function (b) {
      return '<div class="band"><b>' + esc(b.name) + '</b><span>' + esc(b.range) + '</span><span class="thin">' + esc(b.note) + '</span></div>';
    }).join('') + '</div>';
    $('#benchSim').innerHTML = '<div class="band-list">' + B.simulation.map(function (s) {
      return '<div class="band"><b>' + esc(s.name) + ' ' + fmt(s.price) + '원</b><span class="thin">' + esc(s.basis) + '</span> <a class="rlink" href="' + esc(s.url) + '" target="_blank" rel="noopener">근거 ↗</a></div>';
    }).join('') + '</div>';

    var C = B.copy;
    $('#copyKeywords').innerHTML = '<div class="kw-row"><span class="kw-k">칭찬 키워드</span>' + C.praiseKeywords.map(function (k) { return '<span class="kw-chip">' + esc(k) + '</span>'; }).join('') + '</div>' +
      '<blockquote class="kw-quote">“' + esc(C.praiseReview) + '” <span class="thin">— 숨고 후기 원문 1건</span></blockquote>' +
      '<p class="ai-note">불만 키워드: <b>미확인</b> — ' + esc(C.complaintNote) + '</p>';
    $('#benchUnc').textContent = '미확인 항목: ' + B.unconfirmed.join(' / ');
    renderCrossBench();
  }
  /* ---------- 지과장 2026-12-26 교차 비교 (6종 가격 · 수수료 · 실측 12건) ---------- */
  function renderCrossBench() {
    var X = D.benchmark.cross;
    if (!X) return;
    $('#crossStats').innerHTML = (X.stats || []).map(function (x) {
      return '<div class="bench-stat' + (x.unknown ? ' is-unknown' : '') + '"><span class="bs-k">' + esc(x.k) + '</span><b class="bs-v">' + esc(x.v) + '</b><span class="bs-s">' + esc(x.s) + '</span></div>';
    }).join('');
    $('#crossNote').textContent = X.note || '';

    $('#crossTable').innerHTML = '<thead><tr><th>구분</th><th>뮤대리안 (추천 69,000원)</th><th>지과장안 (추천 89,000원)</th></tr></thead><tbody>' +
      (X.compare || []).map(function (r) {
        return '<tr><td data-label="구분"><b>' + esc(r.tier) + '</b></td>' +
          '<td data-label="뮤대리안"><b>' + esc(r.muse) + '</b><br><span class="thin">' + esc(r.museBasis) + '</span></td>' +
          '<td data-label="지과장안"><b>' + esc(r.ji) + '</b><br><span class="thin">' + esc(r.jiBasis) + '</span></td></tr>';
      }).join('') + '</tbody>';

    $('#crossPkgGrid').innerHTML = (X.jiPackages || []).map(function (p) {
      return '<article class="pkg' + (p.recommended ? ' is-rec' : '') + '">' +
        '<div class="pkg-head"><b>' + esc(p.name) + '</b>' + (p.recommended ? '<span class="tag rec">지과장 추천</span>' : '') + '</div>' +
        '<div class="pkg-price">' + fmt(p.price) + '원</div>' +
        '<ul class="pkg-inc">' + p.includes.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' +
        '<p class="ai-note">인쇄·코팅·배송 별도</p>' +
        '<button class="btn sm' + (p.recommended ? ' primary' : '') + '" type="button" data-pkg="' + esc(p.id) + '">견적표에 불러오기</button>' +
        '</article>';
    }).join('');
    $('#crossPkgNote').textContent = (X.compareNote || '') + ' ' + (X.jiPackageNote || '');

    $('#feeTable').innerHTML = '<thead><tr><th>플랫폼</th><th>판매 수수료</th><th>결제(PG)</th><th>부가세(VAT)</th><th>10만원 판매 시 실수령(추정)</th><th>비고</th></tr></thead><tbody>' +
      (X.fees || []).map(function (f) {
        return '<tr><td data-label="플랫폼"><b>' + esc(f.platform) + '</b></td>' +
          '<td data-label="판매 수수료">' + esc(f.fee) + '</td>' +
          '<td data-label="결제(PG)">' + esc(f.pg) + '</td>' +
          '<td data-label="부가세(VAT)">' + esc(f.vat) + '</td>' +
          '<td data-label="실수령(추정)"><b>' + esc(f.net) + '</b></td>' +
          '<td data-label="비고">' + esc(f.note) + '</td></tr>';
      }).join('') + '</tbody>';
    $('#feeNote').textContent = X.feeNote || '';

    $('#crossJiTable').innerHTML = '<thead><tr><th>No</th><th>플랫폼</th><th>판매자 · 상품</th><th>기본가</th><th>옵션·구성</th><th>평점·리뷰·거래</th><th>원문</th></tr></thead><tbody>' +
      (X.jiEntries || []).map(function (e, i) {
        return '<tr><td data-label="No">' + (i + 1) + '</td>' +
          '<td data-label="플랫폼"><b>' + esc(e.platform) + '</b></td>' +
          '<td data-label="판매자·상품">' + esc(e.seller) + ' · ' + esc(e.product) + '</td>' +
          '<td data-label="기본가"><b>' + esc(e.price) + '</b></td>' +
          '<td data-label="옵션·구성">' + esc(e.options) + '</td>' +
          '<td data-label="평점·리뷰·거래">' + esc(e.stats) + '</td>' +
          '<td data-label="원문"><a class="rlink" href="' + esc(e.url) + '" target="_blank" rel="noopener">원문 ↗</a></td></tr>';
      }).join('') + '</tbody>';

    $('#crossJiSim').innerHTML = '<div class="band-list">' + (X.jiSimulation || []).map(function (s) {
      return '<div class="band"><b>' + esc(s.name) + ' ' + fmt(s.price) + '원</b><span>' + esc(s.per) + '</span><span class="thin">' + esc(s.basis) + '</span> <a class="rlink" href="' + esc(s.url) + '" target="_blank" rel="noopener">근거 ↗</a></div>';
    }).join('') + '</div>';
    $('#crossWire').innerHTML = (X.wireframe || []).map(function (w) {
      return '<div class="band"><b>' + esc(w[0]) + '</b><span class="thin">' + esc(w[1]) + '</span></div>';
    }).join('');
    $('#crossAccess').innerHTML = (X.access || []).map(function (a) {
      return '<div class="band"><b>' + esc(a[0]) + '</b><span class="thin">' + esc(a[1]) + '</span></div>';
    }).join('');
    $('#crossAccessNote').textContent = X.accessNote || '';
  }
  function findPkg(id) {
    var B = D.benchmark;
    var all = (B.packages || []).concat((B.cross && B.cross.jiPackages) || []);
    return all.filter(function (p) { return p.id === id; })[0] || null;
  }
  function copyTextFor(kind) {
    var C = D.benchmark.copy;
    if (kind === 'titles') return '[상품 제목 후보 5개]\n' + C.titles.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n');
    if (kind === 'hooks') return '[상세페이지 상단 훅 3개]\n' + C.hooks.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n');
    if (kind === 'points') return '[핵심 차별 포인트 3개]\n' + C.points.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n') + '\n\n[AI 사용 설명]\n' + C.aiNote;
    if (kind === 'ai') return '[AI 사용 설명 문구]\n' + C.aiNote;
    if (kind === 'faq') return '[자주 묻는 질문]\n' + C.faq.map(function (x) { return 'Q. ' + x[0] + '\nA. ' + x[1]; }).join('\n\n');
    return '[POP 글씨 판매 전환 카피 템플릿]\n\n[상품 제목 후보 5개]\n' + C.titles.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n') +
      '\n\n[상세페이지 상단 훅 3개]\n' + C.hooks.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n') +
      '\n\n[핵심 차별 포인트 3개]\n' + C.points.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n') +
      '\n\n[AI 사용 설명]\n' + C.aiNote +
      '\n\n[자주 묻는 질문]\n' + C.faq.map(function (x) { return 'Q. ' + x[0] + '\nA. ' + x[1]; }).join('\n\n') +
      '\n\n[근거 메모] 칭찬 키워드: ' + C.praiseKeywords.join(', ') + ' (숨고 후기 원문 1건). ' + C.complaintNote;
  }
  $('#copyActions').addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy-copy]'); if (!b) return;
    var kind = b.getAttribute('data-copy-copy');
    var text = copyTextFor(kind);
    $('#copyPreview').textContent = text;
    copyText(text, b.textContent.trim() + ' 복사했습니다');
  });
  function applyPkgFromButton(b) {
    if (!b) return;
    var pkg = findPkg(b.getAttribute('data-pkg')); if (!pkg) return;
    var hasTyped = state.quote.rows.some(function (r) { return String(r.unitPrice == null ? '' : r.unitPrice).trim() !== ''; });
    if (hasTyped && !window.confirm('현재 견적표를 ' + pkg.name + ' 패키지 구성으로 교체합니다. 입력한 단가·품목이 바뀝니다. 계속할까요?')) return;
    state.quote = {
      basis: 'item',
      rows: [{ id: 'pkg-' + pkg.id + '-' + Date.now().toString(36), item: pkg.rowItem, type: pkg.rowType, round: '', unitPrice: String(pkg.price), qty: 1, status: '요청', memo: pkg.memo }]
    };
    saveQuote(); renderQuote();
    showToast(pkg.name + ' 패키지(' + fmt(pkg.price) + '원)를 견적표에 불러왔습니다 · 인쇄·배송 별도');
    var top = $('#tab-quote .block');
    if (top && top.scrollIntoView) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('#pkgGrid').addEventListener('click', function (e) { applyPkgFromButton(e.target.closest('[data-pkg]')); });
  $('#crossPkgGrid').addEventListener('click', function (e) { applyPkgFromButton(e.target.closest('[data-pkg]')); });

  /* ============================================================
     5. 레퍼런스 보드 (v3 · 2026-12-27)
        국내 20 + 해외 18 레퍼런스 이미지 · 지과장 12스타일 · 뮤대리 레시피 6 · 해외 스타일 DNA 4
        좋아요 취향 가중치 → 맞춤 POP 프롬프트 조립 + Canvas 미리보기
        저장: localStorage(popStudio.refs) + dsync('pop-studio', key 'feedback_v1')
     ============================================================ */
  var REGIONS = [
    { id: 'all', label: '전체' }, { id: 'kr', label: '한국' }, { id: 'jp', label: '일본' },
    { id: 'us', label: '미국' }, { id: 'eu', label: '유럽' }, { id: 'tw', label: '대만·중화권' }
  ];
  var REGION_LABEL = { kr: '한국', jp: '일본', us: '미국', eu: '유럽', tw: '대만·중화권' };
  var refsState = {
    likes: {}, memos: {}, region: 'all', sort: 'recommend', likeOnly: false, style: 'all', tasteLang: 'ko', shuffle: null, fbFilter: 'all'
  };
  var dsync = null;
  /* v4: dsync 새 키 — app='pop_studio', key='feedback_v1' */
  try { if (window.DSync && !window.POP_DISABLE_SYNC) dsync = window.DSync.open('pop_studio'); } catch (e) { dsync = null; }

  /* ============================================================
     v4 피드백 — 좋아요·건너뛰기(방향 안 맞음) + 사유 16칩 + AI 개선 요청서
     저장: localStorage(popStudio.feedback) + dsync app='pop_studio' key='feedback_v1'
     항목 = { v:'like'|'skip'|'', at:ms, chips:[code…], memo:'', mat:ms }
     ============================================================ */
  var FB_REASONS = [
    { code:'font_off', label:'글씨체 안 맞음', ko:'상품·브랜드에 맞지 않는 글씨체 — 둥근 POP 손글씨 자형과 굵기를 브랜드 톤에 맞춘다', en:'lettering style that clashes with the product or brand — use bold rounded Korean POP brush lettering that fits the brand tone' },
    { code:'old_fashioned', label:'촌스러움·올드함', ko:'촌스럽고 올드한 간판 느낌 — 요즘 한국 POP 손글씨의 깔끔한 제한 팔레트로', en:'dated, tacky or old-fashioned sign-painting look (90s clip-art, muddy gradients)' },
    { code:'hard_read', label:'가독성 떨어짐', ko:'가독성 떨어지는 글자 — 모든 한글 음절을 또렷하게, 글자와 배경 대비를 강하게', en:'hard-to-read lettering: distorted Hangul, broken strokes, low text-background contrast' },
    { code:'color_loud', label:'색감 과함·난잡', ko:'과포화·형광 충돌 색 — 주색 1 + 강조색 1로 3~4색 제한, 조화로운 팔레트로', en:'oversaturated, clashing neon colors and busy multi-color backgrounds' },
    { code:'too_decor', label:'장식 과다', ko:'반짝이·하트·스티커 남발 — 장식은 최소화하고 글씨를 주인공으로', en:'excessive sparkles, hearts, stickers and decorative clutter that crowd the lettering' },
    { code:'too_plain', label:'너무 단순·밋밋', ko:'평면적이고 밋밋한 글자 — 3D 입체 그림자·흰 2중 외곽선·광택 하이라이트를 더한다', en:'flat, plain lettering with no 3D depth, outline or highlight' },
    { code:'weak_pop', label:'POP 느낌 약함', ko:'POP 느낌이 약한 일반 서체 — 굵은 붓글씨, 통통 튀는 자형, 살아있는 색으로 손그림 간판 느낌을 살린다', en:'generic typography or ordinary poster font without hand-painted POP energy' },
    { code:'not_korean', label:'한국 정서 안 맞음', ko:'서양·일본풍 간판 — 한국 동네 가게·시장의 따뜻한 POP 정서와 한국적 모티프로', en:'Western or Japanese sign style that does not feel like a Korean neighborhood shop' },
    { code:'ai_look', label:'AI 티·부자연스러움', ko:'AI 티 나는 뒤틀린 글자·플라스틱 광택 — 펜 압력이 일정하고 손그림 느낌의 자연스러운 선으로', en:'visible AI artifacts: wobbly glyphs, misspelled Hangul, plastic gloss, inconsistent stroke thickness' },
    { code:'hard_to_sell', label:'상업 활용 어려움', ko:'상업 활용이 어려운 디자인 — 출력 여백 충분·순백 #FFFFFF 컷팅 배경·A4 가로 비율로', en:'designs that are hard to use commercially (cropped text, busy background, missing white margin, wrong ratio)' },
    { code:'layout_off', label:'구도·배치 아쉬움', ko:'치우치거나 균형 없는 구도 — 메인 글씨를 중심에 두고 위계·여백을 분명히', en:'unbalanced composition, off-center lettering or awkward hierarchy' },
    { code:'duplicate', label:'비슷한 사례 중복', ko:'이미 있는 사례 반복 — 새 구도·팔레트·모티프로 차별화', en:'repeating a look already covered by previous references' },
    { code:'low_quality', label:'화질·사진 불량', ko:'저해상도·흐림·노이즈 — 고해상도, 선명하고 잘 밝힌 이미지로', en:'low-resolution, blurry, noisy or badly cropped images' },
    { code:'cost_high', label:'예산·제작 난이도 높음', ko:'제작 비용·난이도가 높은 복잡한 디자인 — 소량 인쇄와 빠른 제작이 가능한 실용 구성으로', en:'over-complex designs that are expensive or slow to produce' },
    { code:'industry_off', label:'업종·상품 안 맞음', ko:'업종·상품과 안 맞는 분위기 — 대상 업종(음식·카페·소매)에 맞는 글씨 무드로', en:'style that does not suit the target industry or product' },
    { code:'copy_weak', label:'문구 강조 약함', ko:'메인 문구·가격 뱃지 강조가 약함 — 핵심 문구와 가격 뱃지를 분명한 초점으로', en:'weak emphasis on the main message or price badge' }
  ];
  var FB_REASON_BY_CODE = {};
  FB_REASONS.forEach(function (c) { FB_REASON_BY_CODE[c.code] = c; });
  var FB_GUARD = { likeMin: 5, skipMin: 5 };
  var fb = (function () {
    try {
      var o = JSON.parse(localStorage.getItem(LS.fb) || 'null');
      if (o && o.items && typeof o.items === 'object') return { items: o.items };
    } catch (e) {}
    return { items: {} };
  })();
  function normFbItem(e) {
    if (!e || typeof e !== 'object') return null;
    var v = (e.v === 'like' || e.v === 'skip') ? e.v : '';
    if (!v) return null;
    var out = { v: v, at: Number(e.at) || 0 };
    if (v === 'skip') {
      var ch = [], seen = {};
      if (Array.isArray(e.chips)) e.chips.forEach(function (c) { if (typeof c === 'string' && c && !seen[c]) { seen[c] = 1; ch.push(c); } });
      if (ch.length) out.chips = ch;
      var memo = typeof e.memo === 'string' ? e.memo.trim() : '';
      if (memo) out.memo = memo;
      if (ch.length || memo) { var m = Number(e.mat) || 0; out.mat = m || out.at; }
    }
    return out;
  }
  function mergeFbItem(a, b) {
    if (!a) return b;
    if (!b) return a;
    var aAt = Number(a.at) || 0, bAt = Number(b.at) || 0;
    var vSrc = (bAt >= aAt) ? b : a;
    var out = { v: vSrc.v || '', at: vSrc === b ? bAt : aAt };
    if (out.v === 'skip') {
      var aM = Number(a.mat) || ((a.chips && a.chips.length) || a.memo ? aAt : 0);
      var bM = Number(b.mat) || ((b.chips && b.chips.length) || b.memo ? bAt : 0);
      var mSrc = (bM >= aM) ? b : a, mAt = Math.max(aM, bM);
      if (mSrc.v === 'skip') {
        if (mSrc.chips && mSrc.chips.length) out.chips = mSrc.chips.slice();
        if (mSrc.memo) out.memo = mSrc.memo;
      }
      if (mAt) out.mat = mAt;
    }
    return out;
  }
  function saveFb() { lsSet(LS.fb, { items: fb.items }); }
  function pushFb() {
    if (!dsync || dsync.status() !== 'on') return;
    try { dsync.put('feedback_v1', { items: fb.items, memos: refsState.memos || {}, updatedAt: Date.now() }); } catch (e) {}
  }
  function fbSnapshot(id) { var e = fb.items[id]; return e ? JSON.parse(JSON.stringify(e)) : null; }
  function isLiked(id) { var e = fb.items[id]; return !!(e && e.v === 'like'); }
  function isSkipped(id) { var e = fb.items[id]; return !!(e && e.v === 'skip'); }
  function allCardIds() {
    var ids = [];
    if (R && R.refs) R.refs.forEach(function (r) { ids.push(r.id); });
    if (G && G.cases) G.cases.forEach(function (c) { ids.push(c.id); });
    return ids;
  }
  function countFb(v) { var n = 0; allCardIds().forEach(function (id) { var e = fb.items[id]; if (e && e.v === v) n++; }); return n; }
  function likedCount() { return countFb('like'); }
  function skippedCount() { return countFb('skip'); }
  function skipChipCounts() {
    var rc = {};
    Object.keys(fb.items).forEach(function (id) {
      var e = fb.items[id]; if (!e || e.v !== 'skip' || !Array.isArray(e.chips)) return;
      e.chips.forEach(function (c) { rc[c] = (rc[c] || 0) + 1; });
    });
    return rc;
  }
  /* v4: 사유 칩을 전체 누적 선택 횟수 내림차순(동률은 기본 순서)으로 앞쪽 자동 배치 */
  function sortedFbReasons() {
    var rc = skipChipCounts();
    return FB_REASONS.map(function (c, i) { return { c: c, i: i, n: rc[c.code] || 0 }; })
      .sort(function (a, b) { return (b.n - a.n) || (a.i - b.i); })
      .map(function (x) { return x.c; });
  }
  function skipItemsWithReason() {
    var n = 0;
    Object.keys(fb.items).forEach(function (id) {
      var e = fb.items[id]; if (!e || e.v !== 'skip') return;
      if ((e.chips && e.chips.length) || e.memo) n++;
    });
    return n;
  }
  function fbGuard() {
    var likes = likedCount(), skips = skippedCount(), withR = skipItemsWithReason();
    return { likes: likes, skips: skips, withReason: withR, rate: skips ? withR / skips : 0, needs: likes < FB_GUARD.likeMin || skips < FB_GUARD.skipMin };
  }
  function fbEntries(v) {
    var out = [];
    allCardIds().forEach(function (id) {
      var e = fb.items[id]; if (!e || e.v !== v) return;
      var r = refById(id); if (!r) return;
      out.push({ id: id, r: r, e: e });
    });
    return out;
  }
  function likedEntries() { return fbEntries('like'); }
  function skippedEntries() { return fbEntries('skip'); }
  function refreshFbUi(keepSheet) {
    if (state.tab === 'refs') {
      renderRefGrid();
      renderRefsCount();
      if (G) { renderG14Grid(); updateG14Counts(); }
      renderTaste();
    }
    renderFbTabs(); renderFbSummary(); renderFbOptNote();
    renderPrompt();
    if (!keepSheet && !$('#fbReqModal').hidden) renderFbReqModal();
  }
  function fbSnapshotRestore(id, snap) {
    if (snap) fb.items[id] = snap; else delete fb.items[id];
    saveFb(); pushFb(); refreshFbUi();
  }
  function toggleLike(id) {
    if (isLiked(id)) {
      var snap = fbSnapshot(id);
      delete fb.items[id];
      saveFb(); pushFb(); refreshFbUi();
      showToast('좋아요를 취소했습니다', { label: '실행 취소', fn: function () { fbSnapshotRestore(id, snap); showToast('좋아요 복원'); } });
    } else {
      var snap2 = fbSnapshot(id);
      fb.items[id] = { v: 'like', at: Date.now() };
      saveFb(); pushFb(); refreshFbUi();
      showToast('♥ 좋아요 — 취향 가중치에 반영했습니다 (좋아요 ' + likedCount() + ' · 건너뛰기 ' + skippedCount() + ')', { label: '실행 취소', fn: function () { fbSnapshotRestore(id, snap2); showToast('좋아요 취소됨'); } });
    }
  }
  function skipItem(id) {
    if (!refById(id)) return;
    if (isSkipped(id)) { openFbSheet(id); return; }
    var snap = fbSnapshot(id);
    fb.items[id] = { v: 'skip', at: Date.now() };
    saveFb(); pushFb(); refreshFbUi();
    showToast('건너뛰기 — 기본 목록에서 숨김 (좋아요 ' + likedCount() + ' · 건너뛰기 ' + skippedCount() + ')', { label: '실행 취소', fn: function () { fbSnapshotRestore(id, snap); showToast('건너뛰기 되돌림'); } });
    openFbSheet(id);
  }
  function restoreSkip(id) {
    if (!isSkipped(id)) return;
    var snap = fbSnapshot(id);
    delete fb.items[id];
    saveFb(); pushFb(); refreshFbUi();
    showToast('건너뛰기 해제 — 목록에 복귀', { label: '실행 취소', fn: function () { fbSnapshotRestore(id, snap); showToast('건너뛰기 복원'); } });
  }
  function setSkipFeedback(id, chips, memo) {
    var cur = fb.items[id]; if (!cur || cur.v !== 'skip') return;
    var clean = [];
    (chips || []).forEach(function (c) { if (FB_REASON_BY_CODE[c] && clean.indexOf(c) < 0) clean.push(c); });
    if (clean.length) cur.chips = clean; else delete cur.chips;
    var m = String(memo || '').trim();
    if (m) cur.memo = m; else delete cur.memo;
    cur.mat = Date.now();
    saveFb(); pushFb(); refreshFbUi();
  }
  function migrateLegacyLikes() {
    var changed = 0;
    Object.keys(refsState.likes || {}).forEach(function (id) {
      var lk = refsState.likes[id]; if (!lk || !lk.v) return;
      if (!fb.items[id]) { fb.items[id] = { v: 'like', at: Number(lk.t) || 0 }; changed++; }
    });
    if (changed) saveFb();
    return changed;
  }

  function loadRefsState() {
    var s = lsGet(LS.refs, null);
    if (s && typeof s === 'object') {
      if (s.likes && typeof s.likes === 'object') refsState.likes = s.likes;
      if (s.memos && typeof s.memos === 'object') refsState.memos = s.memos;
      if (REGIONS.some(function (r) { return r.id === s.region; })) refsState.region = s.region;
      if (['recommend', 'liked', 'latest', 'region', 'style', 'random'].indexOf(s.sort) >= 0) refsState.sort = s.sort;
      refsState.likeOnly = !!s.likeOnly;
      if (typeof s.style === 'string') refsState.style = s.style;
      if (s.tasteLang === 'en' || s.tasteLang === 'ko') refsState.tasteLang = s.tasteLang;
      if (s.fbFilter === 'all' || s.fbFilter === 'like' || s.fbFilter === 'skip') refsState.fbFilter = s.fbFilter;
    }
  }
  function refsLocalSnapshot() {
    return { likes: refsState.likes, memos: refsState.memos, region: refsState.region, sort: refsState.sort, likeOnly: refsState.likeOnly, style: refsState.style, tasteLang: refsState.tasteLang, fbFilter: refsState.fbFilter };
  }
  function saveRefsState(skipPush) {
    lsSet(LS.refs, refsLocalSnapshot());
    if (!skipPush) pushFb();
  }
  function refById(id) {
    var f = (R && R.refs || []).filter(function (r) { return r.id === id; })[0];
    if (f) return f;
    if (G) { for (var i = 0; i < G.cases.length; i++) if (G.cases[i].id === id) return g14AsRef(G.cases[i]); }
    return null;
  }
  function refStyleLabel(styleId) {
    var p = presetById(styleId);
    if (!p) return styleId;
    if (p.no) return (p.no < 10 ? '0' : '') + p.no + ' ' + p.name;
    return p.name;
  }
  function renderRefsCount() {
    if (!R) return;
    var el = $('#refsCount'); if (!el) return;
    var total = R.refs.length;
    var kr = R.refs.filter(function (r) { return r.region === 'kr'; }).length;
    var gl = total - kr;
    var parts = {}; R.refs.forEach(function (r) { if (r.region !== 'kr') parts[r.region] = (parts[r.region] || 0) + 1; });
    var shown = refsFiltered().length;
    el.textContent = '실제 레퍼런스 국내 ' + kr + '장 · 해외 ' + gl + '장(일본 ' + (parts.jp || 0) + ' · 미국 ' + (parts.us || 0) + ' · 유럽 ' + (parts.eu || 0) + ' · 대만·중화권 ' + (parts.tw || 0) + ') · 지과장 12스타일 · 뮤대리 레시피 6 · ♥ 좋아요 ' + likedCount() + ' · ⊘ 건너뛰기 ' + skippedCount() + ' · 표시 ' + shown + '장';
  }
  function renderRegionChips() {
    if (!R) return;
    var counts = { all: R.refs.length };
    R.refs.forEach(function (r) { counts[r.region] = (counts[r.region] || 0) + 1; });
    $('#refsRegionChips').innerHTML = REGIONS.map(function (rg) {
      var on = refsState.region === rg.id;
      return '<button type="button" class="chip region-chip r-' + rg.id + '" data-region="' + rg.id + '" aria-pressed="' + on + '">' + esc(rg.label) + ' <span class="chip-n">' + (counts[rg.id] || 0) + '</span></button>';
    }).join('');
  }
  function renderRefStyleOptions() {
    var sel = $('#refStyleSel'); if (!sel || !R) return;
    var seen = [];
    R.refs.forEach(function (r) { if (seen.indexOf(r.styleId) < 0) seen.push(r.styleId); });
    sel.innerHTML = '<option value="all">전체 스타일</option>' + seen.map(function (id) {
      return '<option value="' + esc(id) + '">' + esc(refStyleLabel(id)) + '</option>';
    }).join('');
    sel.value = refsState.style;
  }
  function refsFiltered() {
    if (!R) return [];
    var list = R.refs.slice();
    if (refsState.region !== 'all') list = list.filter(function (r) { return r.region === refsState.region; });
    if (refsState.style !== 'all') list = list.filter(function (r) { return r.styleId === refsState.style; });
    if (refsState.likeOnly) list = list.filter(function (r) { return isLiked(r.id); });
    /* v4: 피드백 필터 — 전체(건너뛰기 제외 기본 목록) / 좋아요 / 건너뛰기 */
    if (refsState.fbFilter === 'like') list = list.filter(function (r) { return isLiked(r.id); });
    else if (refsState.fbFilter === 'skip') list = list.filter(function (r) { return isSkipped(r.id); });
    else list = list.filter(function (r) { return !isSkipped(r.id); });
    var sort = refsState.sort;
    if (sort === 'liked') {
      list.sort(function (a, b) { return (isLiked(b.id) ? 1 : 0) - (isLiked(a.id) ? 1 : 0); });
    } else if (sort === 'latest') {
      list.sort(function (a, b) { return String(b.added || '').localeCompare(String(a.added || '')); });
    } else if (sort === 'region') {
      var ord = { kr: 0, jp: 1, us: 2, eu: 3, tw: 4 };
      list.sort(function (a, b) { return (ord[a.region] - ord[b.region]) || String(a.id).localeCompare(String(b.id)); });
    } else if (sort === 'style') {
      list.sort(function (a, b) { return String(a.styleId).localeCompare(String(b.styleId)) || String(a.id).localeCompare(String(b.id)); });
    } else if (sort === 'random') {
      if (!refsState.shuffle || refsState.shuffle.length !== list.length) {
        var ids = list.map(function (r) { return r.id; });
        for (var i = ids.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
        refsState.shuffle = ids;
      }
      var pos = {}; refsState.shuffle.forEach(function (id, i) { pos[id] = i; });
      list.sort(function (a, b) { return (pos[a.id] || 0) - (pos[b.id] || 0); });
    }
    return list;
  }
  function refCardHtml(r) {
    var liked = isLiked(r.id), skipped = isSkipped(r.id);
    var memo = (refsState.memos[r.id] && refsState.memos[r.id].text) || '';
    var cap = r.title + ' · ' + r.source + ' · ' + (REGION_LABEL[r.region] || '') + ' · ' + r.srcUrl;
    var skipE = fb.items[r.id];
    var skipSum = '';
    if (skipped && skipE) {
      var lbls = (skipE.chips || []).map(function (c) { return FB_REASON_BY_CODE[c] ? FB_REASON_BY_CODE[c].label : c; });
      skipSum = lbls.join(' · ') + (skipE.memo ? (lbls.length ? ' — ' : '') + skipE.memo : '');
    }
    return '<article class="ref-card' + (liked ? ' is-liked' : '') + (skipped ? ' is-skipped' : '') + '" data-ref="' + esc(r.id) + '" data-region="' + esc(r.region) + '">' +
      '<button type="button" class="ref-img" data-lb="' + esc(r.img) + '" data-cap="' + esc(cap) + '" aria-label="' + esc(r.title) + ' 크게 보기">' +
        '<img src="' + esc(r.img) + '" alt="' + esc(r.title) + '" loading="lazy" decoding="async">' +
        '<span class="ref-region-badge r-' + esc(r.region) + '">' + esc(REGION_LABEL[r.region] || '') + '</span>' +
      '</button>' +
      '<div class="ref-body">' +
        '<span class="ref-style-tag">' + esc(refStyleLabel(r.styleId)) + '</span>' +
        '<b class="ref-title">' + esc(r.title) + '</b>' +
        '<p class="ref-note">' + esc(r.note) + '</p>' +
        '<div class="ref-tags">' + (r.tags || []).map(function (t) { return '<span>#' + esc(t) + '</span>'; }).join('') + '</div>' +
        '<a class="ref-src" href="' + esc(r.srcUrl) + '" target="_blank" rel="noopener">' + esc(r.source) + ' ↗</a>' +
        '<div class="ref-acts">' +
          '<button type="button" class="ref-act like" data-ref-act="like" aria-pressed="' + liked + '">♥ 좋아요</button>' +
          '<button type="button" class="ref-act skip" data-ref-act="skip" aria-pressed="' + skipped + '" aria-label="' + (skipped ? '건너뛰기 해제 · 복구' : '건너뛰기(방향 안 맞음)') + '" title="건너뛰기(방향 안 맞음) — 기본 목록에서 숨김 · 사유 선택">' + (skipped ? '↺ 복구' : '⊘ 건너뛰기(방향 안 맞음)') + '</button>' +
          '<button type="button" class="ref-act" data-ref-act="memo" aria-expanded="false">✎ 메모' + (memo ? ' ✓' : '') + '</button>' +
          '<button type="button" class="ref-act primary" data-ref-act="apply">스타일 적용하기</button>' +
        '</div>' +
        (skipped ? '<div class="ref-skipnote" data-ref-act="skip-edit" role="button" tabindex="0" title="건너뛰기 사유 편집"><b>⊘ 건너뜀</b>' + (skipSum ? esc(skipSum) : '사유 선택 · 편집') + '</div>' : '') +
        '<div class="ref-memo" hidden><textarea rows="2" data-memo-input="' + esc(r.id) + '" placeholder="이 레퍼런스 메모 (예: 가격 버스트 형태 참고)">' + esc(memo) + '</textarea></div>' +
      '</div></article>';
  }
  function renderRefGrid() {
    if (!R) return;
    var list = refsFiltered();
    var el = $('#refGrid'); if (!el) return;
    el.innerHTML = list.length ? list.map(refCardHtml).join('') : '<div class="empty ref-empty">조건에 맞는 레퍼런스가 없습니다. 지역·스타일 필터를 바꾸거나 ♥ 좋아요를 눌러 보세요.</div>';
  }
  function renderRefs() {
    if (!R) return;
    renderRegionChips();
    renderRefStyleOptions();
    if ($('#refSort')) $('#refSort').value = refsState.sort;
    if ($('#refLikeOnly')) $('#refLikeOnly').checked = refsState.likeOnly;
    if ($('#refStyleSel')) $('#refStyleSel').value = refsState.style;
    renderRefGrid();
    renderRefsCount();
    renderTaste();
    renderPhraseQuick();
    renderFbTabs();
    renderFbSummary();
    renderFbOptNote();
    var _p = $('#tab-refs');
    if (_p && _p.classList.contains('view-g14')) updateG14Counts();
  }

  /* ---------- v4: 피드백 상단 탭(전체·좋아요·건너뛰기) + 배지(좋아요 N · 건너뛰기 M) ---------- */
  function renderFbTabs() {
    var el = $('#refsFbTabs'); if (!el) return;
    var total = ((R && R.refs) ? R.refs.length : 0) + ((G && G.cases) ? G.cases.length : 0);
    var likeN = likedCount(), skipN = skippedCount();
    var defs = [ ['all', '전체', total - skipN], ['like', '♥ 좋아요', likeN], ['skip', '⊘ 건너뛰기', skipN] ];
    el.innerHTML = defs.map(function (d) {
      var on = refsState.fbFilter === d[0];
      return '<button type="button" role="tab" class="fb-tab' + (d[0] === 'skip' ? ' skip' : '') + '" data-fb="' + d[0] + '" aria-selected="' + on + '">' + d[1] + ' <span class="chip-n">' + d[2] + '</span></button>';
    }).join('');
  }
  function renderFbSummary() {
    var c = $('#fbCounter'); if (!c) return;
    var g = fbGuard();
    c.textContent = '좋아요 ' + g.likes + ' · 건너뛰기 ' + g.skips;
    var b = $('#fbSampleBadge');
    if (b) { b.hidden = !g.needs; }
  }
  function renderFbOptNote() {
    var el = $('#fbOptNote'); if (!el) return;
    var g = fbGuard();
    if (!g.likes && !g.skips) { el.textContent = '피드백 없음 — 레퍼런스에서 좋아요·건너뛰기를 누르면 DO/AVOID가 자동으로 붙습니다'; return; }
    el.textContent = '좋아요 ' + g.likes + ' · 건너뛰기 ' + g.skips + ' · 사유 ' + g.withReason + '건' + (g.needs ? ' · 표본 부족 · 참고용' : ' · 표본 충분');
  }

  /* ---------- 좋아요 취향 가중치 → 맞춤 POP 프롬프트 ---------- */
  function avgHex(liked, prop) {
    var r = 0, g = 0, b = 0, n = 0;
    liked.forEach(function (c) {
      var h = String((c.palette && c.palette[prop]) || '').replace('#', '');
      if (h.length === 6) { r += parseInt(h.slice(0, 2), 16); g += parseInt(h.slice(2, 4), 16); b += parseInt(h.slice(4, 6), 16); n++; }
    });
    if (!n) return '#888888';
    return '#' + [Math.round(r / n), Math.round(g / n), Math.round(b / n)].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase();
  }
  function computeTaste() {
    if (!R) return null;
    var liked = R.refs.filter(function (r) { return isLiked(r.id); });
    if (!liked.length) return null;
    var axes = R.axes;
    var out = { n: liked.length, top: {}, weights: {}, styleCount: {}, palette: {}, liked: liked };
    ['pen', 'outline', 'contrast', 'bg', 'density', 'tone'].forEach(function (ax) {
      var counts = {};
      liked.forEach(function (r) { var v = String(r.traits[ax]); counts[v] = (counts[v] || 0) + 1; });
      var order = axes[ax].order;
      var best = order.slice().sort(function (a, b) { return (counts[b] || 0) - (counts[a] || 0) || order.indexOf(a) - order.indexOf(b); })[0];
      out.top[ax] = best;
      out.weights[ax] = { counts: counts, top: best, label: axes[ax].names[best] || best, pct: Math.round((counts[best] || 0) / liked.length * 100) };
    });
    liked.forEach(function (r) { out.styleCount[r.styleId] = (out.styleCount[r.styleId] || 0) + 1; });
    out.styleTop = Object.keys(out.styleCount).sort(function (a, b) { return out.styleCount[b] - out.styleCount[a]; });
    out.palette.main = avgHex(liked, 'main'); out.palette.sub = avgHex(liked, 'sub'); out.palette.badge = avgHex(liked, 'badge');
    out.palette.ink = (out.top.bg === 'dark') ? '#F8F4E3' : '#111111';
    out.palette.hi = '#FFFFFF'; out.palette.ring = '#FFFFFF';
    out.palette.bg = out.top.bg === 'dark' ? '#16231C' : out.top.bg === 'color' ? '#FFF6DA' : '#FFFFFF';
    var ol = Number(out.top.outline);
    out.fx = { slant: out.top.pen === 'square' ? -6 : 0, ol: ol, shadow: out.top.contrast === 'high' ? 0.9 : 0.4, hi: ol === 0 ? 'none' : (out.top.pen === 'square' ? 'bar' : 'dot'), shadowCol: '' };
    out.basePreset = presetById(out.styleTop[0]) || curPreset();
    out.dna = [
      ['펜', axes.pen.promptKo[out.top.pen]], ['외곽선', axes.outline.promptKo[out.top.outline]],
      ['채도', axes.contrast.promptKo[out.top.contrast]], ['배경', axes.bg.promptKo[out.top.bg]],
      ['밀도', axes.density.promptKo[out.top.density]], ['업종', axes.tone.promptKo[out.top.tone]]
    ];
    return out;
  }
  function tasteLang() { return refsState.tasteLang === 'en' ? 'en' : 'ko'; }
  function tastePromptKo(t) {
    var A = R.axes; var lines = getLines(); var L = [];
    L.push('[내 취향 맞춤 POP 글씨 프롬프트 — 좋아요 ' + t.n + '장 기준]');
    L.push('· 문구: ' + (lines.length ? lines.join(' / ') : '(메인 타이틀 미입력)') + (state.builder.sub ? ' · 서브 "' + state.builder.sub + '"' : '') + (state.builder.badge ? ' · 뱃지 "' + state.builder.badge + '"' : ''));
    L.push('');
    L.push('■ 좋아요에서 뽑은 취향 가중치');
    L.push('- 스타일: ' + t.styleTop.slice(0, 3).map(function (sid) { return refStyleLabel(sid) + ' (' + t.styleCount[sid] + '장)'; }).join(' · '));
    L.push('- 글씨체: ' + A.pen.promptKo[t.top.pen] + ' (' + t.weights.pen.pct + '%)');
    L.push('- 외곽선: ' + A.outline.promptKo[t.top.outline] + ' (' + t.weights.outline.pct + '%)');
    L.push('- 채도·대비: ' + A.contrast.promptKo[t.top.contrast] + ' (' + t.weights.contrast.pct + '%)');
    L.push('- 배경: ' + A.bg.promptKo[t.top.bg] + ' (' + t.weights.bg.pct + '%)');
    L.push('- 장식 밀도: ' + A.density.promptKo[t.top.density] + ' (' + t.weights.density.pct + '%)');
    L.push('- 업종 톤: ' + A.tone.promptKo[t.top.tone] + ' (' + t.weights.tone.pct + '%)');
    L.push('- 색감: 주조 ' + t.palette.main + ' · 보조 ' + t.palette.sub + ' · 배지 ' + t.palette.badge);
    L.push('');
    L.push('■ 완성 지시 (A4 가로 297×210mm)');
    L.push('위 취향 DNA대로 한국 POP 손글씨 이미지 1장을 만들어 줘. ' + A.pen.promptKo[t.top.pen] + ', ' + A.outline.promptKo[t.top.outline] + ', ' + A.contrast.promptKo[t.top.contrast] + ', ' + A.bg.promptKo[t.top.bg] + ', ' + A.density.promptKo[t.top.density] + ', ' + A.tone.promptKo[t.top.tone] + '.');
    L.push('주조색 ' + t.palette.main + ', 보조색 ' + t.palette.sub + ', 배지색 ' + t.palette.badge + '. 흰 여백 15% 이상, 출력용 고해상도, 선명한 한글 정자.');
    L.push('· 철자 잠금: ' + lockKo());
    L.push('· 피할 것: ' + ((t.basePreset && t.basePreset.avoid) || 'watermark, blurry text, misspelled Hangul, cropped text'));
    return L.join('\n');
  }
  function tastePromptEn(t) {
    var A = R.axes; var lines = getLines(); var L = [];
    L.push('[My Taste POP Lettering Prompt — from ' + t.n + ' likes]');
    L.push('Text: ' + (lines.length ? lines.map(function (l) { return '"' + l + '"'; }).join(' / ') : '(title not set)') + (state.builder.sub ? ' ; sub "' + state.builder.sub + '"' : '') + (state.builder.badge ? ' ; badge "' + state.builder.badge + '"' : ''));
    L.push('');
    L.push('Style preferences (weighted by likes)');
    L.push('- Preferred styles: ' + t.styleTop.slice(0, 3).map(function (sid) { return refStyleLabel(sid) + ' x' + t.styleCount[sid]; }).join(', '));
    L.push('- Lettering: ' + A.pen.promptEn[t.top.pen] + ' (' + t.weights.pen.pct + '%)');
    L.push('- Outline: ' + A.outline.promptEn[t.top.outline] + ' (' + t.weights.outline.pct + '%)');
    L.push('- Contrast: ' + A.contrast.promptEn[t.top.contrast] + ' (' + t.weights.contrast.pct + '%)');
    L.push('- Background: ' + A.bg.promptEn[t.top.bg] + ' (' + t.weights.bg.pct + '%)');
    L.push('- Density: ' + A.density.promptEn[t.top.density] + ' (' + t.weights.density.pct + '%)');
    L.push('- Tone: ' + A.tone.promptEn[t.top.tone] + ' (' + t.weights.tone.pct + '%)');
    L.push('- Palette: main ' + t.palette.main + ', secondary ' + t.palette.sub + ', badge ' + t.palette.badge);
    L.push('');
    L.push('Instruction');
    L.push('Create one Korean POP hand-lettering poster on A4 landscape (297x210mm), ' + A.pen.promptEn[t.top.pen] + ', ' + A.outline.promptEn[t.top.outline] + ', ' + A.contrast.promptEn[t.top.contrast] + ', ' + A.bg.promptEn[t.top.bg] + ', ' + A.density.promptEn[t.top.density] + ', ' + A.tone.promptEn[t.top.tone] + ', palette ' + t.palette.main + ' / ' + t.palette.sub + ' / ' + t.palette.badge + ', generous print margin, accurate Hangul spelling.');
    L.push('Text lock: ' + lockEn());
    L.push('Avoid: ' + ((t.basePreset && t.basePreset.avoid) || 'watermark, blurry text, misspelled Hangul, cropped text'));
    return L.join('\n');
  }
  function drawTasteCanvas(t) {
    var cv = $('#tasteCanvas'); if (!cv) return;
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    if (!t) {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#D5DCE5'; ctx.lineWidth = 3; ctx.setLineDash([14, 12]); ctx.strokeRect(22, 22, W - 44, H - 44); ctx.setLineDash([]);
      ctx.fillStyle = '#6B7688'; ctx.font = '700 38px ' + FONT_STACK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('♥ 좋아요를 누르면', W / 2, H / 2 - 32);
      ctx.fillText('내 취향 POP 구도가 여기에 그려집니다', W / 2, H / 2 + 34);
      return;
    }
    var lines = getLines(); if (!lines.length) lines = ['내 취향 POP'];
    var icons = iconsOf().slice(0, 3);
    var pal = t.palette;
    var bgColor = t.top.bg === 'dark' ? pal.bg : t.top.bg === 'color' ? pal.bg : '#FFFFFF';
    drawCell(ctx, 0, 0, W, H, {
      lines: lines, sub: state.builder.sub || '', badge: state.builder.badge || '', icons: icons, pal: pal, bgColor: bgColor, fx: t.fx,
      builder: { sparkle: t.top.density !== 'clean', heart: t.top.density !== 'clean' }
    });
  }
  function renderTaste() {
    if (!R || !$('#tasteOut')) return;
    var t = computeTaste();
    var ko = tasteLang() === 'ko';
    $('#tasteLangKo').setAttribute('aria-pressed', ko ? 'true' : 'false');
    $('#tasteLangEn').setAttribute('aria-pressed', ko ? 'false' : 'true');
    var sum = $('#tasteSummary');
    if (!t) {
      sum.textContent = '좋아요 0장 — 마음에 드는 카드의 ♥를 누르면 자동 조립됩니다';
      $('#tasteWeights').innerHTML = '<p class="tw-empty">좋아요를 누르면 글씨체·외곽선·채도·배경·밀도·업종 6축 가중치가 여기에 쌓입니다.</p>';
      $('#tasteOut').value = '♥ 레퍼런스 카드에 좋아요를 누르면\n좋아요한 스타일·색감·외곽선·질감을 모아\n내 취향 맞춤 POP 프롬프트를 자동 조립합니다.\n\n(아직 좋아요 0장)';
      drawTasteCanvas(null);
      return;
    }
    sum.textContent = '♥ 좋아요 ' + t.n + '장 · ' + t.styleTop.slice(0, 3).map(function (sid) { return refStyleLabel(sid) + ' ' + t.styleCount[sid]; }).join(' · ');
    var order = ['pen', 'outline', 'contrast', 'bg', 'density', 'tone'];
    $('#tasteWeights').innerHTML = order.map(function (ax) {
      var w = t.weights[ax];
      return '<div class="tw-row"><span class="tw-k">' + esc(R.axes[ax].label) + '</span><span class="tw-v">' + esc(w.label) + '</span><span class="tw-bar"><i style="width:' + w.pct + '%"></i></span><span class="tw-p">' + w.pct + '%</span></div>';
    }).join('') +
      '<div class="tw-pal"><span>대표 색감</span>' + ['main', 'sub', 'badge'].map(function (k) { return '<i style="background:' + esc(t.palette[k]) + '"></i><code>' + esc(t.palette[k]) + '</code>'; }).join(' ') + '</div>';
    $('#tasteOut').value = ko ? tastePromptKo(t) : tastePromptEn(t);
    drawTasteCanvas(t);
  }
  function applyTasteToBuilder() {
    var t = computeTaste();
    if (!t) { showToast('먼저 레퍼런스 카드의 ♥ 좋아요를 눌러 주세요'); return; }
    var base = t.basePreset || curPreset();
    state.builder.preset = base.id;
    state.builder.paletteId = '';
    state.builder.refPalette = t.palette;
    state.builder.refId = '';
    state.builder.bg = t.top.bg === 'white' ? 'white' : 'color';
    state.builder.sparkle = t.top.density !== 'clean';
    state.builder.heart = t.top.density !== 'clean';
    saveBuilder(); syncBuilderUi(); setTab('make');
    showToast('좋아요 ' + t.n + '장 취향을 제작 탭에 적용했습니다');
  }

  /* ---------- 스타일 적용 / UI 동기화 ---------- */
  function syncBuilderUi() {
    var b = state.builder;
    [['mainTitle', 'title'], ['subCopy', 'sub'], ['badgeText', 'badge']].forEach(function (pair) { var el = $('#' + pair[0]); if (el) el.value = b[pair[1]] || ''; });
    if ($('#togSparkle')) $('#togSparkle').checked = !!b.sparkle;
    if ($('#togHeart')) $('#togHeart').checked = !!b.heart;
    if ($('#optFbDo')) $('#optFbDo').checked = b.fbDo !== false;
    if ($('#optFbAvoid')) $('#optFbAvoid').checked = b.fbAvoid !== false;
    if (typeof renderFbOptNote === 'function') renderFbOptNote();
    renderPresets(); renderIcons(); renderBgSeg(); renderRatioSeg(); renderPalettes();
    if (typeof renderStyleLib === 'function') renderStyleLib();
    renderAppliedRef(); onBuilderChange();
  }
  function applyPresetById(id, goMake) {
    var p = presetById(id); if (!p) return;
    state.builder.preset = id;
    state.builder.paletteId = '';
    state.builder.refPalette = null;
    state.builder.refId = '';
    if (p.kind === 'global') state.builder.bg = (p.palette && p.palette.bg && p.palette.bg !== '#FFFFFF') ? 'color' : 'white';
    else if (p.kind === 'muse') state.builder.bg = 'white';
    saveBuilder(); syncBuilderUi();
    if (goMake) setTab('make');
    showToast('"' + p.name + '" 프리셋을 적용했습니다');
  }
  function applyRefToBuilder(ref) {
    var p = presetById(ref.styleId) || curPreset();
    state.builder.preset = p.id;
    state.builder.paletteId = '';
    state.builder.refPalette = ref.palette;
    state.builder.refId = ref.id;
    state.builder.bg = ref.traits.bg === 'white' ? 'white' : 'color';
    state.builder.sparkle = ref.traits.density !== 'clean';
    state.builder.heart = ref.traits.density === 'dense';
    saveBuilder(); syncBuilderUi(); setTab('make');
    showToast('"' + ref.title + '" 스타일을 제작 탭에 적용했습니다');
  }
  function renderAppliedRef() {
    var bar = $('#refAppliedBar'); if (!bar) return;
    var ref = (R && state.builder.refId) ? refById(state.builder.refId) : null;
    if (!ref) { bar.hidden = true; bar.innerHTML = ''; return; }
    bar.hidden = false;
    bar.innerHTML = '<span class="ab-k">적용된 레퍼런스</span><b>' + esc(ref.title) + '</b><span class="thin">' + esc(ref.source) + ' · ' + esc(REGION_LABEL[ref.region] || '') + '</span><a class="rlink" href="' + esc(ref.srcUrl) + '" target="_blank" rel="noopener">원본 출처 ↗</a><button type="button" class="btn sm ghost" id="refClearBtn">적용 해제</button>';
    var clr = $('#refClearBtn');
    if (clr) clr.addEventListener('click', function () {
      state.builder.refId = ''; state.builder.refPalette = null; saveBuilder(); renderAppliedRef(); renderPalettes(); onBuilderChange();
      showToast('레퍼런스 적용을 해제했습니다');
    });
  }

  /* ---------- 지과장 12스타일 · 뮤대리 레시피 6 · 해외 스타일 DNA 4 ---------- */
  function renderStyleLib() {
    if (!R) return;
    var grid = $('#styleGrid'); if (!grid) return;
    grid.innerHTML = (R.styles || []).map(function (st) {
      var on = state.builder.preset === st.id;
      return '<article class="style-card' + (on ? ' is-on' : '') + '" data-style="' + esc(st.id) + '">' +
        '<button type="button" class="style-thumb" data-lb="' + esc(st.sample) + '" data-cap="' + esc(st.name + ' 스타일 샘플 · ' + (st.sampleBy || '')) + '" aria-label="' + esc(st.name) + ' 샘플 크게 보기"><img src="' + esc(st.sample) + '" alt="' + esc(st.name) + ' 스타일 샘플" loading="lazy"></button>' +
        '<div class="style-body">' +
          '<div class="sc-top"><span class="pc-no">' + (st.no < 10 ? '0' : '') + st.no + '</span><b>' + esc(st.name) + '</b>' + (st.confirmed ? '<span class="tag confirmed">확정 앵커</span>' : '<span class="tag">참고 레시피</span>') + '</div>' +
          '<p class="sc-dna">' + esc(st.dnaShort) + '</p>' +
          '<p class="sc-by">' + esc(st.sampleBy || '') + '</p>' +
          '<div class="sc-acts"><button class="btn sm primary" type="button" data-style-apply="' + esc(st.id) + '">이 스타일로 제작</button><button class="btn sm" type="button" data-style-detail="' + esc(st.id) + '">9항목·템플릿 ▾</button></div>' +
        '</div></article>';
    }).join('');

    var rg = $('#recipeGrid');
    if (rg) rg.innerHTML = (R.recipes || []).map(function (rc) {
      var on = state.builder.preset === rc.id;
      var dots = ['main', 'sub', 'hi'].map(function (k) { return '<i style="background:' + esc((rc.palette && rc.palette[k]) || '#ccc') + '"></i>'; }).join('');
      return '<article class="recipe-card' + (on ? ' is-on' : '') + '" data-recipe="' + esc(rc.id) + '">' +
        '<div class="rc-top"><span class="pal-dots">' + dots + '</span><b>' + esc(rc.name) + '</b></div>' +
        '<p class="sc-dna">' + esc(rc.dnaShort || '') + '</p>' +
        '<button class="btn sm' + (on ? ' primary' : '') + '" type="button" data-recipe-apply="' + esc(rc.id) + '">이 레시피로 제작</button>' +
      '</article>';
    }).join('');

    var gg = $('#globalStyleGrid');
    if (gg) gg.innerHTML = (R.globalStyles || []).map(function (gs) {
      var on = state.builder.preset === gs.id;
      return '<article class="recipe-card global-card' + (on ? ' is-on' : '') + '" data-globalstyle="' + esc(gs.id) + '">' +
        '<div class="gc-top"><button type="button" class="gc-thumb" data-lb="' + esc(gs.thumb) + '" data-cap="' + esc(gs.name + ' · 해외 레퍼런스') + '"><img src="' + esc(gs.thumb) + '" alt="' + esc(gs.name) + '" loading="lazy"></button>' +
        '<div class="gc-txt"><span class="ref-region-badge r-' + esc(gs.region) + '">' + esc(REGION_LABEL[gs.region] || '') + '</span><b>' + esc(gs.name) + '</b></div></div>' +
        '<p class="sc-dna">' + esc(gs.dnaShort) + '</p>' +
        '<button class="btn sm' + (on ? ' primary' : '') + '" type="button" data-globalstyle-apply="' + esc(gs.id) + '">이 해외 스타일로 제작</button>' +
      '</article>';
    }).join('');
  }
  function renderStyleDetail(st) {
    var box = $('#styleDetail'); if (!box) return;
    if (!st) { box.hidden = true; box.innerHTML = ''; box.removeAttribute('data-sid'); return; }
    var pal = st.palette || {};
    var rows = [
      ['업종·쓰임새', st.industry], ['글꼴 형태', st.glyph], ['외곽선', st.outline], ['입체 그림자', st.shadow],
      ['하이라이트', st.highlight], ['추천 배색', st.paletteText], ['포인트 일러스트', st.icons], ['A4 구도 비율', st.layout]
    ];
    box.hidden = false; box.setAttribute('data-sid', st.id);
    box.innerHTML = '<div class="sd-head"><span class="pc-no">' + (st.no < 10 ? '0' : '') + st.no + '</span><b>' + esc(st.name) + '</b><span class="thin">' + esc(st.sub || '') + '</span><button class="btn sm ghost" type="button" data-style-close>닫기</button></div>' +
      '<div class="sd-grid">' +
        '<div><ul class="sd-list">' + rows.filter(function (x) { return x[1]; }).map(function (x) { return '<li><span class="dl-k">' + esc(x[0]) + '</span><span class="dl-v">' + esc(x[1]) + '</span></li>'; }).join('') +
        '<li><span class="dl-k">흔한 실패</span><span class="dl-v">' + (st.fails || []).map(function (f) { return '· ' + esc(f); }).join('<br>') + '</span></li></ul>' +
        '<div class="sd-pal">' + ['main', 'sub', 'hi', 'ink', 'ring', 'bg', 'badge'].map(function (k) { return '<span class="sd-dot"><i style="background:' + esc(pal[k] || '#ccc') + '"></i>' + k + ' ' + esc(pal[k] || '') + '</span>'; }).join('') + '</div></div>' +
        '<div><div class="sd-tpl"><div class="sd-tpl-head"><b>한글 템플릿</b><button class="btn sm" type="button" data-copy-tpl="ko" data-style-id="' + esc(st.id) + '">복사</button></div><pre>' + esc(st.tplKo || '') + '</pre></div>' +
        '<div class="sd-tpl"><div class="sd-tpl-head"><b>English template</b><button class="btn sm" type="button" data-copy-tpl="en" data-style-id="' + esc(st.id) + '">Copy</button></div><pre>' + esc(st.tplEn || '') + '</pre></div></div>' +
      '</div>';
  }

  /* ---------- 문구 카테고리 TOP 10 빠른 채우기 ---------- */
  function renderPhraseQuick() {
    if (!R || !R.phrases) return;
    var cats = R.phrases; var cur = cats[state.phraseCat] || cats[0];
    var chips = cats.map(function (c, i) {
      return '<button type="button" class="chip" data-phrase-cat="' + i + '" aria-pressed="' + (i === state.phraseCat) + '">' + c.rank + '. ' + esc(c.name) + '</button>';
    }).join('');
    ['#phraseCatChips', '#phraseCatChipsMake'].forEach(function (sel) { var el = $(sel); if (el) el.innerHTML = chips; });
    var fill = '<button type="button" class="pf-btn" data-fill-field="title" data-fill-val="' + esc(cur.phrases[0]) + '"><span class="pf-k">메인 타이틀</span><b>' + esc(cur.phrases[0]) + '</b></button>' +
      '<button type="button" class="pf-btn" data-fill-field="sub" data-fill-val="' + esc(cur.phrases[1]) + '"><span class="pf-k">서브 문구</span><b>' + esc(cur.phrases[1]) + '</b></button>' +
      '<button type="button" class="pf-btn" data-fill-field="badge" data-fill-val="' + esc(cur.phrases[2]) + '"><span class="pf-k">가격·뱃지</span><b>' + esc(cur.phrases[2]) + '</b></button>';
    ['#phraseFillRow', '#phraseFillRowMake'].forEach(function (sel) { var el = $(sel); if (el) el.innerHTML = fill; });
  }
  function setBuilderField(field, val) {
    state.builder[field] = val;
    var map = { title: 'mainTitle', sub: 'subCopy', badge: 'badgeText' };
    var el = $('#' + map[field]); if (el) el.value = val;
    saveBuilder(); onBuilderChange();
    showToast((field === 'title' ? '메인 타이틀' : field === 'sub' ? '서브 문구' : '가격·뱃지') + '에 "' + val + '" 넣었습니다');
  }

  /* ---------- 해외 POP 시장 인사이트 (출처 있는 사실만) ---------- */
  function renderInsights() {
    var el = $('#insightList'); if (!el || !R || !R.insights) return;
    el.innerHTML = R.insights.map(function (it) {
      var links = (it.urls || []).map(function (u, i) { return '<a class="rlink" href="' + esc(u) + '" target="_blank" rel="noopener">출처' + (i + 1) + ' ↗</a>'; }).join(' ');
      return '<li><b>' + esc(it.label) + '</b> ' + esc(it.text) + (links ? ' <span class="ins-links">' + links + '</span>' : ' <span class="thin">(1~4번 출처에서 확인한 내용을 편집자가 요약한 해석)</span>') + '</li>';
    }).join('');
  }

  /* ---------- 레퍼런스 보드 이벤트 ---------- */
  if ($('#refsRegionChips')) {
    $('#refsRegionChips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-region]'); if (!b) return;
      refsState.region = b.getAttribute('data-region'); refsState.shuffle = null;
      saveRefsState(true); renderRefs();
    });
  }
  if ($('#refSort')) $('#refSort').addEventListener('change', function (e) { refsState.sort = e.target.value; refsState.shuffle = null; saveRefsState(true); renderRefGrid(); renderRefsCount(); });
  if ($('#refLikeOnly')) $('#refLikeOnly').addEventListener('change', function (e) { refsState.likeOnly = e.target.checked; refsState.shuffle = null; saveRefsState(true); renderRefGrid(); renderRefsCount(); });
  if ($('#refStyleSel')) $('#refStyleSel').addEventListener('change', function (e) { refsState.style = e.target.value; refsState.shuffle = null; saveRefsState(true); renderRefGrid(); renderRefsCount(); });
  if ($('#refsFoldBtn')) $('#refsFoldBtn').addEventListener('click', function () {
    var f = $('#refsFold'); f.hidden = !f.hidden;
    this.setAttribute('aria-expanded', f.hidden ? 'false' : 'true');
    this.textContent = f.hidden ? '안내·필터 ▾' : '안내·필터 ▴';
  });
  if ($('#refResetBtn')) $('#refResetBtn').addEventListener('click', function () {
    refsState.region = 'all'; refsState.style = 'all'; refsState.likeOnly = false; refsState.sort = 'recommend'; refsState.likes = {}; refsState.shuffle = null; refsState.fbFilter = 'all';
    fb.items = {};
    saveFb(); saveRefsState(); renderRefs(); renderPrompt();
    showToast('필터와 좋아요·건너뛰기를 초기화했습니다');
  });
  if ($('#refGrid')) {
    $('#refGrid').addEventListener('click', function (e) {
      var lb = e.target.closest('[data-lb]');
      if (lb) { openLightbox(lb.getAttribute('data-lb'), lb.getAttribute('data-cap')); return; }
      var act = e.target.closest('[data-ref-act]'); if (!act) return;
      var card = act.closest('.ref-card'); if (!card) return;
      var id = card.getAttribute('data-ref'); var r = refById(id); if (!r) return;
      var kind = act.getAttribute('data-ref-act');
      if (kind === 'like') {
        toggleLike(id);
      } else if (kind === 'skip') {
        if (isSkipped(id)) restoreSkip(id); else skipItem(id);
      } else if (kind === 'skip-edit') {
        if (isSkipped(id)) openFbSheet(id);
      } else if (kind === 'memo') {
        var box = card.querySelector('.ref-memo'); if (!box) return;
        box.hidden = !box.hidden; act.setAttribute('aria-expanded', box.hidden ? 'false' : 'true');
        if (!box.hidden) { var ta = box.querySelector('textarea'); if (ta) { try { ta.focus(); } catch (er) {} } }
      } else if (kind === 'apply') {
        applyRefToBuilder(r);
      }
    });
    $('#refGrid').addEventListener('input', function (e) {
      var ta = e.target.closest('[data-memo-input]'); if (!ta) return;
      var id = ta.getAttribute('data-memo-input'); var v = ta.value;
      if (v) refsState.memos[id] = { text: v, t: Date.now() }; else delete refsState.memos[id];
      saveRefsState(true);
      var card = ta.closest('.ref-card'); var btn = card && card.querySelector('[data-ref-act="memo"]');
      if (btn) btn.textContent = '✎ 메모' + (v ? ' ✓' : '');
    });
    $('#refGrid').addEventListener('change', function (e) { if (e.target.closest('[data-memo-input]')) saveRefsState(); });
    $('#refGrid').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var sn = e.target.closest && e.target.closest('.ref-skipnote');
      if (!sn) return;
      e.preventDefault();
      var card = sn.closest('.ref-card'); if (card) openFbSheet(card.getAttribute('data-ref'));
    });
  }
  if ($('#styleLib')) {
    $('#styleLib').addEventListener('click', function (e) {
      var lb = e.target.closest('[data-lb]');
      if (lb) { openLightbox(lb.getAttribute('data-lb'), lb.getAttribute('data-cap')); return; }
      var sa = e.target.closest('[data-style-apply]'); if (sa) { applyPresetById(sa.getAttribute('data-style-apply'), true); return; }
      var sd = e.target.closest('[data-style-detail]');
      if (sd) {
        var sid = sd.getAttribute('data-style-detail');
        var st = (R.styles || []).filter(function (x) { return x.id === sid; })[0];
        var box = $('#styleDetail');
        if (box && !box.hidden && box.getAttribute('data-sid') === sid) renderStyleDetail(null); else if (st) renderStyleDetail(st);
        return;
      }
      if (e.target.closest('[data-style-close]')) { renderStyleDetail(null); return; }
      var ra = e.target.closest('[data-recipe-apply]'); if (ra) { applyPresetById(ra.getAttribute('data-recipe-apply'), true); return; }
      var ga = e.target.closest('[data-globalstyle-apply]'); if (ga) { applyPresetById(ga.getAttribute('data-globalstyle-apply'), true); return; }
      var cp = e.target.closest('[data-copy-tpl]');
      if (cp) {
        var sid2 = cp.getAttribute('data-style-id');
        var st2 = (R.styles || []).filter(function (x) { return x.id === sid2; })[0];
        if (st2) { var isEn = cp.getAttribute('data-copy-tpl') === 'en'; copyText(isEn ? st2.tplEn : st2.tplKo, (isEn ? 'English' : '한글') + ' 템플릿을 복사했습니다'); }
      }
    });
  }
  if ($('#tasteJump')) $('#tasteJump').addEventListener('click', function () {
    var tb = $('#tasteBox'); if (tb && tb.scrollIntoView) tb.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  if ($('#tasteLangKo')) $('#tasteLangKo').addEventListener('click', function () { refsState.tasteLang = 'ko'; saveRefsState(true); renderTaste(); });
  if ($('#tasteLangEn')) $('#tasteLangEn').addEventListener('click', function () { refsState.tasteLang = 'en'; saveRefsState(true); renderTaste(); });
  if ($('#tasteCopy')) $('#tasteCopy').addEventListener('click', function () {
    var t = computeTaste();
    if (!t) { showToast('먼저 레퍼런스 카드의 ♥ 좋아요를 눌러 주세요'); return; }
    copyText(tasteLang() === 'en' ? tastePromptEn(t) : tastePromptKo(t), '취향 맞춤 프롬프트를 복사했습니다');
  });
  if ($('#tasteApply')) $('#tasteApply').addEventListener('click', applyTasteToBuilder);

  document.addEventListener('click', function (e) {
    var pc = e.target.closest('[data-phrase-cat]');
    if (pc) { state.phraseCat = Number(pc.getAttribute('data-phrase-cat')) || 0; renderPhraseQuick(); return; }
    var pf = e.target.closest('[data-fill-field]');
    if (pf) { setBuilderField(pf.getAttribute('data-fill-field'), pf.getAttribute('data-fill-val')); return; }
  });

  /* ---------- dsync (폰·PC 동기화, app 'pop_studio' · key 'feedback_v1') ---------- */
  function applyRemoteFb(v) {
    if (!v || !dsync || !window.DSync) return;
    var before = JSON.stringify(fb.items);
    if (v.items && typeof v.items === 'object') {
      Object.keys(v.items).forEach(function (id) {
        var b = normFbItem(v.items[id]); if (!b) return;
        fb.items[id] = mergeFbItem(fb.items[id], b);
      });
    }
    /* 옛 'pop-studio' 형식(likes·memos)이 섞여 들어와도 그대로 읽는다 */
    if (v.likes && typeof v.likes === 'object') {
      Object.keys(v.likes).forEach(function (id) {
        var lk = v.likes[id]; if (!lk || !lk.v) return;
        var t = Number(lk.t) || 0, cur = fb.items[id];
        if (!cur) fb.items[id] = { v: 'like', at: t };
        else if (!cur.v && t >= (Number(cur.at) || 0)) { cur.v = 'like'; cur.at = t; }
      });
    }
    var memos = refsState.memos || {}, mChanged = false;
    Object.keys(v.memos || {}).forEach(function (id) {
      var a = memos[id], b = v.memos[id];
      if (!a || (b && (Number(b.t) || 0) > (Number(a.t) || 0))) { memos[id] = b; mChanged = true; }
    });
    refsState.memos = memos;
    if (JSON.stringify(fb.items) !== before || mChanged) {
      saveFb(); lsSet(LS.refs, refsLocalSnapshot());
      if (state.tab === 'refs') { renderRefGrid(); renderRefsCount(); if (G) { renderG14Grid(); updateG14Counts(); } renderTaste(); }
      renderFbTabs(); renderFbSummary(); renderFbOptNote(); renderPrompt();
    }
  }
  function initRefsSync() {
    if (!dsync) return;
    try {
      dsync.on(function (key, value) { if (key === 'feedback_v1') applyRemoteFb(value); });
      dsync.start().then(function (ok) {
        if (!ok) return;
        if (!dsync.value('feedback_v1')) { saveFb(); pushFb(); }
      });
    } catch (e) {}
  }
  function initRefs() {
    if (!R) return;
    loadRefsState();
    if (migrateLegacyLikes()) renderPrompt();
    if ($('#refsNote')) $('#refsNote').textContent = (R.note || '') + ' 수집 ' + R.checkedOn + ' · 국내 ' + R.krCount + '장 · 해외 ' + R.globalCount + '장.';
    if ($('#uncollectedNote')) $('#uncollectedNote').textContent = '미수집(솔직 표기): ' + (R.uncollected || []).map(function (u) { return u.src + ' — ' + u.reason; }).join(' / ');
    renderInsights();
    renderRefs();
    renderStyleLib();
    renderPhraseQuick();
    renderAppliedRef();
    initG14();
    initRefsSync();
  }

  /* ============================================================
     v4 피드백 시트 · AI 개선 요청서 · 제작 탭 DO/AVOID 연결
     ============================================================ */
  var fbSheetId = null, fbSheetChips = {}, fbSheetOrder = null;
  function fbReasonLabel(code) { return FB_REASON_BY_CODE[code] ? FB_REASON_BY_CODE[code].label : code; }
  function renderFbSheetChips() {
    var el = $('#fbChipRow'); if (!el) return;
    var order = fbSheetOrder || (fbSheetOrder = sortedFbReasons());
    var cnt = skipChipCounts();
    el.innerHTML = order.map(function (c) {
      var on = !!fbSheetChips[c.code];
      var n = cnt[c.code] || 0;
      return '<button type="button" class="fb-chip' + (on ? ' on' : '') + '" data-fchip="' + esc(c.code) + '" aria-pressed="' + (on ? 'true' : 'false') + '" title="' + esc(c.label) + (n ? ' · 누적 ' + n + '회 선택' : '') + '">' + esc(c.label) + (n ? '<span class="fb-cnt">' + n + '+</span>' : '') + '</button>';
    }).join('');
  }
  function openFbSheet(id) {
    var r = refById(id); if (!r) return;
    fbSheetId = id; fbSheetChips = {}; fbSheetOrder = sortedFbReasons();
    var e = fb.items[id] || {};
    (e.chips || []).forEach(function (c) { fbSheetChips[c] = 1; });
    $('#fbSheetTitle').textContent = '건너뛰기 — ' + r.title;
    $('#fbSheetMeta').textContent = (REGION_LABEL[r.region] || r.region || '') + ' · ' + refStyleLabel(r.styleId) + ' · 방향 안 맞음 사유를 고르면 AI 개선 요청서에 반영됩니다';
    renderFbSheetChips();
    $('#fbMemo').value = e.memo || '';
    $('#fbRestore').hidden = !isSkipped(id);
    $('#fbSheet').hidden = false;
    document.body.style.overflow = 'hidden';
    try { $('#fbSheetClose').focus({ preventScroll: true }); } catch (err) {}
  }
  function closeFbSheet() {
    $('#fbSheet').hidden = true; fbSheetId = null; fbSheetOrder = null;
    if ($('#lightbox').hidden && ($('#g14Modal') && $('#g14Modal').hidden) && ($('#fbReqModal') && $('#fbReqModal').hidden)) document.body.style.overflow = '';
  }
  function saveFbSheet() {
    var id = fbSheetId; if (!id) return;
    var order = fbSheetOrder || sortedFbReasons();
    var chips = order.filter(function (c) { return fbSheetChips[c.code]; }).map(function (c) { return c.code; });
    var memo = ($('#fbMemo').value || '').trim();
    if (!isSkipped(id)) { closeFbSheet(); return; }
    setSkipFeedback(id, chips, memo);
    closeFbSheet();
    showToast(chips.length || memo ? ('건너뛰기 사유 저장' + (chips.length ? ' · ' + chips.length + '개 칩' : '') + (memo ? ' · 메모' : '')) : '건너뛰기 사유 지움');
  }
  function restoreFromFbSheet() {
    var id = fbSheetId; if (!id) return;
    closeFbSheet();
    restoreSkip(id);
  }

  /* ---------- 제작 탭 프롬프트 DO / AVOID 자동 연결 ---------- */
  function fbPromptLines(lang) {
    var out = [];
    if (lang === 'en') {
      if (state.builder.fbDo !== false && likedCount()) {
        var t = null; try { t = computeTaste(); } catch (err) { t = null; }
        if (t && R && R.axes) {
          var A = R.axes;
          out.push('Feedback DO (from ' + likedCount() + ' likes): ' + A.pen.promptEn[t.top.pen] + '; ' + A.outline.promptEn[t.top.outline] + '; ' + A.contrast.promptEn[t.top.contrast] + '; ' + A.bg.promptEn[t.top.bg] + '; ' + A.density.promptEn[t.top.density] + '; palette ' + t.palette.main + ' / ' + t.palette.sub + ' / ' + t.palette.badge + '.');
        } else {
          out.push('Feedback DO (from ' + likedCount() + ' likes): follow the mood of ' + likedEntries().slice(0, 5).map(function (x) { return x.r.title; }).join(', ') + '.');
        }
      }
      if (state.builder.fbAvoid !== false) {
        var cnt = skipChipCounts();
        var picked = sortedFbReasons().filter(function (c) { return cnt[c.code]; });
        if (picked.length) out.push('Feedback AVOID (from skips): ' + picked.slice(0, 6).map(function (c) { return c.en + ' (×' + cnt[c.code] + ')'; }).join('; ') + '.');
      }
      return out;
    }
    if (state.builder.fbDo !== false && likedCount()) {
      var t2 = null; try { t2 = computeTaste(); } catch (err2) { t2 = null; }
      if (t2 && R && R.axes) {
        var A2 = R.axes;
        out.push('피드백 DO(좋아요 ' + likedCount() + ' 기준): 글씨체 ' + A2.pen.promptKo[t2.top.pen] + ' · 외곽선 ' + A2.outline.promptKo[t2.top.outline] + ' · 채도 ' + A2.contrast.promptKo[t2.top.contrast] + ' · 배경 ' + A2.bg.promptKo[t2.top.bg] + ' · 대표색 ' + t2.palette.main + '/' + t2.palette.sub);
      } else {
        out.push('피드백 DO(좋아요 ' + likedCount() + '): ' + likedEntries().slice(0, 5).map(function (x) { return x.r.title; }).join(', ') + ' 스타일의 톤·구성을 참고한다.');
      }
    }
    if (state.builder.fbAvoid !== false) {
      var cnt2 = skipChipCounts();
      var picked2 = sortedFbReasons().filter(function (c) { return cnt2[c.code]; });
      if (picked2.length) out.push('피드백 AVOID(건너뛰기 사유): ' + picked2.slice(0, 6).map(function (c) { return c.label + ' ×' + cnt2[c.code] + ' → ' + c.ko; }).join(' / '));
    }
    return out;
  }

  /* ---------- AI 개선 요청서 (DO / AVOID / 다음 POP 리소스 탐색·프롬프트 가이드) ---------- */
  function fbKstNow() {
    try { return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 16); } catch (e) { return ''; }
  }
  function fbLikeTasteLines() {
    var t = null; try { t = computeTaste(); } catch (err) { t = null; }
    if (!t || !R || !R.axes) return [];
    var A = R.axes;
    return [
      '- 스타일: ' + t.styleTop.slice(0, 3).map(function (sid) { return refStyleLabel(sid) + ' (' + t.styleCount[sid] + ')'; }).join(' · '),
      '- 글씨체: ' + (A.pen.names[t.top.pen] || t.top.pen) + ' (' + t.weights.pen.pct + '%)',
      '- 외곽선: ' + (A.outline.names[t.top.outline] || t.top.outline) + ' (' + t.weights.outline.pct + '%)',
      '- 채도·대비: ' + (A.contrast.names[t.top.contrast] || t.top.contrast) + ' (' + t.weights.contrast.pct + '%)',
      '- 배경: ' + (A.bg.names[t.top.bg] || t.top.bg) + ' (' + t.weights.bg.pct + '%)',
      '- 장식 밀도: ' + (A.density.names[t.top.density] || t.top.density) + ' (' + t.weights.density.pct + '%)',
      '- 업종 톤: ' + (A.tone.names[t.top.tone] || t.top.tone) + ' (' + t.weights.tone.pct + '%)',
      '- 대표 색감: 주조 ' + t.palette.main + ' · 보조 ' + t.palette.sub + ' · 배지 ' + t.palette.badge
    ];
  }
  function buildFbRequestMd() {
    var g = fbGuard(), likes = likedEntries(), skips = skippedEntries();
    var cnt = skipChipCounts();
    var picked = sortedFbReasons().filter(function (c) { return cnt[c.code]; });
    var L = [];
    L.push('# POP 글씨 메이커 — AI 개선 요청서');
    L.push('');
    L.push('- 생성: ' + fbKstNow() + ' (KST)');
    L.push('- 대상: 레퍼런스 보드 38장 + 해외 벤치마킹 14건 = ' + allCardIds().length + '건');
    L.push('- 피드백: 좋아요 ' + g.likes + ' · 건너뛰기(방향 안 맞음) ' + g.skips + ' · 사유 선택 ' + g.withReason + '/' + g.skips + ' (' + Math.round(g.rate * 100) + '%)');
    L.push('- 표본: ' + (g.needs ? ('⚠ 표본 부족 · 참고용 (좋아요 ' + g.likes + '/' + FB_GUARD.likeMin + ' · 건너뛰기 ' + g.skips + '/' + FB_GUARD.skipMin + ')') : '표본 충분'));
    L.push('- 저장: app=\'pop_studio\' · key=\'feedback_v1\'');
    L.push('- 수신: 제미나이(지과장) · 뮤즈(뮤대리) · 피클 · 챗GPT');
    L.push('');
    L.push('## 0. 가드레일');
    if (g.needs) L.push('- ⚠ 좋아요 < ' + FB_GUARD.likeMin + ' 또는 건너뛰기 < ' + FB_GUARD.skipMin + ' — 아래 DO·AVOID는 **참고용**으로만 반영하고, 확정 스타일 DNA(연희김치 3D 둥근 손글씨 POP · 굵은 둥근 매직펜 · 흰 2중 외곽선 · 입체 그림자 · 순백 배경)를 우선한다.');
    else L.push('- 표본 충분 — 아래 DO·AVOID를 다음 POP 프롬프트·리소스 탐색에 반영한다.');
    L.push('- 사유를 고르지 않은 건너뛰기 건(' + (g.skips - g.withReason) + '건)은 특정 사유 감점·AVOID에 쓰지 않는다.');
    L.push('');
    L.push('## 1. ✅ 좋아요 — 유지·강화할 스타일 (' + likes.length + ')');
    L.push('');
    L.push('### 좋아요 공통 특징 (국내 레퍼런스 기준)');
    var tl = fbLikeTasteLines();
    if (tl.length) tl.forEach(function (x) { L.push(x); }); else L.push('- 국내 레퍼런스 좋아요 없음 — 해외 벤치마킹 좋아요 목록 기준으로 참고');
    if (likes.length) {
      L.push('');
      L.push('### 좋아요 항목');
      likes.forEach(function (x) {
        L.push('- **' + x.r.title + '** · ' + (REGION_LABEL[x.r.region] || x.r.region || '') + ' · ' + refStyleLabel(x.r.styleId));
      });
    }
    L.push('');
    L.push('## 2. 🚫 건너뛰기(방향 안 맞음) — 피해야 할 스타일 (' + skips.length + ')');
    L.push('');
    L.push('### 사유 칩 집계');
    L.push(picked.length ? '- ' + picked.map(function (c) { return c.label + ' ×' + cnt[c.code]; }).join(' · ') : '- 선택된 사유 칩 없음');
    if (skips.length - g.withReason) L.push('- 사유 미선택(감점 제외): ' + (skips.length - g.withReason) + '건');
    L.push('');
    L.push('### 피해야 할 패턴 (AVOID 초안)');
    if (picked.length) picked.forEach(function (c) { L.push('- [' + c.label + ' ×' + cnt[c.code] + '] ' + c.en); });
    else L.push('- (선택 칩 없음 — 자유 메모만 기준)');
    L.push('');
    L.push('### 건너뛰기 항목');
    if (!skips.length) L.push('- 없음');
    skips.forEach(function (x) {
      var e = x.e; var chs = (e.chips || []).map(fbReasonLabel);
      L.push('- **' + x.r.title + '** · ' + (REGION_LABEL[x.r.region] || x.r.region || '') + ' · ' + refStyleLabel(x.r.styleId));
      L.push('  - 사유 칩: ' + (chs.length ? chs.join(', ') : '(미선택)'));
      L.push('  - 자유 메모: ' + (e.memo ? '"' + String(e.memo).replace(/\n/g, ' ') + '"' : '(없음)'));
    });
    L.push('');
    L.push('## 3. DO — 다음 POP 프롬프트에 반영');
    var dos = [];
    if (likes.length) {
      var t = null; try { t = computeTaste(); } catch (err) { t = null; }
      if (t && R && R.axes) {
        var A = R.axes;
        dos.push('글씨체: ' + A.pen.promptKo[t.top.pen] + ' · 외곽선: ' + A.outline.promptKo[t.top.outline] + ' · 채도·대비: ' + A.contrast.promptKo[t.top.contrast]);
        dos.push('배경: ' + A.bg.promptKo[t.top.bg] + ' · 장식 밀도: ' + A.density.promptKo[t.top.density] + ' · 업종 톤: ' + A.tone.promptKo[t.top.tone]);
        dos.push('대표 색감: 주조 ' + t.palette.main + ' · 보조 ' + t.palette.sub + ' · 배지 ' + t.palette.badge + ' — 좋아요 상위 스타일: ' + t.styleTop.slice(0, 3).map(function (sid) { return refStyleLabel(sid); }).join(', '));
      } else {
        dos.push('좋아요한 해외 사례(' + likes.slice(0, 3).map(function (x) { return x.r.title; }).join(', ') + ')의 톤·배색·구성을 참고한다.');
      }
    }
    picked.slice(0, 6).forEach(function (c) { dos.push('[' + c.label + ' 보완] ' + c.ko); });
    if (!dos.length) L.push('- 좋아요·건너뛰기 피드백이 없습니다.');
    else dos.forEach(function (x) { L.push('- ' + x); });
    L.push('');
    L.push('## 4. AVOID — 다음 POP 프롬프트에서 피할 것');
    var av = picked.map(function (c) { return '[' + c.label + ' ×' + cnt[c.code] + '] ' + c.en; });
    if (!av.length) av.push('generic typography without hand-painted POP energy; distorted Hangul; plastic AI gloss');
    av.push('watermark, blurry text, misspelled Hangul, cropped text, no print margin');
    av.forEach(function (x) { L.push('- ' + x); });
    L.push('');
    L.push('## 5. 다음 POP 리소스 탐색 · 프롬프트 생성 가이드');
    var explore = [];
    if (picked.some(function (c) { return c.code === 'font_off' || c.code === 'weak_pop'; })) explore.push('글씨체: 굵은 붓·매직 손글씨, 둥근 매직펜, 사각촉 평붓 등 국내 POP 간판 실사 사례를 추가 수집');
    if (picked.some(function (c) { return c.code === 'color_loud' || c.code === 'old_fashioned'; })) explore.push('색감: 3~4색 제한 팔레트의 현대적 한국 POP 사례(카페·베이커리·반찬가게) 위주로 탐색');
    if (picked.some(function (c) { return c.code === 'not_korean'; })) explore.push('정서: 한국 시장·동네 가게·전통시장 간판 POP 실사 사례 우선 조사');
    if (picked.some(function (c) { return c.code === 'layout_off' || c.code === 'hard_to_sell'; })) explore.push('구도: A4 가로·흰 여백 15% 이상·가격 뱃지가 분명한 상업용 사례 위주로 탐색');
    if (picked.some(function (c) { return c.code === 'duplicate'; })) explore.push('중복 회피: 기존 38장 + 해외 14건 목록을 빼고 새 국가·업종·모티프 탐색');
    if (!explore.length && g.likes) explore.push('좋아요 상위 스타일과 가까운 사례를 같은 국가·업종에서 깊게 탐색 — 좋아요 ' + likes.slice(0, 3).map(function (x) { return x.r.title; }).join(', '));
    if (!explore.length) explore.push('국내 POP 손글씨 실사 레퍼런스 10장 추가 수집 — 업종·색감·글씨체를 골고루');
    explore.forEach(function (x) { L.push('- ' + x); });
    L.push('- 프롬프트 생성: 제작 탭 「AI별 완성 프롬프트」의 피드백 반영 옵션(DO·AVOID)을 켜고 복사한다. 철자 잠금 문구는 그대로 유지.');
    L.push('- 표본 목표: 좋아요 ' + FB_GUARD.likeMin + ' · 건너뛰기 ' + FB_GUARD.skipMin + ' 이상이 되면 「표본 부족 · 참고용」 배지가 사라지고 가중치가 확정된다.');
    return L.join('\n');
  }
  function buildFbRequestJson() {
    var g = fbGuard(), cnt = skipChipCounts();
    var picked = sortedFbReasons().filter(function (c) { return cnt[c.code]; }).map(function (c) { return { code: c.code, label: c.label, n: cnt[c.code], en: c.en, ko: c.ko }; });
    return {
      app: 'pop_studio', key: 'feedback_v1', kind: 'ai_request', exportedAt: new Date().toISOString(),
      counts: { like: g.likes, skip: g.skips, skipWithReason: g.withReason, total: allCardIds().length },
      guardrail: { sampleSufficient: !g.needs, likeMin: FB_GUARD.likeMin, skipMin: FB_GUARD.skipMin, line: g.needs ? '표본 부족 · 참고용' : '표본 충분' },
      reasonVocab: FB_REASONS.map(function (c) { return { code: c.code, label: c.label }; }),
      skipReasons: picked,
      likes: likedEntries().map(function (x) { return { id: x.id, title: x.r.title, region: REGION_LABEL[x.r.region] || x.r.region || '', style: refStyleLabel(x.r.styleId), at: x.e.at }; }),
      skips: skippedEntries().map(function (x) {
        return { id: x.id, title: x.r.title, region: REGION_LABEL[x.r.region] || x.r.region || '', style: refStyleLabel(x.r.styleId), chips: (x.e.chips || []).slice(), chipLabels: (x.e.chips || []).map(fbReasonLabel), memo: x.e.memo || '', at: x.e.at, mat: x.e.mat || 0 };
      }),
      feedback: fb.items
    };
  }
  function renderFbReqModal() {
    var g = fbGuard();
    $('#fbReqSub').textContent = '좋아요 ' + g.likes + ' · 건너뛰기 ' + g.skips + ' (사유 ' + g.withReason + '건 · 선택률 ' + Math.round(g.rate * 100) + '%) · ' + fbKstNow() + ' KST';
    $('#fbReqBadges').innerHTML = '<span class="fb-req-badge ' + (g.needs ? 'warn' : 'ok') + '">' + (g.needs ? '표본 부족 · 참고용' : '표본 충분') + '</span>'
      + '<span class="fb-req-badge">♥ 좋아요 ' + g.likes + '</span><span class="fb-req-badge">⊘ 건너뛰기 ' + g.skips + '</span>'
      + '<span class="fb-req-badge">사유 칩 ' + g.withReason + '/' + g.skips + '</span>'
      + '<span class="fb-req-badge">가드레일 좋아요 ≥' + FB_GUARD.likeMin + ' · 건너뛰기 ≥' + FB_GUARD.skipMin + '</span>';
    $('#fbReqPre').textContent = buildFbRequestMd();
    $('#fbReqPre').scrollTop = 0;
  }
  function openFbReqModal() {
    $('#fbReqModal').hidden = false;
    renderFbReqModal();
    document.body.style.overflow = 'hidden';
    try { $('#fbReqClose').focus({ preventScroll: true }); } catch (e) {}
  }
  function closeFbReqModal() {
    $('#fbReqModal').hidden = true;
    if ($('#lightbox').hidden && $('#fbSheet').hidden && ($('#g14Modal').hidden)) document.body.style.overflow = '';
  }

  if ($('#refsFbTabs')) {
    $('#refsFbTabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-fb]'); if (!b) return;
      refsState.fbFilter = b.getAttribute('data-fb');
      saveRefsState(true);
      renderRefGrid();
      renderRefsCount();
      if (G) { renderG14Grid(); updateG14Counts(); }
      renderFbTabs(); renderFbSummary(); renderFbOptNote();
    });
  }
  if ($('#fbReqBtn')) $('#fbReqBtn').addEventListener('click', openFbReqModal);
  if ($('#fbSheet')) {
    $('#fbSheet').addEventListener('click', function (e) { if (e.target === $('#fbSheet')) closeFbSheet(); });
    $('#fbSheetClose').addEventListener('click', closeFbSheet);
    $('#fbCancel').addEventListener('click', closeFbSheet);
    $('#fbSave').addEventListener('click', saveFbSheet);
    $('#fbRestore').addEventListener('click', restoreFromFbSheet);
    $('#fbChipRow').addEventListener('click', function (e) {
      var b = e.target.closest('[data-fchip]'); if (!b) return;
      var k = b.getAttribute('data-fchip');
      if (fbSheetChips[k]) delete fbSheetChips[k]; else fbSheetChips[k] = 1;
      renderFbSheetChips();
    });
  }
  if ($('#fbReqModal')) {
    $('#fbReqModal').addEventListener('click', function (e) { if (e.target === $('#fbReqModal')) closeFbReqModal(); });
    $('#fbReqClose').addEventListener('click', closeFbReqModal);
    $('#fbReqCopy').addEventListener('click', function () { copyText(buildFbRequestMd(), 'AI 개선 요청서 전체 복사됨'); });
    $('#fbReqMd').addEventListener('click', function () { downloadFile('pop-maker-ai-request-' + stampDay() + '.md', buildFbRequestMd(), 'text/markdown;charset=utf-8'); showToast('.md 다운로드 — AI 개선 요청서'); });
    $('#fbReqJson').addEventListener('click', function () { downloadFile('pop-maker-ai-request-' + stampDay() + '.json', JSON.stringify(buildFbRequestJson(), null, 1), 'application/json'); showToast('.json 다운로드 — AI 개선 요청서'); });
  }

  /* ============================================================
     3-2. 해외 벤치마킹 14건 (global14.js · 지과장 2026-12-27 원문)
     ============================================================ */
  var g14State = { region: 'all', openId: null, activeImg: 0 };
  function g14CaseById(id) {
    if (!G) return null;
    for (var i = 0; i < G.cases.length; i++) if (G.cases[i].id === id) return G.cases[i];
    return null;
  }
  function g14AsRef(c) {
    var s = (c.sources && c.sources[0] && c.sources[0].url) || (c.images && c.images[0] && c.images[0].url) || '';
    return {
      id: c.id, title: c.title, source: '지과장 해외 벤치마킹 2026-12-27 · ' + (c.brandEn || c.brand), region: c.region,
      srcUrl: s, styleId: c.presetId, palette: c.refPalette, traits: { bg: c.bg, density: c.density }, img: (c.images && c.images[0] && c.images[0].src) || ''
    };
  }
  function g14Regions() {
    if (!G) return [];
    return [{ id: 'all', label: '전체' }].concat((G.regionOrder || []).map(function (r) { return { id: r, label: G.regionNames[r] || r }; }));
  }
  function g14Counts() { var o = { all: G.cases.length }; G.cases.forEach(function (c) { o[c.region] = (o[c.region] || 0) + 1; }); return o; }
  function g14Filtered() {
    if (!G) return [];
    var list = G.cases.slice();
    if (g14State.region !== 'all') list = list.filter(function (c) { return c.region === g14State.region; });
    /* v4: 피드백 필터 적용 — 전체(건너뛰기 제외) / 좋아요 / 건너뛰기 */
    if (refsState.fbFilter === 'like') list = list.filter(function (c) { return isLiked(c.id); });
    else if (refsState.fbFilter === 'skip') list = list.filter(function (c) { return isSkipped(c.id); });
    else list = list.filter(function (c) { return !isSkipped(c.id); });
    return list;
  }
  function g14PhotoTotal() {
    if (!G) return 0;
    return G.cases.reduce(function (n, c) { return n + c.images.filter(function (i) { return i.kind === 'photo'; }).length; }, 0);
  }
  function g14RefsCountText() {
    if (!G) return '';
    var counts = g14Counts();
    var parts = (G.regionOrder || []).map(function (r) { return (G.regionNames[r] || r) + ' ' + (counts[r] || 0); }).join(' · ');
    return '해외 POP·붓글씨 벤치마킹 ' + G.count + '건 (' + parts + ') · ' + G.sourceBy + ' ' + G.checkedOn + ' 원문';
  }
  function g14CountText() {
    if (!G) return '';
    var ai = g14TotalImages() - g14PhotoTotal();
    return '실사 사진 ' + g14PhotoTotal() + '장 · ' + (ai ? '재구성 시안 ' + ai + '장' : '재구성 시안 0건') + ' · 카드를 누르면 ①~⑤ 분석·한/영 프롬프트·스타일 적용 · 표시 ' + g14Filtered().length + '건';
  }
  function updateG14Counts() {
    if (!G) return;
    if ($('#g14Count')) $('#g14Count').textContent = g14CountText();
    var panel = $('#tab-refs');
    if (panel && panel.classList.contains('view-g14') && $('#refsCount')) $('#refsCount').textContent = g14RefsCountText();
  }
  function g14TotalImages() {
    return G.cases.reduce(function (n, c) { return n + c.images.length; }, 0);
  }
  function renderG14Chips() {
    if (!G) return;
    var el = $('#g14RegionChips'); if (!el) return;
    var counts = g14Counts();
    el.innerHTML = g14Regions().map(function (rg) {
      var on = g14State.region === rg.id;
      var cls = rg.id === 'all' ? '' : ' r-' + rg.id;
      return '<button type="button" class="chip region-chip g14-region-chip' + cls + '" data-g14-region="' + rg.id + '" aria-pressed="' + on + '">' + esc(rg.label) + ' <span class="chip-n">' + (counts[rg.id] || 0) + '</span></button>';
    }).join('');
  }
  function g14PalHtml(c) {
    return '<div class="g14-pal">' + (c.palette || []).map(function (p) {
      return '<span class="g14-sw" title="' + esc(p.n + ' ' + p.h) + '"><i style="background:' + esc(p.h) + '"></i><code>' + esc(p.h) + '</code></span>';
    }).join('') + '</div>';
  }
  function g14CardHtml(c) {
    var img = c.images[0];
    var kind = img.kind === 'photo' ? 'photo' : 'ai';
    var photos = c.images.filter(function (i) { return i.kind === 'photo'; }).length;
    return '<article class="g14-card' + (g14State.openId === c.id ? ' is-open' : '') + '" data-g14="' + esc(c.id) + '" data-region="' + esc(c.region) + '">' +
      '<button type="button" class="g14-thumb" data-g14-open="' + esc(c.id) + '" aria-label="' + esc(c.title) + ' 상세 보기">' +
        '<img src="' + esc(img.src) + '" alt="' + esc(c.brand + ' — ' + img.caption) + '" loading="lazy" decoding="async">' +
        '<span class="g14-badge left ref-region-badge r-' + esc(c.region) + '">' + esc(c.regionLabel) + '</span>' +
        '<span class="g14-badge right kind-' + kind + '">' + (kind === 'photo' ? '실사' : '재구성 시안') + '</span>' +
        (c.images.length > 1 ? '<span class="g14-photo-n">사진 ' + photos + '장</span>' : '') +
      '</button>' +
      '<div class="g14-body">' +
        '<div class="g14-brand"><b>' + esc((c.no < 10 ? '0' : '') + c.no + '. ' + c.brand) + '</b><span class="thin">' + esc(c.brandEn) + '</span></div>' +
        '<p class="g14-one">' + esc(c.oneLiner) + '</p>' +
        g14PalHtml(c) +
        '<div class="g14-foot"><span class="g14-style-tag">' + esc(c.styleTag) + '</span><span class="g14-more">①~⑤ 자세히 →</span></div>' +
        '<div class="g14-fbacts">' +
          '<button type="button" class="g14-fb like' + (isLiked(c.id) ? ' on' : '') + '" data-g14-fb="like" aria-pressed="' + isLiked(c.id) + '">♥ 좋아요</button>' +
          '<button type="button" class="g14-fb skip' + (isSkipped(c.id) ? ' on' : '') + '" data-g14-fb="skip" aria-pressed="' + isSkipped(c.id) + '" aria-label="' + (isSkipped(c.id) ? '건너뛰기 해제 · 복구' : '건너뛰기(방향 안 맞음)') + '" title="건너뛰기(방향 안 맞음) — 기본 목록에서 숨김 · 사유 선택">' + (isSkipped(c.id) ? '↺ 복구' : '⊘ 건너뛰기(방향 안 맞음)') + '</button>' +
          (isSkipped(c.id) ? '<button type="button" class="g14-fb note" data-g14-fb="edit" title="건너뛰기 사유 편집">사유</button>' : '') +
        '</div>' +
      '</div></article>';
  }
  function renderG14Grid() {
    if (!G) return;
    var el = $('#g14Grid'); if (!el) return;
    var list = g14Filtered();
    el.innerHTML = list.length ? list.map(g14CardHtml).join('') : '<div class="g14-empty">이 권역의 사례가 없습니다.</div>';
    updateG14Counts();
  }
  function renderG14ChipsAndCount() {
    renderG14Chips();
    renderG14Grid();
    updateG14Counts();
  }
  function renderG14Styles() {
    if (!G) return;
    var el = $('#g14StyleGrid'); if (!el) return;
    el.innerHTML = (G.newStyles || []).map(function (st, i) {
      var on = state.builder.preset === st.id;
      var pal = st.palette || {};
      var seenH = {};
      var sw = [['배경', pal.bg], ['주조', pal.main], ['보조', pal.sub], ['하이라이트', pal.hi]].filter(function (x) { if (!x[1] || seenH[x[1]]) return false; seenH[x[1]] = 1; return true; }).map(function (x) {
        return '<span class="g14-sw" title="' + esc(x[0] + ' ' + x[1]) + '"><i style="background:' + esc(x[1]) + '"></i><code>' + esc(x[1]) + '</code></span>';
      }).join('');
      return '<article class="g14-style-card' + (on ? ' is-on' : '') + '" data-g14-style="' + esc(st.id) + '">' +
        '<div class="g14-sc-top"><span class="pc-no">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span><b>' + esc(st.name) + '</b><span class="tag rec">신규 제안</span></div>' +
        '<p class="g14-sc-motif">모티브: ' + esc(st.motif) + '</p>' +
        '<p class="g14-sc-dna">' + esc(st.dnaShort) + '</p>' +
        '<p class="g14-sc-rec">추천 업종: ' + esc(st.recommend) + '</p>' +
        '<div class="g14-pal">' + sw + '</div>' +
        '<div class="g14-sc-kw"><b>EN</b> ' + esc(st.kwEn || '') + '<br><b>KR</b> ' + esc(st.kwKo || '') + '</div>' +
        '<div class="g14-sc-acts"><button type="button" class="btn sm primary" data-g14-style-apply="' + esc(st.id) + '">이 스타일로 제작</button><button type="button" class="btn sm" data-g14-style-copy="' + esc(st.id) + '">프롬프트 복사</button></div>' +
      '</article>';
    }).join('');
  }
  function renderG14GapsIdeas() {
    if (!G) return;
    var gp = $('#g14Gaps');
    if (gp) gp.innerHTML = (G.gaps || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    var il = $('#g14IdeaList');
    if (il) il.innerHTML = (G.ideas || []).map(function (it) {
      return '<li class="g14-idea"><span class="g14-idea-n">' + it.rank + '</span><div><b>' + esc(it.title) + '</b><p>' + esc(it.text) + (it.fromCase ? ' <span class="g14-idea-from">근거 사례 ' + esc(it.fromCase) + '</span>' : '') + '</p></div></li>';
    }).join('');
  }
  function renderG14() {
    if (!G) return;
    renderG14Chips();
    renderG14Grid();
    renderG14Styles();
    renderG14GapsIdeas();
    updateG14Counts();
  }
  function initG14() {
    if (!G) return;
    if ($('#g14Note')) $('#g14Note').textContent = G.note || '';
    if ($('#g14ImageNote')) $('#g14ImageNote').textContent = '원문: ' + G.sourceDoc + ' (' + G.sourceBy + ') · 확인일 ' + G.checkedOn + '.';
    if ($('#g14PolicyNote')) $('#g14PolicyNote').textContent = G.imagePolicy || '';
    renderG14();
  }
  function setRefsView(v) {
    if (!G) return;
    var panel = $('#tab-refs'); if (!panel) return;
    var g14 = v === 'g14';
    panel.classList.toggle('view-g14', g14);
    if ($('#g14View')) $('#g14View').hidden = !g14;
    $$('.rv-tab').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-rv') === (g14 ? 'g14' : 'board') ? 'true' : 'false'); });
    if (g14) {
      renderG14();
      updateG14Counts();
    } else {
      if ($('#refsCount')) renderRefsCount();
      renderRefGrid();
    }
  }
  function g14MainImgHtml(c) {
    var idx = g14State.activeImg; var im = c.images[idx] || c.images[0];
    return '<button type="button" class="g14-mainimg" data-g14-lb="' + idx + '" aria-label="' + esc(im.caption) + ' 크게 보기"><img src="' + esc(im.src) + '" alt="' + esc(c.brand + ' — ' + im.caption) + '"></button>' +
      '<p class="g14-maincap"><b>' + esc(im.caption) + '</b> · ' + esc(im.credit) + ' · <a href="' + esc(im.url) + '" target="_blank" rel="noopener">원본 출처 ↗</a> <span class="thin">— 사진을 누르면 크게 봅니다</span></p>';
  }
  function renderG14Modal() {
    var c = g14CaseById(g14State.openId); if (!c) return;
    var rg = $('#g14mRegion'); rg.textContent = c.regionLabel; rg.className = 'ref-region-badge r-' + c.region;
    $('#g14mTitle').textContent = (c.no < 10 ? '0' : '') + c.no + '. ' + c.title;
    $('#g14mBrandEn').textContent = c.brandEn + ' · 확인 ' + c.checkedOn;
    var photos = c.images.filter(function (i) { return i.kind === 'photo'; }).length;
    var h = '';
    h += '<div class="g14-gallery">' + g14MainImgHtml(c) + '</div>';
    if (c.images.length > 1) {
      h += '<div class="g14-strip">' + c.images.map(function (x, i) {
        return '<button type="button" class="' + (i === g14State.activeImg ? 'is-active' : '') + '" data-g14-shot="' + i + '" aria-label="' + esc(x.caption) + ' 선택"><img src="' + esc(x.src) + '" alt="" loading="lazy"><span class="g14-strip-cap">' + esc(x.caption) + '</span></button>';
      }).join('') + '</div>';
    }
    var p = presetById(c.presetId);
    h += '<div class="g14-summary"><span class="tag ' + (photos ? 'confirmed' : 'rec') + '">' + (photos ? '실사 ' + photos + '장' : '재구성 시안') + '</span><span class="tag">' + esc(c.styleTag) + '</span><span class="tag">' + esc(c.regionLabel) + '</span></div>';
    h += '<p class="g14-lead">' + esc(c.oneLiner) + '</p>';
    if (c.imageNote) h += '<p class="ai-note">※ ' + esc(c.imageNote) + '</p>';
    h += '<div class="g14-acts"><button type="button" class="btn sm primary" data-g14-apply="' + esc(c.id) + '">이 스타일로 제작 탭에 적용</button>' + (p ? '<span class="thin">적용 프리셋: ' + esc(p.name) + '</span>' : '') + '</div>';
    h += '<div class="g14-sec"><h4>대표 배색 HEX <span class="thin">· 원문 권장 팔레트</span></h4><div class="g14-palbig">' + (c.palette || []).map(function (x) {
      return '<span class="g14-palitem"><i style="background:' + esc(x.h) + '"></i><span>' + esc(x.n) + '</span><code>' + esc(x.h) + '</code></span>';
    }).join('') + '</div>' + (c.paletteNote ? '<p class="ai-note">' + esc(c.paletteNote) + '</p>' : '') + '</div>';
    var secs = [
      ['1', '레이아웃·시선 흐름', c.layout],
      ['2', '붓/마커 두께·외곽선·배색 HEX', c.technique],
      ['3', '가격·강조 숫자 처리', c.price],
      ['4', '한국 소상공인·스마트스토어 적용 포인트', c.apply]
    ];
    secs.forEach(function (s) {
      h += '<div class="g14-sec"><h4><span class="num">' + s[0] + '</span>' + esc(s[1]) + '</h4><p>' + esc(s[2]) + '</p></div>';
    });
    h += '<div class="g14-sec"><h4><span class="num">5</span>AI 이미지 생성 프롬프트 키워드</h4>' +
      '<div class="g14-prompt"><div class="g14-prompt-head"><b>한글</b><button type="button" class="btn sm" data-g14-copy="ko">복사</button></div><pre>' + esc(c.promptKo) + '</pre></div>' +
      '<div class="g14-prompt"><div class="g14-prompt-head"><b>English</b><button type="button" class="btn sm" data-g14-copy="en">Copy</button></div><pre>' + esc(c.promptEn) + '</pre></div></div>';
    h += '<div class="g14-sec"><h4>특징 요약</h4><p>' + esc(c.feature) + '</p></div>';
    h += '<div class="g14-sec"><h4>원문 출처</h4><div class="g14-links">' + (c.sources || []).map(function (s) {
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + ' ↗</a>';
    }).join('') + '</div><p class="g14-img-credit">사진 출처: ' + c.images.map(function (i) { return esc(i.credit); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' / ') + '</p></div>';
    $('#g14mBody').innerHTML = h;
  }
  function openG14(id) {
    var c = g14CaseById(id); if (!c) return;
    g14State.openId = id; g14State.activeImg = 0;
    renderG14Modal();
    $('#g14Modal').hidden = false;
    document.body.style.overflow = 'hidden';
    try { $('#g14Modal .g14-dlg-body').scrollTop = 0; } catch (e) {}
    $$('.g14-card.is-open').forEach(function (x) { x.classList.remove('is-open'); });
    var card = document.querySelector('.g14-card[data-g14="' + id + '"]'); if (card) card.classList.add('is-open');
  }
  function closeG14() {
    if (!$('#g14Modal') || $('#g14Modal').hidden) return;
    $('#g14Modal').hidden = true; g14State.openId = null;
    if ($('#lightbox').hidden) document.body.style.overflow = '';
    $$('.g14-card.is-open').forEach(function (x) { x.classList.remove('is-open'); });
  }
  function applyG14Case(id) {
    var c = g14CaseById(id); if (!c) return;
    var p = presetById(c.presetId);
    if (!p) { showToast('적용할 프리셋을 찾지 못했습니다'); return; }
    closeG14();
    applyRefToBuilder(g14AsRef(c));
  }
  function g14StyleById(id) {
    var list = (G && G.newStyles) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  if (G) {
    $$('.rv-tab').forEach(function (b) { b.addEventListener('click', function () { setRefsView(b.getAttribute('data-rv')); }); });
    if ($('#g14FoldBtn')) $('#g14FoldBtn').addEventListener('click', function () {
      var f = $('#g14Fold'); f.hidden = !f.hidden;
      this.setAttribute('aria-expanded', f.hidden ? 'false' : 'true');
      this.textContent = f.hidden ? '안내·출처 ▾' : '안내·출처 ▴';
    });
    if ($('#g14View')) {
      $('#g14View').addEventListener('click', function (e) {
        var fbb = e.target.closest('[data-g14-fb]');
        if (fbb) {
          var fcard = fbb.closest('.g14-card'); if (!fcard) return;
          var fid = fcard.getAttribute('data-g14');
          var fk = fbb.getAttribute('data-g14-fb');
          if (fk === 'like') toggleLike(fid);
          else if (fk === 'skip') { if (isSkipped(fid)) restoreSkip(fid); else skipItem(fid); }
          else if (fk === 'edit') { if (isSkipped(fid)) openFbSheet(fid); }
          return;
        }
        var rc = e.target.closest('[data-g14-region]');
        if (rc) { g14State.region = rc.getAttribute('data-g14-region'); renderG14ChipsAndCount(); return; }
        var sa = e.target.closest('[data-g14-style-apply]');
        if (sa) { applyPresetById(sa.getAttribute('data-g14-style-apply'), true); renderG14Styles(); return; }
        var sc = e.target.closest('[data-g14-style-copy]');
        if (sc) { var st = g14StyleById(sc.getAttribute('data-g14-style-copy')); if (st) copyText(st.koPrompt, '“' + st.name + '” 한글 프롬프트를 복사했습니다'); return; }
        var op = e.target.closest('[data-g14-open]');
        if (op) { openG14(op.getAttribute('data-g14-open')); return; }
        var card = e.target.closest('.g14-card');
        if (card) { openG14(card.getAttribute('data-g14')); return; }
      });
    }
    if ($('#g14Modal')) {
      $('#g14Modal').addEventListener('click', function (e) {
        if (e.target.closest('[data-g14-close]')) { closeG14(); return; }
        var sh = e.target.closest('[data-g14-shot]');
        if (sh) { g14State.activeImg = Number(sh.getAttribute('data-g14-shot')) || 0; renderG14Modal(); return; }
        var lb = e.target.closest('[data-g14-lb]');
        if (lb) {
          var c = g14CaseById(g14State.openId); if (!c) return;
          var i = Number(lb.getAttribute('data-g14-lb')) || 0; var im = c.images[i] || c.images[0];
          openLightbox(im.src, c.title + ' · ' + im.caption + ' · ' + im.credit);
          return;
        }
        var cp = e.target.closest('[data-g14-copy]');
        if (cp) {
          var c2 = g14CaseById(g14State.openId); if (!c2) return;
          var isEn = cp.getAttribute('data-g14-copy') === 'en';
          copyText(isEn ? c2.promptEn : c2.promptKo, (isEn ? 'English' : '한글') + ' 프롬프트를 복사했습니다');
          return;
        }
        var ap = e.target.closest('[data-g14-apply]');
        if (ap) { applyG14Case(ap.getAttribute('data-g14-apply')); return; }
      });
    }
  }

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
    document.body.style.overflow = ($('#g14Modal') && !$('#g14Modal').hidden) ? 'hidden' : '';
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
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.sample-open');
    if (b) openLightbox(b.getAttribute('data-img'), b.getAttribute('data-cap'));
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if ($('#fbSheet') && !$('#fbSheet').hidden) { closeFbSheet(); return; }
    if ($('#fbReqModal') && !$('#fbReqModal').hidden) { closeFbReqModal(); return; }
    if (!$('#lightbox').hidden) { closeLightbox(); return; }
    if ($('#g14Modal') && !$('#g14Modal').hidden) { closeG14(); return; }
    if ($('#roundDrawer').classList.contains('open')) closeDrawer();
  });

  /* ============================================================
     초기화
     ============================================================ */
  renderPresets();
  renderIcons();
  renderBgSeg();
  renderRatioSeg();
  renderPalettes();
  renderPrompt();
  renderLive();
  loadRounds(); renderRounds();
  loadQuote(); renderQuote();
  renderBench();
  initByok();
  initRefs();
  var initialTab = (location.hash || '').replace('#', '');
  setTab(['refs', 'make', 'history', 'quote', 'guide'].indexOf(initialTab) >= 0 ? initialTab : 'refs');
  window.addEventListener('hashchange', function () {
    var h = (location.hash || '').replace('#', '');
    if (['refs', 'make', 'history', 'quote', 'guide'].indexOf(h) >= 0) setTab(h);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { renderLive(); renderTaste(); }).catch(function () {});
  }
  window.addEventListener('resize', function () { /* canvas CSS로 자동 축소 */ });
})();
