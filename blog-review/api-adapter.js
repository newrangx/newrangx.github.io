/* 블로그 통합 검수 수정 v4 — 실연동 어댑터 (api-adapter.js)
   ──────────────────────────────────────────────────────────────────────────
   1순위: Gemini API(BYOK) + newrangx/note 실제 본문 자동 로드
   2순위: 정적 폴백(수정 요청 문구 복사) — 키가 없거나 호출이 실패하면 자동 전환
   추가:  원클릭 발행(PUT /repos/newrangx/note/contents/posts/{slug}.md) · 네이버용 복사 · 검수 피드백 .md 저장

   · Gemini 키       : localStorage 'wc_gemini_key_v1'     (글쓰기 프레임워크 코치와 공유, JSON 문자열)
   · Gemini 모델      : localStorage 'wc_gemini_model_v1'   (코치와 공유, {select, custom})
   · GitHub 토큰      : localStorage 'gh_pat_note_v1'      (Fine-grained PAT, Contents: Read and write)
   · 소스·Git에 하드코딩된 키/토큰은 0건이다. 모든 값은 이 브라우저에만 저장된다.
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var K = {
    geminiKey: 'wc_gemini_key_v1',
    geminiModel: 'wc_gemini_model_v1',
    ghToken: 'gh_pat_note_v1',
    feedback: 'newrang_blog_v4_feedback_v1',
    origin: 'newrang_blog_v4_origin_v1'
  };
  var API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';
  var API_ROOT = 'https://generativelanguage.googleapis.com/v1beta';
  /* 2027-01-02 공식 문서 기준 활성 Gemini 3 GA 모델 (무료 티어 사용 가능)
     · gemini-2.5-flash → gemini-3.5-flash-lite, gemini-2.5-pro → gemini-3.8-flash 자동 라우팅(2026-12-01 폐기)
     · Gemini 3.5 Flash-Lite 이후 temperature·top_p·top_k 및 prefilled model 턴은 넣지 않는다 */
  var MODEL_DEFAULT = 'gemini-3.5-flash-lite';
  var MODEL_PRESETS = [
    { id: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (기본 · 빠름 · 무료)' },
    { id: 'gemini-3.6-flash', label: 'gemini-3.6-flash (균형)' },
    { id: 'gemini-3.8-flash', label: 'gemini-3.8-flash (고품질 · 느림)' }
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
  var fetchedModels = [];
  function normKey(v) {
    var s = String(v == null ? '' : v).trim();
    s = s.replace(/^[\s"'\u2018\u2019\u201c\u201d]+|[\s"'\u2018\u2019\u201c\u201d]+$/g, '');
    return s.replace(/\s+/g, '');
  }
  function migrateModelName(m) {
    var s = String(m == null ? '' : m).trim();
    if (!s) return '';
    if (MODEL_LEGACY[s]) return MODEL_LEGACY[s];
    var low = s.toLowerCase();
    if (/^gemini-2\./.test(low)) return /pro/.test(low) ? 'gemini-3.8-flash' : 'gemini-3.5-flash-lite';
    if (low === 'gemini-3.7-flash') return 'gemini-3.8-flash';
    if (low === 'gemini-3.5-flash') return 'gemini-3.6-flash';
    return s;
  }
  var RAW_BASE = 'https://raw.githubusercontent.com/newrangx/note/main/posts/';
  var GH_API = 'https://api.github.com';
  var GH_REPO = 'newrangx/note';
  var GH_BRANCH = 'main';

  /* v4 BLOG_ITEMS id → newrangx/note posts/{slug}.md (slug 매칭) */
  var SLUG_BY_ID = {
    'jr-001': 'calendar-history',
    'jr-002': 'fortune-sentence',
    'jr-005': 'pop-lettering-origin',
    'jr-007': 'pin-button-origin',
    'jr-008': 'award-sticker-history',
    'jr-009': 'fortune-cookie-origin'
  };

  /* ───────────── 저장소 ───────────── */
  function rawGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function readJsonString(k) {
    var raw = rawGet(k);
    if (raw == null || raw === '') return '';
    try { var v = JSON.parse(raw); return typeof v === 'string' ? v : ''; } catch (e) { return raw; }
  }
  function writeJsonString(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function removeKey(k) { try { localStorage.removeItem(k); } catch (e) {} }

  function geminiKey() { return normKey(readJsonString(K.geminiKey)); }
  function ghToken() { return readJsonString(K.ghToken).trim(); }
  function hasGeminiKey() { return !!geminiKey(); }
  function hasGhToken() { return !!ghToken(); }
  function rawModelPref() {
    var raw = rawGet(K.geminiModel);
    if (!raw) return '';
    try {
      var v = JSON.parse(raw);
      if (v && typeof v === 'object') {
        if (v.select === '__custom' && v.custom) return String(v.custom).trim();
        if (typeof v.select === 'string' && v.select) return v.select.trim();
      }
    } catch (e) {}
    return '';
  }
  /* 저장된 모델이 폐기된 2.5 계열이면 활성 Gemini 3 모델로 자동 이전해 다시 저장한다 */
  function migrateStoredModel() {
    var raw = rawModelPref();
    if (!raw) return '';
    var mig = migrateModelName(raw);
    if (mig && mig !== raw) {
      saveModel(mig);
      if (rawModelPref() !== mig) return raw;
    }
    return raw;
  }
  function currentModel() {
    var raw = migrateStoredModel();
    return migrateModelName(raw) || MODEL_DEFAULT;
  }
  function saveModel(m) {
    var v = migrateModelName(m) || MODEL_DEFAULT;
    try { localStorage.setItem(K.geminiModel, JSON.stringify({ select: v, custom: '' })); } catch (e) {}
  }
  function modelOptions() {
    var list = MODEL_PRESETS.slice();
    var seen = {};
    list.forEach(function (x) { seen[x.id] = 1; });
    fetchedModels.forEach(function (id) {
      if (!id || seen[id]) return; seen[id] = 1;
      list.push({ id: id, label: id + ' (불러온 모델)' });
    });
    var cur = currentModel();
    if (cur && !seen[cur]) list.push({ id: cur, label: cur });
    return list;
  }

  function readFeedback() {
    try { var v = JSON.parse(localStorage.getItem(K.feedback) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }
  function saveFeedback(m) { try { localStorage.setItem(K.feedback, JSON.stringify(m)); } catch (e) {} }
  function recordFeedback(id, entry) {
    var m = readFeedback();
    if (!Array.isArray(m[id])) m[id] = [];
    m[id].push(entry);
    saveFeedback(m);
  }
  function readOriginMap() {
    try { var v = JSON.parse(localStorage.getItem(K.origin) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }
  function saveOriginMap(m) { try { localStorage.setItem(K.origin, JSON.stringify(m)); } catch (e) {} }

  /* ───────────── 공통 유틸 ───────────── */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) {
    try { if (typeof window.showToast === 'function') { window.showToast(msg); return; } } catch (e) {}
  }
  function fmtNow() {
    try { return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 16) + ' (KST)'; }
    catch (e) { return new Date().toISOString().slice(0, 16).replace('T', ' '); }
  }
  function fmtDate(iso) {
    if (!iso) return '';
    try { return new Date(iso).toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 16).replace('T', ' '); }
    catch (e) { return String(iso).slice(0, 16); }
  }
  function fmtYmd(d) {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d || new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function downloadText(filename, text) {
    try {
      var blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = filename; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {} }, 800);
      return true;
    } catch (e) { toast('파일을 저장하지 못했습니다.'); return false; }
  }
  function copyToClipboard(text, label) {
    if (typeof window.copyText === 'function') { return window.copyText(text, label); }
    return Promise.resolve(navigator.clipboard.writeText(text)).then(function () { toast(label + ' 복사 완료'); });
  }
  function b64encodeUtf8(str) {
    var bytes = new TextEncoder().encode(String(str));
    var bin = '';
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }
  function b64decodeUtf8(b64) {
    var bin = atob(String(b64 || '').replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  }

  /* ───────────── 마크다운 파싱 (newrangx/note posts/*.md) ───────────── */
  function stripMd(s) {
    return String(s == null ? '' : s)
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/(\*\*|__)([^\n]*?)\1/g, '$2')
      .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1$2')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/^>\s?/gm, '')
      .replace(/[ \t]+$/gm, '')
      .trim();
  }
  function splitFrontmatter(text) {
    var t = String(text == null ? '' : text).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    var m = /^---\n([\s\S]*?)\n---[ \t]*\n?/.exec(t);
    if (!m) return { fm: '', meta: {}, body: t };
    var meta = {};
    m[1].split('\n').forEach(function (line) {
      var mm = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
      if (!mm) return;
      var val = mm[2].trim();
      if (/^".*"$/.test(val)) val = val.slice(1, -1).replace(/\\"/g, '"');
      else if (/^'.*'$/.test(val)) val = val.slice(1, -1);
      meta[mm[1]] = val;
    });
    return { fm: t.slice(0, m[0].length), meta: meta, body: t.slice(m[0].length) };
  }
  function isHeading(b) { return /^#{1,6}\s/.test(b.trim()); }
  function isImageBlock(b) {
    var ls = b.split('\n').filter(function (x) { return x.trim(); });
    return ls.length > 0 && ls.every(function (l) { return /^\s*!\[/.test(l); });
  }
  function isRefBlock(b) { return /^(참고|출처|자료)\s*:/.test(b.trim()); }
  function isListBlock(b) {
    var ls = b.split('\n').filter(function (x) { return x.trim(); });
    return ls.length > 0 && ls.every(function (l) { return /^\s*([-*+]|\d+\.)\s+/.test(l); });
  }
  function isQuoteBlock(b) {
    var ls = b.split('\n').filter(function (x) { return x.trim(); });
    return ls.length > 0 && ls.every(function (l) { return /^\s*>/.test(l); });
  }
  function isTableBlock(b) { return /^\s*\|/.test(b.trim()); }
  function isParaBlock(b) {
    var t = String(b || '').trim();
    if (!t) return false;
    if (isHeading(t) || isImageBlock(t) || isRefBlock(t) || isListBlock(t) || isQuoteBlock(t) || isTableBlock(t)) return false;
    if (/^-{3,}$/.test(t)) return false;
    return true;
  }
  function splitBlocks(body) {
    return String(body || '').replace(/\r\n/g, '\n')
      .split(/\n\s*\n/)
      .map(function (b) { return b.replace(/^\n+|\n+$/g, ''); })
      .filter(function (b) { return b.trim(); });
  }
  function parseNoteMarkdown(text) {
    var sp = splitFrontmatter(text);
    var blocks = splitBlocks(sp.body);
    var sections = [];
    blocks.forEach(function (b) { if (isParaBlock(b)) sections.push(stripMd(b)); });
    return { fm: sp.fm, meta: sp.meta, body: sp.body, blocks: blocks, title: sp.meta.title || '', sections: sections };
  }

  /* 본문만 교체: frontmatter·도판 이미지 줄·소제목·목록·참고 줄은 그대로 두고 문단만 새 버전으로 바꾼다. */
  function buildPublishContent(originalText, curVer) {
    var parsed = parseNoteMarkdown(originalText);
    var blocks = parsed.blocks;
    var newSecs = ((curVer && curVer.sections) || []).map(function (s) { return String(s == null ? '' : s).replace(/\r\n/g, '\n').trim(); });
    var k = 0, out = [], changed = 0, same = 0, dropped = 0;
    var totalPara = blocks.filter(isParaBlock).length;
    blocks.forEach(function (b) {
      if (!isParaBlock(b)) { out.push(b); return; }
      if (k >= newSecs.length) { dropped++; return; }
      var next = newSecs[k]; k++;
      var origPlain = stripMd(b).replace(/\s+/g, ' ').trim();
      if (next.replace(/\s+/g, ' ').trim() === origPlain) { out.push(b); same++; }
      else { out.push(next); changed++; }
    });
    var added = 0;
    if (k < newSecs.length) {
      var rest = newSecs.slice(k); added = rest.length;
      var insertAt = blocks.length === 0 ? 0 : out.length;
      for (var i = 0; i < out.length; i++) { if (isRefBlock(out[i])) { insertAt = i; break; } }
      Array.prototype.splice.apply(out, [insertAt, 0].concat(rest));
    }
    var bodyOut = out.join('\n\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '') + '\n';
    var fm = parsed.fm;
    if (fm && !/\n$/.test(fm)) fm += '\n';
    var content = fm ? (fm + '\n' + bodyOut) : bodyOut;
    return { content: content, changed: changed, same: same, dropped: dropped, added: added, totalPara: totalPara, meta: parsed.meta, titleAfter: parsed.meta.title || (curVer && curVer.title) || '' };
  }

  /* ───────────── 실제 본문 로드 (뉴랑 작업실) ───────────── */
  var noteCache = {};   // id -> { ok, slug, title, sections }
  var loadInfo = {};    // id -> { kind:'note'|'builtin'|'naver', ok, slug }

  function slugFor(id, url) {
    if (SLUG_BY_ID[id]) return SLUG_BY_ID[id];
    var u = String(url || '');
    var m = /newrangx\.github\.io\/note\/article\/([a-z0-9-]+)/i.exec(u);
    if (m) return m[1].toLowerCase();
    m = /newrangx\.github\.io\/note\/([a-z0-9-]+)\/?$/i.exec(u);
    if (m && m[1].toLowerCase() !== 'article') return m[1].toLowerCase();
    return '';
  }
  function rememberOrigin(id, title, sections, slug) {
    var om = readOriginMap();
    if (om[id] && Array.isArray(om[id].sections) && om[id].sections.length) return;
    om[id] = { title: title || '', sections: (sections || []).slice(), slug: slug || '', at: new Date().toISOString() };
    saveOriginMap(om);
  }
  function originOf(base) {
    var om = readOriginMap();
    if (om[base.id] && Array.isArray(om[base.id].sections) && om[base.id].sections.length) return om[base.id];
    return { title: base.title || '', sections: (base.sections || []).slice(), slug: slugFor(base.id, base.url) || '' };
  }

  async function fetchPost(params) {
    var id = params && params.id;
    var channel = String((params && params.channel) || '');
    var url = params && params.url;
    if (!id) return null;
    if (channel.indexOf('네이버') >= 0) {
      /* 네이버 블로그는 브라우저 CORS 정책상 직접 불러올 수 없다 → 내장/백업 데이터 유지 */
      loadInfo[id] = { kind: 'naver', ok: false, slug: '' };
      return null;
    }
    var slug = slugFor(id, url);
    if (!slug) {
      loadInfo[id] = { kind: 'builtin', ok: false, slug: '' };
      return null;
    }
    if (noteCache[id] && noteCache[id].ok) {
      loadInfo[id] = { kind: 'note', ok: true, slug: slug };
      return { title: noteCache[id].title, sections: noteCache[id].sections.slice() };
    }
    try {
      var res = await fetch(RAW_BASE + slug + '.md', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var text = await res.text();
      var parsed = parseNoteMarkdown(text);
      if (!parsed.sections.length) throw new Error('empty');
      var title = parsed.title || '';
      noteCache[id] = { ok: true, slug: slug, title: title, sections: parsed.sections.slice() };
      rememberOrigin(id, title, parsed.sections, slug);
      loadInfo[id] = { kind: 'note', ok: true, slug: slug };
      return { title: title, sections: parsed.sections.slice() };
    } catch (e) {
      noteCache[id] = { ok: false, slug: slug };
      loadInfo[id] = { kind: 'builtin', ok: false, slug: slug };
      return null; /* 조용히 내장 데이터로 폴백 */
    }
  }

  /* ───────────── Gemini API ───────────── */
  function gemErr(msg, info) { var e = new Error(msg); if (info) { e.httpStatus = info.status; e.reasons = info.reasons || []; e.apiMessage = info.apiMessage || ''; } return e; }
  function apiErrorReasons(data) {
    var err = (data && data.error) || {};
    var d = Array.isArray(err.details) ? err.details : [];
    var out = [];
    d.forEach(function (x) { if (x && x.reason) out.push(String(x.reason)); });
    return out;
  }
  function apiErrorRaw(data, status) {
    var err = (data && data.error) || {};
    var parts = [];
    parts.push('HTTP ' + (err.code || status || '?'));
    if (err.status) parts.push(String(err.status));
    var rs = apiErrorReasons(data);
    if (rs.length) parts.push(rs.join(', '));
    if (err.message) parts.push(String(err.message));
    return parts.join(' · ').slice(0, 500);
  }
  function keyFormatErr(status, data, low) {
    var rs = apiErrorReasons(data).join(' ').toLowerCase();
    return (status === 400 && (low.indexOf('api_key_invalid') >= 0 || low.indexOf('api key not valid') >= 0 || low.indexOf('api key expired') >= 0 || rs.indexOf('api_key_invalid') >= 0))
      || (status === 401 && (low.indexOf('access_token_type_unsupported') >= 0 || low.indexOf('access token') >= 0 || rs.indexOf('access_token_type_unsupported') >= 0));
  }
  function mapHttpError(status, data, model) {
    var err = (data && data.error) || {};
    var msg = String(err.message || '');
    var low = msg.toLowerCase();
    var reasons = apiErrorReasons(data);
    var raw = apiErrorRaw(data, status);
    var info = { status: status, reasons: reasons, apiMessage: msg, raw: raw };
    var tail = ' [' + raw + ']';
    if (keyFormatErr(status, data, low)) {
      return gemErr('API 키 인증 형식이 맞지 않습니다. 키가 잘렸을 수 있습니다 — Google AI Studio에서 신형 AQ.…(또는 AIza…) 키 전체를 다시 복사해 [설정 / API 키]에 붙여넣어 주세요. (x-goog-api-key 헤더로 전송)' + tail, info);
    }
    if (status === 400) return gemErr('요청 형식이 올바르지 않아 거절됐습니다. 모델을 ' + MODEL_DEFAULT + '(으)로 바꿔 다시 시도해 주세요.' + tail, info);
    if (status === 401) return gemErr('API 키 인증에 실패했습니다. [설정 / API 키]에서 키를 다시 확인해 주세요.' + tail, info);
    if (status === 403) return gemErr('이 키로는 요청할 수 없습니다. 키가 사용 중지됐거나 이 모델 권한이 없습니다.' + tail, info);
    if (status === 404) return gemErr("선택한 모델을 찾을 수 없습니다. '" + model + "'은(는) Google AI Studio에서 더 이상 제공되지 않거나 이름이 다릅니다. [설정 / API 키]에서 모델을 " + MODEL_DEFAULT + "로 바꾸거나 [연결 테스트 · 모델 목록 불러오기]를 눌러 주세요." + tail, info);
    if (status === 429) return gemErr('무료 사용 한도를 넘었습니다. 잠시 뒤 다시 시도하거나 모델을 ' + MODEL_DEFAULT + '(으)로 바꿔 주세요.' + tail, info);
    if (status >= 500) return gemErr('Google 서버가 잠시 바쁩니다. 잠시 후 다시 시도해 주세요.' + tail, info);
    return gemErr('요청을 처리하지 못했습니다 (HTTP ' + status + '). 잠시 후 다시 시도해 주세요.' + tail, info);
  }

  async function callGemini(key, body) {
    var model = currentModel();
    var url = API_BASE + encodeURIComponent(model) + ':generateContent';
    var ctl = new AbortController();
    var timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 90000);
    var res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': normKey(key) },
        body: JSON.stringify(body),
        signal: ctl.signal
      });
    } catch (e) {
      clearTimeout(timer);
      if (e && e.name === 'AbortError') throw gemErr('응답이 오래 걸려 멈췄습니다. 잠시 후 다시 시도하거나 모델을 ' + MODEL_DEFAULT + '(으)로 바꿔 주세요.');
      throw gemErr('Google 서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.');
    }
    clearTimeout(timer);
    var data = null;
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw mapHttpError(res.status, data, model);
    return data;
  }

  /* [연결 테스트 · 모델 목록 불러오기] — GET /v1beta/models (x-goog-api-key) */
  async function listGeminiModels(key) {
    var k = normKey(key);
    if (!k) return { ok: false, status: 0, raw: 'API 미연결 — 저장된 키가 없습니다.', reasons: [], models: [] };
    var all = [], firstStatus = 0, token = '';
    for (var guard = 0; guard < 8; guard++) {
      var url = API_ROOT + '/models?pageSize=1000' + (token ? '&pageToken=' + encodeURIComponent(token) : '');
      var res;
      try {
        res = await fetch(url, { method: 'GET', headers: { 'x-goog-api-key': k } });
      } catch (e) {
        return { ok: false, status: 0, raw: 'Google 서버에 연결하지 못했습니다. ' + String((e && e.message) || e), reasons: [], models: [] };
      }
      var data = null;
      try { data = await res.json(); } catch (e) {}
      if (!res.ok) {
        var low = String((((data || {}).error || {}).message) || '').toLowerCase();
        return { ok: false, status: res.status, raw: apiErrorRaw(data, res.status), reasons: apiErrorReasons(data), hint: keyFormatErr(res.status, data, low) ? '키가 잘렸거나 전체가 아닙니다. Google AI Studio에서 신형 AQ.… 키 전체를 다시 복사해 붙여넣어 주세요. (x-goog-api-key 헤더로 전송)' : '', models: [] };
      }
      if (!firstStatus) firstStatus = res.status;
      var arr = (data && data.models) || [];
      arr.forEach(function (m) {
        var methods = m.supportedGenerationMethods || m.supportedActions || [];
        if (methods.indexOf('generateContent') < 0) return;
        var id = String(m.name || '').replace(/^models\//, '');
        if (!id) return;
        if (/tts|image|embedding|embed|live|transcribe|audio|vision|computer-use|native-audio|learnlm|aqa/i.test(id)) return;
        all.push(id);
      });
      token = (data && data.nextPageToken) || '';
      if (!token || all.length >= 400) break;
    }
    return { ok: true, status: firstStatus, raw: '', reasons: [], models: all };
  }

  function readCandidateText(data) {
    var pf = data && data.promptFeedback;
    if (pf && pf.blockReason) throw gemErr('이 원문은 Google 안전 정책으로 처리되지 않았습니다. 표현을 조금 다듬어 다시 시도해 주세요.');
    var cand = data && data.candidates && data.candidates[0];
    if (!cand) throw gemErr('Google이 빈 응답을 보냈습니다. 잠시 후 다시 시도해 주세요.');
    var parts = (cand.content && cand.content.parts) || [];
    var text = parts.filter(function (p) { return p && !p.thought && typeof p.text === 'string'; }).map(function (p) { return p.text; }).join('').trim();
    var fr = cand.finishReason || '';
    if (!text && (fr === 'SAFETY' || fr === 'PROHIBITED_CONTENT' || fr === 'BLOCKLIST')) {
      throw gemErr('이 원문은 Google 안전 정책으로 처리되지 않았습니다. 표현을 조금 다듬어 다시 시도해 주세요.');
    }
    if (!text) throw gemErr('Google이 빈 응답을 보냈습니다. 잠시 후 다시 시도해 주세요.');
    return text;
  }
  function parseJsonLoose(text) {
    var t = String(text || '').trim();
    try { return JSON.parse(t); } catch (e) {}
    var m = /```(?:json)?\s*([\s\S]*?)```/i.exec(t);
    if (m) { try { return JSON.parse(m[1].trim()); } catch (e) {} }
    var s = t.indexOf('{'), e2 = t.lastIndexOf('}');
    if (s >= 0 && e2 > s) { try { return JSON.parse(t.slice(s, e2 + 1)); } catch (e) {} }
    return null;
  }

  function systemPrompt(channel) {
    var tone;
    if (String(channel || '').indexOf('뉴랑 작업실') >= 0) {
      tone = "채널 '뉴랑 작업실'의 확정 문체(롱블랙 v1): 친근한 반말체(~해요, ~거든요, ~죠, ~더라고요) 중심, 한 문장은 25~28자로 짧게, 3~4문장씩 문단. '결론적으로, 또한, 따라서, 다양한, 중요합니다' 같은 AI 상투어와 일반론 금지. 사람이 직접 겪고 본 말투.";
    } else {
      tone = "채널 '네이버 블로그(newrx)': 검색 유입·정보 정리·신뢰도 중심. '~습니다/~해요'를 자연스럽게 섞고 핵심을 문단 앞에 둔다. 과장·상투어 금지.";
    }
    return [
      '너는 한국어 블로그 원고를 다듬는 15년 차 디자이너·콘텐츠 실무자의 편집자다.',
      tone,
      '절대 규칙: 원문의 사실(숫자·날짜·고유명사·인용·출처)은 바꾸거나 새로 만들어 내지 않는다. 확인되지 않은 내용을 보태지 않는다.',
      '요청한 JSON 스키마로만 답한다. 마크다운 기호(#, *, -, >, `) 없이 본문만 쓴다.'
    ].join('\n');
  }

  function nextVersionLabel(currentVersion) {
    var m = /v\s*(\d+)/i.exec(String(currentVersion || ''));
    var n = m ? parseInt(m[1], 10) : 1;
    return 'v' + (n + 1);
  }

  async function rewriteSection(p) {
    var key = geminiKey();
    if (!key) throw gemErr('Gemini API 키가 없습니다. 상단 [설정 / API 키]에서 저장해 주세요.');
    var text = String((p && p.text) || '').trim();
    if (!text) throw gemErr('수정할 문단이 비어 있습니다.');
    var user = [
      '[채널] ' + (p.channel || ''),
      '[목적] ' + (p.category || ''),
      '[문단 번호] ' + ((Number(p.sectionIndex) || 0) + 1),
      '',
      '[원문]',
      text,
      '',
      '[요청] 이 문단 하나만 채널 톤에 맞게 다듬은 revisedText와, 바꾼 요지를 한 줄로 적은 note를 주세요. 분량은 원문의 ±15% 안으로 유지합니다.'
    ].join('\n');
    var data = await callGemini(key, {
      systemInstruction: { parts: [{ text: systemPrompt(p.channel) }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: {
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: { revisedText: { type: 'STRING' }, note: { type: 'STRING' } },
          required: ['revisedText', 'note']
        }
      }
    });
    var out = readCandidateText(data);
    var obj = parseJsonLoose(out);
    if (!obj || typeof obj.revisedText !== 'string' || !obj.revisedText.trim()) {
      throw gemErr('AI가 빈 수정안을 보냈습니다. 다시 시도해 주세요.');
    }
    return { revisedText: obj.revisedText.trim(), note: String(obj.note || 'AI 문체 수정안').trim() };
  }

  async function regenerateVersion(p) {
    var key = geminiKey();
    if (!key) throw gemErr('Gemini API 키가 없습니다. 상단 [설정 / API 키]에서 저장해 주세요.');
    var secs = Array.isArray(p && p.sections) ? p.sections.map(function (s) { return String(s); }) : [];
    var tags = Array.isArray(p && p.tags) ? p.tags : [];
    var memo = String((p && p.memo) || '').trim();
    var currentVersion = (p && p.currentVersion) || 'v1';
    var nextLabel = nextVersionLabel(currentVersion);
    var user = [
      '[채널] ' + ((p && p.channel) || ''),
      '[목적] ' + ((p && p.category) || ''),
      '[현재 버전] ' + currentVersion + ' → 새 버전 ' + nextLabel,
      '[아쉬운 점 태그] ' + (tags.length ? tags.join(', ') : '없음'),
      '[추가 메모] ' + (memo || '없음'),
      '',
      '[현재 본문 — 문단 ' + secs.length + '개]',
      secs.map(function (s, i) { return '(' + (i + 1) + ') ' + s; }).join('\n\n'),
      '',
      '[요청]',
      '- 위 본문 전체를 새 버전으로 다시 쓴다.',
      '- 사실(숫자·날짜·고유명사·인용·출처)은 원문 그대로 두고 새로 만들어 내지 않는다.',
      '- 아쉬운 점 태그와 추가 메모를 최우선으로 반영한다.',
      '- 문단 수는 현재와 똑같이 ' + secs.length + '개로 유지한다(도판·소제목 위치가 어긋나지 않게).',
      '- 각 문단은 마크다운 기호 없이 본문만 쓴다.',
      '- title은 채널 톤에 맞게 다듬은 제목 1개(30자 안팎)를 제안한다.',
      '- versionLabel은 "' + nextLabel + '"로 적는다.'
    ].join('\n');
    var data = await callGemini(key, {
      systemInstruction: { parts: [{ text: systemPrompt(p && p.channel) }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: {
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            versionLabel: { type: 'STRING' },
            title: { type: 'STRING' },
            sections: { type: 'ARRAY', items: { type: 'STRING' } }
          },
          required: ['versionLabel', 'title', 'sections']
        }
      }
    });
    var out = readCandidateText(data);
    var obj = parseJsonLoose(out);
    if (!obj || !Array.isArray(obj.sections)) throw gemErr('AI가 새 버전 본문을 비워 보냈습니다. 다시 시도해 주세요.');
    var sections = obj.sections.map(function (s) { return String(s == null ? '' : s).trim(); }).filter(function (s) { return !!s; });
    if (!sections.length) throw gemErr('AI가 새 버전 본문을 비워 보냈습니다. 다시 시도해 주세요.');
    var res = { versionLabel: nextLabel, title: String(obj.title || '').trim(), sections: sections };
    recordFeedback(p.id, {
      versionLabel: nextLabel,
      tags: tags.slice(),
      memo: memo,
      title: res.title,
      at: new Date().toISOString()
    });
    return res;
  }

  /* ───────────── v4 화면 보조 (현재 글·버전) ───────────── */
  function findBase(id) {
    try { return (window.BLOG_ITEMS || BLOG_ITEMS).find(function (x) { return x.id === id; }) || null; } catch (e) { return null; }
  }
  function getPostSafe(base) {
    try { return window.getPost ? window.getPost(base) : getPost(base); } catch (e) { return null; }
  }
  function activeV(id) {
    try { return activeVersions[id] || 0; } catch (e) { return 0; }
  }
  function curVersion(post, id) {
    var vIdx = Math.min(activeV(id), post.versions.length - 1);
    if (vIdx < 0) vIdx = 0;
    return { vIdx: vIdx, ver: post.versions[vIdx] };
  }
  function diffInfo(a, b) {
    a = Array.isArray(a) ? a : []; b = Array.isArray(b) ? b : [];
    var n = Math.max(a.length, b.length), changed = 0, same = 0, added = 0, removed = 0;
    for (var i = 0; i < n; i++) {
      var x = a[i], y = b[i];
      if (x == null && y != null) added++;
      else if (x != null && y == null) removed++;
      else if (String(x).replace(/\s+/g, ' ').trim() === String(y).replace(/\s+/g, ' ').trim()) same++;
      else changed++;
    }
    return { changed: changed, same: same, added: added, removed: removed };
  }

  /* ───────────── 판독 표시(어디서 온 본문인지 솔직하게) · 발행/복사/내보내기 버튼 ───────────── */
  function sourceNoteText(base) {
    var isNaver = String(base.channel || '').indexOf('네이버') >= 0;
    var info = loadInfo[base.id];
    var slug = slugFor(base.id, base.url);
    if (isNaver) return '네이버 글은 내장/백업 데이터 표시 · 자동 발행 API 없음(복사 후 붙여넣기)';
    if (info && info.kind === 'note' && info.ok && info.slug) return '뉴랑 작업실 실제 본문 불러옴 · posts/' + info.slug + '.md';
    if (info && info.kind === 'builtin' && slug) return '내장 데이터 표시 · 실제 본문(posts/' + slug + '.md)을 불러오지 못했습니다';
    if (!slug) return '내장 초안 표시 · 뉴랑 작업실 미발행 글(발행 경로 없음)';
    return '내장 데이터 표시';
  }
  function publishBarHtml(base) {
    var id = esc(base.id);
    var isNaver = String(base.channel || '').indexOf('네이버') >= 0;
    var slug = slugFor(base.id, base.url);
    var btns = '';
    if (isNaver) {
      btns += '<button class="btn btn-primary btn-sm" type="button" data-adv="naverCopy" data-id="' + id + '">네이버용 복사</button>';
    } else if (slug) {
      btns += '<button class="btn btn-primary btn-sm" type="button" data-adv="publish" data-id="' + id + '">뉴랑 작업실에 발행</button>';
    } else {
      btns += '<button class="btn btn-sm" type="button" disabled title="newrangx/note에 같은 글이 없어 발행할 파일 경로(posts/{slug}.md)가 없습니다.">뉴랑 작업실에 발행</button>';
    }
    btns += '<button class="btn btn-soft btn-sm" type="button" data-adv="exportMd" data-id="' + id + '">수정본·피드백 .md 저장</button>';
    return '<span class="source-note">' + esc(sourceNoteText(base)) + '</span><span class="pub-btns">' + btns + '</span>';
  }
  function decorate() {
    var cards = document.querySelectorAll('#postList .post-card.is-open');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var panel = card.querySelector('.reader-panel');
      if (!panel || card.querySelector('.publish-bar')) continue;
      var id = card.getAttribute('data-card');
      var base = findBase(id);
      if (!base) continue;
      var bar = document.createElement('div');
      bar.className = 'publish-bar';
      bar.setAttribute('data-pub-id', id);
      bar.innerHTML = publishBarHtml(base);
      var readerBar = panel.querySelector('.reader-bar');
      if (readerBar && readerBar.nextSibling) panel.insertBefore(bar, readerBar.nextSibling);
      else if (readerBar) panel.appendChild(bar);
      else panel.insertBefore(bar, panel.firstChild);
    }
  }

  /* ───────────── 네이버용 복사 · 검수 피드백 .md ───────────── */
  function onNaverCopy(id) {
    var base = findBase(id); if (!base) return;
    var post = getPostSafe(base); if (!post) return;
    var cur = curVersion(post, id).ver;
    var text = (cur.title || post.title) + '\n\n' + ((cur.sections || []).join('\n\n')) + '\n';
    copyToClipboard(text, '네이버용 본문');
  }

  function buildExportMd(post, vIdx) {
    var cur = post.versions[Math.min(vIdx, post.versions.length - 1)];
    var base = originOf(findBase(post.id) || post);
    var fb = readFeedback()[post.id] || [];
    var slug = slugFor(post.id, post.url) || post.id;
    var lines = [];
    lines.push('# ' + (cur.title || post.title) + ' — 검수 피드백');
    lines.push('');
    lines.push('- 채널: ' + post.channel);
    lines.push('- 목적: ' + (post.category || ''));
    lines.push('- 대상: `' + slug + '`' + (post.url ? ' · ' + post.url : ''));
    lines.push('- 내보낸 시각: ' + fmtNow());
    lines.push('- 버전: ' + post.versions.map(function (v) { return v.label; }).join(' → ') + ' (지금 선택: ' + cur.label + ')');
    lines.push('');
    lines.push('## 수정 전 (원본)');
    lines.push('');
    lines.push('**제목**: ' + (base.title || ''));
    lines.push('');
    (base.sections || []).forEach(function (s) { lines.push(String(s)); lines.push(''); });
    lines.push('## 수정 후 (' + cur.label + ')');
    lines.push('');
    lines.push('**제목**: ' + (cur.title || ''));
    lines.push('');
    (cur.sections || []).forEach(function (s) { lines.push(String(s)); lines.push(''); });
    var a = base.sections || [], b = cur.sections || [];
    var n = Math.max(a.length, b.length), diff = [];
    for (var i = 0; i < n; i++) {
      if (String(a[i] == null ? '' : a[i]).replace(/\s+/g, ' ').trim() !== String(b[i] == null ? '' : b[i]).replace(/\s+/g, ' ').trim()) diff.push(i + 1);
    }
    lines.push('## 달라진 문단');
    lines.push('');
    if (!diff.length) lines.push('- 없음 (원본과 문단 본문이 같음)');
    else lines.push('- ' + diff.join(', ') + '번 문단 (' + diff.length + ' / ' + n + ')');
    lines.push('');
    lines.push('## 아쉬운 점 · 추가 메모');
    lines.push('');
    if (!fb.length) lines.push('- 기록 없음');
    fb.forEach(function (f) {
      lines.push('### ' + f.versionLabel + ' 재생성 요청 (' + fmtDate(f.at) + ')');
      lines.push('- 태그: ' + ((f.tags && f.tags.length) ? f.tags.join(', ') : '없음'));
      lines.push('- 메모: ' + (f.memo || '없음'));
      lines.push('');
    });
    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }
  function onExportMd(id) {
    var base = findBase(id); if (!base) return;
    var post = getPostSafe(base); if (!post) return;
    var vIdx = curVersion(post, id).vIdx;
    var md = buildExportMd(post, vIdx);
    var slug = slugFor(id, post.url) || id;
    if (downloadText(fmtYmd(new Date()) + '_' + slug + '_검수피드백.md', md)) toast('검수 피드백 .md 파일을 저장했습니다.');
  }

  /* ───────────── 원클릭 발행 (newrangx/note PUT) ───────────── */
  var pub = { id: null, vIdx: 0, slug: '', mode: '', busy: false };

  function commitMessage(slug, cur, d) {
    var parts = ['문단 ' + ((d && d.changed) || 0) + '개 수정'];
    if (d && d.added) parts.push(d.added + '개 추가');
    var rem = d ? (d.removed || d.dropped || 0) : 0;
    if (rem) parts.push(rem + '개 줄임');
    return 'blog-review(' + cur.label + '): ' + slug + ' 본문 ' + parts.join(' · ');
  }
  function rowHtml(k, v) {
    return '<div class="pub-row"><span class="k">' + esc(k) + '</span><span class="v">' + v + '</span></div>';
  }
  function setPubMode(mode) {
    pub.mode = mode;
    function show(id, on) { var el = $(id); if (el) el.style.display = on ? '' : 'none'; }
    show('pubConfirm', mode === 'confirm');
    show('pubOpenSettings', mode === 'notoken');
    show('pubDownload', mode === 'confirm' || mode === 'notoken');
    show('pubCancel', true);
  }
  function beginPublish(id) {
    var base = findBase(id); if (!base) return;
    var slug = slugFor(id, base.url);
    if (!slug) { toast('이 글은 newrangx/note에 발행된 글이 아니어서 posts/{slug}.md 경로가 없습니다.'); return; }
    var post = getPostSafe(base); if (!post) return;
    var cv = curVersion(post, id);
    var cur = cv.ver;
    var origin = originOf(base);
    var d = diffInfo(origin.sections, cur.sections);
    if (cur.label === 'v1' && d.changed === 0 && d.added === 0 && d.removed === 0) {
      toast('현재 버전(v1)은 원본과 달라진 점이 없습니다. 문단을 수정하거나 새 버전을 만든 뒤 발행하세요.');
      return;
    }
    pub = { id: id, vIdx: cv.vIdx, slug: slug, mode: '', busy: false };
    var errEl = $('pubErr'), okEl = $('pubOk');
    if (errEl) { errEl.classList.remove('show'); errEl.textContent = ''; }
    if (okEl) { okEl.classList.remove('show'); okEl.innerHTML = ''; }
    var titleKeep = origin.title || (post.versions[0] && post.versions[0].title) || post.title;
    var titleNew = cur.title || titleKeep;
    var sum = '바뀐 문단 ' + d.changed + '개 · 그대로 ' + d.same + '개';
    if (d.added) sum += ' · 새 문단 ' + d.added + '개 추가';
    if (d.removed) sum += ' · ' + d.removed + '개 줄임';
    sum += ' — 도판·소제목·목록·참고 줄과 frontmatter는 유지';
    var rows = '';
    rows += rowHtml('파일', '<code>posts/' + esc(slug) + '.md</code>');
    rows += rowHtml('저장소', 'newrangx/note · main <span style="color:var(--text-subtle)">(커밋 후 약 1분 뒤 자동 빌드·발행)</span>');
    rows += rowHtml('제목', esc(titleKeep) + (titleNew !== titleKeep ? '<br>새 제목 후보: ' + esc(titleNew) + ' <span style="color:var(--text-subtle)">(frontmatter 제목은 기존 유지)</span>' : ''));
    rows += rowHtml('발행 버전', esc(cur.label) + ' · 문단 ' + (cur.sections || []).length + '개');
    rows += rowHtml('변경 요약', esc(sum));
    rows += rowHtml('커밋 메시지', '<code>' + esc(commitMessage(slug, cur, d)) + '</code>');
    if ($('pubRows')) $('pubRows').innerHTML = rows;

    if (hasGhToken()) {
      setPubMode('confirm');
      if ($('pubLead')) $('pubLead').innerHTML = '아래 내용으로 <b>newrangx/note</b>의 <code>posts/' + esc(slug) + '.md</code>에 커밋합니다. frontmatter와 도판·소제목 줄은 그대로 두고 본문 문단만 바꿉니다.';
      if ($('pubConfirm')) { $('pubConfirm').textContent = 'GitHub에 발행'; $('pubConfirm').disabled = false; }
      if ($('pubCancel')) $('pubCancel').textContent = '취소';
    } else {
      setPubMode('notoken');
      if ($('pubLead')) $('pubLead').innerHTML = 'GitHub 발행 토큰이 아직 저장되지 않았습니다. 상단 <b>[설정 / API 키] → GitHub 발행 토큰</b>에 Fine-grained PAT(Repository <code>newrangx/note</code> · Contents: Read and write)를 저장하면 여기서 바로 커밋할 수 있습니다. 지금은 <b>.md 파일로 내려받아</b> 직접 올리거나 AI 팀과 공유하세요.';
      if ($('pubCancel')) $('pubCancel').textContent = '닫기';
    }
    if ($('pubModal')) $('pubModal').classList.add('open');
  }
  function closePubModal() {
    if ($('pubModal')) $('pubModal').classList.remove('open');
    pub.busy = false;
  }

  function ghErrorText(status, data, slug) {
    var msg = data && data.message ? String(data.message) : '';
    if (status === 401) return 'GitHub 토큰이 올바르지 않거나 만료되었습니다. [설정 / API 키] → GitHub 발행 토큰에서 다시 저장해 주세요.';
    if (status === 403) return '권한이 없습니다. Fine-grained 토큰의 Repository access에 newrangx/note가 있고 Permissions → Contents: Read and write 인지 확인해 주세요.';
    if (status === 404) return '저장소에서 posts/' + slug + '.md 파일을 찾지 못했습니다. 토큰의 Repository access에 newrangx/note가 포함됐는지 확인해 주세요.';
    if (status === 409) return '그 사이 GitHub의 글이 바뀌었습니다(충돌). 잠시 뒤 다시 시도해 주세요.';
    if (status === 422) return 'GitHub가 요청을 거절했습니다(422).' + (msg ? ' ' + msg : '');
    if (status === 429) return '요청이 너무 잦습니다. 잠시 뒤 다시 시도해 주세요.';
    return 'GitHub 요청에 실패했습니다(오류 ' + status + ').' + (msg ? ' ' + msg : '');
  }
  async function ghRequest(method, path, token, body) {
    var res;
    try {
      res = await fetch(GH_API + path, {
        method: method,
        headers: {
          'Authorization': 'Bearer ' + token,
          'Accept': 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'Content-Type': 'application/json'
        },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (e) {
      throw new Error('GitHub에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.');
    }
    var data = null;
    try { data = await res.json(); } catch (e) {}
    return { ok: res.ok, status: res.status, data: data };
  }

  async function confirmPublish() {
    if (pub.busy) return;
    var token = ghToken();
    if (!token) { var pid = pub.id; if (pid) beginPublish(pid); return; }
    var base = findBase(pub.id); if (!base) return;
    var post = getPostSafe(base); if (!post) return;
    var cur = post.versions[Math.min(pub.vIdx, post.versions.length - 1)];
    var slug = pub.slug;
    var errEl = $('pubErr'), okEl = $('pubOk'), btn = $('pubConfirm');
    if (errEl) { errEl.classList.remove('show'); errEl.textContent = ''; }
    if (okEl) { okEl.classList.remove('show'); okEl.innerHTML = ''; }
    pub.busy = true;
    if (btn) { btn.disabled = true; btn.textContent = '발행 중…'; }
    try {
      var path = '/repos/' + GH_REPO + '/contents/posts/' + encodeURIComponent(slug) + '.md';
      var got = await ghRequest('GET', path + '?ref=' + encodeURIComponent(GH_BRANCH), token);
      if (!got.ok) throw new Error(ghErrorText(got.status, got.data, slug));
      var file = got.data || {};
      if (!file.sha || !file.content) throw new Error('GitHub에서 posts/' + slug + '.md 파일 내용을 받지 못했습니다.');
      var original = b64decodeUtf8(file.content);
      var built = buildPublishContent(original, cur);
      if (built.content === original) throw new Error('GitHub의 원문과 달라진 내용이 없습니다. 문단을 수정하거나 새 버전을 만든 뒤 다시 시도해 주세요.');
      var put = await ghRequest('PUT', path, token, {
        message: commitMessage(slug, cur, { changed: built.changed, added: built.added, dropped: built.dropped }),
        content: b64encodeUtf8(built.content),
        sha: file.sha,
        branch: GH_BRANCH
      });
      if (!put.ok) throw new Error(ghErrorText(put.status, put.data, slug));
      var commit = (put.data && put.data.commit) || {};
      var sha = String(commit.sha || '');
      var htmlUrl = String(commit.html_url || '');
      var titleAfter = built.meta.title || cur.title || base.title;
      var om = readOriginMap();
      om[pub.id] = { title: titleAfter, sections: (cur.sections || []).slice(), slug: slug, at: new Date().toISOString(), publishedSha: sha };
      saveOriginMap(om);
      noteCache[pub.id] = { ok: true, slug: slug, title: titleAfter, sections: (cur.sections || []).slice() };
      loadInfo[pub.id] = { kind: 'note', ok: true, slug: slug };
      if (okEl) {
        okEl.innerHTML = '발행 완료 · 커밋 ' + esc(sha.slice(0, 7)) + (htmlUrl ? ' — <a href="' + esc(htmlUrl) + '" target="_blank" rel="noopener noreferrer">커밋 보기 ↗</a>' : '') + '<br>약 1분 뒤 newrangx.github.io/note/에 새 버전이 자동 빌드·발행됩니다.';
        okEl.classList.add('show');
      }
      if ($('pubConfirm')) $('pubConfirm').style.display = 'none';
      if ($('pubDownload')) $('pubDownload').style.display = 'none';
      if ($('pubCancel')) $('pubCancel').textContent = '닫기';
      toast(cur.label + ' 발행 커밋을 만들었습니다 — 약 1분 뒤 자동 발행');
    } catch (err) {
      if (errEl) { errEl.textContent = (err && err.message) || '발행하지 못했습니다.'; errEl.classList.add('show'); }
    } finally {
      pub.busy = false;
      if (btn) { btn.disabled = false; btn.textContent = 'GitHub에 발행'; }
    }
  }

  function buildSimpleMd(cur, origin) {
    var title = (origin && origin.title) || cur.title || '';
    var q = String(title).replace(/"/g, '\\"');
    return ['---', 'title: "' + q + '"', '---', '', (cur.sections || []).join('\n\n'), ''].join('\n');
  }
  async function downloadPublishable() {
    if (!pub.id) return;
    var base = findBase(pub.id); if (!base) return;
    var post = getPostSafe(base); if (!post) return;
    var cur = post.versions[Math.min(pub.vIdx, post.versions.length - 1)];
    var slug = pub.slug;
    var original = null;
    try { var r = await fetch(RAW_BASE + slug + '.md', { cache: 'no-store' }); if (r.ok) original = await r.text(); } catch (e) {}
    var content = original ? buildPublishContent(original, cur).content : buildSimpleMd(cur, originOf(base));
    if (downloadText(slug + '.md', content)) toast(slug + '.md 파일을 저장했습니다.');
  }

  /* ───────────── 설정 모달 UI ───────────── */
  function mask(k) { k = String(k || ''); return k.length <= 12 ? (k.slice(0, 4) + '…' + k.slice(-3)) : (k.slice(0, 6) + '…' + k.slice(-4)); }
  function resetEye(btnId) { var b = $(btnId); if (b) { b.textContent = '보기'; b.setAttribute('aria-pressed', 'false'); } }
  function toggleEye(inputId, btnId) {
    var inp = $(inputId), b = $(btnId); if (!inp || !b) return;
    var show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    b.textContent = show ? '숨기기' : '보기';
    b.setAttribute('aria-pressed', show ? 'true' : 'false');
  }
  function setActiveTab(tab) {
    var g = tab !== 'github';
    if ($('tabGemini')) { $('tabGemini').classList.toggle('active', g); $('tabGemini').setAttribute('aria-selected', g ? 'true' : 'false'); }
    if ($('tabGithub')) { $('tabGithub').classList.toggle('active', !g); $('tabGithub').setAttribute('aria-selected', !g ? 'true' : 'false'); }
    if ($('paneGemini')) $('paneGemini').classList.toggle('active', g);
    if ($('paneGithub')) $('paneGithub').classList.toggle('active', !g);
  }
  function renderModelSelect() {
    var sel = $('geminiModelSelect');
    if (!sel) return;
    var m = currentModel();
    var opts = modelOptions();
    sel.innerHTML = '';
    opts.forEach(function (o) {
      var el = document.createElement('option');
      el.value = o.id; el.textContent = o.label; sel.appendChild(el);
    });
    sel.value = m;
  }
  function refreshKeyUi() {
    var gk = geminiKey(), gt = ghToken();
    if ($('apiKeyDot')) $('apiKeyDot').classList.toggle('on', !!gk);
    var gs = $('geminiKeyState');
    if (gs) { gs.textContent = gk ? ('저장됨 · ' + mask(gk) + ' · ' + currentModel()) : '저장된 키 없음'; gs.classList.toggle('on', !!gk); }
    var hs = $('ghTokenState');
    if (hs) { hs.textContent = gt ? ('저장됨 · ' + mask(gt)) : '저장된 토큰 없음'; hs.classList.toggle('on', !!gt); }
    renderModelSelect();
  }
  async function runConnectionTest(key) {
    var k = normKey(key || geminiKey());
    var box = $('geminiTestResult');
    if (!k) {
      if (box) { box.hidden = false; box.textContent = 'API 미연결 — 저장된 키가 없습니다. 위에 Gemini API 키를 붙여넣고 [저장]을 누른 뒤 다시 시도해 주세요.'; }
      return { ok: false, status: 0, raw: 'no key', models: [] };
    }
    if (box) { box.hidden = false; box.textContent = '연결 테스트 중… GET /v1beta/models'; }
    var r = await listGeminiModels(k);
    if (r.ok) {
      fetchedModels = r.models.slice();
      renderModelSelect();
      refreshKeyUi();
      var names = r.models.slice(0, 40).join('\n');
      if (box) box.textContent = '연결 성공 · HTTP ' + r.status + ' · generateContent 지원 모델 ' + r.models.length + '개\n' + names + (r.models.length > 40 ? '\n… 외 ' + (r.models.length - 40) + '개' : '');
      toast('연결 테스트 성공 — 모델 ' + r.models.length + '개를 불러왔습니다.');
    } else {
      var lines = ['연결 실패 · ' + (r.status ? 'HTTP ' + r.status : '네트워크 오류'), r.raw || '']; 
      if (r.reasons && r.reasons.length && String(r.raw || '').indexOf(r.reasons[0]) < 0) lines.push('reason: ' + r.reasons.join(', '));
      if (r.hint) lines.push(r.hint);
      if (box) box.textContent = lines.filter(Boolean).join('\n');
      toast('연결 테스트 실패 — 결과 칸을 확인해 주세요.');
    }
    return r;
  }
  /* ───────────── 비밀 입력칸 자동완성 차단 ─────────────
     모달이 닫혀 있을 때는 DOM에 '활성 input[type=password]'가 0개가 되도록
     type=text + CSS 마스킹(-webkit-text-security: disc) + readonly + disabled 로 잠근다.
     모달이 열렸을 때만 실제 입력 가능한 password 칸으로 바꾼다. */
  var SECRET_INPUT_IDS = ['geminiKeyInput', 'ghTokenInput'];
  function hardenSecretInput(el) {
    if (!el) return;
    el.setAttribute('autocomplete', 'new-password');
    el.setAttribute('autocorrect', 'off');
    el.setAttribute('autocapitalize', 'off');
    el.setAttribute('spellcheck', 'false');
    el.setAttribute('data-lpignore', 'true');
    el.setAttribute('data-1p-ignore', 'true');
    el.setAttribute('data-form-type', 'other');
  }
  function lockSecretInputs() {
    SECRET_INPUT_IDS.forEach(function (id) {
      var el = $(id); if (!el) return;
      hardenSecretInput(el);
      el.value = '';
      el.type = 'text';
      el.classList.add('key-masked');
      el.setAttribute('readonly', '');
      el.disabled = true;
    });
    resetEye('btnGeminiEye'); resetEye('btnGhEye');
  }
  function unlockSecretInputs() {
    SECRET_INPUT_IDS.forEach(function (id) {
      var el = $(id); if (!el) return;
      hardenSecretInput(el);
      el.removeAttribute('readonly');
      el.disabled = false;
      el.classList.remove('key-masked');
      el.value = '';
      el.type = 'password';
    });
    resetEye('btnGeminiEye'); resetEye('btnGhEye');
  }
  function openSettings(tab) {
    var m = $('settingsModal'); if (!m) return;
    setActiveTab(tab || 'gemini');
    unlockSecretInputs();
    if ($('geminiTestResult')) { $('geminiTestResult').hidden = true; $('geminiTestResult').textContent = ''; }
    refreshKeyUi();
    m.classList.add('open');
    setTimeout(function () { try { (tab === 'github' ? $('ghTokenInput') : $('geminiKeyInput')).focus(); } catch (e) {} }, 30);
  }
  function closeSettings() {
    var m = $('settingsModal'); if (m) m.classList.remove('open');
    lockSecretInputs();
  }
  function rerender() {
    try { if (typeof window.renderAll === 'function') window.renderAll(); } catch (e) {}
  }

  /* ───────────── 이벤트 연결 ───────────── */
  function bindUi() {
    var badge = $('modeBadge');
    if (badge) {
      badge.title = '눌러서 Gemini API 키 · GitHub 토큰 설정';
      badge.setAttribute('role', 'button');
      badge.setAttribute('tabindex', '0');
      badge.addEventListener('click', function () { openSettings('gemini'); });
      badge.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSettings('gemini'); } });
    }
    if ($('btnApiKey')) $('btnApiKey').addEventListener('click', function () { openSettings('gemini'); });
    if ($('settingsClose')) $('settingsClose').addEventListener('click', closeSettings);
    if ($('settingsModal')) $('settingsModal').addEventListener('click', function (e) { if (e.target === $('settingsModal')) closeSettings(); });
    if ($('tabGemini')) $('tabGemini').addEventListener('click', function () { setActiveTab('gemini'); });
    if ($('tabGithub')) $('tabGithub').addEventListener('click', function () { setActiveTab('github'); });
    if ($('btnGeminiEye')) $('btnGeminiEye').addEventListener('click', function () { toggleEye('geminiKeyInput', 'btnGeminiEye'); });
    if ($('btnGhEye')) $('btnGhEye').addEventListener('click', function () { toggleEye('ghTokenInput', 'btnGhEye'); });

    if ($('btnGeminiSave')) $('btnGeminiSave').addEventListener('click', function () {
      var inp = $('geminiKeyInput'); var v = normKey(inp ? inp.value : '');
      if (!v) { toast('API 키를 입력해 주세요.'); try { inp.focus(); } catch (e) {} return; }
      writeJsonString(K.geminiKey, v);
      migrateStoredModel();
      if (inp) { inp.value = ''; inp.type = 'password'; }
      resetEye('btnGeminiEye');
      refreshKeyUi(); rerender();
      toast('Gemini API 키를 이 브라우저에만 저장했습니다 — API 연결 모드');
    });
    if ($('btnGeminiTest')) $('btnGeminiTest').addEventListener('click', function () {
      var inp = $('geminiKeyInput');
      var typed = normKey(inp ? inp.value : '');
      if (typed) { writeJsonString(K.geminiKey, typed); if (inp) inp.value = ''; refreshKeyUi(); rerender(); }
      runConnectionTest(typed || geminiKey());
    });
    if ($('btnGeminiDelete')) $('btnGeminiDelete').addEventListener('click', function () {
      removeKey(K.geminiKey);
      if ($('geminiKeyInput')) $('geminiKeyInput').value = '';
      refreshKeyUi(); rerender();
      toast('저장된 Gemini API 키를 삭제했습니다 — 정적 폴백 모드');
    });
    if ($('geminiModelSelect')) $('geminiModelSelect').addEventListener('change', function () {
      saveModel($('geminiModelSelect').value); refreshKeyUi();
    });
    if ($('btnGhSave')) $('btnGhSave').addEventListener('click', function () {
      var inp = $('ghTokenInput'); var v = inp ? inp.value.trim() : '';
      if (!v) { toast('GitHub 토큰을 입력해 주세요.'); try { inp.focus(); } catch (e) {} return; }
      writeJsonString(K.ghToken, v);
      if (inp) { inp.value = ''; inp.type = 'password'; }
      resetEye('btnGhEye');
      refreshKeyUi();
      toast('GitHub 토큰을 이 브라우저에만 저장했습니다.');
    });
    if ($('btnGhDelete')) $('btnGhDelete').addEventListener('click', function () {
      removeKey(K.ghToken);
      if ($('ghTokenInput')) $('ghTokenInput').value = '';
      refreshKeyUi();
      toast('저장된 GitHub 토큰을 삭제했습니다.');
    });

    if ($('pubClose')) $('pubClose').addEventListener('click', closePubModal);
    if ($('pubCancel')) $('pubCancel').addEventListener('click', closePubModal);
    if ($('pubModal')) $('pubModal').addEventListener('click', function (e) { if (e.target === $('pubModal')) closePubModal(); });
    if ($('pubConfirm')) $('pubConfirm').addEventListener('click', confirmPublish);
    if ($('pubDownload')) $('pubDownload').addEventListener('click', downloadPublishable);
    if ($('pubOpenSettings')) $('pubOpenSettings').addEventListener('click', function () { closePubModal(); openSettings('github'); });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if ($('pubModal') && $('pubModal').classList.contains('open')) { closePubModal(); return; }
      if ($('settingsModal') && $('settingsModal').classList.contains('open')) closeSettings();
    });

    var list = $('postList');
    if (list) {
      list.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('[data-adv]') : null;
        if (!btn) return;
        e.stopPropagation();
        var act = btn.getAttribute('data-adv');
        var id = btn.getAttribute('data-id');
        if (act === 'publish') beginPublish(id);
        else if (act === 'naverCopy') onNaverCopy(id);
        else if (act === 'exportMd') onExportMd(id);
      });
      if (typeof MutationObserver === 'function') {
        var mo = new MutationObserver(function () { try { decorate(); } catch (e) {} });
        mo.observe(list, { childList: true });
      }
    }
  }

  /* ───────────── 전역 API 객체 (v4 규격) ───────────── */
  window.BLOG_REWRITE_API = {
    /* 키 저장 여부 — 없으면 v4가 '정적 폴백 모드'로 동작한다 */
    isConnected: hasGeminiKey,
    fetchPost: fetchPost,
    rewriteSection: rewriteSection,
    regenerateVersion: regenerateVersion,
    testConnection: runConnectionTest
  };
  /* 테스트·점검용 핸들 (앱 내부에서 쓰지 않음) */
  window.BLOG_REVIEW_ADAPTER = {
    SLUG_BY_ID: SLUG_BY_ID,
    slugFor: slugFor,
    parseNoteMarkdown: parseNoteMarkdown,
    buildPublishContent: buildPublishContent,
    buildExportMd: buildExportMd,
    originOf: originOf,
    getLoadInfo: function () { return loadInfo; },
    hasGeminiKey: hasGeminiKey,
    hasGhToken: hasGhToken,
    currentModel: currentModel,
    migrateModelName: migrateModelName,
    migrateStoredModel: migrateStoredModel,
    listGeminiModels: listGeminiModels,
    testConnection: runConnectionTest,
    MODEL_DEFAULT: MODEL_DEFAULT,
    MODEL_PRESETS: MODEL_PRESETS
  };

  function init() {
    try { lockSecretInputs(); } catch (e) {}
    try { bindUi(); } catch (e) {}
    try { decorate(); } catch (e) {}
    try { refreshKeyUi(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
