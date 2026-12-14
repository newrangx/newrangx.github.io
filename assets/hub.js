/* 뉴랑 메인 허브 · hub.js */
(() => {
  'use strict';

  const KEY = 'newrang-hub-v1';
  const DEFAULT_TITLE = '뉴랑 메인 허브';

  /* 허브에서 내린 사이트 — 저장본이 남아 있어도 다시 붙이지 않고, 보이지도 않는다. */
  const RETIRED = [
    'https://newrangx.github.io/pickle-work-board/',
    'https://newrangx.github.io/banjang/'
  ];
  /* 이름이 바뀐 사이트 — 저장본의 옛 이름만 새 이름으로 바꾼다(사용자가 직접 고친 이름은 둔다). */
  const RENAMED = [
    { url: 'https://newrangx.github.io/ops-dashboard/', from: '업무 대시보드', to: '매출 현황' }
  ];

  const DEFAULT_SITES = [
    {
      id: 'ops',
      name: '매출 현황',
      url: 'https://newrangx.github.io/ops-dashboard/',
      desc: '5채널 매출 장부 · 구글 시트 동기화 · 100일 실행',
      badge: '개인 대시보드',
      cat: '업무',
      tone: 't-blue',
      mono: '매',
      locked: true
    },
    {
      id: 'jobagent',
      name: '취업 에이전트',
      url: 'https://newrangx.github.io/job-agent-dashboard/',
      desc: '지원·서류·면접 파이프라인과 판정까지의 부족분',
      badge: '개인 대시보드',
      cat: '업무',
      tone: 't-violet',
      mono: '취',
      locked: false
    },
    {
      id: 'insight',
      name: '오늘의 인사이트 허브',
      url: 'https://newrangx.github.io/insight-hub/',
      desc: 'AI·디자인·마케팅·국내 소식을 주제별로 모아 읽기',
      badge: '내부 도구',
      cat: '콘텐츠',
      tone: 't-violet',
      mono: '인',
      locked: false
    },
    {
      id: 'bookmark',
      name: '북마크 보드',
      url: 'https://newrangx.github.io/bookmark-dashboard/',
      desc: '인스타·스레드·X 저장 글을 위젯 카드로 정리',
      badge: '개인 대시보드',
      cat: '업무',
      tone: 't-pink',
      mono: '북',
      locked: false
    },
    {
      id: 'gbhome',
      name: '글반장 소개 홈페이지',
      url: 'https://newrangx.github.io/geulbanjang-home/',
      desc: '첫 방문자용 소개 3안(제미나이·뮤즈·피클) 비교',
      badge: '공개 서비스',
      cat: '콘텐츠',
      tone: 't-amber',
      mono: '홈',
      locked: false
    },
    {
      id: 'routine',
      name: '100일 실행 루틴',
      url: 'https://newrangx.github.io/banjang/routine/',
      desc: '매일 3블록 체크·3줄 기록·실행률 회고',
      badge: '개인 대시보드',
      cat: '업무',
      tone: 't-amber',
      mono: '실',
      locked: false
    },
    {
      id: 'newr',
      name: '뉴랑 디자인',
      url: 'https://newr.kr/',
      desc: '디자인 에이전시 공식 홈페이지',
      badge: '브랜드',
      cat: '브랜드',
      tone: 't-slate',
      mono: '뉴',
      locked: false
    },
    {
      id: 'drivehub',
      name: '구글 드라이브 대시보드',
      url: 'https://newrangx.github.io/projects/drive-hub/',
      desc: '드라이브 폴더 11곳의 용량과 백업 상태',
      badge: '내부 도구',
      cat: '업무',
      tone: 't-blue',
      mono: '드',
      locked: false
    },
    {
      id: 'quotecurator',
      name: '글반장 문장 큐레이터',
      url: 'https://newrangx.github.io/quote-curation-board/',
      desc: 'SNS·책·명언 새 문장 탐색·스킵·데이터 추출',
      badge: '내부 도구',
      cat: '콘텐츠',
      tone: 't-amber',
      mono: '큐',
      locked: false
    },
    {
      id: 'aiplaybook',
      name: 'AI 활용법 & GitHub 추천',
      url: 'https://newrangx.github.io/ai-playbook-hub/',
      desc: 'SNS 사례 14건·GitHub 레포 19건 큐레이션',
      badge: '내부 도구',
      cat: '업무',
      tone: 't-green',
      mono: 'A',
      locked: false
    },
    {
      id: 'snsbench',
      name: 'SNS AI 벤치마킹 20선',
      url: 'https://newrangx.github.io/projects/sns-ai-benchmark-board/',
      desc: 'AI 대시보드·자동화툴 20선 벤치마킹',
      badge: '내부 도구',
      cat: '업무',
      tone: 't-blue',
      mono: '벤',
      locked: false
    },
    {
      id: 'newrredesign',
      name: '뉴랑 디자인 홈페이지 3안',
      url: 'https://newrangx.github.io/newr-redesign/',
      desc: '탈-AI 리디자인 — Editorial · Swiss · Quiet Luxury 비교',
      badge: '브랜드',
      cat: '브랜드',
      tone: 't-slate',
      mono: '뉴',
      locked: false
    }
  ];

  const TONES = ['t-blue', 't-violet', 't-pink', 't-green', 't-amber', 't-slate'];
  const BADGE_CLASS = {
    '공개 서비스': 'badge-public',
    '개인 대시보드': 'badge-personal',
    '내부 도구': 'badge-internal',
    '브랜드': 'badge-brand'
  };
  const CATS = ['업무', '콘텐츠', '브랜드', '기타'];

  /* ---------- state ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function defaultState() {
    return { v: 1, title: DEFAULT_TITLE, sites: clone(DEFAULT_SITES), removed: [] };
  }

  function load() {
    let s;
    try {
      const raw = localStorage.getItem(KEY);
      s = raw ? JSON.parse(raw) : null;
    } catch (e) {
      s = null;
    }
    if (!s || !Array.isArray(s.sites)) return defaultState();

    s.title = typeof s.title === 'string' && s.title.trim() ? s.title : DEFAULT_TITLE;
    s.removed = Array.isArray(s.removed) ? s.removed : [];
    s.sites = s.sites.filter((x) => x && x.name && x.url).map((x) => ({
      id: x.id || uid(),
      name: String(x.name),
      url: String(x.url),
      desc: String(x.desc || ''),
      badge: BADGE_CLASS[x.badge] ? x.badge : '기타',
      cat: CATS.includes(x.cat) ? x.cat : '기타',
      tone: TONES.includes(x.tone) ? x.tone : 't-slate',
      mono: String(x.mono || x.name.trim().charAt(0) || '·'),
      locked: !!x.locked,
      hidden: !!x.hidden,
      custom: !!x.custom
    }));

    // 허브에서 내린 사이트는 저장본에서도 걸러낸다.
    s.sites = s.sites.filter((x) => !RETIRED.includes(x.url));
    RENAMED.forEach((r) => {
      s.sites.forEach((x) => { if (x.url === r.url && x.name === r.from) x.name = r.to; });
    });

    // 새 기본 사이트가 생기면 기존 저장본에도 이어 붙인다. 사용자가 지운 것은 되살리지 않는다.
    const known = new Set(s.sites.map((x) => x.url));
    DEFAULT_SITES.forEach((d) => {
      if (!known.has(d.url) && !s.removed.includes(d.url)) s.sites.push(clone(d));
    });
    return s;
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      toast('저장 공간이 부족합니다. 관리에서 사이트를 정리해 주세요.');
    }
  }

  function uid() {
    return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* ---------- helpers ---------- */
  const $ = (sel) => document.querySelector(sel);

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function prettyUrl(url) {
    return String(url)
      .replace(/^https?:\/\//, '')
      .replace(/\/index\.html?$/, '/')
      .replace(/\/$/, '') || String(url);
  }

  function normalizeUrl(raw) {
    let u = String(raw).trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, '');
    try {
      const p = new URL(u);
      if (!p.hostname.includes('.')) return '';
      return p.href;
    } catch (e) {
      return '';
    }
  }

  function badgeClass(b) {
    return BADGE_CLASS[b] || 'badge-other';
  }

  const LOCK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
  const NEWTAB_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-8.5 8.5"/><path d="M18.5 14.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7A1.5 1.5 0 0 1 5 5.5h4.5"/></svg>';
  const ARROW_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13"/><path d="m12.5 6 6 6-6 6"/></svg>';

  /* ---------- render ---------- */
  let filter = { q: '' };
  let editing = false;

  function visibleSites() {
    const q = filter.q.trim().toLowerCase();
    return state.sites.filter((s) => {
      if (s.hidden) return false;
      if (!q) return true;
      return (s.name + ' ' + s.desc + ' ' + s.url).toLowerCase().includes(q);
    });
  }

  const LEFT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6"/><path d="m11.5 6-6 6 6 6"/></svg>';
  const RIGHT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13"/><path d="m12.5 6 6 6-6 6"/></svg>';

  function isGitHubHost(url) {
    try { return /(^|\.)github\.io$/.test(new URL(url).hostname); } catch (e) { return false; }
  }

  function cardHTML(s, i, total) {
    const locked = s.locked
      ? `<span class="badge badge-lock">${LOCK_ICON}PIN</span>`
      : '';
    const urlLine = isGitHubHost(s.url) ? '' : `<span class="card-url">${esc(prettyUrl(s.url))}</span>`;
    const editBar = editing ? `
        <div class="card-edit">
          <button class="ed-btn" type="button" data-move="-1" aria-label="앞으로 이동" ${i === 0 ? 'disabled' : ''}>${LEFT_ICON}<span>앞</span></button>
          <button class="ed-btn" type="button" data-move="1" aria-label="뒤로 이동" ${i === total - 1 ? 'disabled' : ''}><span>뒤</span>${RIGHT_ICON}</button>
        </div>` : '';
    return `
      <article class="card ${esc(s.tone)}${editing ? ' is-editing' : ''}" data-id="${esc(s.id)}"${editing ? ' draggable="true"' : ''}>
        <a class="card-hit" href="${esc(s.url)}" aria-label="${esc(s.name)} 열기"></a>
        <div class="card-head">
          <span class="tile" aria-hidden="true">${esc(s.mono)}</span>
          <div class="card-badges">
            <span class="badge ${badgeClass(s.badge)}">${esc(s.badge)}</span>
            ${locked}
          </div>
          <a class="newtab" href="${esc(s.url)}" target="_blank" rel="noopener"
             aria-label="${esc(s.name)} 새 탭으로 열기" title="새 탭으로 열기">${NEWTAB_ICON}</a>
        </div>
        <h3 class="card-title">${esc(s.name)}</h3>
        <p class="card-desc">${esc(s.desc)}</p>
        ${urlLine}
        ${editBar}
        <span class="card-cta">바로 열기 ${ARROW_ICON}</span>
      </article>`;
  }

  function render() {
    const list = visibleSites();
    $('#sites').innerHTML = list.map((s, i) => cardHTML(s, i, list.length)).join('');
    $('#empty').hidden = list.length > 0;
    $('#sites').classList.toggle('is-editing', editing);

    const total = state.sites.filter((s) => !s.hidden).length;
    $('#hubSub').textContent = `사이트 ${total}곳`;
    $('#footCount').textContent = `사이트 ${total}곳`;
    document.body.dataset.count = String(total);
    $('#editBar').hidden = !editing;
    $('#editToggle').setAttribute('aria-pressed', editing ? 'true' : 'false');
    $('#editToggle').querySelector('.et-label').textContent = editing ? '완료' : '순서 편집';
  }

  /* 순서가 바뀔 때 카드가 제자리에서 미끄러지듯 이동한다(FLIP). */
  function moveSiteAnimated(id, dir) {
    const first = new Map();
    document.querySelectorAll('#sites .card').forEach((c) => first.set(c.dataset.id, c.getBoundingClientRect()));
    const ok = moveSite(id, dir);
    if (!ok) return;
    document.querySelectorAll('#sites .card').forEach((c) => {
      const f = first.get(c.dataset.id);
      if (!f) return;
      const l = c.getBoundingClientRect();
      const dx = f.left - l.left, dy = f.top - l.top;
      if (!dx && !dy) return;
      c.style.transition = 'none';
      c.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        c.style.transition = 'transform 200ms cubic-bezier(.2,0,0,1)';
        c.style.transform = 'translate(0,0)';
      });
    });
  }

  function moveSite(id, dir) {
    const i = state.sites.findIndex((x) => x.id === id);
    if (i < 0) return false;
    // 화면에 보이는 순서를 따라 이동한다(숨김은 건너뛰지 않고 한 칸씩).
    const j = i + dir;
    if (j < 0 || j >= state.sites.length) return false;
    [state.sites[i], state.sites[j]] = [state.sites[j], state.sites[i]];
    save();
    render();
    return true;
  }

  function applyTitle() {
    $('#hubTitle').textContent = state.title;
    document.title = state.title;
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const box = $('#toasts');
    box.innerHTML = `<div class="toast">${esc(msg)}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.innerHTML = ''; }, 2200);
  }

  /* ---------- theme ---------- */
  const THEME_KEY = 'newrang-hub-theme';

  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $('#themeBtn').setAttribute('aria-label', t === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#101214' : '#F2F4F6');
  }

  (function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved === 'dark' || saved === 'light' ? saved : (dark ? 'dark' : 'light'));
  })();

  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  });

  /* ---------- edit dialog ---------- */
  const editDlg = $('#editDlg');
  let editingId = null;

  function openAdd() {
    editingId = null;
    $('#editTitle').textContent = '사이트 추가';
    $('#saveBtn').textContent = '추가';
    $('#fName').value = '';
    $('#fUrl').value = '';
    $('#fDesc').value = '';
    $('#fCat').value = '업무';
    $('#fBadge').value = '개인 대시보드';
    $('#fLocked').checked = false;
    $('#deleteBtn').hidden = true;
    $('#editError').hidden = true;
    if (editDlg.open) editDlg.close();
    editDlg.showModal();
    setTimeout(() => $('#fName').focus(), 30);
  }

  function openEdit(id) {
    const s = state.sites.find((x) => x.id === id);
    if (!s) return;
    editingId = id;
    $('#editTitle').textContent = '사이트 수정';
    $('#saveBtn').textContent = '저장';
    $('#fName').value = s.name;
    $('#fUrl').value = s.url;
    $('#fDesc').value = s.desc;
    $('#fCat').value = s.cat;
    $('#fBadge').value = s.badge;
    $('#fLocked').checked = !!s.locked;
    $('#deleteBtn').hidden = false;
    $('#editError').hidden = true;
    if ($('#manageDlg').open) $('#manageDlg').close();
    editDlg.showModal();
    setTimeout(() => $('#fName').focus(), 30);
  }

  $('#editForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = $('#fName').value.trim();
    const url = normalizeUrl($('#fUrl').value);
    const err = $('#editError');

    if (!name) { err.textContent = '이름을 입력해 주세요.'; err.hidden = false; $('#fName').focus(); return; }
    if (!url) { err.textContent = '주소를 확인해 주세요. 예: newrangx.github.io/banjang/'; err.hidden = false; $('#fUrl').focus(); return; }

    const data = {
      name,
      url,
      desc: $('#fDesc').value.trim(),
      cat: $('#fCat').value,
      badge: $('#fBadge').value,
      locked: $('#fLocked').checked
    };

    if (editingId) {
      const s = state.sites.find((x) => x.id === editingId);
      if (s) Object.assign(s, data);
      toast('수정했습니다');
    } else {
      state.sites.push({
        id: uid(),
        ...data,
        tone: TONES[state.sites.length % TONES.length],
        mono: name.charAt(0),
        hidden: false,
        custom: true
      });
      toast('사이트를 추가했습니다');
    }
    save();
    render();
    editDlg.close();
  });

  $('#deleteBtn').addEventListener('click', () => {
    const s = state.sites.find((x) => x.id === editingId);
    if (!s) return;
    if (!window.confirm(`"${s.name}"을(를) 목록에서 삭제할까요?\n언제든지 '기본 목록으로 되돌리기'로 복구할 수 있습니다.`)) return;
    state.sites = state.sites.filter((x) => x.id !== editingId);
    if (!state.removed.includes(s.url)) state.removed.push(s.url);
    save();
    render();
    editDlg.close();
    toast('삭제했습니다');
  });

  /* ---------- manage dialog ---------- */
  const manageDlg = $('#manageDlg');

  function renderManager() {
    const total = state.sites.length;
    $('#manageCount').textContent = `${total}곳`;
    $('#fHubTitle').value = state.title;

    $('#manageList').innerHTML = state.sites.map((s, i) => `
      <div class="m-row" data-id="${esc(s.id)}" data-hidden="${!!s.hidden}">
        <div class="m-main">
          <div class="m-name">${esc(s.name)}${s.hidden ? '<span class="m-hidden">숨김</span>' : ''}</div>
          ${isGitHubHost(s.url) ? '' : `<div class="m-url">${esc(prettyUrl(s.url))}</div>`}
        </div>
        <div class="m-actions">
          <button class="m-btn" type="button" data-act="up" aria-label="위로" ${i === 0 ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>
          </button>
          <button class="m-btn" type="button" data-act="down" aria-label="아래로" ${i === total - 1 ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24"><path d="M12 5v14"/><path d="m6 13 6 6 6-6"/></svg>
          </button>
          <button class="m-btn text" type="button" data-act="edit">수정</button>
          <button class="m-btn text" type="button" data-act="hide">${s.hidden ? '보이기' : '숨기기'}</button>
        </div>
      </div>
    `).join('');
  }

  function openManage() {
    renderManager();
    manageDlg.showModal();
  }

  $('#manageBtn').addEventListener('click', openManage);
  $('#addBtn2').addEventListener('click', openAdd);

  $('#manageList').addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-act]');
    if (!btn) return;
    const row = btn.closest('.m-row');
    const id = row.dataset.id;
    const idx = state.sites.findIndex((x) => x.id === id);
    if (idx < 0) return;
    const act = btn.dataset.act;

    if (act === 'up' && idx > 0) {
      [state.sites[idx - 1], state.sites[idx]] = [state.sites[idx], state.sites[idx - 1]];
    } else if (act === 'down' && idx < state.sites.length - 1) {
      [state.sites[idx + 1], state.sites[idx]] = [state.sites[idx], state.sites[idx + 1]];
    } else if (act === 'edit') {
      openEdit(id);
      return;
    } else if (act === 'hide') {
      state.sites[idx].hidden = !state.sites[idx].hidden;
    } else {
      return;
    }
    save();
    render();
    renderManager();
  });

  $('#saveTitleBtn').addEventListener('click', () => {
    const v = $('#fHubTitle').value.trim();
    state.title = v || DEFAULT_TITLE;
    save();
    applyTitle();
    toast('허브 이름을 저장했습니다');
  });

  $('#fHubTitle').addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') { ev.preventDefault(); $('#saveTitleBtn').click(); }
  });

  $('#resetBtn').addEventListener('click', () => {
    if (!window.confirm('사이트 목록과 이름을 처음 상태로 되돌릴까요?\n직접 추가한 사이트는 사라집니다.')) return;
    state = defaultState();
    save();
    applyTitle();
    render();
    renderManager();
    toast('기본 목록으로 되돌렸습니다');
  });

  /* ---------- filters ---------- */
  $('#search').addEventListener('input', (ev) => {
    filter.q = ev.target.value;
    render();
  });

  $('#emptyReset').addEventListener('click', () => {
    filter = { q: '' };
    $('#search').value = '';
    render();
  });

  /* ---------- 순서 편집 ---------- */
  function setEditing(on) {
    editing = on;
    if (!on) filter.q = $('#search').value = '';
    document.body.classList.toggle('is-editing', on);
    render();
    if (on) toast('앞·뒤 버튼으로 순서를 바꿉니다');
  }

  $('#editToggle').addEventListener('click', () => setEditing(!editing));
  $('#editDone').addEventListener('click', () => { setEditing(false); toast('순서를 저장했습니다'); });

  $('#sites').addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-move]');
    if (!btn) return;
    ev.preventDefault();
    const card = btn.closest('.card');
    if (card) moveSiteAnimated(card.dataset.id, Number(btn.dataset.move));
  });

  /* PC에서는 끌어서도 옮긴다. 모바일은 위 버튼으로만 둔다(스크롤 충돌 방지). */
  let dragId = null;
  $('#sites').addEventListener('dragstart', (ev) => {
    const card = ev.target.closest('.card');
    if (!editing || !card) return;
    dragId = card.dataset.id;
    card.classList.add('is-drag');
    try { ev.dataTransfer.setData('text/plain', dragId); ev.dataTransfer.effectAllowed = 'move'; } catch (e) {}
  });
  $('#sites').addEventListener('dragover', (ev) => {
    if (!editing || !dragId) return;
    ev.preventDefault();
    const over = ev.target.closest('.card');
    document.querySelectorAll('.card.is-over').forEach((c) => c.classList.remove('is-over'));
    if (over && over.dataset.id !== dragId) over.classList.add('is-over');
  });
  $('#sites').addEventListener('drop', (ev) => {
    if (!editing || !dragId) return;
    ev.preventDefault();
    const over = ev.target.closest('.card');
    if (over && over.dataset.id !== dragId) {
      const from = state.sites.findIndex((x) => x.id === dragId);
      const to = state.sites.findIndex((x) => x.id === over.dataset.id);
      if (from >= 0 && to >= 0) {
        const [moved] = state.sites.splice(from, 1);
        state.sites.splice(to, 0, moved);
        save();
      }
    }
    dragId = null;
    render();
  });
  $('#sites').addEventListener('dragend', () => {
    dragId = null;
    document.querySelectorAll('.card.is-drag, .card.is-over').forEach((c) => c.classList.remove('is-drag', 'is-over'));
  });

  /* ---------- misc ---------- */
  document.querySelectorAll('[data-close]').forEach((b) => {
    b.addEventListener('click', () => b.closest('dialog').close());
  });

  document.addEventListener('keydown', (ev) => {
    const tag = (ev.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'select' || tag === 'textarea' || ev.target.isContentEditable;
    if (typing || editDlg.open || manageDlg.open) return;
    if (ev.key === '/') { ev.preventDefault(); $('#search').focus(); }
    if (ev.key === 'n' || ev.key === 'N') { ev.preventDefault(); openAdd(); }
  });

  /* ---------- 안내 문구 · 홈 화면 앱 안내 ---------- */
  const INTRO_KEY = 'newrang-hub-intro-off';
  try {
    if (localStorage.getItem(INTRO_KEY) === '1') $('#intro').hidden = true;
  } catch (e) {}

  $('#introClose').addEventListener('click', () => {
    $('#intro').hidden = true;
    try { localStorage.setItem(INTRO_KEY, '1'); } catch (e) {}
  });

  if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
    $('#standaloneNote').hidden = false;
  }

  /* ---------- 설정 내보내기 · 불러오기 (기기 간 이동) ---------- */
  $('#exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'newrang-hub-settings.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('설정 파일을 내려받았습니다');
  });

  $('#importBtn').addEventListener('click', () => $('#importFile').click());

  $('#importFile').addEventListener('change', async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.sites)) throw new Error('bad');
      if (!window.confirm('이 브라우저의 사이트 목록과 이름을 파일 내용으로 바꿀까요?')) return;
      localStorage.setItem(KEY, JSON.stringify(parsed));
      state = load();
      save();
      applyTitle();
      render();
      renderManager();
      manageDlg.close();
      toast('설정을 불러왔습니다');
    } catch (e) {
      toast('이 허브의 설정 파일이 아닙니다');
    }
  });

  /* ---------- 뒤로 가기 복귀: 스크롤 위치 · 직전 카드 표시 ---------- */
  const SCROLL_KEY = 'newrang-hub-scroll';

  $('#sites').addEventListener('click', (ev) => {
    const a = ev.target.closest('a.card-hit');
    if (!a) return;
    const card = a.closest('.card');
    try {
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ y: window.scrollY, id: card ? card.dataset.id : '' }));
    } catch (e) {}
  });

  window.addEventListener('pageshow', (ev) => {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || 'null'); } catch (e) {}
    if (!saved) return;
    const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    const cameBack = ev.persisted || (nav && nav.type === 'back_forward');
    if (!cameBack) return;
    requestAnimationFrame(() => {
      if (saved.y > 0) window.scrollTo(0, saved.y);
      if (!saved.id) return;
      const card = document.querySelector('.card[data-id="' + saved.id.replace(/"/g, '') + '"]');
      if (!card) return;
      card.classList.add('is-return');
      setTimeout(() => card.classList.remove('is-return'), 1400);
    });
  });

  // 뒤로 가기로 돌아왔을 때 보던 위치를 그대로 되살린다.
  if ('scrollRestoration' in history) history.scrollRestoration = 'auto';

  applyTitle();
  applyTheme(document.documentElement.dataset.theme);
  render();
})();
