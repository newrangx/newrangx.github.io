/* AI티 · 문체 검사기 — PC 3열 (원문 | 내 일기 | 롱블랙) · 클릭 교체·되돌리기
   외부 요청 0건: 모든 계산은 이 브라우저 안에서만 한다. */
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
  const clicheById = {};
  (DICT.cliche || []).forEach((r) => {
    try {
      clicheRules.push({ ...r, rx: new RegExp(r.re, 'g') });
      clicheById[r.id] = r;
    } catch (e) { /* 사용할 수 없는 정규식은 건너뜀 */ }
  });
  const endingRules = (DICT.endings || []).map((e) => ({ ...e }));
  const endingById = {};
  endingRules.forEach((e) => { endingById[e.id] = e; });
  const suffixEndings = endingRules
    .filter((e) => e.mode === 'suffix' || e.mode === 'sentence')
    .slice()
    .sort((a, b) => b.suffixes[0].length - a.suffixes[0].length);
  const containsEndings = endingRules.filter((e) => e.mode === 'contains');

  const spellingMap = new Map();
  (DICT.spelling || []).forEach((s) => { if (!spellingMap.has(s.wrong)) spellingMap.set(s.wrong, s); });
  const spellingWords = Array.from(spellingMap.keys()).sort((a, b) => b.length - a.length);
  let spellingRx = null;
  try {
    spellingRx = new RegExp(spellingWords.map(escapeRe).join('|'), 'g');
  } catch (e) { spellingRx = null; }

  /* ────────────────────────────────────────────────────────────
     2. 문체 지문 분석 (analyze_style.py 포팅)
     ──────────────────────────────────────────────────────────── */
  const FORMAL = /(습니다|합니다|입니다|됩니다|십니다|닙니다|십시오|십시요|습니까|입니까|됩니까)$/;
  const EXPR = /(거든요|더라고요|네요|군요|잖아요|는데요|던데요|지요|죠)$/;
  const HORT = /(자|야지|을래|ㄹ래)$/;
  const SPEC = /(을까|ㄹ까|걸까|일까|할까|뭘까|하는가|은가|인가)$/;
  const CASUAL = /(어|아|애|래|여|워|해|지|네|군|야|냐|뇨|줘|봐|돼|와|서|며|고|면|니까|더라고|거든|잖아|는데|던데|거야|말이야|이야|려고|으려고|도록|지만|면서|어서|아서|해서|게|대|었대|았대|는대|않는대|않대|한대|된대|하듯이)$/;
  const NOMINAL = /(했음|았음|었음|하음|해냄|보냄|함|됨|임|음)$/;
  const ENDING_LABELS = {
    plain_da: '~다 / ~했다 (평서형)', polite_yo: '~요 / ~했어요 (해요체)', formal_polite: '~습니다 / ~합니다 (합쇼체)',
    experiential_polite: '~거든요 / ~더라고요 / ~네요 / ~죠 (경험·확인 종결)', casual_plain: '반말 평서 (~어/~아/~지/~거야 등)',
    hortative: '청유·다짐 (~하자/~야지)', speculative: '추측·의문형 (~을까/~인가)', question: '질문 (문장이 ? 로 끝남)',
    exclamation: '감탄 (문장이 ! 로 끝남)', noun_ending: '명사형 종결 (체언·명사화 ~음/~함 포함)'
  };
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
    let s = sent.trim().replace(/[\s.…?!,~"'”’)\]}」』]+$/g, '').trim();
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

    // AI·보고서체 신호 4가지 (모두 동시에일 때만 배지)
    const sig = [
      { ok: extras.coreConn >= 5.0, text: `핵심 접속·전환어 ${extras.coreConn.toFixed(1)}/1,000자 (≥5.0)` },
      { ok: extras.formal >= 0.20 && extras.plainDa <= 0.10, text: `합쇼체 ${(extras.formal * 100).toFixed(1)}% (≥20%) · ~다 ${(extras.plainDa * 100).toFixed(1)}% (≤10%)` },
      { ok: extras.singlePara <= 0.10, text: `한 문장 문단 ${(extras.singlePara * 100).toFixed(1)}% (≤10%)` },
      { ok: extras.timeAdverbPer1000 <= 1.5, text: `시간부사 ${extras.timeAdverbPer1000.toFixed(1)}/1,000자 (≤1.5)` }
    ];
    const aiBadge = { triggered: nSent > 0 && sig.every((s) => s.ok), signals: sig };

    return {
      paras, parasSents, sents, eclasses, features, extras, insufficient, aiBadge,
      scores: { diary: scoreProfile(features, 'my_diary'), longblack: scoreProfile(features, 'longblack') }
    };
  }

  /* 지문 값(μ) 매핑 */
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
      losses.push({ key: f.key, label: f.label, loss: den ? 100 * f.weight * (1 - s) / 100 : 0, x, mu, s });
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
    const issues = [];
    const accepted = [];

    // (1) 맞춤법 — 최우선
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
    // (2) AI 상투어·번역투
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

    // (3) 어미 반복 (같은 종결 유형 3문장 연속)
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
    // (3b) 위해/통해 3문장 연속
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

    // 문장 번호 부여
    accepted.forEach((a) => {
      a.key = `${a.cat}:${a.rule.id}:${a.start}:${a.end}`;
      if (a.si == null) {
        let si = sentInfo.findIndex((x) => a.start >= x.start && a.start < x.end);
        a.si = si;
      }
    });
    accepted.sort((a, b) => a.start - b.start);
    issues.push(...accepted);
    return { issues, sents };
  }

  /* ────────────────────────────────────────────────────────────
     4. 상태
     ──────────────────────────────────────────────────────────── */
  const LS_KEY = 'newrang-style-checker-v1';
  const state = {
    source: '',
    analyzed: false,
    issues: [],
    sents: [],
    analysis: null,
    edits: { diary: new Map(), longblack: new Map() },
    undo: { diary: [], longblack: [] },
    ignored: new Set(),
    outTab: 'diary',
    view: 'edit',
    mode: 'three',
    mtab: 'src',
    restoredAt: ''
  };

  function saveDraft() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ text: state.source, theme: document.documentElement.dataset.theme, mode: state.mode, outTab: state.outTab }));
    } catch (e) { /* 저장 실패 무시 */ }
  }
  function loadDraft() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  }

  /* ────────────────────────────────────────────────────────────
     5. 토스트 · 탭 · 모드 · 테마
     ──────────────────────────────────────────────────────────── */
  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }
  function isMobile() { return window.matchMedia('(max-width: 1023px)').matches; }

  function setMtab(tab) {
    state.mtab = tab;
    $('workspace').dataset.mtab = tab;
    document.querySelectorAll('.mobile-tabs button').forEach((b) => {
      const on = b.dataset.mtab === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['src', 'diary', 'longblack'].forEach((c) => {
      const el = document.querySelector(`.col[data-col="${c}"]`);
      if (el) el.classList.toggle('is-mtab', c === tab);
    });
  }
  function setMode(mode) {
    state.mode = mode;
    $('workspace').dataset.mode = mode;
    document.querySelectorAll('.modes button').forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
    saveDraft();
  }
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $('themeBtn').textContent = theme === 'dark' ? '라이트' : '다크';
    saveDraft();
  }

  /* ────────────────────────────────────────────────────────────
     6. 입력 · 검사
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
    state.source = raw;
    const sents = splitSentencesRaw(raw).length;
    const chars = raw.replace(/\s/g, '').length;
    let meta = `${chars}자(공백 제외) · ${sents}문장`;
    if (state.restoredAt) meta += ` · 최근 초안 복원 ${state.restoredAt}`;
    $('srcMeta').textContent = meta;
  }

  function clearResults(opts) {
    state.analyzed = false;
    state.issues = [];
    state.sents = [];
    state.analysis = null;
    state.edits = { diary: new Map(), longblack: new Map() };
    state.undo = { diary: [], longblack: [] };
    state.ignored = new Set();
    $('hdrDiaryScore').textContent = '–';
    $('hdrLongScore').textContent = '–';
    $('aiBadge').hidden = true;
    $('aiBanner').hidden = true;
    renderColumn('diary');
    renderColumn('longblack');
    renderOutput();
    if (!opts || !opts.keepHighlight) {
      $('hlView').innerHTML = '';
      $('hlView').hidden = true;
      $('input').hidden = false;
      $('editToggle').classList.add('on');
      $('hlToggle').classList.remove('on');
      state.view = 'edit';
    }
  }

  function runCheck() {
    const raw = $('input').value;
    if (!raw.trim()) { toast('원문을 먼저 붙여넣어 주세요'); $('input').focus(); return; }
    state.source = raw;
    state.edits = { diary: new Map(), longblack: new Map() };
    state.undo = { diary: [], longblack: [] };
    state.ignored = new Set();
    state.analysis = analyzeText(raw);
    const found = buildIssues(raw);
    state.issues = found.issues;
    state.sents = found.sents;
    state.analyzed = true;
    $('staleNote').hidden = true;
    saveDraft();
    renderHeader();
    renderHighlight();
    showHighlight();
    renderColumn('diary');
    renderColumn('longblack');
    renderOutput();
    const n = state.issues.length;
    $('mtabDiaryN').textContent = n;
    $('mtabLongN').textContent = n;
    toast(n ? `검사 완료 — 교정 항목 ${n}개 · 밑줄을 눌러 카드로 이동` : '검사 완료 — 잡힌 항목이 없습니다');
  }

  function showHighlight() {
    if (!state.analyzed) return;
    $('input').hidden = true;
    $('hlView').hidden = false;
    $('hlToggle').classList.add('on');
    $('editToggle').classList.remove('on');
    state.view = 'hl';
  }
  function showEdit() {
    $('hlView').hidden = true;
    $('input').hidden = false;
    $('editToggle').classList.add('on');
    $('hlToggle').classList.remove('on');
    state.view = 'edit';
    $('input').focus();
  }

  function renderHeader() {
    const a = state.analysis;
    if (!a) return;
    const d = a.scores.diary.score, l = a.scores.longblack.score;
    $('hdrDiaryScore').textContent = a.insufficient ? d + '*' : d;
    $('hdrLongScore').textContent = a.insufficient ? l + '*' : l;
    $('hdrDiaryScore').title = a.insufficient ? '표본 부족(문장 8개·300자 미만) — 참고용' : '내 일기 문체 유사도';
    $('hdrLongScore').title = a.insufficient ? '표본 부족(문장 8개·300자 미만) — 참고용' : '롱블랙 문체 유사도';
    const badge = $('aiBadge');
    badge.hidden = !a.aiBadge.triggered;
    if (a.aiBadge.triggered) {
      badge.title = 'AI·보고서체 신호 4/4 — ' + a.aiBadge.signals.map((s) => s.text).join(' · ');
    }
    const banner = $('aiBanner');
    banner.hidden = !a.aiBadge.triggered;
    if (a.aiBadge.triggered) {
      $('aiBannerText').textContent = a.aiBadge.signals.map((s) => s.text).join('  ·  ');
    }
  }

  /* ────────────────────────────────────────────────────────────
     7. 하이라이트 뷰
     ──────────────────────────────────────────────────────────── */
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
    $('hlView').innerHTML = html;
  }
  function catLabel(it) {
    if (it.cat === 'spell') return `맞춤법 · ${it.rule.category} — ${it.rule.right}`;
    if (it.cat === 'ending') return `어미 반복 · ${it.rule.ending} (${it.runLen}문장 연속)`;
    return `${it.rule.type} — ${it.rule.pattern}`;
  }

  /* ────────────────────────────────────────────────────────────
     8. 열 렌더링 (점수 · 미니 바 · 카드)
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

  function colEls(col) {
    const d = col === 'diary';
    return {
      score: d ? 'diaryScore' : 'longScore', delta: d ? 'diaryDelta' : 'longDelta',
      gauge: d ? 'diaryGauge' : 'longGauge', reasons: d ? 'diaryReasons' : 'longReasons',
      metrics: d ? 'diaryMetrics' : 'longMetrics', count: d ? 'diaryCount' : 'longCount',
      cards: d ? 'diaryCards' : 'longCards', undo: d ? 'diaryUndo' : 'longUndo',
      applyAll: d ? 'diaryApplyAll' : 'longApplyAll'
    };
  }

  function workingText(col) {
    const edits = state.edits[col];
    if (!edits || !edits.size) return state.source;
    let out = '', cur = 0;
    const applied = state.issues.filter((it) => edits.has(it.key)).sort((a, b) => a.start - b.start);
    for (const it of applied) {
      if (it.start < cur) continue;
      out += state.source.slice(cur, it.start) + edits.get(it.key).text;
      cur = it.end;
    }
    out += state.source.slice(cur);
    return out;
  }

  function renderColumn(col) {
    const E = colEls(col);
    const styleName = col === 'diary' ? 'my_diary' : 'longblack';
    const srcA = state.analysis;
    // 작업본 분석
    const text = workingText(col);
    const workA = state.analyzed ? (state.edits[col].size ? analyzeText(text) : srcA) : null;

    if (!workA) {
      $(E.score).textContent = '–';
      $(E.delta).textContent = '';
      $(E.gauge).style.width = '0%';
      $(E.reasons).innerHTML = '';
      $(E.metrics).innerHTML = '';
      $(E.count).textContent = '';
      $(E.undo).disabled = true;
      $(E.applyAll).disabled = true;
      return;
    }
    const sc = workA.scores[col === 'diary' ? 'diary' : 'longblack'];
    const srcSc = srcA.scores[col === 'diary' ? 'diary' : 'longblack'].score;
    $(E.score).textContent = sc.score;
    $(E.score).title = workA.insufficient ? '표본 부족(문장 8개·300자 미만) — 참고용' : '';
    $(E.gauge).style.width = Math.max(0, Math.min(100, sc.score)) + '%';
    const delta = sc.score - srcSc;
    const dEl = $(E.delta);
    if (state.edits[col].size && delta !== 0) {
      dEl.textContent = (delta > 0 ? '▲ ' : '▼ ') + Math.abs(delta);
      dEl.classList.toggle('down', delta < 0);
    } else dEl.textContent = '';

    const top = sc.losses.filter((l) => l.loss >= 1).slice(0, 3);
    $(E.reasons).innerHTML = workA.insufficient
      ? '표본 부족(문장 8개·300자 미만) — 참고용 점수'
      : (top.length ? '점수 하락 축: ' + top.map((l) => `<b>${esc(l.label)}</b> −${Math.round(l.loss)}점`).join(' · ') : '모든 축이 목표 변동 폭 안에 있습니다');

    // 미니 바: 실측 vs 지문 목표
    const p = PROF.profiles[styleName];
    $(E.metrics).innerHTML = METRICS.map((m) => {
      const x = workA.features[m.key];
      const tgt = muOf(p, m.key);
      const full = Math.max(x, tgt, 1e-9) * 1.15;
      const fmt = (v) => m.pct ? (v * 100).toFixed(0) + '%' : v.toFixed(m.dec == null ? 0 : m.dec);
      return `<div class="metric" title="실측 ${fmt(x)} · ${col === 'diary' ? '내 일기' : '롱블랙'} 목표 ${fmt(tgt)}">
        <div class="m-top"><span>${esc(m.label)}</span><span><b>${fmt(x)}</b> <span class="tgt">/ 목표 ${fmt(tgt)}</span></span></div>
        <div class="m-bar"><span class="m-fill" style="width:${Math.min(100, x / full * 100).toFixed(1)}%"></span><span class="m-tick" style="left:${Math.min(100, tgt / full * 100).toFixed(1)}%"></span></div>
      </div>`;
    }).join('');

    // 카드
    const appliedN = state.edits[col].size;
    $(E.count).textContent = `${state.issues.length}개 항목 · 적용 ${appliedN}곳`;
    $(E.undo).disabled = state.undo[col].length === 0;
    $(E.applyAll).disabled = state.issues.length === 0;

    const cards = $(E.cards);
    if (!state.issues.length) {
      cards.innerHTML = `<div class="empty-cards">${workA.aiBadge && workA.aiBadge.signals && !workA.aiBadge.triggered && state.analyzed ? '잡힌 항목이 없습니다. 문장 호흡·어미는 점수 하락 축과 미니 바를 참고하세요.' : '검사하면 이 문체에 맞춘 교정 카드가 여기에 나타납니다.'}</div>`;
      return;
    }
    cards.innerHTML = state.issues.map((it) => cardHTML(it, col)).join('');
    // 카드 스크롤 위치는 유지(적용 시 재렌더링으로 인한 점프 완화)
  }

  function appliesFor(it, col) {
    if (it.cat === 'spell') return [it.rule.right];
    const r = it.rule;
    if (it.cat === 'ending') return (col === 'diary' ? r.diaryApply : r.longApply) || [];
    return (col === 'diary' ? r.diaryApply : r.longApply) || [];
  }
  function examplesFor(it, col) {
    const r = it.rule;
    const arr = col === 'diary' ? (r.diary || []) : (r.longblack || []);
    const applies = appliesFor(it, col).slice();
    return arr.filter((x) => !applies.includes(x)).slice(0, 3);
  }
  function cardHTML(it, col) {
    const chip = it.cat === 'cliche' ? `<span class="chip cliche">AI 상투어</span><span class="chip type">${esc(it.rule.type)}</span>`
      : it.cat === 'spell' ? `<span class="chip spell">맞춤법</span><span class="chip type">${esc(it.rule.category)}</span>`
        : `<span class="chip ending">어미 반복</span><span class="chip type">${it.contains ? '목적·수단 절 반복' : `같은 어미 ${it.runLen}문장 연속 중 ${it.runPos}번째`}</span>`;
    const pos = it.si >= 0 && it.si != null ? `문장 ${it.si + 1}` : '';
    const applies = appliesFor(it, col);
    const exs = examplesFor(it, col);
    const chosen = state.edits[col].get(it.key);
    const done = !!chosen;
    const kept = state.ignored.has(it.key);
    const reason = it.cat === 'spell' ? it.rule.reason : (it.cat === 'ending' ? (it.rule.note || '') : it.rule.reason);
    let alts = '';
    applies.forEach((t, i) => {
      const label = t === '' ? '삭제' : t;
      alts += `<button type="button" class="alt${t === '' ? ' del' : ''}" data-act="alt" data-key="${esc(it.key)}" data-i="${i}">${esc(label)}</button>`;
    });
    alts += `<button type="button" class="keep" data-act="keep" data-key="${esc(it.key)}">${kept ? '유지됨' : '원문 유지'}</button>`;
    const exHtml = exs.length ? `<div class="ex" style="margin-top:5px"><b>문장 예시</b>${exs.map((x) => esc(x)).join(' / ')}</div>` : '';
    const applyHtml = done ? `<div class="apply-note">적용됨 → “${esc(chosen.text === '' ? '(삭제)' : chosen.text)}” · 다른 대안을 누르면 바뀝니다</div>` : '';
    return `<article class="card${done ? ' is-done' : ''}${kept && !done ? ' is-kept' : ''}" data-card="${esc(it.key)}">
      <div class="c-top">${chip}<span class="done-badge">✓ 적용</span><span class="c-pos">${esc(pos)}</span></div>
      <div class="c-line"><span class="src-txt">“${esc(it.surface)}”</span><span class="arrow">→</span><span class="alts">${alts}</span></div>
      ${exHtml}${applyHtml}
      ${reason ? `<div class="c-reason">${esc(reason)}</div>` : ''}
    </article>`;
  }

  /* ────────────────────────────────────────────────────────────
     9. 적용 · 되돌리기 · 일괄 적용 · 유지
     ──────────────────────────────────────────────────────────── */
  function pushUndo(col) {
    state.undo[col].push(new Map(state.edits[col]));
    if (state.undo[col].length > 40) state.undo[col].shift();
  }
  function applyAlt(col, key, idx) {
    const it = state.issues.find((x) => x.key === key);
    if (!it) return;
    const applies = appliesFor(it, col);
    if (idx < 0 || idx >= applies.length) return;
    pushUndo(col);
    state.ignored.delete(key);
    state.edits[col].set(key, { text: applies[idx] });
    afterEdit(col, `교체했습니다 → “${applies[idx] === '' ? '(삭제)' : applies[idx]}”`);
  }
  function toggleKeep(key) {
    if (state.ignored.has(key)) state.ignored.delete(key); else state.ignored.add(key);
    ['diary', 'longblack'].forEach((c) => {
      if (state.edits[c].has(key)) { pushUndo(c); state.edits[c].delete(key); }
    });
    renderColumn('diary'); renderColumn('longblack'); renderOutput();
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
  function applyAll(col) {
    if (!state.analyzed || !state.issues.length) return;
    pushUndo(col);
    let n = 0;
    state.issues.forEach((it) => {
      if (state.ignored.has(it.key)) return;
      const applies = appliesFor(it, col);
      if (!applies.length) return;
      state.edits[col].set(it.key, { text: smartPick(it, applies) });
      n++;
    });
    afterEdit(col, n ? `전체 자동 제안 ${n}곳 적용(미리보기) — 되돌리기로 전체 취소` : '자동 적용할 대안이 없습니다');
  }
  function undo(col) {
    if (!state.undo[col].length) return;
    state.edits[col] = state.undo[col].pop();
    renderColumn(col); renderOutput();
    toast('되돌렸습니다');
  }
  function afterEdit(col, msg) {
    renderColumn('diary');
    renderColumn('longblack');
    renderOutput();
    if (msg) toast(msg);
  }

  /* ────────────────────────────────────────────────────────────
     10. 출력 바 (복사 · .md · diff)
     ──────────────────────────────────────────────────────────── */
  function renderOutput() {
    const col = state.outTab;
    const text = state.analyzed ? workingText(col) : state.source;
    const applied = state.analyzed ? state.issues.filter((it) => state.edits[col].has(it.key)).sort((a, b) => a.start - b.start) : [];
    const diffOn = $('diffToggle').checked;
    const body = $('outText');
    if (diffOn && state.analyzed) {
      let html = '', cur = 0;
      applied.forEach((it) => {
        if (it.start < cur) return;
        const rep = state.edits[col].get(it.key).text;
        html += esc(state.source.slice(cur, it.start));
        html += `<del>${esc(state.source.slice(it.start, it.end))}</del>`;
        if (rep !== '') html += `<ins>${esc(rep)}</ins>`;
        cur = it.end;
      });
      html += esc(state.source.slice(cur));
      body.innerHTML = html || '<span style="color:var(--ink-3)">원문이 비어 있습니다</span>';
    } else {
      body.textContent = text || '원문을 입력하고 검사하면 수정본이 여기에 표시됩니다.';
    }
    const nChars = text.replace(/\s/g, '').length;
    $('outNote').innerHTML = `<span>${col === 'diary' ? '내 일기 수정본' : '롱블랙 수정본'} · ${text.length.toLocaleString()}자(공백 포함) · ${nChars.toLocaleString()}자(공백 제외) · 적용 ${applied.length}곳</span>`
      + (state.analysis && state.analysis.insufficient ? '<span>※ 문장 8개·300자(공백 제외) 미만 — 점수는 참고용</span>' : '')
      + `<span>${diffOn ? 'diff 보기: 취소선=원문, 초록=적용 대안' : 'diff 보기를 켜면 변경 전/후를 나란히 보여 줍니다'}</span>`;
    document.querySelectorAll('.out-tabs button').forEach((b) => {
      const on = b.dataset.out === col;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  async function copyOut() {
    const col = state.outTab;
    const text = state.analyzed ? workingText(col) : $('input').value;
    if (!text) { toast('복사할 내용이 없습니다'); return; }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); }
      else throw new Error('no clipboard api');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      if (!ok) { toast('복사 권한이 없어 실패했습니다 — 본문을 직접 선택해 복사해 주세요'); return; }
    }
    toast(`복사했습니다 — ${text.replace(/\s/g, '').length}자(공백 제외)`);
  }
  function stampNow() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  }
  function downloadMd() {
    const col = state.outTab;
    const text = state.analyzed ? workingText(col) : $('input').value;
    if (!text) { toast('저장할 내용이 없습니다'); return; }
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `문체검사_${col === 'diary' ? '내일기' : '롱블랙'}_${stampNow()}.md`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast(`.md 저장 — ${a.download}`);
  }

  /* ────────────────────────────────────────────────────────────
     11. 카드 포커스 · 이벤트 연결
     ──────────────────────────────────────────────────────────── */
  function focusCard(key) {
    if (isMobile()) setMtab('diary');
    requestAnimationFrame(() => {
      ['diaryCards', 'longCards'].forEach((id) => {
        const card = document.querySelector(`#${id} .card[data-card="${CSS.escape(key)}"]`);
        if (!card) return;
        card.scrollIntoView({ block: 'center', behavior: 'smooth' });
        card.classList.add('flash');
        setTimeout(() => card.classList.remove('flash'), 1300);
      });
    });
  }

  // 카드 클릭 (이벤트 위임)
  ['diaryCards', 'longCards'].forEach((id) => {
    $(id).addEventListener('click', (ev) => {
      const btn = ev.target.closest('button[data-act]');
      if (!btn) return;
      const col = id === 'diaryCards' ? 'diary' : 'longblack';
      const key = btn.dataset.key;
      if (btn.dataset.act === 'alt') applyAlt(col, key, parseInt(btn.dataset.i, 10));
      else if (btn.dataset.act === 'keep') toggleKeep(key);
    });
  });
  // 하이라이트 클릭 → 카드로
  $('hlView').addEventListener('click', (ev) => {
    const m = ev.target.closest('mark.hl');
    if (m) focusCard(m.dataset.key);
  });

  $('sampleBtn').addEventListener('click', () => {
    $('input').value = SAMPLE_TEXT;
    updateSrcMeta();
    clearResults();
    saveDraft();
    runCheck();
  });
  $('checkBtn').addEventListener('click', runCheck);
  $('clearBtn').addEventListener('click', () => {
    $('input').value = '';
    updateSrcMeta();
    clearResults();
    state.restoredAt = '';
    saveDraft();
    showEdit();
    toast('입력을 지웠습니다');
  });
  $('editToggle').addEventListener('click', showEdit);
  $('hlToggle').addEventListener('click', () => {
    if (state.view === 'hl') { showEdit(); return; }
    if (!state.analyzed) { runCheck(); return; }
    showHighlight();
  });
  let inputTimer = null;
  $('input').addEventListener('input', () => {
    updateSrcMeta();
    clearTimeout(inputTimer);
    inputTimer = setTimeout(saveDraft, 350);
    if (state.analyzed) {
      clearResults();
      $('staleNote').hidden = false;
    } else {
      $('staleNote').hidden = true;
      renderOutput();
    }
  });
  $('input').addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') { ev.preventDefault(); runCheck(); }
  });

  document.querySelectorAll('.modes button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  document.querySelectorAll('.mobile-tabs button').forEach((b) => b.addEventListener('click', () => setMtab(b.dataset.mtab)));
  $('themeBtn').addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
  $('diaryApplyAll').addEventListener('click', () => applyAll('diary'));
  $('longApplyAll').addEventListener('click', () => applyAll('longblack'));
  $('diaryUndo').addEventListener('click', () => undo('diary'));
  $('longUndo').addEventListener('click', () => undo('longblack'));
  document.querySelectorAll('.out-tabs button').forEach((b) => b.addEventListener('click', () => {
    state.outTab = b.dataset.out; saveDraft(); renderOutput();
  }));
  $('diffToggle').addEventListener('change', renderOutput);
  $('copyBtn').addEventListener('click', copyOut);
  $('dlBtn').addEventListener('click', downloadMd);
  window.addEventListener('resize', () => { /* 탭/모드 CSS가 자동 전환 */ });

  /* ────────────────────────────────────────────────────────────
     12. 초기화
     ──────────────────────────────────────────────────────────── */
  function init() {
    const draft = loadDraft();
    if (draft) {
      if (draft.theme === 'dark') setTheme('dark'); else setTheme('light');
      if (draft.mode && ['three', 'diary', 'longblack'].includes(draft.mode)) setMode(draft.mode); else setMode('three');
      if (draft.outTab === 'longblack' || draft.outTab === 'diary') state.outTab = draft.outTab;
      if (typeof draft.text === 'string' && draft.text.trim()) {
        $('input').value = draft.text;
        state.restoredAt = '(이전 초안)';
      }
    } else {
      setTheme('light'); setMode('three');
    }
    setMtab('src');
    updateSrcMeta();
    renderOutput();
    if ($('input').value.trim()) runCheck();
  }
  init();
})();
