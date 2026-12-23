/* 프로크리에이트 Study — 커리큘럼 데이터 (2026-12-21)
   출처: 피클 시장조사·설계서 「디자인 툴 3종 학습 사이트」 중 Procreate 파트(§4.3) + Procreate Handbook 확인(2026-12-21).
   실습은 iPad Procreate 5.4 기준, 학습은 PC에서 한다. 링크가 깨지면 채널명 검색 링크(search)로 대체한다. */
window.PRLAB = {
  tool: {
    id: 'procreate', ko: '프로크리에이트 Study', en: 'Procreate Lab',
    point: '#5B5BD6', platform: 'iPad 실습 · PC 열람', standard: '2026년 기준 · Procreate 5.4'
  },

  /* ── 유튜브·공식 자료 라이브러리 — 레슨은 key로 참조 ─────────────────── */
  youtube: {
    /* 공식 Procreate */
    'pr-beg-1':      { label: 'Procreate — Beginners Series Part One: The Fundamentals', channel: 'Procreate 공식', url: 'https://youtu.be/Vn8bj0YpZg4', lang: 'en', type: 'video', note: '16분 · 브러시·컬러·제스처·레이어', search: 'Procreate Beginners Series Part One Fundamentals' },
    'pr-beg-2':      { label: 'Procreate — Beginners Series Part Two: Painting Tools', channel: 'Procreate 공식', url: 'https://youtu.be/e5F7em-hGwc', lang: 'en', type: 'video', note: '18분 · 색·브러시·레이어·효과', search: 'Procreate Beginners Series Part Two Painting Tools' },
    'pr-beg-3':      { label: 'Procreate — Beginners Series Part Three: Editing Tools', channel: 'Procreate 공식', url: 'https://youtu.be/EqQjjxcNd1o', lang: 'en', type: 'video', note: '19분 · 블러·텍스트·변형', search: 'Procreate Beginners Series Part Three Editing Tools' },
    'pr-beg-4':      { label: 'Procreate — Beginners Series Part Four: Actions & Animation', channel: 'Procreate 공식', url: 'https://youtu.be/Np97KSzgrCs', lang: 'en', type: 'video', note: '16분 · 이미지 삽입·가이드·애니메이션', search: 'Procreate Beginners Series Part Four Actions Animation' },
    'pr-beg-edu':    { label: 'Procreate — Beginners Series (워크북 포함)', channel: 'Procreate Education', url: 'https://education.procreate.com/beginners-series', lang: 'en', type: 'page', note: '파트별 영상 + 워크북 + 결과물 1점', search: 'Procreate Beginners Series workbook' },
    'pro-ch':        { label: 'Procreate — 공식 채널 (Learn to Procreate 1~2분 기능 영상)', channel: 'Procreate 공식', url: 'https://www.youtube.com/@Procreate', lang: 'en', type: 'channel', note: '기능 단편·Live Draw·신기능', search: 'Procreate Learn to Procreate' },
    'pro-handbook':  { label: 'Procreate Handbook — 기능 기준', channel: 'Procreate 공식', url: 'https://help.procreate.com/procreate', lang: 'en', type: 'doc', note: '기능별 공식 기준 문서', search: 'Procreate Handbook' },
    'pro-handbook-in': { label: 'Procreate Handbook — Introduction', channel: 'Procreate 공식', url: 'https://help.procreate.com/procreate/handbook/introduction', lang: 'en', type: 'doc', note: '입문·인터페이스', search: 'Procreate Handbook introduction' },
    'pro-gestures':  { label: 'Procreate Handbook — Gestures (제스처 8종)', channel: 'Procreate 공식', url: 'https://help.procreate.com/procreate/handbook/interface-gestures/gestures', lang: 'en', type: 'doc', note: '2·3·4손가락 제스처 공식 표', search: 'Procreate Handbook gestures' },
    'pro-guides':    { label: 'Procreate Handbook — Drawing Guides & QuickShape', channel: 'Procreate 공식', url: 'https://help.procreate.com/procreate/handbook/guides', lang: 'en', type: 'doc', note: '2D 격자·아이소메트릭·원근·대칭·QuickShape', search: 'Procreate Handbook drawing guides QuickShape' },
    'pro-quickshape':{ label: 'Procreate Handbook — QuickShape', channel: 'Procreate 공식', url: 'https://help.procreate.com/procreate/handbook/guides/quickshape', lang: 'en', type: 'doc', note: '그리다 멈추기 · 두 번째 손가락으로 정형화', search: 'Procreate Handbook QuickShape' },
    'pro-brushes':   { label: 'Procreate Handbook — Brush Studio Settings', channel: 'Procreate 공식', url: 'https://help.procreate.com/procreate/handbook/brushes/brush-studio-settings', lang: 'en', type: 'doc', note: 'Stroke Path·Shape·Grain·Wet Mix 14속성', search: 'Procreate Handbook brush studio settings' },
    'pro-3d':        { label: 'Procreate Handbook — 3D Painting', channel: 'Procreate 공식', url: 'https://help.procreate.com/procreate/handbook/3d-painting/share', lang: 'en', type: 'doc', note: '3D 가져오기·페인팅·Lighting Studio·내보내기', search: 'Procreate Handbook 3D painting' },
    'pro-54':        { label: 'Procreate 5.4 — 새 기능 한눈에 보기', channel: 'Procreate 공식', url: 'https://help.procreate.com/articles/Ls9oMu-procreate-5-4-update-at-a-glance', lang: 'en', type: 'doc', note: '브러시 라이브러리·180종 신규 브러시·Brush Studio 신규 설정', search: 'Procreate 5.4 update what is new' },
    'pro-54-brush':  { label: 'Procreate Handbook (5.4) — Brush Libraries', channel: 'Procreate 공식', url: 'https://help.procreate.com/procreate/handbook/5.4/brushes/brush-library', lang: 'en', type: 'doc', note: '브러시 라이브러리·검색·고정(Pin)·.brushset 가져오기', search: 'Procreate 5.4 brush libraries handbook' },

    /* 영어 — 튜토리얼 */
    'bardot-beg':    { label: 'Bardot Brush — Procreate for Beginners: The Ultimate Introduction', channel: 'Bardot Brush', url: 'https://www.youtube.com/watch?v=9YuqNLz5AUs', lang: 'en', type: 'video', note: '35분 · 도구·제스처·레이어·마스크·애니메이션', search: 'Bardot Brush Procreate for Beginners Ultimate Introduction' },
    'bardot-tut':    { label: 'Bardot Brush — Procreate Tutorials (무료 미니클래스)', channel: 'Bardot Brush', url: 'https://bardotbrush.com/procreate-tutorials', lang: 'en', type: 'page', note: '단계별 무료 튜토리얼·브러시', search: 'Bardot Brush Procreate tutorials' },
    'bardot-ch':     { label: 'Bardot Brush — 채널', channel: 'Bardot Brush', url: 'https://www.youtube.com/c/BardotBrush', lang: 'en', type: 'channel', note: '38.7만 구독 · 279영상', search: 'Bardot Brush youtube' },
    'bardot-home':   { label: 'Bardot Brush — Art Maker\'s Club · Making Art Everyday', channel: 'Bardot Brush', url: 'https://bardotbrush.com/', lang: 'en', type: 'page', note: '매일 드로잉 프롬프트·챌린지', search: 'Bardot Brush Making Art Everyday' },
    'afl-tut':       { label: 'Art with Flo — PROCREATE TUTORIALS 재생목록 (159영상)', channel: 'Art with Flo', url: 'https://www.youtube.com/playlist?list=PLjTjiGdGPyO2dztRNgMvqQxyFyiFTkCpW', lang: 'en', type: 'playlist', note: 'You Can Draw This — 완성 그림 먼저, 단계별 따라그리기', search: 'Art with Flo Procreate tutorials playlist' },
    'afl-faces':     { label: 'Art with Flo — You Can Draw This: Faces and Characters (20영상)', channel: 'Art with Flo', url: 'https://www.youtube.com/playlist?list=PLjTjiGdGPyO0qPT-0PekZocklTadeOiM8', lang: 'en', type: 'playlist', note: '인물·캐릭터', search: 'Art with Flo faces characters Procreate' },
    'afl-land':      { label: 'Art with Flo — You Can Draw This: Landscape Paintings (28영상)', channel: 'Art with Flo', url: 'https://www.youtube.com/playlist?list=PLjTjiGdGPyO3_gRp6lyQ1c79lUUr1r-h5', lang: 'en', type: 'playlist', note: '풍경화', search: 'Art with Flo landscape Procreate' },
    'afl-ch':        { label: 'Art with Flo — 채널 (Layers Guide·최신 기능)', channel: 'Art with Flo', url: 'https://www.youtube.com/@ArtwithFlo', lang: 'en', type: 'channel', note: '레이어 가이드·매주 금요일 무료 영상', search: 'Art with Flo Procreate layers guide' },
    'taty-ch':       { label: 'Tatyworks — 채널 (코지 인테리어·수채·구아슈)', channel: 'Tatyworks', url: 'https://www.youtube.com/c/tatyworks', lang: 'en', type: 'channel', note: '10.9만 구독 · 299영상 · 무료 브러시/팔레트 배포', search: 'Tatyworks Procreate' },
    'taty-room':     { label: 'Tatyworks — Drawing the Coziest Room in Procreate (1:06:51)', channel: 'Tatyworks', url: 'https://www.youtube.com/watch?v=atHcqNWy-No', lang: 'en', type: 'video', note: '챕터 포함 장편 · 실내 장면', search: 'Tatyworks coziest room Procreate' },
    'jj-ch':         { label: 'James Julier — 채널 (풍경화 특화)', channel: 'James Julier', url: 'https://www.youtube.com/@JamesJulier-Artist', lang: 'en', type: 'channel', note: '60.2만 구독 · 477영상 · 기본 브러시만 사용', search: 'James Julier Artist Procreate' },
    'jj-land':       { label: 'James Julier — Beginner Landscapes 재생목록 (49영상)', channel: 'James Julier', url: 'https://www.youtube.com/playlist?list=PLeqxPJwwcz_TVF-dLoSDRrh5lk4BpoCSE', lang: 'en', type: 'playlist', note: '초보 풍경 · 팔레트 제공', search: 'James Julier beginner landscapes Procreate' },
    'jj-canyon':     { label: 'James Julier — PROCREATE Dramatic Canyon Landscape (52:47)', channel: 'James Julier', url: 'https://www.youtube.com/watch?v=-FJSSCKUtsU', lang: 'en', type: 'video', note: '장편 풍경 · 빛과 원근', search: 'James Julier dramatic canyon landscape Procreate' },
    'jj-courses':    { label: 'James Julier Courses — 유료 풍경 코스 (80강)', channel: 'James Julier', url: 'https://www.jamesjuliercourses.com/', lang: 'en', type: 'page', note: '심화 풍경 코스', search: 'James Julier courses Procreate' },

    /* 한국어 */
    'ensee':         { label: 'ENSEE 엔시 — 프로크리에이트 기초 강좌 1편 (57분)', channel: 'ENSEE 엔시', url: 'https://www.youtube.com/watch?v=KQAEBK2t6Ac', lang: 'ko', type: 'video', note: '화면·캔버스·인터페이스·제스처·레이어·브러시 (2부작)', search: '엔시 프로크리에이트 기초 강좌' },
    'ensee-ch':      { label: 'ENSEE 엔시 — 채널', channel: 'ENSEE 엔시', url: 'https://www.youtube.com/@ens2e', lang: 'ko', type: 'channel', note: '2.13천 구독 · 46영상', search: 'ENSEE 엔시 프로크리에이트' },
    'wandoo':        { label: '완두WANDOO — 짧은 따라그리기', channel: '완두WANDOO', url: 'https://www.youtube.com/@wandoo5131', lang: 'ko', type: 'channel', note: '4.5만 구독 · 61영상 · 초보 진입용', search: '완두WANDOO 프로크리에이트' },
    'dubu':          { label: '두부의 작업실 — 캐릭터·스티커·키링 굿즈 제작', channel: '두부의 작업실', url: 'https://www.youtube.com/channel/UCoUB0cps8CvalWujyjFJ_Xw', lang: 'ko', type: 'channel', note: '1.05만 구독 · 51영상 · 오프린트미 등 굿즈 실무', search: '두부의 작업실 프로크리에이트 굿즈' },
    'socon':         { label: '이모티콘작가 소콘소콘 — 카카오 이모티콘 제작 실전', channel: '소콘소콘', url: 'https://www.youtube.com/channel/UCnpPph6YyolXB_kB3Os2-0Q', lang: 'ko', type: 'channel', note: '2.81만 구독 · 76영상 · 프로크리에이트', search: '소콘소콘 프로크리에이트 이모티콘' },
    'rini':          { label: '리니Rini — 프리랜서 일러스트레이터 작업 과정', channel: '리니Rini', url: 'https://www.youtube.com/@rini', lang: 'ko', type: 'channel', note: '3.61만 구독 · 189영상', search: '리니Rini 프로크리에이트' },

    /* 포트폴리오 */
    'folio':         { label: 'Procreate Folio — 작가 포트폴리오', channel: 'Procreate', url: 'https://folio.procreate.com/', lang: 'en', type: 'page', note: '작업·시리즈 포트폴리오 등록', search: 'Procreate Folio artists' }
  },

  /* 단계별 유튜브 라이브러리(탭 필터용) */
  ytLibrary: [
    { stage: 's1', title: '초보 — 완주용', keys: ['pr-beg-1', 'pr-beg-2', 'pr-beg-3', 'pr-beg-4', 'pr-beg-edu', 'bardot-beg', 'ensee', 'wandoo', 'pro-gestures', 'pro-54'] },
    { stage: 's2', title: '중급 — 따라그리기·채색', keys: ['afl-tut', 'afl-faces', 'bardot-tut', 'taty-ch', 'taty-room', 'jj-land', 'pro-54-brush', 'dubu', 'rini'] },
    { stage: 's3', title: '고급 — 브러시·원근·3D', keys: ['afl-ch', 'afl-land', 'jj-canyon', 'pro-ch', 'pro-brushes', 'pro-3d', 'pro-guides', 'bardot-tut'] },
    { stage: 's4', title: '프로 실전 — 납품·포트폴리오', keys: ['pro-handbook', 'socon', 'bardot-home', 'jj-courses', 'folio', 'dubu', 'pro-54'] }
  ],

  /* 공식 문서 빠른 링크 (푸터·유튜브 섹션) */
  official: ['pro-handbook', 'pro-gestures', 'pro-guides', 'pro-quickshape', 'pro-brushes', 'pro-3d', 'pro-54'],

  /* ── 4단계 · 24레슨 + 4캡스톤 ───────────────────────────────────────── */
  stages: [
    {
      id: 's1', level: 1, title: '초보', sub: '입문 · 기초',
      tagline: '인터페이스·제스처·레이어·색·기본 조정',
      goal: '갤러리부터 레이어·색·조정까지 — 손이 도구를 찾지 않게 만든다.',
      minutes: 225,
      lessons: [
        {
          id: 'pc-01', title: '갤러리·캔버스·인터페이스와 제스처', minutes: 35,
          why: '제스처를 모르면 손이 도구를 찾느라 그림 대신 UI를 만지게 된다.',
          learn: [
            '갤러리: 새 캔버스(화면 크기·사진 가져오기·스크린 크기 프리셋), 캔버스 정리·공유',
            '캔버스 규격 — 화면용 72~132dpi / 인쇄용 300dpi. 용도를 먼저 정하고 연다',
            '화면 네 모서리: 좌상단 렌치[작업실 Actions] · 우상단 [브러시·스머지·지우개·레이어·색] 5개 도구',
            '상단 바: 왼쪽 브러시 크기 · 오른쪽 불투명도 슬라이더, 가운데 [수정 Adjustments]',
            '제스처: 2손가락 탭 실행취소(최대 250단계) · 3손가락 탭 복구 · 4손가락 탭 전체 화면 · 3손가락 아래로 쓸기 복사/붙여넣기 메뉴 · 3손가락 좌우 문지르기 레이어 지우기',
            '화면 이동: 핀치로 확대·축소, 두 손가락으로 회전, 손가락으로 드래그해 이동',
            '작업실(Actions) 탭: 추가(사진·텍스트 삽입) · 캔버스 · 공유 · 비디오(타임랩스) · 환경설정 · 도움말'
          ],
          keys: [
            { k: '2손가락 탭', d: '실행취소' }, { k: '3손가락 탭', d: '복구' },
            { k: '4손가락 탭', d: '전체 화면' }, { k: '3손가락 아래 쓸기', d: '복사·붙여넣기 메뉴' },
            { k: '3손가락 좌우 문지르기', d: '레이어 지우기' }, { k: '핀치', d: '확대·축소' },
            { k: '두 손가락 회전', d: '캔버스 회전' }, { k: '드래그', d: '캔버스 이동' }
          ],
          example: {
            title: '제스처 8종 도해',
            spec: '캔버스 2000×2500px · 300dpi (인쇄 후보)',
            look: ['캔버스 정보에 표시되는 크기·dpi', '2·3·4손가락 탭 결과가 상단 알림으로 뜨는 것', '3손가락 아래 쓸기로 뜨는 복사·붙여넣기 메뉴']
          },
          task: {
            name: '캔버스 생성 + 제스처 8종 메모',
            steps: ['캔버스 2000×2500px · 300dpi 새로 만들기', '제스처 8종을 직접 해보고 각 1줄 메모', '캔버스 정보(크기·dpi) 확인'],
            deliverable: '캔버스 스크린샷 1장 + 제스처 메모 8줄'
          },
          apply: '화면용·인쇄용 캔버스 규격을 비교해 용도별 프리셋 메모(스티커 300dpi, 인스타 4:5)',
          youtube: ['pr-beg-1', 'ensee', 'pro-gestures']
        },
        {
          id: 'pc-02', title: '브러시·스머지·지우개와 레이어 기초', minutes: 40,
          why: '브러시는 고르는 것이 아니라 크기·불투명도·압력을 조절하는 것. 레이어는 되돌리기 위한 장치다.',
          learn: [
            '브러시 라이브러리(5.4): 라이브러리 → 세트 → 브러시. 18개 신규 세트(연필·잉크·마커·오일·구아슈·수채·차콜 등) + Classic Library에 기존·사용자 브러시',
            '브러시 검색(5.4): 브러시 화면에서 아래로 스와이프 → 이름으로 검색. 최근(최대 8개)·고정(Pin) 브러시',
            '브러시 크기·불투명도 슬라이더 — 숫자를 탭해 정확한 값 입력',
            '애플 펜슬 압력·기울기 설정, 애플 펜슬 2 더블탭(또는 Pencil Pro 스퀴즈) 동작 지정',
            '레이어 패널: 새 레이어 · 복제 · 병합 · 삭제, 레이어 이름 두 번 탭, 불투명도·알파 락·클리핑 마스크·블렌드 모드(레이어 두 번 탭)',
            '스머지·지우개는 브러시를 공유 — 지우개는 브러시 모양 그대로 지운다'
          ],
          keys: [
            { k: '브러시 두 번 탭', d: '브러시 라이브러리' }, { k: '브러시 화면 아래로 스와이프', d: '브러시 검색' },
            { k: '레이어 아이콘', d: '레이어 패널' }, { k: '레이어 두 번 탭', d: '레이어 옵션' },
            { k: 'Apple Pencil 2 더블탭', d: '동작 지정(환경설정)' }
          ],
          example: {
            title: '브러시 스트로크 테스트 시트',
            spec: '캔버스 2000×2500 · 레이어 3개(배경·색·선)',
            look: ['브러시 5종의 굵기·질감 차이', '불투명도 100%와 40%의 차이', '레이어 3개로 분리된 상태']
          },
          task: {
            name: '스트로크 테스트 + 레이어 3분할',
            steps: ['브러시 5종으로 각각 스트로크 1줄씩', '레이어 3개(배경·색·선)로 나눠 그리기', '레이어 이름을 붙이고 저장'],
            deliverable: '스트로크 테스트 시트 PNG 1장'
          },
          apply: '자주 쓰는 브러시 3종을 고정(Pin)해 최근 브러시 상단에 올려 두기',
          youtube: ['pr-beg-1', 'bardot-beg', 'pro-54-brush']
        },
        {
          id: 'pc-03', title: '색 — 컬러 팔레트·ColorDrop·하모니', minutes: 35,
          why: '색은 많이 아는 것보다 5색으로 통일하는 게 완성도를 올린다.',
          learn: [
            '색 패널(우측 상단 컬러 디스크): 디스크 · 클래식 · 하모니(보색·유사색 등) · 값(HEX/RGB)',
            '팔레트: 내장 팔레트, 새 팔레트 만들기, 이미지에서 색 추출(팔레트 → + → 이미지에서)',
            'ColorDrop: 활성 색(우측 상단)을 캔버스로 끌어 놓으면 닫힌 영역 채움. 경계에 잠깐 머물면 임계값(Threshold) 조절',
            '경계선이 끊겨 있으면 전체가 칠해짐 → 레퍼런스 레이어로 해결(pc-04)',
            '캔버스 길게 누르기 → 빠른 색 추출, 레이어 옵션 → 채우기(Fill Layer)',
            '스와치 드롭: 팔레트의 색을 길게 눌러 캔버스로 끌어 놓아도 ColorDrop과 같다'
          ],
          keys: [
            { k: '활성 색 → 캔버스로 드래그', d: 'ColorDrop 채우기' }, { k: '경계에 머물기', d: '임계값(Threshold) 조절' },
            { k: '캔버스 길게 누르기', d: '빠른 색 추출' }, { k: '팔레트 +', d: '이미지에서 색 추출' },
            { k: '활성 색 길게 누르기', d: '이전 색과 전환' }
          ],
          example: {
            title: '5색 팔레트 일러스트',
            spec: '캔버스 2000×2500 · 5색 팔레트 · 하모니 1종',
            look: ['팔레트에 저장된 5색 스와치', 'ColorDrop으로 채운 균일한 면', '하모니 모드의 보색·유사색 표시']
          },
          task: {
            name: '5색 팔레트 + ColorDrop 채색',
            steps: ['5색 팔레트를 새로 만들기(HEX 입력 또는 이미지 추출)', '하모니 1종으로 색 배정', '닫힌 선 안에 ColorDrop으로 채색'],
            deliverable: '5색 팔레트 스크린샷 + 채색한 캔버스 PNG'
          },
          apply: '사진 1장에서 레퍼런스 색 5개를 추출해 팔레트로 저장 — 브랜드 팔레트 초안',
          youtube: ['pr-beg-2', 'afl-tut']
        },
        {
          id: 'pc-04', title: '레이어 심화 — 알파 락·클리핑·마스크', minutes: 45,
          why: '선 안에만 칠하고 나중에 색을 바꾸려면, 칠을 선 위에 그대로 두지 말고 레이어로 분리한다.',
          learn: [
            '레이어 옵션: 이름 · 선택 · 복사 · 삭제 · 알파 락 · 클리핑 마스크 · 마스크 · 레퍼런스 · 반전 · 채우기',
            '알파 락(Alpha Lock): 이미 그린 픽셀 안에만 칠하기',
            '클리핑 마스크: 아래 레이어의 모양 안에만 위 레이어 내용 표시 — 밑색 위 음영·하이라이트',
            '레이어 마스크: 검정 브러시로 가리기(지우지 않음), 레이어 옵션 → 마스크 추가',
            '블렌드 모드(레이어 두 번 탭): 곱하기 · 스크린 · 오버레이 · 소프트 라이트 · 발광',
            '레퍼런스 레이어: 선화 레이어에 Reference를 켜면 다른 레이어에 ColorDrop이 선 안에만 채워진다'
          ],
          keys: [
            { k: '레이어 두 번 탭', d: '레이어 옵션' }, { k: '알파 락', d: '그린 픽셀 안에만 칠' },
            { k: '클리핑 마스크', d: '아래 레이어 모양 안에만' }, { k: '레이어 옵션 → 마스크 추가', d: '지우지 않고 가리기' },
            { k: '레이어 옵션 → 레퍼런스', d: 'ColorDrop 경계 기준' }
          ],
          example: {
            title: '캐릭터 채색 레이어 구조',
            spec: '선화 1 + 밑색 1 + 그림자 1 + 하이라이트 1 (클리핑 2장)',
            look: ['선화 아래·위 레이어 순서', '클리핑 마스크 화살표가 붙은 레이어', 'Reference 라벨이 붙은 선화 레이어']
          },
          task: {
            name: '비파괴 4단 채색',
            steps: ['선화 1개 준비(또는 새로 그리기)', '밑색 → 그림자(클리핑) → 하이라이트(클리핑) 3층으로 채색', '선화는 최상단에 그대로 유지', '레이어 이름 정리 후 Procreate 파일로 저장'],
            deliverable: '레이어가 정리된 Procreate 파일 1개'
          },
          apply: '클리핑 마스크로 패턴·종이 텍스처를 선 안에만 입혀 보기',
          youtube: ['afl-ch', 'bardot-tut']
        },
        {
          id: 'pc-05', title: 'QuickShape·드로잉 가이드·선택·변형', minutes: 40,
          why: '손으로 정확히 그리려 하지 말고, Procreate가 도형과 대칭을 잡게 두고 판단에 집중한다.',
          learn: [
            'QuickShape: 도형을 그리고 펜을 떼지 않고 멈추면 선·호·다각형·타원·사각형으로 스냅. 펜을 누른 채 다른 손가락을 대면 정사각형·정원·정삼각형으로 정형화',
            '펜을 떼면 상단 알림에 [도형 편집 Edit Shape] — 노드로 세부 조정·회전(두 번째 손가락으로 15° 간격)',
            '드로잉 가이드: 작업실 → 캔버스 → 드로잉 가이드 → 가이드 편집에서 2D 격자·아이소메트릭·원근(1/2/3점)·대칭(세로·가로·4분면·방사형·회전)',
            '드로잉 보조(Drawing Assist): 레이어 옵션에서 켜면 가이드에 맞춰 선이 정렬',
            '선택 도구: 프리핸드·자동·사각형·타원 → 이동·복제·색 채우기·반전',
            '자유 변형(화살표 아이콘): 자유형·균일·왜곡·원근 변형'
          ],
          keys: [
            { k: '그리다 펜 떼지 않고 멈추기', d: 'QuickShape' }, { k: '펜 누른 채 다른 손가락 탭', d: '정원·정사각형으로 정형화' },
            { k: '작업실 → 캔버스 → 드로잉 가이드', d: '가이드 켜기·편집' }, { k: '레이어 옵션 → 드로잉 보조', d: 'Drawing Assist' },
            { k: '화살표 아이콘', d: '자유 변형' }
          ],
          example: {
            title: '대칭 만다라 + QuickShape 도형',
            spec: '2000×2000 · 방사형 대칭 · QuickShape 원 3개',
            look: ['방사형 대칭 가이드 선', 'QuickShape로 만든 정원의 매끄러운 곡선', 'Drawing Assist가 켜진 레이어 표시']
          },
          task: {
            name: '대칭 패턴 1점',
            steps: ['방사형(또는 4분면) 대칭 가이드 켜기 + 드로잉 보조', '대칭으로 패턴 1점 그리기', '대칭을 끄고 QuickShape로 원·사각형 정리', 'PNG 내보내기'],
            deliverable: '대칭 패턴 PNG 1장'
          },
          apply: '원근 가이드(2점)로 방·거리 스케치 1장 — pc-14 배경 레슨 예습',
          youtube: ['pr-beg-4', 'afl-tut', 'pro-quickshape']
        },
        {
          id: 'pc-06', title: '조정 — 커브·색조·블러·노이즈', minutes: 30,
          why: '그림을 다시 그리지 않고 분위기만 바꾸는 게 조정(Adjustments) 메뉴다. 레이어를 복제해 적용하면 원본이 남는다.',
          learn: [
            '조정 메뉴(마술봉): 색조·채도·밝기, 색상 균형, 커브, 그라디언트 맵, 색 반전, 블러(가우시안·모션·원근), 노이즈, 샤프, 명암',
            '커브: 전체·RGB 채널별. S자 = 대비, 위로 = 밝게, 아래로 = 어둡게',
            '그라디언트 맵: 밝기 단계를 색으로 매핑 — 낮/밤 톤',
            '가우시안 블러 = 배경 흐림·발광, 모션 블러 = 속도감, 노이즈 = 필름 그레인·종이 질감',
            '조정은 현재 선택한 레이어에만 적용 — 레이어를 복제한 뒤 적용하면 비파괴'
          ],
          keys: [
            { k: '마술봉 → 커브', d: '밝기·대비 곡선' }, { k: '마술봉 → 그라디언트 맵', d: '밝기를 색으로' },
            { k: '마술봉 → 가우시안 블러', d: '흐림·발광' }, { k: '마술봉 → 노이즈', d: '그레인' },
            { k: '레이어 복제 후 조정', d: '원본 보존' }
          ],
          example: {
            title: '같은 그림의 낮/밤 2버전',
            spec: '레이어 복제 → 커브·그라디언트 맵·블러로 톤 변경',
            look: ['커브 곡선의 S자 모양', '그라디언트 맵의 색 정지점 2개', '밤 버전에서 블러로 흐려진 먼 배경']
          },
          task: {
            name: '낮/밤 2버전',
            steps: ['그림 1점(또는 기존 캡처)을 복제해 2레이어', '복제 레이어에 커브 + 그라디언트 맵으로 밤 톤', '가우시안 블러로 먼 배경 흐림', '두 버전을 각각 PNG로 내보내기'],
            deliverable: '낮·밤 PNG 2장'
          },
          apply: '조정을 적용한 레이어를 그대로 둔 Procreate 파일로 저장 — 나중에 세기만 바꿔 재사용',
          youtube: ['pr-beg-3', 'afl-tut']
        },
        {
          type: 'capstone', id: 'pc-c1', title: '캡스톤 C1 · 작은 풍경 일러스트 1점', minutes: 60,
          why: '앞의 6레슨을 한 장에 묶는다 — 캔버스 → 가이드 → 브러시 → 레이어 채색 → 조정.',
          learn: [
            '하늘·산·물·구름을 레이어 4개로 분리',
            'QuickShape·대칭·ColorDrop 중 2가지 이상 사용',
            '조정 2종(커브 + 그라디언트 맵 또는 블러) 적용',
            '공유 → PNG + 타임랩스 30초 내보내기'
          ],
          keys: [
            { k: '캔버스 2000×2500 · 300dpi', d: '규격' }, { k: '레이어 4개 이상', d: '하늘·산·물·구름' },
            { k: '공유 → 비디오(타임랩스)', d: '30초' }
          ],
          example: {
            title: '작은 풍경 일러스트',
            spec: '2000×2500px · 300dpi · 레이어 4개(하늘·산·물·구름)',
            look: ['레이어 순서(뒤 → 앞)', '원경·근경의 채도 차이', '타임랩스 길이 30초']
          },
          task: {
            name: '작은 풍경 1점 납품',
            steps: ['캔버스 2000×2500 · 300dpi', '하늘·산·물·구름 4레이어로 그리기', 'QuickShape·대칭 1회 이상 사용', '조정 2종 적용', 'PNG + 타임랩스 내보내기'],
            deliverable: 'PNG 1장 + 타임랩스(30초) 1개'
          },
          apply: '같은 풍경을 밤 버전으로(그라디언트 맵 + 블러) — 세트 2점',
          rubric: ['규격·설정 준수(2000×2500 · 300dpi)', '레이어 분리·이름 정리', '완성도(원근·색 일관성)', '제출물·메모 기록'],
          youtube: ['pr-beg-1', 'jj-land', 'pr-beg-edu']
        }
      ]
    },

    {
      id: 's2', level: 2, title: '중급', sub: '표현 · 채색',
      tagline: '선화·채색·빛·텍스처·애니메이션',
      goal: '선화·채색·빛·텍스처·애니메이션을 레이어로 통제하며 그린다.',
      minutes: 255,
      lessons: [
        {
          id: 'pc-07', title: '선화와 브러시 제어 — 안정화·테이퍼', minutes: 40,
          why: '선이 떨리는 건 손 문제가 아니라 브러시 설정 문제인 경우가 많다.',
          learn: [
            '브러시 스튜디오 열기: 브러시 두 번 탭 → 왼쪽 속성 패널의 Stroke Path',
            '스트림라인(StreamLine): 선이 따라오는 지연 — 높이면 매끄러움↑, 대신 반응이 느림',
            '안정화(Stabilization): 떨림 억제. 테이퍼(Taper): 시작·끝 굵기',
            '압력 설정 — 5.4의 Apple Pencil 압력 그래프(Pressure Graph)로 브러시별 조정',
            '브러시 설정은 브러시별로 자동 저장 — 다른 브러시로 바꿨다 돌아와도 유지',
            '스냅: QuickShape·가이드에 붙는 동작은 Gesture Controls에서 조정'
          ],
          keys: [
            { k: '브러시 두 번 탭', d: 'Brush Studio' }, { k: 'Stroke Path → StreamLine', d: '선 매끄러움' },
            { k: 'Stroke Path → Taper', d: '시작·끝 굵기' }, { k: 'Apple Pencil → 압력', d: '5.4 압력 그래프' }
          ],
          example: {
            title: '굵기 변화가 있는 선화',
            spec: '외곽선 1점 · 스트림라인 40~70%',
            look: ['스트림라인 0%와 60%의 매끄러움 차이', '테이퍼로 가늘어진 선 끝', '브러시 설정이 브러시별로 유지되는 것']
          },
          task: {
            name: '선화 전/후 비교',
            steps: ['브러시 1종을 스트림라인 0%로 선화 1점', '같은 선을 스트림라인 40~70%로 다시 그리기', '두 선을 나란히 놓고 비교 메모'],
            deliverable: '전/후 비교 이미지 1장'
          },
          apply: '잉크·스케치 2종 브러시 설정을 저장해 이름(예: "선화용 잉크") 붙이기',
          youtube: ['afl-tut', 'pro-ch']
        },
        {
          id: 'pc-08', title: '채색 워크플로 — 밑색·블렌딩·레퍼런스', minutes: 45,
          why: '채색은 한 번에 잘 칠하는 게 아니라 밑색 → 1차 음영 → 2차 음영으로 겹쳐 쌓는 절차다.',
          learn: [
            '순서: 밑색 → 클리핑 마스크(위 레이어) → 그림자 → 하이라이트',
            '블렌딩: 소프트 에어브러시 + 스머지로 경계 부드럽게',
            '레퍼런스 레이어: 선화 레이어에 Reference → 다른 레이어에 ColorDrop',
            '레퍼런스 창(Reference companion): 캔버스 위에 다른 캔버스·사진을 띄워 색을 뽑는다',
            '색 고르기: 캔버스 길게 누르기로 픽',
            '무테 채색: 선화 레이어를 끄고 밑색·음영 레이어만으로 경계 만들기'
          ],
          keys: [
            { k: '클리핑 마스크', d: '위 레이어에 켜기' }, { k: '스머지 아이콘', d: '블렌딩' },
            { k: 'Reference 레이어', d: 'ColorDrop 경계' }, { k: '캔버스 길게 누르기', d: '색 픽' }
          ],
          example: {
            title: '캐릭터 채색 4단계',
            spec: '선 → 밑색 → 1차 음영 → 2차 음영',
            look: ['4단계가 각각 별도 레이어', '그림자 경계의 부드러움', '무테 버전과의 차이']
          },
          task: {
            name: '4단계 채색 완성',
            steps: ['캐릭터 1점(선화) 준비', '밑색 레이어', '1차 음영(큰 면)', '2차 음영(작은 면)·하이라이트', '레이어 이름 정리'],
            deliverable: 'Procreate 파일 1개 + PNG'
          },
          apply: '같은 캐릭터를 무테 채색으로 변형해 2번째 버전 제작',
          youtube: ['afl-faces', 'dubu']
        },
        {
          id: 'pc-09', title: '빛과 그림자 — 레이어 모드·글로우', minutes: 45,
          why: '빛 방향을 하나 정하면 그림자·하이라이트·블렌드 모드 선택이 저절로 정해진다.',
          learn: [
            '광원 1개를 먼저 정하기(창가·스탠드·태양) — 그림자는 반대쪽',
            '레이어 모드: 곱하기(그림자) · 오버레이/소프트 라이트(명암 보정) · 스크린/발광(빛) · 컬러 닷지(강한 하이라이트)',
            '글로우: 발광 브러시로 빛 번짐 → 가우시안 블러로 부드럽게',
            '빛 레이어는 스크린 모드 + 클리핑으로 색 위에 얹기',
            '색온도: 따뜻한 빛(주황) + 차가운 그림자(파랑)'
          ],
          keys: [
            { k: '레이어 두 번 탭 → 블렌드 모드', d: '곱하기·스크린·오버레이' }, { k: '발광 브러시', d: '빛' },
            { k: '마술봉 → 가우시안 블러', d: '빛 번짐' }
          ],
          example: {
            title: '창가 빛이 드는 방 일러스트',
            spec: '레이어: 선 · 밑색 · 그림자(곱하기) · 빛(스크린·발광)',
            look: ['광원 방향과 그림자 방향의 일치', '스크린 레이어의 빛 번짐', '따뜻한 빛과 차가운 그림자']
          },
          task: {
            name: '광원 1개 오브젝트',
            steps: ['광원 위치를 정해 메모', '그림자 레이어(곱하기)', '하이라이트 레이어(스크린/발광)', '빛 번짐 블러'],
            deliverable: '오브 1점 PNG + 레이어 구조 캡처'
          },
          apply: '같은 오브를 밤(발광 강)과 노을(그라디언트 맵) 2가지 조명으로 변주',
          youtube: ['taty-ch', 'jj-land']
        },
        {
          id: 'pc-10', title: '텍스처·그레인 — 종이 질감·노이즈', minutes: 40,
          why: '마지막 한 겹의 질감이 "아이패드로 그린 그림"을 "인쇄물 같은 그림"으로 바꾼다.',
          learn: [
            '텍스처 브러시(5.4 라이브러리의 Grunge·Charcoal 등) — 위 레이어에 칠하고 불투명도를 낮춘다',
            '노이즈: 마술봉 → 노이즈(강도 조절) — 전체 또는 레이어',
            '페이퍼 텍스처: 종이 사진 레이어를 맨 위에 놓고 블렌드 모드 곱하기/소프트 라이트 + 불투명도 20~40%',
            '레이어 불투명도·클리핑으로 질감 세기 조절',
            '색수차·블룸(5.x 조정) 맛보기 — 고급 pc-15에서 심화'
          ],
          keys: [
            { k: '마술봉 → 노이즈', d: '그레인' }, { k: '레이어 블렌드 모드 → 곱하기/소프트 라이트', d: '텍스처 합성' },
            { k: '불투명도 슬라이더', d: '20~40%' }
          ],
          example: {
            title: '수채·구아슈 질감',
            spec: '그림 1점 + 종이 텍스처 레이어 + 노이즈 2단',
            look: ['텍스처 레이어의 블렌드 모드', '그레인 강도(노이즈 수치)', '텍스처 유무 비교 컷']
          },
          task: {
            name: '2단 텍스처 오버레이',
            steps: ['그림 1점 준비', '종이 텍스처 레이어(곱하기 또는 소프트 라이트)', '노이즈 1회 적용', '텍스처 유무 비교 시트 저장'],
            deliverable: '전/후 비교 이미지 1장'
          },
          apply: '텍스처 레이어를 클리핑으로 그림 안에만 입혀 배경 여백은 깨끗하게 유지',
          youtube: ['taty-room', 'bardot-tut']
        },
        {
          id: 'pc-11', title: '타이포·패턴·스티커 제작', minutes: 40,
          why: '굿즈로 넘어가기 전 단계 — 글자·패턴·스티커는 Procreate만으로 납품 파일까지 만들 수 있다.',
          learn: [
            '텍스트: 작업실(렌치) → 추가 → 텍스트 추가. 기본 글꼴 Helvetica Neue, 벡터 상태로 크기 조절',
            '편집: 텍스트 두 번 탭 → 스타일 편집(글꼴·크기·자간·정렬). 폰트 가져오기(Edit Style → Import Font, .ttf/.otf/.ttc)',
            '대칭 + QuickShape로 패턴 제작 → 타일 크기 캔버스에 저장',
            '스티커 외곽선: 레이어 복제 → 아래 레이어를 알파 락 후 흰색 채우기 → 자유 변형(균일)로 4~8% 확대 → 뒤로 보내기',
            '내보내기: 공유 → PNG(배경 없음)'
          ],
          keys: [
            { k: '작업실(렌치) → 추가 → 텍스트', d: 'Add Text' }, { k: '텍스트 두 번 탭', d: '글꼴·자간 편집' },
            { k: '대칭 + QuickShape', d: '패턴' }, { k: '레이어 복제 → 알파 락 → 흰색 채우기 → 균일 변형', d: '스티커 외곽선' },
            { k: '공유 → PNG', d: '투명 배경 내보내기' }
          ],
          example: {
            title: '패턴 1종 + 스티커 1종',
            spec: '패턴 1000×1000 · 스티커 2000×2000(투명 PNG)',
            look: ['패턴 타일의 이음새 없는 반복', '스티커 흰 외곽선 굵기', '텍스트 레이어의 글꼴·자간']
          },
          task: {
            name: '패턴 + 스티커 세트',
            steps: ['대칭으로 패턴 1종 제작', '스티커 1종 제작(흰 외곽선 포함)', '스티커 투명 PNG 내보내기', '패턴 타일 PNG 저장'],
            deliverable: '패턴 PNG 1장 + 스티커 PNG 1장'
          },
          apply: '패턴을 엽서 배경(105×148mm · 300dpi)에 적용',
          youtube: ['dubu', 'afl-tut']
        },
        {
          id: 'pc-12', title: '애니메이션 기초 — Animation Assist', minutes: 45,
          why: '정지 그림 4장을 움직이게 만드는 순간, 굿즈·SNS의 스토리가 달라진다.',
          learn: [
            '작업실 → 캔버스 → 애니메이션 보조(Animation Assist) 켜기',
            '타임라인: 프레임 추가(+)·복제, 프레임 길이(탭 → 시간), 홀드 프레임(그림 유지)',
            '어니언 스킨: 이전·다음 프레임을 반투명으로 표시',
            '재생 설정: 한 번 / 반복 / 왕복(핑퐁), 배경 프레임 고정',
            '내보내기: 공유 → 애니메이션 → GIF / MP4 / PNG 시퀀스, 또는 공유 → 비디오(타임랩스) 30초'
          ],
          keys: [
            { k: '작업실 → 캔버스 → 애니메이션 보조', d: '켜기' }, { k: '타임라인 +', d: '새 프레임' },
            { k: '프레임 탭', d: '시간·홀드 설정' }, { k: '공유 → 애니메이션 → GIF/MP4', d: '내보내기' }
          ],
          example: {
            title: '4프레임 루프',
            spec: '12~15fps · 왕복 또는 반복 · GIF/MP4',
            look: ['타임라인 프레임 4~8개', '어니언 스킨으로 보이는 이전 프레임', '내보내기 형식(GIF)과 루프 설정']
          },
          task: {
            name: '4~8프레임 루프',
            steps: ['애니메이션 보조 켜기', '4~8프레임으로 움직임 그리기(어니언 스킨 사용)', '프레임 시간을 정하고 반복/왕복 설정', 'GIF 또는 MP4 내보내기'],
            deliverable: 'GIF 또는 MP4 1개'
          },
          apply: '같은 캐릭터에 눈 깜빡임 3프레임 추가 — 표정 루프',
          youtube: ['pr-beg-4', 'socon']
        },
        {
          type: 'capstone', id: 'pc-c2', title: '캡스톤 C2 · 캐릭터 일러스트 + 스티커', minutes: 80,
          why: '선화(pc-07) → 채색(pc-08) → 빛(pc-09) → 텍스처(pc-10) → 스티커(pc-11)를 하나로 묶는다.',
          learn: [
            '캐릭터 1점: 선·밑색·음영·빛 레이어 정리',
            '스티커 1종: 흰 외곽선 + 투명 PNG',
            '타임랩스 30초 내보내기',
            '300dpi 인쇄용 PNG 저장'
          ],
          keys: [
            { k: '300dpi 캔버스', d: '인쇄용' }, { k: '레이어 정리', d: '선·밑색·음영·빛' },
            { k: '공유 → 비디오(타임랩스)', d: '30초' }
          ],
          example: {
            title: '캐릭터 일러스트 + 스티커',
            spec: '300dpi 인쇄용 · 캐릭터 1점 · 스티커 PNG 1종 · 타임랩스 30초',
            look: ['레이어 수와 이름', '스티커 외곽선', '타임랩스 길이']
          },
          task: {
            name: '캐릭터 + 스티커 세트 납품',
            steps: ['캐릭터 1점 완성(선·밑색·음영·빛 레이어 정리)', '스티커 PNG 1종(흰 외곽선)', '타임랩스 30초 내보내기', 'PNG 300dpi 저장'],
            deliverable: '캐릭터 PNG + 스티커 PNG + 타임랩스 1개'
          },
          apply: '캐릭터를 4:5·9:16 크롭으로 SNS 카드 2종 제작',
          rubric: ['규격·설정 준수(300dpi)', '레이어 분리·이름 정리', '완성도(빛·색 일관성)', '제출물·메모 기록'],
          youtube: ['afl-faces', 'dubu', 'bardot-tut']
        }
      ]
    },

    {
      id: 's3', level: 3, title: '고급', sub: '심화 · 제작',
      tagline: '브러시 제작·원근·고급 채색·3D·Dreams',
      goal: '브러시를 직접 만들고, 원근·빛·3D로 장면을 통제한다.',
      minutes: 270,
      lessons: [
        {
          id: 'pc-13', title: '브러시 스튜디오 — 나만의 브러시 만들기', minutes: 50,
          why: '브러시를 만들 줄 알면 "이 질감을 어떻게 내지"가 "어떤 설정을 바꾸면 되지"로 바뀐다.',
          learn: [
            '브러시 스튜디오: 브러시 두 번 탭. 왼쪽에 14개 속성 탭(Stroke Path · Shape · Grain · Wet Mix · Color Dynamics · Dynamics · Apple Pencil · Properties · Hold and Drag · Preview 등)',
            'Stroke Path: Spacing(스탬프 간격) · 5.4 Spacing Jitter·Jitter Lateral·Jitter Linear · StreamLine · Taper · Pressure',
            'Shape: 스탬프 모양 · Scatter · Count · Randomized · 5.4 Roundness Vertical/Horizontal Jitter',
            'Grain: 질감(종이·캔버스) · Moving/Texturized · Scale · Depth · Blend Mode',
            'Wet Mix: 수채·오일 번짐 — Dilution · Charge · Attack · Pull',
            'Color Dynamics: 색 변주(Randomized·Secondary Color). Apple Pencil: Pressure·Tilt·Azimuth, 5.4 Pressure Graph',
            '새 브러시: 브러시 라이브러리 우측 상단 + → Create new brush / Create new set / Import from Files(.brush · .brushset · .brushlibrary)'
          ],
          keys: [
            { k: '브러시 두 번 탭', d: 'Brush Studio' }, { k: '+ → Create new brush', d: '새 브러시' },
            { k: 'Stroke Path → Spacing / Jitter', d: '스탬프 간격' }, { k: 'Shape → Grain → Wet Mix', d: '모양·질감·번짐' },
            { k: '5.4 Preview 탭', d: '브러시 미리보기 설정' }
          ],
          example: {
            title: '수채·잉크·스케치 브러시 3종',
            spec: '스트로크 시트 1장 + .brushset 내보내기',
            look: ['세 브러시의 Grain·Wet Mix 차이', 'Spacing 수치와 선 끊김', 'Brush Studio의 Preview 탭']
          },
          task: {
            name: '브러시 3종 제작',
            steps: ['브러시 1종을 새로 만들어 Stroke Path·Shape 조정', 'Grain(또는 Wet Mix) 설정 1종 추가', '수채·잉크·스케치 3종 완성 → 스트로크 시트로 제출', '세트(.brushset)로 묶어 내보내기'],
            deliverable: '스트로크 시트 PNG + .brushset 1개'
          },
          apply: '만든 브러시를 iCloud Drive(Procreate Brushes)에 두고 iPad·다른 기기에서 찾기',
          youtube: ['pro-ch', 'pro-brushes', 'bardot-tut']
        },
        {
          id: 'pc-14', title: '원근·인체·배경 구성', minutes: 45,
          why: '배경은 "그림"이 아니라 "공간"을 먼저 잡는다 — 원근 가이드 1/2/3점으로.',
          learn: [
            '원근 가이드: 1점(복도·기차길) / 2점(거리·건물) / 3점(아래·위에서 본 고층). 소실점 드래그',
            '드로잉 보조 + 가이드 정렬로 선 긋기',
            '인체 비율 스케치(머리 7~8등신), 액션 라인 → 실루엣 → 디테일',
            '배경 레이어 분리: 하늘 · 원경 · 중경 · 근경',
            '구도: 시선 유도(길·빛·인물 시선), 3분할'
          ],
          keys: [
            { k: '작업실 → 캔버스 → 드로잉 가이드 → 원근', d: '1·2·3점' }, { k: '레이어 옵션 → 드로잉 보조', d: '가이드 스냅' },
            { k: '레이어 분리', d: '원경/중경/근경' }
          ],
          example: {
            title: '원근 방·거리 일러스트',
            spec: '2000×2500 · 1점 또는 2점 원근 · 레이어 5개 이상',
            look: ['소실점으로 모이는 선', '원경의 채도·대비 낮춤', '근경의 디테일 밀도']
          },
          task: {
            name: '원근 배경 1점',
            steps: ['1점·2점·3점 중 선택해 원근 가이드 설정', '가이드에 맞춰 공간 구조 스케치', '원경·중경·근경 레이어 분리 채색', '저장'],
            deliverable: '배경 일러스트 PNG 1장'
          },
          apply: '같은 배경에 인물 배치 + 바닥 그림자 추가',
          youtube: ['jj-ch', 'afl-land']
        },
        {
          id: 'pc-15', title: '고급 채색 — 컬러 드로잉·그라디언트 맵', minutes: 45,
          why: '색을 먼저 고르지 말고 밝기(명암)만으로 그린 뒤 마지막에 색을 매핑하면 색이 자연스러워진다.',
          learn: [
            '컬러 드로잉: 무채색(회색)으로 명암 3~5단계 그리기',
            '그라디언트 맵: 명암 값을 색으로 매핑(맨 위 레이어 또는 레이어 복제 후 적용)',
            '색상 균형(Color Balance)·색조·채도·밝기로 보정',
            '색수차(Chromatic Aberration, 5.x): 가장자리 색 분리 — 맛보기',
            '필름 그레인·블룸(5.x)으로 마무리, 팔레트 고정으로 같은 그림 3팔레트 변주'
          ],
          keys: [
            { k: '마술봉 → 그라디언트 맵', d: '밝기 → 색' }, { k: '마술봉 → 색상 균형', d: '보정' },
            { k: '마술봉 → 색조·채도·밝기', d: '세기 조절' }
          ],
          example: {
            title: '무채색 → 컬러 변환',
            spec: '명암 그림 1점 + 그라디언트 맵 프리셋 3종',
            look: ['명암 단계가 뭉개지지 않은 것', '그라디언트 맵 색 정지점 위치', '3가지 팔레트 변주 차이']
          },
          task: {
            name: '명암 → 컬러화',
            steps: ['무채색으로 명암 그림 1점 그리기', '그라디언트 맵으로 컬러화(레이어 복제본)', '같은 그림을 팔레트 3가지로 변주', 'PNG 3장 저장'],
            deliverable: '컬러 변주 PNG 3장'
          },
          apply: '그라디언트 맵 색 정지점을 브랜드 팔레트로 바꿔 시리즈 일관성 확보',
          youtube: ['taty-ch', 'afl-land']
        },
        {
          id: 'pc-16', title: '3D 페인팅과 모델 활용', minutes: 40,
          why: '모델 위에 직접 칠하면 원근·음영을 공짜로 얻는다 — 굿즈 목업·오브 제작에 쓴다.',
          learn: [
            '3D 모델 가져오기: 갤러리 → 가져오기. .usdz · .obj 지원(UV 맵이 있어야 페인팅 가능)',
            '3D 페인팅: 작업실 → 3D → Show 2D Texture(2D 텍스처 맵으로 펼쳐 칠하기) · Paint through Mesh · View in AR',
            'Lighting Studio: 작업실 → 3D → Edit Lighting & Environment — 광원 최대 4개, 환경 11종, 노출 조절',
            '내보내기: 작업실 → 공유 → Share Model(Procreate·USDZ·OBJ) / Share Image(PNG·JPEG·TIFF)',
            '투명 배경 PNG: Environment → Show Environment 끄기'
          ],
          keys: [
            { k: '갤러리 → 가져오기', d: '.usdz / .obj' }, { k: '작업실 → 3D → Show 2D Texture', d: '2D 텍스처 펼쳐 칠하기' },
            { k: '작업실 → 3D → Edit Lighting', d: 'Lighting Studio' }, { k: '공유 → USDZ / OBJ', d: '3D 모델 내보내기' }
          ],
          example: {
            title: '3D 모델 텍스처 페인팅',
            spec: '3D 모델 1개 · 색·패턴 페인팅 · PNG·OBJ 내보내기',
            look: ['3D 레이어 아이콘(큐브)', 'Lighting Studio 환경광·광원 2개', '내보내기 형식(OBJ/USDZ)']
          },
          task: {
            name: '3D 모델 페인팅',
            steps: ['3D 모델 1개 가져오기(.usdz 또는 .obj)', 'Show 2D Texture로 펼쳐 색·패턴 칠하기', 'Lighting Studio에서 광원·환경 조정', 'PNG 스냅샷 + 3D 오브젝트(OBJ/USDZ) 내보내기'],
            deliverable: 'PNG 1장 + 3D 파일 1개'
          },
          apply: '3D 결과 PNG를 포토샵으로 넘겨 합성 소재(목업)로 사용',
          youtube: ['pro-3d', 'pro-ch']
        },
        {
          id: 'pc-17', title: 'Procreate Dreams — 애니메이션 심화 (선택)', minutes: 45,
          why: 'Procreate 안의 애니메이션 보조는 프레임 애니메이션까지. 타임라인·키프레임이 필요하면 Dreams가 다음 단계다.',
          learn: [
            'Procreate Dreams는 별도 앱(유료) — Procreate 파일을 그대로 열 수 있음',
            '타임라인: 트랙·레이어, 프레임 단위 편집, 재생 헤드 드래그(스크럽)',
            '키프레임: 위치·크기·회전·불투명도, Flipbook(그리기) 트랙',
            '오디오 트랙 추가·페이드',
            '내보내기: 9:16(릴스)·16:9, 해상도·프레임 레이트'
          ],
          keys: [
            { k: '타임라인 길게 누르기', d: '키프레임 추가' }, { k: '재생 헤드 드래그', d: '스크럽' },
            { k: '내보내기 → 9:16', d: '릴스 규격' }
          ],
          example: {
            title: '3~5초 모션 루프',
            spec: '3~5초 · 텍스트+이미지 · 키프레임 2개 이상',
            look: ['타임라인 트랙 구조', '키프레임 마름모 배치', '9:16 내보내기 결과']
          },
          task: {
            name: '모션 루프 1점',
            steps: ['Procreate에서 그림·텍스트 준비 후 Dreams로 열기', '3~5초 루프에 키프레임 2개 이상', '오디오 1개(선택)', '9:16 또는 16:9 MP4 내보내기'],
            deliverable: 'MP4 루프 1개(3~5초)'
          },
          apply: '같은 소스를 인스타 릴스 9:16 세이프 영역에 맞춰 재배치',
          youtube: ['pro-ch', 'socon']
        },
        {
          id: 'pc-18', title: '파일 포맷과 내보내기 — PSD·인쇄·타임랩스', minutes: 45,
          why: '마지막에 포맷 하나 잘못 고르면 레이어가 평탄화되거나 인쇄에서 해상도가 깨진다.',
          learn: [
            '공유 → 포맷: Procreate(레이어 유지) · PSD(레이어 유지) · PDF · PNG·JPEG·TIFF(배경 있음/없음)',
            '해상도: 캔버스 dpi(인쇄 300dpi)와 픽셀 크기. CMYK 변환은 Procreate에서 못 하므로 포토샵에서 한다',
            '타임랩스: 공유 → 비디오(타임랩스) → 30초 / 전체. HEVC(H.265)',
            '레이어 정리: 레이어 두 번 탭으로 이름 변경, 잠금(잠금은 레이어 옵션)',
            '파일 앱: On My iPad → Procreate / iCloud Drive → Procreate. 캔버스·타임랩스 용량 확인'
          ],
          keys: [
            { k: '공유 → PSD', d: '레이어 유지' }, { k: '공유 → 비디오(타임랩스)', d: '30초' },
            { k: '공유 → PNG(배경 없음)', d: '투명' }
          ],
          example: {
            title: '같은 그림 4포맷 비교표',
            spec: 'PNG · PSD · 타임랩스(30초) · PDF',
            look: ['PSD를 포토샵에서 열었을 때 레이어 수', '300dpi 인쇄 크기(mm)', '타임랩스 길이 30초']
          },
          task: {
            name: '4포맷 내보내기',
            steps: ['그림 1점을 PNG·PSD·PDF로 각각 내보내기', '타임랩스 30초 내보내기', 'PSD를 포토샵(또는 미리보기)에서 열어 레이어 유지 확인', '300dpi 인쇄 크기(mm) 메모'],
            deliverable: '4포맷 파일 + 인쇄 크기 메모'
          },
          apply: '포토샵에서 PSD를 받아 CMYK·블리드·300dpi 인쇄 마감본(PDF)으로 마무리',
          youtube: ['pro-handbook', 'dubu']
        },
        {
          type: 'capstone', id: 'pc-c3', title: '캡스톤 C3 · 수채/구아슈풍 일러스트 1점', minutes: 90,
          why: '커스텀 브러시(pc-13) → 원근·구도(pc-14) → 컬러 드로잉(pc-15) → 텍스처(pc-10) → 내보내기(pc-18).',
          learn: [
            '커스텀 브러시 1종 사용',
            '레이어 8개 이상 정리',
            '텍스처 오버레이 적용',
            'A4 300dpi(2480×3508px) 캔버스',
            '인쇄용 PNG + PSD 내보내기'
          ],
          keys: [
            { k: 'A4 300dpi', d: '2480×3508px' }, { k: '레이어 8개 이상', d: '정리' },
            { k: '공유 → PSD', d: '레이어 유지' }
          ],
          example: {
            title: '수채/구아슈풍 일러스트',
            spec: '300dpi A4 · 레이어 8개 이상 · 커스텀 브러시 1종',
            look: ['브러시 질감의 일관성', '레이어 8개 이상의 정리 상태', 'A4 300dpi 인쇄 크기']
          },
          task: {
            name: '수채풍 A4 일러스트 납품',
            steps: ['A4 300dpi 캔버스(2480×3508px) 생성', '커스텀 브러시 1종으로 주요 면 그리기', '레이어 8개 이상으로 정리', '텍스처 오버레이 1종 적용', '인쇄용 PNG + PSD 내보내기'],
            deliverable: '300dpi A4 PNG + PSD'
          },
          apply: '결과물을 굿즈 목업(스티커·엽서)에 적용',
          rubric: ['규격·설정 준수(A4 300dpi)', '레이어 분리·이름 정리', '완성도(질감·색 일관성)', '제출물·메모 기록'],
          youtube: ['taty-room', 'jj-canyon', 'bardot-tut']
        }
      ]
    },

    {
      id: 's4', level: 4, title: '프로 실전', sub: '납품 · 실무',
      tagline: '굿즈·의뢰·브랜딩·연동·포트폴리오',
      goal: '굿즈 규격·의뢰 대응·Adobe 연동까지 — 납품 파일을 내 손으로 끝낸다.',
      minutes: 255,
      lessons: [
        {
          id: 'pc-19', title: '굿즈 제작 워크플로 — 스티커·키링·엽서', minutes: 50,
          why: '화면에서 예쁜 그림과 팔리는 굿즈의 차이는 재단 여백·칼선·해상도 세 가지다.',
          learn: [
            '굿즈별 규격: 스티커(칼선 + 2~3mm 여백) · 키링(아크릴 여백·구멍 위치) · 엽서(105×148mm · 300dpi)',
            '300dpi 픽셀 계산: mm × 300 ÷ 25.4. 예: 엽서 105×148mm → 1240×1748px',
            '칼선 레이어: 외곽선을 별도 레이어(밝은 색)로 — 발주 시 칼선은 별도 파일/레이어로 요청',
            '발주 규격 확인(오프린트미 등): 300dpi PNG, CMYK를 요구하면 포토샵에서 변환',
            '목업 이미지에 결과 합성',
            '파일명 규칙: 상품명_규격_300dpi_v01.png'
          ],
          keys: [
            { k: '300dpi 픽셀 = mm × 300 ÷ 25.4', d: '예: 엽서 1240×1748px' }, { k: '칼선 레이어 분리', d: '재단선' },
            { k: '공유 → PNG', d: '300dpi 납품' }
          ],
          example: {
            title: '스티커·키링·엽서 3종',
            spec: '스티커 50×50mm · 키링 60mm · 엽서 105×148mm · 모두 300dpi',
            look: ['여백·칼선 레이어', '300dpi 픽셀 크기', '목업에서의 실제 비율']
          },
          task: {
            name: '굿즈 1종 납품 파일',
            steps: ['굿즈 1종 규격 정하기(예: 스티커 50×50mm · 300dpi)', '캔버스 생성 후 그림 배치(여백 확보)', '칼선·여백 레이어 분리', '300dpi PNG 내보내기 + 목업 1장'],
            deliverable: '납품 PNG + 칼선·여백 레이어가 담긴 원본 + 목업 1장'
          },
          apply: '3종 세트로 묶어 목업 이미지 1장 제작 후 뉴랑마켓 상세로 확장',
          youtube: ['dubu', 'socon']
        },
        {
          id: 'pc-20', title: '의뢰 대응 — 브리프·스케치 컨펌·수정 라운드', minutes: 40,
          why: '의뢰는 그림 실력보다 "컨펌 순서"에서 갈린다 — 러프 3안으로 먼저 멈춰 세운다.',
          learn: [
            '브리프 해석표: 용도 · 규격(mm/px·dpi) · 납기 · 레퍼런스 · 금지 사항 · 예산',
            '러프 스케치 3안: 색 없이 선·구도만 — 컨펌 후 진행',
            '수정 라운드 관리: 1~2라운드 명시, 수정 범위를 문서(메일·메시지)로 남긴다',
            '컨펌 기록: 스크린샷·날짜 저장',
            '시간 견적: 러프 / 완성 / 수정 시간을 분리'
          ],
          keys: [
            { k: '러프 3안 → 컨펌 → 완성', d: '컨펌 순서' }, { k: '수정 2라운드 명시', d: '범위 관리' },
            { k: '견적: 러프·완성·수정 분리', d: '시간' }
          ],
          example: {
            title: '가상 의뢰 1건 흐름',
            spec: '브리프 표 → 러프 3안 → 최종 1안 → 납품',
            look: ['브리프 표의 6항목', '러프 3안의 구도 차이', '수정 기록의 날짜']
          },
          task: {
            name: '가상 의뢰 1건 진행 기록',
            steps: ['가상 의뢰서 1건 작성(용도·규격·납기·레퍼런스)', '러프 3안 스케치', '1안 컨펌 가정 → 최종 1안 완성', '수정 1라운드 반영 후 납품'],
            deliverable: '러프 3안 + 최종 1안 + 진행 기록 메모'
          },
          apply: '시간 추정 메모 템플릿(러프/완성/수정)을 다음 의뢰에 그대로 사용',
          youtube: ['bardot-ch', 'rini']
        },
        {
          id: 'pc-21', title: '시리즈·브랜딩 — 캐릭터 시트·팔레트', minutes: 40,
          why: '한 장이 아니라 시리즈로 보여야 브랜드가 된다 — 시트와 팔레트를 먼저 고정한다.',
          learn: [
            '캐릭터 턴어라운드: 정면·측면·후면 — 비율선(머리·눈·어깨) 맞추기',
            '표정 시트: 기본 3~5종(기쁨·화남·놀람·슬픔·중립)',
            '팔레트 고정: 5색 팔레트를 모든 시리즈에 동일 적용',
            '스타일 가이드 1쪽: 선 굵기·비율·색·금지 예시',
            '시리즈 변주: 계절·의상·소품으로 4종'
          ],
          keys: [
            { k: '턴어라운드', d: '정면·측면·후면' }, { k: '표정 3~5종', d: '시트' },
            { k: '팔레트 5색 고정', d: '스와치' }
          ],
          example: {
            title: '캐릭터 3종 시리즈',
            spec: '캐릭터 1종 시트(정면·측면·표정 3) + 팔레트 5색',
            look: ['턴어라운드 비율선', '표정별 눈·입 변화', '시트 안의 팔레트 스와치']
          },
          task: {
            name: '캐릭터 시트',
            steps: ['캐릭터 1종 정면·측면·후면 그리기', '표정 3종 추가', '팔레트 5색 스와치 정리', '시트 1장 PNG 저장'],
            deliverable: '캐릭터 시트 PNG 1장'
          },
          apply: '같은 캐릭터로 계절별 4종(봄·여름·가을·겨울) 시리즈 제작',
          youtube: ['afl-faces', 'dubu']
        },
        {
          id: 'pc-22', title: 'Procreate↔Adobe 연동 — PSD·벡터 변환', minutes: 40,
          why: 'iPad에서 시작해 포토샵 마감·일러스트레이터 벡터화로 이어가면 인쇄·굿즈 칼선까지 막힘이 없다.',
          learn: [
            'Procreate → PSD: 공유 → PSD(레이어 유지) → 포토샵에서 CMYK·블리드·300dpi 인쇄 마감',
            'PSD 호환 주의: 일부 블렌드·마스크·클리핑은 포토샵에서 다시 확인',
            'Procreate → Illustrator: PNG 내보내기 → 이미지 트레이스(고품질 사진/스케치) → 벡터화 → 패스 정리',
            '벡터화 결과로 굿즈 칼선(재단선) 제작',
            '파일명·버전 규칙(_v01)으로 인계'
          ],
          keys: [
            { k: '공유 → PSD', d: '레이어 유지' }, { k: '일러스트레이터 → 이미지 트레이스', d: '벡터화' },
            { k: 'CMYK 변환은 포토샵에서', d: 'Procreate는 RGB' }
          ],
          example: {
            title: 'iPad 스케치 → 포토샵 인쇄 마감',
            spec: 'Procreate PSD → 포토샵 CMYK PDF 1종 + AI 벡터 1종',
            look: ['PSD 레이어가 포토샵에서 유지되는지', 'CMYK 프로파일 지정', '이미지 트레이스 결과 패스 수']
          },
          task: {
            name: '크로스앱 납품',
            steps: ['Procreate 작업물을 PSD로 내보내기', '포토샵에서 300dpi·CMYK·블리드 인쇄 마감 PDF', '일러스트레이터에서 벡터화(이미지 트레이스) 후 패스 정리', '파일명·버전 정리'],
            deliverable: '인쇄 마감 PDF 1종 + 벡터 .ai 1종'
          },
          apply: '벡터화한 결과를 굿즈 칼선(재단선) 파일로 저장',
          youtube: ['dubu', 'pro-handbook']
        },
        {
          id: 'pc-23', title: '인스타·포트폴리오 운영 — 크롭·타임랩스', minutes: 45,
          why: '작업 과정이 결과물만큼 팔린다 — 타임랩스 15~30초와 캡션이 포트폴리오가 된다.',
          learn: [
            '크롭: 4:5(피드)·9:16(릴스·스토리) 캔버스 복제 후 자유 변형으로 재배치',
            '타임랩스: 공유 → 비디오(타임랩스) → 30초. 세로 9:16 크롭은 편집 앱(캡컷·인스타)에서',
            '릴스: 첫 3초 훅(완성 컷 또는 과정 컷), 자막',
            '캡션: 해시태그보다 "무엇을 어떤 브러시로 어떻게" 1~2줄',
            '캐러셀 4장: 완성 1 + 과정 3컷'
          ],
          keys: [
            { k: '캔버스 복제 → 크롭', d: '4:5 / 9:16' }, { k: '공유 → 비디오(타임랩스)', d: '30초' },
            { k: '릴스 첫 3초', d: '완성 컷 훅' }
          ],
          example: {
            title: '릴스 1개 + 캐러셀 4장',
            spec: '15초 타임랩스 · 9:16 · 캡션 1개',
            look: ['첫 3초 훅', '타임랩스 길이 15~30초', '캡션의 과정 설명']
          },
          task: {
            name: '작업 1건 SNS 세트',
            steps: ['작업 1건을 15초 타임랩스로 정리', '4:5·9:16 크롭 2장', '캡션 1개 작성(무엇·브러시·과정)', '캐러셀 4장 구성'],
            deliverable: '타임랩스 1개 + 크롭 2장 + 캡션 1개'
          },
          apply: '같은 작업을 캐러셀 4장(완성 1 + 과정 3)으로 재구성',
          youtube: ['pro-ch', 'bardot-ch']
        },
        {
          id: 'pc-24', title: '포트폴리오·케이스 스터디', minutes: 40,
          why: '결과물만 나열하면 그림이 보이고, 과정을 쓰면 실력이 보인다.',
          learn: [
            '케이스 스터디 형식: 문제(브리프) → 과정(스케치·브러시·레이어) → 결과 → 배운 점',
            '사용 브러시·팔레트 기록(스크린샷)',
            'Procreate Folio: 작가 포트폴리오 등록(작업·시리즈)',
            'Behance·노트폴리오: 케이스 스터디 게시',
            '결과 지표: 저장·공유·문의'
          ],
          keys: [
            { k: '케이스: 문제 → 과정 → 결과', d: '1페이지' }, { k: 'Folio 등록', d: '포트폴리오' },
            { k: '브러시·팔레트 기록', d: '스크린샷' }
          ],
          example: {
            title: '케이스 스터디 1편',
            spec: '1페이지(문제·과정·결과·배운 점)',
            look: ['브리프 요약 1줄', '과정 컷 3장', '사용 브러시·팔레트']
          },
          task: {
            name: '케이스 스터디 1p',
            steps: ['최근 Procreate 작업 1건 선정', '문제·과정·결과·배운 점 1페이지 작성', '스크린샷 3장 이상 첨부', 'Folio 또는 노트폴리오에 게시'],
            deliverable: '케이스 스터디 1p(PDF 또는 웹 1장)'
          },
          apply: '케이스를 포트폴리오 PDF(베스트 6작)에 편입',
          youtube: ['folio', 'pro-ch']
        },
        {
          type: 'capstone', id: 'pc-c4', title: '캡스톤 C4 · 굿즈 납품 세트', minutes: 90,
          why: '굿즈 3종 납품 파일 + 목업 + 타임랩스 + 케이스 스터디 — 실무 한 묶음.',
          learn: [
            '스티커·키링·엽서 납품 파일(300dpi, 칼선·여백 레이어)',
            '목업 3종',
            '타임랩스 1개(15~30초)',
            '케이스 스터디 1p',
            '납품 ZIP 정리(명명 규칙)'
          ],
          keys: [
            { k: '300dpi · 칼선·여백', d: '납품 파일' }, { k: '명명 규칙', d: '상품명_규격_300dpi_v01' },
            { k: '타임랩스 15~30초', d: '릴스용' }
          ],
          example: {
            title: '굿즈 납품 세트',
            spec: '굿즈 3종 목업 + 인쇄 파일 + 케이스 스터디',
            look: ['3종 목업의 규격 일치', '칼선·여백 레이어', '케이스 스터디 1p']
          },
          task: {
            name: '굿즈 납품 세트 납품',
            steps: ['스티커·키링·엽서 납품 파일 3종(300dpi, 칼선·여백)', '목업 3종', '타임랩스 1개(15~30초)', '케이스 스터디 1p', '납품 ZIP 정리(명명 규칙)'],
            deliverable: '굿즈 납품 세트(파일 3종 + 목업 + 타임랩스 + 케이스)'
          },
          apply: '굿즈 세트를 뉴랑마켓 상품 상세페이지로 확장',
          rubric: ['규격·설정 준수(300dpi·칼선·여백)', '레이어 분리·파일 정리', '완성도(목업·일관성)', '제출물·메모 기록'],
          youtube: ['dubu', 'socon', 'folio']
        }
      ]
    }
  ],

  /* 배지 — 조건은 app.js에서 판정 */
  badges: [
    { id: 'first-canvas',  title: '첫 캔버스',     desc: 'pc-01 완료',           icon: '🎨' },
    { id: 'gesture-8',     title: '제스처 8종',    desc: 'pc-01 과제 완료',      icon: '🖐️' },
    { id: 'color-drop',    title: 'ColorDrop 통과', desc: 'pc-03 완료',          icon: '🪣' },
    { id: 'layer-master',  title: '레이어 정리왕',  desc: 'pc-04 완료',           icon: '🗂️' },
    { id: 'quick-shape',   title: 'QuickShape 통과', desc: 'pc-05 완료',          icon: '🔷' },
    { id: 'anim-loop',     title: '첫 애니메이션',  desc: 'pc-12 완료',           icon: '🎞️' },
    { id: 'brush-maker',   title: '브러시 제작',    desc: 'pc-13 완료',           icon: '🖌️' },
    { id: 'goods-ready',   title: '굿즈 납품',      desc: 'pc-19 완료',           icon: '📦' },
    { id: 'first-capstone', title: '첫 캡스톤',     desc: '캡스톤 C1 완료',       icon: '🏁' },
    { id: 'streak-7',      title: '7세션 연속',     desc: '학습일 7회 연속 완료',  icon: '🔥' }
  ]
};
