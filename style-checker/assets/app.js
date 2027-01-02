/* 문장 수정 · 롱블랙 스타일 (v3) — 원문 | 롱블랙 수정본 2열 · 결과물 우선 · 직접 편집 · 상세 분석 하단 접힘
   외부 요청 0건: 모든 계산은 이 브라우저 안에서만 한다. (서버 없는 정적 페이지 — 규칙 기반 자동 치환) */
(() => {
  'use strict';

  const DICT = window.STYLE_DICT;
  const PROF = window.STYLE_PROFILES;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /* ────────────────────────────────────────────────────────────
     1. 규칙 컴파일
     ──────────────────────────────────────────────────────────── */
  const clicheRules = [];
  (DICT.cliche || []).forEach((r) => {
    try { clicheRules.push({ ...r, rx: new RegExp(r.re, 'g') }); } catch (e) { /* 사용할 수 없는 정규식은 건너뜀 */ }
  });
  const endingRules = (DICT.endings || []).map((e) => ({ ...e }));
  const suffixEndings = endingRules
    .filter((e) => e.mode === 'suffix' || e.mode === 'sentence')
    .slice()
    .sort((a, b) => b.suffixes[0].length - a.suffixes[0].length);
  const containsEndings = endingRules.filter((e) => e.mode === 'contains');

  const spellingMap = new Map();
  (DICT.spelling || []).forEach((s) => { if (!spellingMap.has(s.wrong)) spellingMap.set(s.wrong, s); });
  const spellingWords = Array.from(spellingMap.keys()).sort((a, b) => b.length - a.length);
  let spellingRx = null;
  try { spellingRx = new RegExp(spellingWords.map(escapeRe).join('|'), 'g'); } catch (e) { spellingRx = null; }

  /* ────────────────────────────────────────────────────────────
     2. 문체 지문 분석 (롱블랙 프로필)
     ──────────────────────────────────────────────────────────── */
  const FORMAL = /(습니다|합니다|입니다|됩니다|십니다|닙니다|십시오|십시요|습니까|입니까|됩니까)$/;
  const EXPR = /(거든요|더라고요|네요|군요|잖아요|는데요|던데요|지요|죠)$/;
  const HORT = /(자|야지|을래|ㄹ래)$/;
  const SPEC = /(을까|ㄹ까|걸까|일까|할까|뭘까|하는가|은가|인가)$/;
  const CASUAL = /(어|아|애|래|여|워|해|지|네|군|야|냐|뇨|줘|봐|돼|와|서|며|고|면|니까|더라고|거든|잖아|는데|던데|거야|말이야|이야|려고|으려고|도록|지만|면서|어서|아서|해서|게|대|었대|았대|는대|않는대|않대|한대|된대|하듯이)$/;
  const NOMINAL = /(했음|았음|었음|하음|해냄|보냄|함|됨|임|음)$/;
  const CONNECTORS = {
    '하지만': '하지만', '그러나': '그러나', '그런데': '그런데', '그래서': '그래서',
    '따라서': '따라서', '또한': '또한', '게다가': '게다가', '결론적으로': '결론적으로',
    '즉': '(?<![가-힣])즉(?=[\\s,])', '예를 들어': '예를\\s*들어', '사실': '사실',
    '그리고': '그리고', '그러므로': '그러므로', '반면': '반면', '오히려': '오히려',
    '실제로': '실제로', '아무튼': '아무튼', '어쨌든': '어쨌든', '근데': '근데',
    '다만': '다만', '특히': '특히', '그러니까': '그러니까', '요컨대': '요컨대'
  };
  const CORE_CONNECTORS = ['하지만', '그러나', '그런데', '그래서', '따라서', '또한', '게다가', '결론적으로', '즉', '예를 들어', '사실'];
  const CONN_RE = {};
  Object.keys(CONNECTORS).forEach((k) => { try { CONN_RE[k] = new RegExp(CONNECTORS[k], 'g'); } catch (e) { CONN_RE[k] = null; } });
  const TIME_PAT = /^(?:오늘|어제|그제|엊그제|지금|이제|아까|방금|내일)(?:은|는|도|만|부터|까지|의|에)?$/;
  const EXP_PAT = /^(?:직접|실제|실제로|솔직히|스스로)(?:도|는|로)?$/;
  const FP_PAT = /^(?:나|내|제|우리)(?:가|는|를|도|만|의|게|에게|한테|야|란|랑|과|와|로|으로|부터|까지|보다|처럼)?$/;
  const FP_FORMS = new Set(['나', '내', '내가', '나는', '나를', '나도', '나만', '나의', '내게', '제가', '저는', '저를', '저도', '저의', '우리', '우리는', '우리가', '우린', '우리의']);

  function cleanLine(s) {
    s = s.trim();
    if (!s) return '';
    if (s.startsWith('#')) return '';
    if (/^[-*_=~]{2,}$/.test(s)) return '';
    if (/^\*\*[^*]+\*\*$/.test(s)) return '';
    if (s.startsWith('*')) return '';
    if (s.startsWith('!')) return '';
    s = s.replace(/!\[\[.*?\]\]/g, '');
    s = s.replace(/!\[.*?\]\(.*?\)/g, '');
    s = s.replace(/\[(.*?)\]\(.*?\)/g, '$1');
    s = s.replace(/https?:\/\/\S+/g, '');
    s = s.replace(/<[^>]+>/g, '');
    s = s.replace(/^\s*(?:>+|[-•·]\s+|\d+\.\s+)/, '');
    s = s.replace(/\*\*/g, '').replace(/__/g, '').replace(/`/g, '');
    s = s.replace(/\*+/g, '');
    s = s.replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (!/[가-힣]/.test(s)) return '';
    if (/^[\s\p{P}\p{S}]+$/u.test(s)) return '';
    return s;
  }
  function buildParagraphs(raw) {
    const lines = raw.replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ').split('\n');
    const paras = [];
    let cur = [];
    for (const line of lines) {
      const c = cleanLine(line);
      if (c) cur.push(c);
      else if (cur.length) { paras.push(cur.join(' ')); cur = []; }
    }
    if (cur.length) paras.push(cur.join(' '));
    return paras;
  }
  function splitSentences(par) {
    const chars = Array.from(par);
    const out = [];
    let buf = [], i = 0;
    const n = chars.length;
    while (i < n) {
      const c = chars[i];
      buf.push(c);
      if (c === '?' || c === '!') {
        while (i + 1 < n && '?!.'.includes(chars[i + 1])) { i++; buf.push(chars[i]); }
        out.push(buf.join('')); buf = [];
      } else if (c === '.') {
        if (i + 1 < n && chars[i + 1] === '.') {
          while (i + 1 < n && '.…'.includes(chars[i + 1])) { i++; buf.push(chars[i]); }
          out.push(buf.join('')); buf = [];
        } else {
          const prev = i > 0 ? chars[i - 1] : '';
          const nxt = i + 1 < n ? chars[i + 1] : '';
          if (/\d/.test(prev) && /\d/.test(nxt)) { /* 소수점 */ } else {
            while (i + 1 < n && '?!'.includes(chars[i + 1])) { i++; buf.push(chars[i]); }
            out.push(buf.join('')); buf = [];
          }
        }
      } else if (c === '…') {
        while (i + 1 < n && '.…'.includes(chars[i + 1])) { i++; buf.push(chars[i]); }
        out.push(buf.join('')); buf = [];
      }
      i++;
    }
    if (buf.length) out.push(buf.join(''));
    return out.map((s) => s.trim()).filter((s) => s && /[가-힣]/.test(s));
  }
  function coreToken(sent) {
    let s = sent.trim().replace(/[\s.…?!,~"'”’)\]}]」』]+$/g, '').trim();
    s = s.replace(/^[“"'‘(\[「]+/g, '');
    const parts = s.split(/\s+/);
    return parts.length ? parts[parts.length - 1] : '';
  }
  function endingClass(sent) {
    const st = sent.trim();
    if (st.endsWith('?')) return 'question';
    if (st.endsWith('!')) return 'exclamation';
    const tok = coreToken(st);
    if (FORMAL.test(tok)) return 'formal_polite';
    if (EXPR.test(tok)) return 'experiential_polite';
    if (tok.endsWith('요')) return 'polite_yo';
    if (tok.endsWith('다')) return 'plain_da';
    if (HORT.test(tok)) return 'hortative';
    if (SPEC.test(tok)) return 'speculative';
    if (CASUAL.test(tok)) return 'casual_plain';
    if (NOMINAL.test(tok)) return 'noun_ending';
    return 'noun_ending';
  }
  function mean(a) { return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; }
  function pstd(a) { if (!a.length) return 0; const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) * (v - m)))); }
  function isFirstPerson(t) { if (FP_FORMS.has(t)) return true; return FP_PAT.test(t) && t !== '저'; }

  function analyzeText(raw) {
    const paras = buildParagraphs(raw);
    const parasSents = paras.map(splitSentences).filter((ps) => ps.length);
    const sents = [];
    parasSents.forEach((ps) => ps.forEach((s) => sents.push(s)));
    const text = sents.join('\n');
    const charsNS = text.replace(/\s/g, '').length;
    const nSent = sents.length;
    const nPar = parasSents.length;
    const lens = sents.map((s) => s.replace(/\s/g, '').length);
    const eclasses = sents.map(endingClass);

    const connCounts = {};
    Object.keys(CONNECTORS).forEach((k) => {
      const m = CONN_RE[k] ? text.match(CONN_RE[k]) : null;
      connCounts[k] = m ? m.length : 0;
    });
    const tokens = text.match(/[가-힣]+/g) || [];
    let nFp = 0, nTime = 0, nExp = 0;
    tokens.forEach((t) => {
      if (isFirstPerson(t)) nFp++;
      if (TIME_PAT.test(t)) nTime++;
      if (EXP_PAT.test(t)) nExp++;
    });

    const digitSents = sents.filter((s) => /[0-9]/.test(s)).length;
    const quoteRe = /[“”"'‘’「」『』]/;
    const quoteSents = sents.filter((s) => quoteRe.test(s)).length;
    const parenSents = sents.filter((s) => /[()\[\]{}（）]/.test(s)).length;
    const ellipsisSents = sents.filter((s) => /…|\.{2,}/.test(s)).length;
    const commas = (text.match(/,/g) || []).length;

    let runs = 0, runSents = 0;
    let i = 0;
    while (i < eclasses.length) {
      let j = i;
      while (j + 1 < eclasses.length && eclasses[j + 1] === eclasses[i]) j++;
      const L = j - i + 1;
      if (L >= 3) { runs++; runSents += L; }
      i = j + 1;
    }
    const parSentCounts = parasSents.map((ps) => ps.length);
    const parChars = parasSents.map((ps) => ps.join(' ').replace(/\s/g, '').length);
    const safe = (v) => (charsNS > 0 && nSent > 0 ? v : 0);
    const cnt = (k) => eclasses.filter((e) => e === k).length;

    const features = {
      sentence_length_mean: mean(lens),
      sentence_length_std: pstd(lens),
      short_le_20_ratio: nSent ? lens.filter((l) => l <= 20).length / nSent : 0,
      long_ge_60_ratio: nSent ? lens.filter((l) => l >= 60).length / nSent : 0,
      ending_plain_da_ratio: nSent ? cnt('plain_da') / nSent : 0,
      ending_polite_yo_ratio: nSent ? cnt('polite_yo') / nSent : 0,
      ending_formal_polite_ratio: nSent ? cnt('formal_polite') / nSent : 0,
      ending_experiential_polite_ratio: nSent ? cnt('experiential_polite') / nSent : 0,
      ending_casual_plain_ratio: nSent ? cnt('casual_plain') / nSent : 0,
      ending_noun_ratio: nSent ? cnt('noun_ending') / nSent : 0,
      question_ratio: nSent ? sents.filter((s) => s.trim().endsWith('?')).length / nSent : 0,
      exclamation_ratio: nSent ? sents.filter((s) => s.trim().endsWith('!')).length / nSent : 0,
      connectors_core_per_1000_chars: safe(CORE_CONNECTORS.reduce((a, k) => a + connCounts[k], 0) / charsNS * 1000),
      first_person_combined_per_1000_chars: safe((nFp + nTime + nExp) / charsNS * 1000),
      first_person_pronoun_per_1000_chars: safe(nFp / charsNS * 1000),
      comma_per_sentence: nSent ? commas / nSent : 0,
      ellipsis_sentence_share: nSent ? ellipsisSents / nSent : 0,
      quote_sentence_share: nSent ? quoteSents / nSent : 0,
      paren_sentence_share: nSent ? parenSents / nSent : 0,
      digit_sentence_share: nSent ? digitSents / nSent : 0,
      sentence_per_paragraph_mean: nPar ? mean(parSentCounts) : 0,
      single_sentence_paragraph_ratio: nPar ? parSentCounts.filter((c) => c === 1).length / nPar : 0,
      chars_per_paragraph_mean: nPar ? mean(parChars) : 0,
      ending_repeat3_sentence_share: nSent ? runSents / nSent : 0,
      ending_repeat3_runs_per_100_sentences: nSent ? runs / nSent * 100 : 0
    };
    const extras = {
      charsNS, nSent, nPar, timeAdverbPer1000: safe(nTime / charsNS * 1000),
      formal: features.ending_formal_polite_ratio, plainDa: features.ending_plain_da_ratio,
      singlePara: features.single_sentence_paragraph_ratio, coreConn: features.connectors_core_per_1000_chars
    };
    const insufficient = !(nSent >= 8 && charsNS >= 300);

    /* AI·보고서체 신호 4가지 (모두 동시에일 때만 배지) */
    const sig = [
      { ok: extras.coreConn >= 5.0, text: `핵심 접속·전환어 ${extras.coreConn.toFixed(1)}/1,000자 (≥5.0)` },
      { ok: extras.formal >= 0.20 && extras.plainDa <= 0.10, text: `합쇼체 ${(extras.formal * 100).toFixed(1)}% (≥20%) · ~다 ${(extras.plainDa * 100).toFixed(1)}% (≤10%)` },
      { ok: extras.singlePara <= 0.10, text: `한 문장 문단 ${(extras.singlePara * 100).toFixed(1)}% (≤10%)` },
      { ok: extras.timeAdverbPer1000 <= 1.5, text: `시간부사 ${extras.timeAdverbPer1000.toFixed(1)}/1,000자 (≤1.5)` }
    ];
    const aiBadge = { triggered: nSent > 0 && sig.every((s) => s.ok), signals: sig };

    return {
      paras, parasSents, sents, eclasses, features, extras, insufficient, aiBadge,
      scores: { longblack: scoreProfile(features, 'longblack') }
    };
  }

  function muOf(p, key) {
    const sl = p.sentence_length, pg = p.paragraph, e = p.endings.ratios, t = p.terminal_punctuation.ratios;
    const c = p.connectors, fp = p.first_person_experience, ps = p.punctuation_style, er = p.ending_repetition;
    switch (key) {
      case 'sentence_length_mean': return sl.mean;
      case 'sentence_length_std': return sl.std;
      case 'short_le_20_ratio': return sl.short_le_20.ratio;
      case 'long_ge_60_ratio': return sl.long_ge_60.ratio;
      case 'ending_plain_da_ratio': return e.plain_da;
      case 'ending_polite_yo_ratio': return e.polite_yo;
      case 'ending_formal_polite_ratio': return e.formal_polite;
      case 'ending_experiential_polite_ratio': return e.experiential_polite;
      case 'ending_casual_plain_ratio': return e.casual_plain;
      case 'ending_noun_ratio': return e.noun_ending;
      case 'question_ratio': return t.question;
      case 'exclamation_ratio': return t.exclamation;
      case 'connectors_core_per_1000_chars': return c.core_per_1000_chars;
      case 'first_person_combined_per_1000_chars': return fp.combined_unique.per_1000_chars;
      case 'first_person_pronoun_per_1000_chars': return fp.first_person_pronoun.per_1000_chars;
      case 'comma_per_sentence': return ps.comma.per_sentence;
      case 'ellipsis_sentence_share': return ps.ellipsis.sentence_share;
      case 'quote_sentence_share': return ps.quotes.sentence_share;
      case 'paren_sentence_share': return ps.parentheses.sentence_share;
      case 'digit_sentence_share': return ps.digit_chars.sentence_share;
      case 'sentence_per_paragraph_mean': return pg.sentences_per_paragraph.mean;
      case 'single_sentence_paragraph_ratio': return pg.sentences_per_paragraph.single_sentence_ratio;
      case 'chars_per_paragraph_mean': return pg.chars_per_paragraph.mean;
      case 'ending_repeat3_sentence_share': return er.sentences_in_runs_share;
      case 'ending_repeat3_runs_per_100_sentences': return er.runs_per_100_sentences;
      default: return 0;
    }
  }
  function scoreProfile(features, profName) {
    const p = PROF.profiles[profName];
    const dv = p.document_variability;
    const model = PROF.scoreModel || window.STYLE_PROFILES.scoreModel;
    let num = 0, den = 0;
    const losses = [];
    (model.features || []).forEach((f) => {
      const mu = muOf(p, f.key);
      const sigma = Math.max(dv[f.key] ? dv[f.key].std : 0, f.sigma_floor);
      const x = features[f.key];
      const z = Math.abs(x - mu) / (sigma || 1e-6);
      const s = z <= 0.5 ? 1 : (z >= 2.5 ? 0 : 1 - (z - 0.5) / 2);
      num += f.weight * s;
      den += f.weight;
      losses.push({ key: f.key, label: f.label, loss: 100 * f.weight * (1 - s) / 100, x, mu, s });
    });
    return { score: den ? Math.round(100 * num / den) : 0, losses: losses.sort((a, b) => b.loss - a.loss) };
  }

  /* ────────────────────────────────────────────────────────────
     3. 원문 위치 기반 이슈 찾기 (맞춤법 · AI 상투어 · 어미 반복)
     ──────────────────────────────────────────────────────────── */
  function splitSentencesRaw(text) {
    const out = [];
    const blocks = [];
    const paraRe = /\n[ \t]*\n+/g;
    let last = 0, m;
    while ((m = paraRe.exec(text))) { blocks.push([last, m.index]); last = m.index + m[0].length; }
    blocks.push([last, text.length]);
    for (const [bs, be] of blocks) {
      let i = bs;
      while (i < be) {
        while (i < be && /\s/.test(text[i])) i++;
        if (i >= be) break;
        const start = i;
        let j = i;
        while (j < be) {
          const c = text[j];
          if (c === '?' || c === '!') { j++; while (j < be && '?!.'.includes(text[j])) j++; break; }
          if (c === '.') {
            if (text[j + 1] === '.') { j++; while (j < be && '.…'.includes(text[j])) j++; break; }
            const prev = text[j - 1] || '', nxt = text[j + 1] || '';
            if (/\d/.test(prev) && /\d/.test(nxt)) { j++; continue; }
            j++; while (j < be && '?!'.includes(text[j])) j++; break;
          }
          if (c === '…') { j++; while (j < be && '.…'.includes(text[j])) j++; break; }
          j++;
        }
        const piece = text.slice(start, j);
        const lead = piece.length - piece.replace(/^\s+/, '').length;
        const trail = piece.length - piece.replace(/\s+$/, '').length;
        const s2 = start + lead, e2 = j - trail;
        const raw = text.slice(s2, e2);
        if (raw && /[가-힣]/.test(raw)) {
          let bodyEnd = e2;
          while (bodyEnd > s2 && /[.!?…"'”’)\]」』\s]/.test(text[bodyEnd - 1])) bodyEnd--;
          out.push({ raw, start: s2, end: e2, bodyEnd });
        }
        i = j;
      }
    }
    return out;
  }
  function endingRuleFor(text, s, bodyEnd) {
    const body = text.slice(s, bodyEnd);
    for (const r of suffixEndings) {
      const suf = r.suffixes[0];
      if (body.endsWith(suf)) return { rule: r, start: bodyEnd - suf.length, end: bodyEnd, surface: suf };
    }
    return null;
  }
  function buildIssues(raw) {
    const sentInfo = splitSentencesRaw(raw);
    const accepted = [];

    /* (1) 맞춤법 — 최우선 */
    if (spellingRx) {
      spellingRx.lastIndex = 0;
      let m;
      while ((m = spellingRx.exec(raw))) {
        if (!m[0]) { spellingRx.lastIndex++; continue; }
        const rule = spellingMap.get(m[0]);
        if (!rule) continue;
        accepted.push({ cat: 'spell', start: m.index, end: m.index + m[0].length, surface: m[0], rule });
      }
    }
    /* (2) AI 상투어·번역투 */
    const cl = [];
    for (const r of clicheRules) {
      r.rx.lastIndex = 0;
      let m;
      while ((m = r.rx.exec(raw))) {
        if (!m[0]) { r.rx.lastIndex++; continue; }
        cl.push({ cat: 'cliche', start: m.index, end: m.index + m[0].length, surface: m[0], rule: r });
      }
    }
    cl.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
    let lastEnd = -1;
    for (const c of cl) {
      if (c.start >= lastEnd && !accepted.some((a) => c.start < a.end && a.start < c.end)) {
        accepted.push(c); lastEnd = c.end;
      }
    }

    /* (3) 어미 반복 (같은 종결 유형 3문장 연속) */
    const sents = sentInfo.map((si) => ({ ...si, cls: endingClass(si.raw) }));
    let i = 0;
    while (i < sents.length) {
      let j = i;
      while (j + 1 < sents.length && sents[j + 1].cls === sents[i].cls) j++;
      const runLen = j - i + 1;
      if (runLen >= 3) {
        for (let k = i; k <= j; k++) {
          const s = sents[k];
          const hit = endingRuleFor(raw, s.start, s.bodyEnd);
          if (hit) {
            const ov = accepted.some((a) => hit.start < a.end && a.start < hit.end);
            if (!ov) accepted.push({ cat: 'ending', start: hit.start, end: hit.end, surface: hit.surface, rule: hit.rule, runLen, runPos: k - i + 1, si: k });
          }
        }
      }
      i = j + 1;
    }
    /* (3b) 위해/통해 3문장 연속 */
    for (const r of containsEndings) {
      const suf = r.suffixes[0];
      let s = 0;
      while (s < sents.length) {
        const hitIdx = sents[s].raw.lastIndexOf(suf);
        if (hitIdx < 0) { s++; continue; }
        let e = s;
        while (e + 1 < sents.length && sents[e + 1].raw.includes(suf)) e++;
        if (e - s + 1 >= 3) {
          for (let k = s; k <= e; k++) {
            const idx = sents[k].raw.lastIndexOf(suf);
            const abs = sents[k].start + idx;
            if (!accepted.some((a) => abs < a.end && a.start < abs + suf.length)) {
              accepted.push({ cat: 'ending', start: abs, end: abs + suf.length, surface: suf, rule: r, runLen: e - s + 1, runPos: k - s + 1, si: k, contains: true });
            }
          }
        }
        s = e + 1;
      }
    }

    accepted.forEach((a) => {
      a.key = `${a.cat}:${a.rule.id}:${a.start}:${a.end}`;
      if (a.si == null) a.si = sentInfo.findIndex((x) => a.start >= x.start && a.start < x.end);
    });
    accepted.sort((a, b) => a.start - b.start);
    return { issues: accepted, sents };
  }

  /* ────────────────────────────────────────────────────────────
     4. 상태 · 저장
     ──────────────────────────────────────────────────────────── */
  const LS_KEY = 'newrang-style-checker-v1';
  const state = {
    source: '',
    analyzed: false,
    issues: [],
    sents: [],
    analysis: null,
    edits: new Map(),       // key -> { text }
    undo: [],
    ignored: new Set(),
    manual: false,          // 우측 수정본을 사용자가 직접 편집했는지
    view: 'edit',
    restoredAt: ''
  };

  let draftTimer = null;
  function saveDraft(now) {
    clearTimeout(draftTimer);
    const run = () => {
      try {
        localStorage.setItem(LS_KEY, JSON.stringify({
          text: state.source, theme: document.documentElement.dataset.theme,
          revised: state.manual ? $('outText').value : null, manual: state.manual
        }));
      } catch (e) { /* 저장 실패 무시 */ }
    };
    if (now) run(); else draftTimer = setTimeout(run, 350);
  }
  function loadDraft() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  /* ────────────────────────────────────────────────────────────
     5. 토스트 · 테마 · 보기 전환
     ──────────────────────────────────────────────────────────── */
  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    $('themeBtn').textContent = theme === 'dark' ? '라이트' : '다크';
    saveDraft();
  }
  function showHighlight() {
    if (!state.analyzed) return;
    $('input').hidden = true;
    $('hlView').hidden = false;
    $('hlToggle').classList.add('on');
    $('editToggle').classList.remove('on');
    state.view = 'hl';
    renderHighlight();
  }
  function showEdit() {
    $('hlView').hidden = true;
    $('input').hidden = false;
    $('editToggle').classList.add('on');
    $('hlToggle').classList.remove('on');
    state.view = 'edit';
  }

  /* ────────────────────────────────────────────────────────────
     6. 규칙 적용 · 수정본 만들기
     ──────────────────────────────────────────────────────────── */
  function appliesFor(it) {
    if (it.cat === 'spell') return [it.rule.right];
    return (it.rule && it.rule.longApply) ? it.rule.longApply : [];
  }
  function examplesFor(it) {
    const arr = (it.rule && it.rule.longblack) || [];
    const applies = appliesFor(it).slice();
    return arr.filter((x) => !applies.includes(x)).slice(0, 3);
  }
  function hasBatchim(ch) {
    if (!ch) return false;
    const c = ch.charCodeAt(0);
    if (c < 0xAC00 || c > 0xD7A3) return false;
    return (c - 0xAC00) % 28 !== 0;
  }
  /* 앞 글자 받침에 맞는 조사 변형(을/를, 과/와)을 우선 선택 */
  function smartPick(it, applies) {
    if (!applies.length) return applies[0];
    const prev = state.source[it.start - 1] || '';
    const b = hasBatchim(prev);
    const want = { '을': b, '를': !b, '과': b, '와': !b, '이': b, '가': !b };
    const head = applies[0] && applies[0][0];
    if (want[head] === true) return applies[0];
    const alt = applies.find((t) => t && want[t[0]] === true && (t[1] === ' ' || t.length === 1 || t === applies[0].slice(1)));
    if (alt && applies[0] && applies[0][1] === alt[1]) return alt;
    if (alt && alt.slice(1) === applies[0].slice(1)) return alt;
    return applies[0];
  }
  function applyAllSilent() {
    if (!state.analyzed || !state.issues.length) return 0;
    let n = 0;
    state.issues.forEach((it) => {
      if (state.ignored.has(it.key)) return;
      const applies = appliesFor(it);
      if (!applies.length) return;
      state.edits.set(it.key, { text: smartPick(it, applies) });
      n++;
    });
    return n;
  }
  function workingText() {
    if (!state.edits.size) return state.source;
    let out = '', cur = 0;
    const applied = state.issues.filter((it) => state.edits.has(it.key)).sort((a, b) => a.start - b.start);
    for (const it of applied) {
      if (it.start < cur) continue;
      out += state.source.slice(cur, it.start) + state.edits.get(it.key).text;
      cur = it.end;
    }
    out += state.source.slice(cur);
    return out;
  }
  function pushUndo() {
    state.undo.push(new Map(state.edits));
    if (state.undo.length > 40) state.undo.shift();
  }
  function syncRevisedFromEdits() {
    $('outText').value = workingText();
    state.manual = false;
    $('staleNote').hidden = true;
  }

  /* ────────────────────────────────────────────────────────────
     7. 검사 실행
     ──────────────────────────────────────────────────────────── */
  const SAMPLE_TEXT = [
    '현대 사회에서 업무 자동화는 빠르게 퍼지고 있습니다. 또한 다양한 기업이 효과적인 프로세스를 통해 생산성을 높이고 있습니다. 이러한 변화는 구성원의 업무 방식을 근본적으로 바꾸고 있습니다. 결론적으로 자동화 도구를 도입하면 반복 업무를 줄일 수 있습니다.',
    '',
    '체계적인 교육이 필수적입니다. 새로운 도구에 적응하는 것이 중요합니다. 뿐만 아니라 데이터를 안전하게 관리해야 합니다. 따라서 조직은 빠르게 변화하는 환경에 대응할 필요가 있습니다.',
    '',
    '몇일 동안 자료를 정리하면 되요. 직접 해보니 생각보다 어렵지 않았습니다. 팀원들과 결과를 공유할 것입니다. 작은 조직이라고 해서 자동화를 미루면 안되다. 담당자가 먼저 사용법을 익혀야 합니다. 모든 구성원이 같은 방식으로 일해야 합니다. 정리하면 자동화는 도구보다 습관이 중요합니다.'
  ].join('\n');

  function updateSrcMeta() {
    const raw = $('input').value;
    const sents = splitSentencesRaw(raw).length;
    const chars = raw.replace(/\s/g, '').length;
    $('srcMeta').textContent = `${chars}자 · ${sents}문장`;
  }

  function runCheck() {
    const raw = $('input').value;
    state.source = raw;
    state.edits = new Map();
    state.undo = [];
    state.ignored = new Set();
    state.manual = false;
    if (!raw.trim()) {
      state.analyzed = false;
      state.issues = [];
      state.sents = [];
      state.analysis = null;
      $('outText').value = '';
      renderAll();
      return;
    }
    state.analysis = analyzeText(raw);
    const found = buildIssues(raw);
    state.issues = found.issues;
    state.sents = found.sents;
    state.analyzed = true;
    applyAllSilent();
    syncRevisedFromEdits();
    $('staleNote').hidden = true;
    renderAll();
    saveDraft();
  }

  /* ────────────────────────────────────────────────────────────
     8. 렌더링
     ──────────────────────────────────────────────────────────── */
  const METRICS = [
    { key: 'ending_plain_da_ratio', label: '~다 종결', pct: true },
    { key: 'ending_polite_yo_ratio', label: '~요 종결', pct: true },
    { key: 'single_sentence_paragraph_ratio', label: '한 문장 문단', pct: true },
    { key: 'connectors_core_per_1000_chars', label: '접속·전환어/1,000자', pct: false, dec: 1 },
    { key: 'first_person_combined_per_1000_chars', label: '1인칭·경험/1,000자', pct: false, dec: 1 },
    { key: 'quote_sentence_share', label: '인용부호 문장', pct: true },
    { key: 'sentence_length_mean', label: '문장 길이(자)', pct: false, dec: 1 },
    { key: 'ellipsis_sentence_share', label: '말줄임표 문장', pct: true }
  ];
  const SCORE_FEATURES = {};
  ((PROF.scoreModel || {}).features || []).forEach((f) => { SCORE_FEATURES[f.key] = f; });

  function metricStatus(m, x, mu, dv) {
    const sf = SCORE_FEATURES[m.key];
    const floor = sf ? sf.sigma_floor : 0;
    const sigma = Math.max((dv && dv[m.key] ? dv[m.key].std : 0), floor) || 1e-6;
    const z = Math.abs(x - mu) / sigma;
    if (z <= 0.5) return 'ok';
    return x < mu ? 'under' : 'over';
  }
  function metricHTML(m, x, mu, status) {
    const fmt = (v) => m.pct ? Math.round(v * 100) + '%' : v.toFixed(m.dec == null ? 0 : m.dec);
    let diff;
    if (m.pct) {
      const d = Math.round((x - mu) * 100);
      diff = (d > 0 ? '+' : d < 0 ? '-' : '') + Math.abs(d) + '%p';
    } else {
      const d = x - mu;
      const dec = m.dec == null ? 0 : m.dec;
      diff = (d > 0 ? '+' : d < 0 ? '-' : '') + Math.abs(d).toFixed(dec);
    }
    const stLabel = status === 'ok' ? '양호' : status === 'under' ? '부족' : '과다';
    const full = Math.max(x, mu, m.pct ? 0.02 : 0.5) * 1.15;
    const wFill = Math.max(0, Math.min(100, x / full * 100)).toFixed(1);
    const wTick = Math.max(0, Math.min(100, mu / full * 100)).toFixed(1);
    return `<div class="metric ${status}" data-key="${m.key}" title="${esc(m.label)} — 내 글 ${fmt(x)} · 롱블랙 목표 ${fmt(mu)} · 차이 ${diff} (${stLabel})">
        <div class="m-top">
          <span class="m-label">${esc(m.label)}</span>
          <span class="m-vals"><span class="mv me">내 글 <b>${fmt(x)}</b></span><span class="mv tg">목표 <b>${fmt(mu)}</b></span><span class="mv df">차이 <b>${diff}</b> <em>(${stLabel})</em></span></span>
        </div>
        <div class="m-bar"><span class="m-fill" style="width:${wFill}%"></span><span class="m-tick" style="left:${wTick}%"></span></div>
      </div>`;
  }

  function renderAnalysis() {
    const srcA = state.analysis;
    if (!state.analyzed || !srcA) {
      $('longScore').textContent = '–';
      $('longDelta').textContent = '';
      $('longGauge').style.width = '0%';
      $('longReasons').textContent = '';
      $('longMetrics').innerHTML = '';
      return;
    }
    const revised = $('outText').value;
    const workA = (state.manual || state.edits.size) ? analyzeText(revised) : srcA;
    const sc = workA.scores.longblack;
    const srcSc = srcA.scores.longblack.score;
    $('longScore').textContent = sc.score;
    $('longGauge').style.width = Math.max(0, Math.min(100, sc.score)) + '%';
    const delta = sc.score - srcSc;
    const dEl = $('longDelta');
    if ((state.edits.size || state.manual) && delta !== 0) {
      dEl.textContent = (delta > 0 ? '▲ ' : '▼ ') + Math.abs(delta);
      dEl.classList.toggle('down', delta < 0);
    } else dEl.textContent = '';
    const top = sc.losses.filter((l) => l.loss >= 1).slice(0, 3);
    $('longReasons').innerHTML = workA.insufficient
      ? '표본 부족(문장 8개·300자 미만) — 참고용 점수'
      : (top.length ? '점수 하락 축: ' + top.map((l) => `<b>${esc(l.label)}</b> −${Math.round(l.loss)}점`).join(' · ') : '모든 축이 목표 변동 폭 안에 있습니다');
    const p = PROF.profiles.longblack;
    const dv = p.document_variability || {};
    $('longMetrics').innerHTML = METRICS.map((m) => {
      const x = workA.features[m.key];
      const mu = muOf(p, m.key);
      return metricHTML(m, x, mu, metricStatus(m, x, mu, dv));
    }).join('');
  }

  /* ── 변경 비교 (토큰 diff) ── */
  function tokenize(t) { return t.match(/\s+|[^\s]+/g) || []; }
  function diffSeq(a, b) {
    const n = a.length, m = b.length, W = m + 1;
    const dp = new Uint32Array((n + 1) * W);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i * W + j] = (a[i] === b[j]) ? (dp[(i + 1) * W + j + 1] + 1) : Math.max(dp[(i + 1) * W + j], dp[i * W + j + 1]);
      }
    }
    const ops = [];
    const push = (t, s) => { const last = ops[ops.length - 1]; if (last && last.t === t) last.s += s; else ops.push({ t, s }); };
    let x = 0, y = 0;
    while (x < n && y < m) {
      if (a[x] === b[y]) { push('eq', b[y]); x++; y++; }
      else if (dp[(x + 1) * W + y] >= dp[x * W + y + 1]) { push('del', a[x]); x++; }
      else { push('ins', b[y]); y++; }
    }
    while (x < n) push('del', a[x++]);
    while (y < m) push('ins', b[y++]);
    return ops;
  }
  function renderDiff() {
    const a = state.source || '';
    const b = $('outText').value || '';
    const left = $('diffLeft'), right = $('diffRight'), meta = $('diffMeta');
    if (!a.trim() && !b.trim()) {
      left.innerHTML = right.innerHTML = '<span class="empty-cards">원문을 붙여넣으면 여기에 변경 전/후가 나란히 표시됩니다.</span>';
      meta.textContent = '';
      return { nDel: 0, nIns: 0 };
    }
    const ta = tokenize(a), tb = tokenize(b);
    const big = ta.length * tb.length > 4000000;
    const ops = big ? diffSeq(splitSentences(a), splitSentences(b)) : diffSeq(ta, tb);
    let l = '', r = '', nDel = 0, nIns = 0;
    ops.forEach((o) => {
      if (o.t === 'eq') { l += esc(o.s); r += esc(o.s); }
      else if (o.t === 'del') { if (o.s.trim()) nDel++; l += `<del>${esc(o.s)}</del>`; }
      else { if (o.s.trim()) nIns++; r += `<ins>${esc(o.s)}</ins>`; }
    });
    left.innerHTML = l || '<span class="empty-cards">원문이 비어 있습니다.</span>';
    right.innerHTML = r || '<span class="empty-cards">수정본이 비어 있습니다.</span>';
    meta.textContent = `바뀐 곳 ${nDel + nIns} · 원문 ${a.length}자 → 수정본 ${b.length}자`;
    return { nDel, nIns };
  }

  function catLabel(it) {
    if (it.cat === 'spell') return `맞춤법 · ${it.rule.category} — ${it.rule.right}`;
    if (it.cat === 'ending') return `어미 반복 · ${it.rule.ending || (it.rule.suffixes && it.rule.suffixes[0])} (${it.runLen}문장 연속)`;
    return `${it.rule.type} — ${it.rule.pattern}`;
  }
  function renderHighlight() {
    const raw = state.source;
    const byStart = state.issues.slice().sort((a, b) => a.start - b.start);
    let html = '', cur = 0;
    byStart.forEach((it) => {
      if (it.start < cur) return;
      html += esc(raw.slice(cur, it.start));
      html += `<mark class="hl hl-${it.cat}" data-key="${esc(it.key)}" title="${esc(catLabel(it))}">${esc(raw.slice(it.start, it.end))}</mark>`;
      cur = it.end;
    });
    html += esc(raw.slice(cur));
    $('hlView').innerHTML = html || '<span class="empty-cards">원문이 비어 있습니다.</span>';
  }
  function cardHTML(it) {
    const chip = it.cat === 'cliche' ? `<span class="chip">AI 상투어</span><span class="chip type">${esc(it.rule.type)}</span>`
      : it.cat === 'spell' ? `<span class="chip">맞춤법</span><span class="chip type">${esc(it.rule.category)}</span>`
        : `<span class="chip">어미 반복</span><span class="chip type">${it.contains ? '목적·수단 절 반복' : `같은 어미 ${it.runLen}문장 연속 중 ${it.runPos}번째`}</span>`;
    const pos = it.si >= 0 && it.si != null ? `문장 ${it.si + 1}` : '';
    const applies = appliesFor(it);
    const exs = examplesFor(it);
    const chosen = state.edits.get(it.key);
    const done = !!chosen;
    const kept = state.ignored.has(it.key);
    const reason = it.cat === 'spell' ? it.rule.reason : (it.cat === 'ending' ? (it.rule.note || '') : it.rule.reason);
    let alts = '';
    applies.forEach((t, i) => {
      const on = done && chosen.text === t;
      alts += `<button type="button" class="alt${t === '' ? ' del' : ''}${on ? ' on' : ''}" data-act="alt" data-key="${esc(it.key)}" data-i="${i}">${esc(t === '' ? '삭제' : t)}</button>`;
    });
    alts += `<button type="button" class="keep" data-act="keep" data-key="${esc(it.key)}">${kept ? '유지됨' : '원문 유지'}</button>`;
    const exHtml = exs.length ? `<div class="ex"><b>문장 예시</b>${exs.map((x) => esc(x)).join(' / ')}</div>` : '';
    return `<article class="card${done ? ' is-done' : ''}${kept && !done ? ' is-kept' : ''}" data-card="${esc(it.key)}">
      <div class="c-top">${chip}<span class="done-badge">✓ 적용</span><span class="c-pos">${esc(pos)}</span></div>
      <div class="c-line"><span class="src-txt">“${esc(it.surface)}”</span><span class="arrow">→</span><span class="alts">${alts}</span></div>
      ${exHtml}
      ${reason ? `<div class="c-reason">${esc(reason)}</div>` : ''}
    </article>`;
  }
  function renderCards() {
    const cards = $('longCards');
    if (!state.analyzed || !state.issues.length) {
      cards.innerHTML = `<div class="empty-cards">${state.source.trim() ? '규칙에 걸린 곳이 없습니다. 문장 호흡·어미는 위 롱블랙 적합도 지표를 참고하세요.' : '원문을 붙여넣으면 규칙에 걸린 곳과 대안이 여기에 나옵니다.'}</div>`;
    } else {
      cards.innerHTML = state.issues.map(cardHTML).join('');
    }
    const n = state.edits.size;
    $('ruleCount').textContent = state.analyzed ? `규칙 ${state.issues.length}건 · 적용 ${n}곳` : '';
    $('applyAllBtn').disabled = !state.issues.length;
    $('revertBtn').disabled = n === 0 && !state.manual;
    $('undoBtn').disabled = state.undo.length === 0;
  }

  function renderChrome(diffCounts) {
    const analyzed = state.analyzed;
    const revised = $('outText').value;
    const chg = $('chgBadge');
    const applied = state.edits.size;
    if (state.manual) {
      chg.textContent = '직접 편집됨';
      chg.classList.add('changed');
    } else {
      chg.textContent = `변경 ${applied}건`;
      chg.classList.toggle('changed', applied > 0);
    }
    const nChanges = state.manual && diffCounts ? (diffCounts.nDel + diffCounts.nIns) : applied;
    $('detailSummary').textContent = analyzed
      ? `변경 ${nChanges}건 · 규칙 ${state.issues.length}건`
      : '변경 0건';
    const nChars = revised.replace(/\s/g, '').length;
    $('outMeta').textContent = revised
      ? `${revised.length.toLocaleString()}자(공백 포함) · ${nChars.toLocaleString()}자(공백 제외)` + (state.manual ? ' · 직접 편집' : (applied ? ` · 규칙 ${applied}곳 자동 적용` : ' · 원문 그대로'))
      : '수정본 없음';

    const a = state.analysis;
    const badge = $('aiBadge'), banner = $('aiBanner');
    if (analyzed && a && a.aiBadge.triggered) {
      badge.hidden = false;
      banner.hidden = false;
      $('aiBannerText').textContent = a.aiBadge.signals.map((s) => s.text).join('  ·  ');
    } else {
      badge.hidden = true;
      banner.hidden = true;
    }
  }

  function renderAll() {
    renderChrome(null);
    renderAnalysis();
    const counts = renderDiff();
    renderCards();
    if (state.view === 'hl') renderHighlight();
    renderChrome(counts);
    updateSrcMeta();
  }

  /* ────────────────────────────────────────────────────────────
     9. 이벤트
     ──────────────────────────────────────────────────────────── */
  let inputTimer = null;
  let outTimer = null;

  $('input').addEventListener('input', () => {
    clearTimeout(inputTimer);
    inputTimer = setTimeout(runCheck, 300);
    saveDraft();
  });
  $('input').addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') { ev.preventDefault(); clearTimeout(inputTimer); runCheck(); }
  });
  $('outText').addEventListener('input', () => {
    state.manual = true;
    $('staleNote').hidden = true;
    clearTimeout(outTimer);
    outTimer = setTimeout(() => {
      state.analysis = state.analysis || analyzeText(state.source);
      const counts = renderDiff();
      renderChrome(counts);
      renderAnalysis();
      saveDraft();
    }, 200);
  });

  $('longCards').addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-act]');
    if (!btn || !state.analyzed) return;
    const key = btn.dataset.key;
    const it = state.issues.find((x) => x.key === key);
    if (!it) return;
    if (btn.dataset.act === 'alt') {
      const applies = appliesFor(it);
      const idx = parseInt(btn.dataset.i, 10);
      if (idx < 0 || idx >= applies.length) return;
      pushUndo();
      state.ignored.delete(key);
      state.edits.set(key, { text: applies[idx] });
      syncRevisedFromEdits();
      renderAll();
      toast(`교체했습니다 → “${applies[idx] === '' ? '(삭제)' : applies[idx]}”`);
    } else if (btn.dataset.act === 'keep') {
      pushUndo();
      if (state.ignored.has(key)) state.ignored.delete(key); else state.ignored.add(key);
      if (state.edits.has(key)) state.edits.delete(key);
      syncRevisedFromEdits();
      renderAll();
    }
  });

  $('hlView').addEventListener('click', (ev) => {
    const m = ev.target.closest('mark.hl');
    if (!m) return;
    const key = m.dataset.key;
    $('detailPanel').open = true;
    const card = document.querySelector(`#longCards .card[data-card="${CSS.escape(key)}"]`);
    if (card) {
      card.scrollIntoView({ block: 'center', behavior: 'smooth' });
      card.classList.add('flash');
      setTimeout(() => card.classList.remove('flash'), 1300);
    }
  });

  $('sampleBtn').addEventListener('click', () => {
    $('input').value = SAMPLE_TEXT;
    showEdit();
    runCheck();
    toast('샘플 원문을 넣었습니다 — 수정본을 바로 확인하세요');
  });
  $('clearBtn').addEventListener('click', () => {
    $('input').value = '';
    $('outText').value = '';
    state.manual = false;
    state.restoredAt = '';
    showEdit();
    runCheck();
    try { localStorage.removeItem(LS_KEY); } catch (e) {}
    $('themeBtn').textContent = document.documentElement.dataset.theme === 'dark' ? '라이트' : '다크';
    toast('입력을 지웠습니다');
  });
  $('editToggle').addEventListener('click', showEdit);
  $('hlToggle').addEventListener('click', () => {
    if (state.view === 'hl') { showEdit(); return; }
    if (!state.analyzed) runCheck();
    showHighlight();
  });
  $('themeBtn').addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

  $('applyAllBtn').addEventListener('click', () => {
    if (!state.analyzed || !state.issues.length) return;
    pushUndo();
    const n = applyAllSilent();
    syncRevisedFromEdits();
    renderAll();
    toast(n ? `전체 제안 ${n}곳 적용 — 되돌리기로 취소할 수 있습니다` : '자동 적용할 대안이 없습니다');
  });
  $('revertBtn').addEventListener('click', () => {
    if (!state.analyzed) return;
    pushUndo();
    state.edits.clear();
    syncRevisedFromEdits();
    renderAll();
    toast('원문으로 되돌렸습니다 — [전체 제안 적용]으로 다시 추천안을 볼 수 있습니다');
  });
  $('undoBtn').addEventListener('click', () => {
    if (!state.undo.length) return;
    state.edits = state.undo.pop();
    syncRevisedFromEdits();
    renderAll();
    toast('되돌렸습니다');
  });

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* 아래 폴백 */ }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) { /* 무시 */ }
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }
  $('copyBtn').addEventListener('click', async () => {
    const text = $('outText').value;
    if (!text.trim()) { toast('복사할 수정본이 없습니다'); return; }
    const ok = await copyText(text);
    if (!ok) { toast('복사 권한이 없어 실패했습니다 — 수정본을 직접 선택해 복사해 주세요'); return; }
    const btn = $('copyBtn');
    btn.textContent = '복사됨';
    setTimeout(() => { btn.textContent = '복사'; }, 1500);
    toast(`복사했습니다 — ${text.replace(/\s/g, '').length}자(공백 제외)`);
  });

  /* ────────────────────────────────────────────────────────────
     10. 초기화
     ──────────────────────────────────────────────────────────── */
  function init() {
    const draft = loadDraft();
    if (draft) {
      setTheme(draft.theme === 'dark' ? 'dark' : 'light');
      if (typeof draft.text === 'string' && draft.text.trim()) {
        $('input').value = draft.text;
        state.restoredAt = '(이전 초안)';
        runCheck();
        if (draft.manual && typeof draft.revised === 'string') {
          $('outText').value = draft.revised;
          state.manual = true;
          renderAll();
        }
      }
    } else {
      setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    }
    updateSrcMeta();
    if (!state.analyzed) renderAll();
  }
  init();
})();
