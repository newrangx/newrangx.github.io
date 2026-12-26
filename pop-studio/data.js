/* ============================================================
   POP 글씨 스튜디오 — data.js
   출처: 지과장(Gemini) 「연희김치음식백화점 POP 시안」 채팅 13회차 전수 회수
   · 금액·단가 기록은 원본에 0건 → 단가는 전부 빈 칸(사용자 직접 입력)
   ============================================================ */
window.POP_DATA = {
  chatUrl: 'https://gemini.google.com/app/c4be5234035d1998',
  chatLabel: '지과장 원본 채팅방 (Gemini)',

  /* ---------- 제작 단계 ---------- */
  stages: [
    {
      id: 'board9',
      no: '1단계',
      name: '3×3 시안 9안 보드',
      short: '3×3',
      desc: 'A4 가로 한 장을 3행 3열로 나눠 서로 다른 9안을 한 번에 뽑는다.',
      res: '1232×864',
      ask: 'A4 가로 사이즈, POP글씨 스타일로 시안 3x3 만들어'
    },
    {
      id: 'grid4',
      no: '2단계',
      name: '2×2 4장 분리',
      short: '2×2',
      desc: '1단계에서 고른 4안을 2행 2열로 다시 나눠 각각 인쇄용으로 재구성한다.',
      res: '1232×864',
      ask: '왼쪽 상단부터 1~4 이미지 각각 고화질 A4 사이즈로 흰색 배경으로만 이미지 출력해'
    },
    {
      id: 'single',
      no: '3단계',
      name: '단품 A4 가로 고화질 (흰 배경 #FFFFFF)',
      short: '단품',
      desc: '2×2에서 고른 한 칸을 단품 A4 가로 흰 배경으로 확대한다. 실제 인쇄용.',
      res: '1200×896',
      ask: '1행 1열 고화질 이미지 만들어. 배경은 순수 흰색 #FFFFFF, 출력할꺼야'
    }
  ],

  /* ---------- 보조 수식어 칩 ---------- */
  modifiers: [
    '맛있는',
    '매일 신선한',
    '밥도둑!',
    '아삭아삭 맛있는',
    '진하고 고소한',
    '엄마손 맛!',
    '짜지 않고 맛있는',
    '직접 만들어 달지 않고 맛있습니다!'
  ],

  /* ---------- 2D 손그림 삽화 칩 ---------- */
  illustrations: [
    '포기김치',
    '장독대',
    '고추',
    '뚝배기',
    '국자',
    '식혜 그릇',
    '들깨·기름병',
    '전통 주전자'
  ],

  /* ---------- 겹 테두리 색 ---------- */
  ringColors: [
    { id: 'yellow', name: '노랑', hex: '#FFD84D' },
    { id: 'green', name: '연두', hex: '#A6E45A' },
    { id: 'pink', name: '분홍', hex: '#FFB3C7' },
    { id: 'white', name: '흰', hex: '#FFFFFF' }
  ],

  /* ---------- 주조색 팔레트 프리셋 ---------- */
  palettes: [
    { id: 'kimchi', name: '김치 레드', main: '#E2382E', sub: '#FFB300', hi: '#FFE066', ink: '#1C1C1C', desc: '빨강 + 주황·노랑 보조' },
    { id: 'yellow', name: '황금 옐로', main: '#F7B500', sub: '#24316B', hi: '#FFF2A8', ink: '#1C1C1C', desc: '노랑 주조 + 남색·검정 보조' },
    { id: 'green', name: '신선 그린', main: '#5BBE3C', sub: '#F2A900', hi: '#D8F5B8', ink: '#1C1C1C', desc: '연두·초록 + 노랑 보조' },
    { id: 'orange', name: '젓갈 오렌지', main: '#F07818', sub: '#C9332B', hi: '#FFD9A8', ink: '#1C1C1C', desc: '주황 + 빨강·노랑 보조' },
    { id: 'blue', name: '식혜 블루', main: '#2E8FD8', sub: '#F7B500', hi: '#BFE3FA', ink: '#1C1C1C', desc: '파랑 + 노랑 보조' },
    { id: 'brown', name: '들기름 브라운', main: '#8A5A2B', sub: '#E2382E', hi: '#E9CFA8', ink: '#1C1C1C', desc: '갈색·노랑 + 빨강 보조' }
  ],

  /* ---------- 시안 위치 ---------- */
  positions: ['1행 1열', '1행 2열', '1행 3열', '2행 1열', '2행 2열', '2행 3열', '3행 1열', '3행 2열', '3행 3열'],

  /* ---------- 문자열 유형(견적표 기본 행) ---------- */
  quoteDefaults: [
    { item: '연희김치음식백화점', type: '상호 3×3', round: '1~4', status: '시안' },
    { item: '국/찌개', type: '단품 A4', round: '5·6·8', status: '시안' },
    { item: '젓갈', type: '단품 A4', round: '5·6·9', status: '시안' },
    { item: '장아찌', type: '단품 A4', round: '5·6·10·13', status: '시안' },
    { item: '수제식혜', type: '단품 A4', round: '5·6·11', status: '시안' },
    { item: '국내산 100% 들기름', type: '단품 A4', round: '5·12', status: '시안' }
  ],
  quoteTypes: ['상호 3×3', '2×2', '단품 A4'],
  quoteStatuses: ['요청', '시안', '확정', '납품'],

  /* ---------- 13회차 전수 ---------- */
  rounds: [
    {
      id: 'r1', no: 1, kind: '상호', stage: '3×3', phrase: '연희김치음식백화점',
      prompt: '연희김치음식백화점\nA4 가로 사이즈, POP글씨 스타일로 시안 3x3 만들어',
      result: "상호 3×3 시안 9안 보드. A4 가로 한 장을 3행 3열 구역으로 나눠 '연희김치음식백화점' POP 로고 9안을 각각 다른 서체·색·테두리·일러스트로 배치. 김치·배추·장독대·고추·뚝배기·요리사 모자·하트·별 장식, '맛있는'·'손맛'·'전문' 등 작은 수식어·말풍선. 빨강·주황·노랑·초록 원색과 파스텔, 그라데이션·겹 테두리·그림자·하이라이트.",
      res: '1232×864'
    },
    {
      id: 'r2', no: 2, kind: '상호', stage: '단품', phrase: '연희김치음식백화점',
      prompt: '좌측 상단 고화질 이미지 만들어. 출력할꺼야',
      result: "1행 1열 안 고화질 확대(인쇄용). 1줄 '연희김치' 빨간 도톰 둥근 POP 글씨 + 흰/연핑크 하이라이트 + 두꺼운 검은 외곽선 + 노랑·흰 겹 테두리. 2줄 '음식백화점' 밝은 연두 + 검은 외곽선 + 노랑/흰 겹 테두리. 왼쪽 아래 포기김치 캐릭터, 우측 상단 '맛있는' 노란 말풍선, 노랑·주황 반짝이·하트 장식. 배경 미색/옅은 파스텔 노랑.",
      res: '1200×896'
    },
    {
      id: 'r3', no: 3, kind: '상호', stage: '단품', phrase: '연희김치음식백화점',
      prompt: '배경 흰색에 글씨만 있게 해. 흰색 배경에 출력할꺼야',
      result: "회차 2와 같은 구성(빨간 '연희김치' + 연두 '음식백화점' + 김치 캐릭터 + '맛있는' 말풍선)을 순수 흰색 #FFFFFF 배경으로 변경. 종이 질감·그림자 제거, 컷팅·출력용.",
      res: '1200×896'
    },
    {
      id: 'r4', no: 4, kind: '상호', stage: '단품', phrase: '연희김치음식백화점',
      prompt: '우측 상단 고화질 이미지 출력',
      result: "1행 3열 안 확대(흰 배경 인쇄용). '연희김치' 노란색 입체 글씨 + 흰/연한 오렌지 하이라이트 + 검은 외곽선 + 연두·흰 겹 테두리. '음식백화점' 어두운 남색/검정 글씨 + 흰 테두리 + 연두/흰 겹 테두리. 왼쪽 아래 갈색 장독대(옹기 항아리) 캐릭터, 우측 상단 빨간 고추 두 개, 노랑·연두 반짝이.",
      res: '1200×896',
      image: 'assets/sample-round4.webp'
    },
    {
      id: 'r5', no: 5, kind: '품목', stage: '3×3', phrase: '국/찌개 · 젓갈 · 장아찌 · 수제식혜 · 국내산 100% 들기름',
      prompt: '국/찌개, 젓갈, 장아찌, 수제식혜 직접 만들어 달지 않고 맛있습니다, 국내산 100% 들기름 POP글씨로 각각 3x3 시안 만들어',
      result: "품목·문구 3×3 시안 9칸 보드. ①1행1열 국·찌개(다홍, 뚝배기·국자, '매일 신선한') ②1행2열 젓갈(주황, 젓갈 그릇, '밥도둑!' 말풍선) ③1행3열 장아찌(연두·초록, 고추·마늘, '아삭아삭 맛있는') ④2행1열 수제식혜(파랑·노랑, '직접 만들어 달지 않고 맛있습니다!' + 살얼음 식혜 그릇) ⑤2행2열 국내산 100%(빨강) + 들기름(노랑·갈색, 들깨·기름병, '진하고 고소한') ⑥2행3열 국/찌개 다른 스타일(보라·노랑, '엄마손 맛!') ⑦3행1열 '맛있는 젓갈'(빨강·노랑, 매콤 젓갈·고추) ⑧3행2열 장아찌 다른 스타일(갈색·노랑, '짜지 않고 맛있는' + 장독대) ⑨3행3열 '수제 식혜' 다른 스타일(주황·초록, '직접 만들어 달지 않아요!' + 전통 주전자·컵). 전부 두꺼운 검은 외곽선 + 노랑·연두·분홍 겹 테두리 POP 손글씨 + 2D 손그림 일러스트.",
      res: '1232×864'
    },
    {
      id: 'r6', no: 6, kind: '품목', stage: '2×2', phrase: '국/찌개 · 젓갈 · 장아찌 · 수제식혜',
      prompt: '왼쪽 상단부터 1~4 이미지 각각 고화질 A4 사이즈로 흰색 배경으로만 이미지 출력해',
      result: '회차 5의 1~4번(국·찌개 / 젓갈 / 장아찌 / 수제식혜)을 2×2 격자로 4장 분리, 각각 독립 A4 가로 흰 배경 인쇄용으로 재구성. 구분선 없음(컷팅용).',
      res: '1232×864'
    },
    {
      id: 'r7', no: 7, kind: '품목', stage: '단품', phrase: '국/찌개',
      prompt: '왼쪽 상단 1번 이미지 고화질 흰색 배경',
      result: '1번(국·찌개) 단품 재시도 1. (이미지 설명 없음)',
      res: '1232×864'
    },
    {
      id: 'r8', no: 8, kind: '품목', stage: '단품', phrase: '국/찌개',
      prompt: '시안 그대로 만들어. 왼쪽 상단 고화질',
      result: "1행 1열 국·찌개 단품 고화질(흰 배경, 시안 그대로 1:1 확대). 상단 '매일 신선한' 검은 손글씨 캘리그래피 + 노란 반짝이, 중앙 굵은 둥근 POP 글씨 '국·찌개' + 뚝배기·국자 일러스트.",
      res: '1200×896'
    },
    {
      id: 'r9', no: 9, kind: '품목', stage: '단품', phrase: '젓갈',
      prompt: '상단 중간 고화질 출력',
      result: "1행 2열 젓갈 단품 고화질(흰 배경). 우측 상단 '밥도둑!' 말풍선, 중앙 굵은 둥근 주황 POP 글씨 '젓갈' + 젓갈 그릇.",
      res: '1200×896'
    },
    {
      id: 'r10', no: 10, kind: '품목', stage: '단품', phrase: '장아찌',
      prompt: '상단 3번째 고화질 출력',
      result: "1행 3열 장아찌 단품 고화질(흰 배경). 상단 '아삭아삭 맛있는' 검은 손글씨 + 노란 반짝이, 중앙 굵은 POP 글씨 '장아찌' + 절임 고추·마늘.",
      res: '1200×896'
    },
    {
      id: 'r11', no: 11, kind: '품목', stage: '단품', phrase: '수제식혜',
      prompt: '중단 첫번째 고화질 출력',
      result: "2행 1열 수제식혜 단품 고화질(흰 배경). 상단 크게 '수제식혜' 파랑·노랑 조합 입체 POP, 아래 '직접 만들어 달지 않고 맛있습니다!' + 식혜 그릇.",
      res: '1200×896'
    },
    {
      id: 'r12', no: 12, kind: '품목', stage: '단품', phrase: '국내산 100% 들기름',
      prompt: '중간 2번째 고화질 출력',
      result: "2행 2열 국내산 100% 들기름 단품 고화질(흰 배경). 상단 빨간 '국내산 100%', 중앙 굵은 POP '들기름'(노랑·갈색) + 들깨·기름병 일러스트.",
      res: '1200×896'
    },
    {
      id: 'r13', no: 13, kind: '품목', stage: '단품', phrase: '장아찌',
      prompt: '상단 3번째 고화질 출력',
      result: "1행 3열 장아찌 단품 재출력(회차 10과 같은 안). 마지막 응답에는 '다시 실행' 버튼이 붙어 있어 재생성 시도로 보임.",
      res: '1200×896',
      image: 'assets/sample-round13.webp'
    }
  ]
};

/* ============================================================
   v2 추가 (2026-12-26)
   · 스타일 DNA 프리셋 6종(연희김치 확정 1 + 참고용 레시피 5)
   · 비율·배경·소재 아이콘
   · 시장 벤치마킹·추천 패키지·전환 카피 (뮤대리 2026-12-26 실측)
   ============================================================ */
Object.assign(window.POP_DATA, {
  /* ---------- 스타일 DNA 프리셋 ----------
     yeonhui 1종은 실제 샘플 2장(assets/sample-round4·13.webp)에서 확인한 확정 스타일.
     나머지 5종은 실제 샘플 이미지가 없는 '참고용 프롬프트 레시피'다. */
  presets: [
    {
      id: 'yeonhui', no: 1, name: '연희김치 3D 둥근 손글씨 POP', badge: '추천 · 고정',
      confirmed: true,
      refs: [
        { src: 'assets/sample-round4.webp', cap: '4회차 · 연희김치음식백화점 (장독대·고추, 노란 글씨)' },
        { src: 'assets/sample-round13.webp', cap: '13회차 · 아삭아삭 맛있는 장아찌 (연두 글씨)' }
      ],
      dnaShort: '굵은 둥근 매직 펜 · 흰 2중 외곽선 + 두꺼운 입체 그림자 · 광택 하이라이트 점',
      dna: [
        ['펜', '굵은 둥근 매직 펜 붓터치, 도톰하고 둥글둥글한 자형(자·모 크기 변화 큼)'],
        ['외곽선', '흰 2중 외곽선 + 두꺼운 검은색 입체 그림자'],
        ['하이라이트', '광택 하이라이트 점(흰색·연한 색 점과 줄기)'],
        ['배경', '밝은 단색 또는 은은한 배경 (#FFFFFF 누끼 옵션)'],
        ['포인트', '음식·소재 포인트 2D 손그림 일러스트'],
        ['글자', '선명한 한글 정자 — 오탈자 없이 정확하게']
      ],
      palette: { main: '#F7B500', sub: '#3B5B2A', hi: '#FFF2A8', ink: '#1C1C1C', ring: '#A6E45A', bg: '#FFF6DA', badge: '#E2382E' },
      enDna: 'thick round Korean POP hand-lettering drawn with a bold round magic brush pen, white double outline with a thick black 3D drop shadow, glossy white highlight dots, crisp readable Hangul jeongja lettering, bright flat or soft pastel background, small flat 2D hand-drawn food ingredient illustration accents, yellow 4-point sparkles and tiny hearts',
      avoid: 'photorealism, 3D render, paper texture, watermark, extra text, misspelled Hangul, blurry edges'
    },
    {
      id: 'sale', no: 2, name: '특가·할인 마트형', badge: '참고용 레시피',
      confirmed: false, refs: [],
      dnaShort: '노랑·빨강 고대비 · 별·폭발 배지 · 가격 숫자 강조',
      dna: [
        ['펜', '굵고 각진 마트 전단 POP 펜, 숫자는 더 크게'],
        ['외곽선', '흰 테두리 + 빨간색 두꺼운 그림자'],
        ['하이라이트', '노란 줄무늬 강조와 광택 점'],
        ['배경', '밝은 노란 단색 배경'],
        ['포인트', '노란 별·폭발(스파이크) 배지, 가격 강조 리본'],
        ['글자', '선명한 한글 정자 — 오탈자 없이 정확하게']
      ],
      palette: { main: '#E60012', sub: '#1C1C1C', hi: '#FFE600', ink: '#1C1C1C', ring: '#FFD400', bg: '#FFF3A8', badge: '#FF3B00' },
      enDna: 'high-contrast yellow and red Korean mart sale POP lettering, thick blocky sign-painter brush lettering, huge price digits, white outline with heavy red drop shadow, yellow starburst badges and explosion spikes, bright yellow flat background, crisp readable Hangul jeongja, bold promotional energy',
      avoid: 'photorealism, 3D render, watermark, extra text, misspelled Hangul'
    },
    {
      id: 'market', no: 3, name: '반찬·전통시장 정감형', badge: '참고용 레시피',
      confirmed: false, refs: [],
      dnaShort: '따뜻한 주황·초록 · 둥근 붓글씨 · 손맛 강조',
      dna: [
        ['펜', '둥근 캘리그래피 붓글씨, 손맛 나는 획 굵기 변화'],
        ['외곽선', '진한 갈색 얇은 외곽선 + 부드러운 그림자'],
        ['하이라이트', '옅은 크림색 하이라이트'],
        ['배경', '따뜻한 미색·연한 주황 배경'],
        ['포인트', '항아리·반찬 그릇·고추·마늘 손그림'],
        ['글자', '선명한 한글 정자 — 오탈자 없이 정확하게']
      ],
      palette: { main: '#E86A17', sub: '#2F6B2F', hi: '#FFE3B8', ink: '#3B2413', ring: '#F6C26B', bg: '#FFF1DC', badge: '#2F6B2F' },
      enDna: 'warm orange and green Korean traditional market hand-painted POP lettering, round brush calligraphy with friendly hand-made strokes, thin dark brown outline and soft shadow, cream highlights, warm ivory background, small hand-drawn crock jar, side-dish bowl, chili and garlic accents, crisp readable Hangul jeongja, cozy homestyle mood',
      avoid: 'photorealism, 3D render, watermark, extra text, misspelled Hangul'
    },
    {
      id: 'cafe', no: 4, name: '카페·디저트 감성형', badge: '참고용 레시피',
      confirmed: false, refs: [],
      dnaShort: '크림·브라운·코랄 · 부드러운 마카 · 여백 있는 미니멀',
      dna: [
        ['펜', '부드러운 마카펜 손글씨, 둥글고 가벼운 획'],
        ['외곽선', '없거나 얇은 브라운 선 + 아주 옅은 그림자'],
        ['하이라이트', '크림색 작은 광택 점'],
        ['배경', '크림·베이지 단색 배경, 여백 넉넉히'],
        ['포인트', '커피컵·케이크·머그·콩 등 미니 아이콘'],
        ['글자', '선명한 한글 정자 — 오탈자 없이 정확하게']
      ],
      palette: { main: '#C8553D', sub: '#5B3A29', hi: '#FFE9D6', ink: '#3A281E', ring: '#E7C9A9', bg: '#F7EFE6', badge: '#D9886A' },
      enDna: 'soft creamy Korean cafe hand-lettering with a smooth marker pen, gently rounded strokes, cream brown and coral palette, minimal layout with generous whitespace, thin brown outline or no outline, tiny glossy highlight dots, small coffee cup cake and mug icons, cream beige flat background, crisp readable Hangul jeongja, cozy bakery mood',
      avoid: 'photorealism, 3D render, heavy black outline, watermark, extra text, misspelled Hangul'
    },
    {
      id: 'notice', no: 5, name: '안내·공지 깔끔형', badge: '참고용 레시피',
      confirmed: false, refs: [],
      dnaShort: '네이비·민트 · 단정한 굵은 손글씨 · 장식 최소',
      dna: [
        ['펜', '단정하고 굵은 손글씨, 자간 반듯하게 정렬'],
        ['외곽선', '얇은 흰 테두리만, 그림자 최소'],
        ['하이라이트', '거의 없음(민트 포인트 선)'],
        ['배경', '흰색 또는 아주 연한 민트 배경'],
        ['포인트', '화살표·확인 아이콘 등 최소한만'],
        ['글자', '선명한 한글 정자 — 오탈자 없이 정확하게']
      ],
      palette: { main: '#1E3A5F', sub: '#1F8A80', hi: '#CFEFEA', ink: '#172A42', ring: '#BFE3DF', bg: '#FFFFFF', badge: '#1F8A80' },
      enDna: 'clean neat Korean notice hand-lettering, thick uniform strokes neatly aligned, navy and mint palette, very light decoration, thin white outline with minimal shadow, white or pale mint flat background, simple arrow or check icon only, crisp readable Hangul jeongja, clear practical signboard mood',
      avoid: 'photorealism, 3D render, busy decorations, watermark, extra text, misspelled Hangul'
    },
    {
      id: 'event', no: 6, name: '행사·이벤트 팝업형', badge: '참고용 레시피',
      confirmed: false, refs: [],
      dnaShort: '비비드 멀티컬러 · 입체 리본 배너 · 반짝이',
      dna: [
        ['펜', '아주 굵은 팝 손글씨, 글자마다 살짝 기울여 리듬감'],
        ['외곽선', '흰 굵은 테두리 + 보라/핑크 두꺼운 그림자'],
        ['하이라이트', '글로시한 흰 하이라이트 큰 점'],
        ['배경', '비비드 핑크·시안·옐로 그라데이션'],
        ['포인트', '입체 리본 배너, 반짝이·별·컨페티'],
        ['글자', '선명한 한글 정자 — 오탈자 없이 정확하게']
      ],
      palette: { main: '#FF3D9A', sub: '#00C2D1', hi: '#FFF27A', ink: '#2B1B4A', ring: '#FFE14D', bg: '#FBE3FF', badge: '#7B3FF2' },
      enDna: 'vivid multicolor Korean event pop-up POP lettering, very thick playful hand-lettering with slight bounce, white bold outline with purple and pink 3D drop shadow, glossy white highlight dots, pink cyan yellow gradient background, 3D ribbon banner, sparkles stars and confetti, crisp readable Hangul jeongja, festive high-energy mood',
      avoid: 'photorealism, 3D render, watermark, extra text, misspelled Hangul'
    }
  ],

  /* ---------- 비율 ---------- */
  ratios: [
    { id: 'a4l', name: 'A4 가로', sub: '1.414 : 1 · 297×210mm', w: 1400, h: 990, imagen: '4:3', prompt: 'A4 가로(297×210mm, 1.414:1) 인쇄용' },
    { id: 'a4p', name: 'A4 세로', sub: '1 : 1.414 · 210×297mm', w: 990, h: 1400, imagen: '3:4', prompt: 'A4 세로(210×297mm) 인쇄용' },
    { id: 'sq', name: '정사각 1:1', sub: '1080×1080 소셜·스티커', w: 1200, h: 1200, imagen: '1:1', prompt: '정사각 1:1 이미지' },
    { id: 'board9', name: '3×3 9안 보드', sub: 'A4 가로 한 장에 9안', w: 1400, h: 990, imagen: '4:3', prompt: 'A4 가로 한 장에 3행 3열로 나눈 3×3 시안 9안 보드' }
  ],

  /* ---------- 배경 ---------- */
  backgrounds: [
    { id: 'white', name: '흰 배경 누끼', sub: '#FFFFFF · 컷팅·출력용' },
    { id: 'color', name: '컬러 배경', sub: '프리셋 대표 배경색' }
  ],

  /* ---------- 소재 아이콘 칩 (이모지는 간이 미리보기 표시용) ---------- */
  iconChips: [
    { emoji: '🌶️', label: '고추' },
    { emoji: '🥬', label: '포기김치' },
    { emoji: '🏺', label: '장독대' },
    { emoji: '🍲', label: '뚝배기' },
    { emoji: '🥄', label: '국자' },
    { emoji: '🥣', label: '식혜 그릇' },
    { emoji: '🫗', label: '들기름' },
    { emoji: '☕', label: '커피' },
    { emoji: '🍰', label: '케이크' },
    { emoji: '🧁', label: '디저트' },
    { emoji: '⭐', label: '별' },
    { emoji: '🎀', label: '리본' }
  ],

  /* ---------- 시장 벤치마킹 (뮤대리 2026-12-26 실측) ---------- */
  benchmark: {
    author: '뮤대리', checkedOn: '2026-12-26',
    sourceFile: 'downloads/muse_pop_market_1226.md',
    counts: { kmong: 7, idus: 2, soomgo: 2, instagram: 1 },
    smartstoreNote: '네이버 스마트스토어 원문은 검색 결과에서 직접 열리는 상품 URL을 확보하지 못함 → 원문 가격·리뷰는 접속 불가/미확인. 쿠팡·미러 페이지 수치는 스마트스토어 가격으로 쓰지 않음.',
    soomgo: { average: 35000, min: 10000, max: 100000, requests: 4100, experts: 493 },
    bands: [
      { name: '초보·저가 파일형', range: '5,000~15,000원', note: '시안 1개, 빠른 납기, 리뷰 적음, 원본 미제공이 많음' },
      { name: '중급 실무형', range: '30,000~60,000원', note: 'A4/A3 인쇄용 파일, 수정 2~3회, 업종 맞춤' },
      { name: '프리미엄·세트형', range: '80,000~120,000원 이상', note: '메뉴판·POP·배너·SNS 세트, 원본 파일, 카피 기획 포함' }
    ],
    entries: [
      { seller: '윤꽁zydn1014', product: '이름pop·글씨pop', platform: '크몽', price: '5,000원', options: '한 글자 5,000원, 3글자 14,000원, 5글자 이상 50,000원. JPG·PNG·AI, 원본·상업 이용 옵션, 수정 1회, 추가 수정 1,000원', stats: '만족도 100%, 거래 1건, 리뷰 0건', url: 'https://kmong.com/gig/746673' },
      { seller: '밤비자까', product: '매장 홍보용 POP 디자인', platform: '크몽', price: '5,000원', options: 'POP 1종, 시안 1개, 간단 수정 3회, 1~2일, PNG·JPG, 요청 시 PDF. 인쇄·배송 없음, 원본 미제공', stats: '거래 1건, 리뷰 0건', url: 'https://kmong.com/gig/825972' },
      { seller: '시아에셋', product: '음식점 메뉴판 카페 알림판 POP 디자인', platform: '크몽', price: '30,000원', options: 'A4 단면 30,000원, 양면 또는 단면 2종 39,000원, 메뉴판+POP+SNS 55,000원. 300dpi PDF·PNG, 급행 +10,000원', stats: '미확인', url: 'https://kmong.com/gig/934224' },
      { seller: '식당 카페', product: '메뉴판 디자인 제작 POP 배너 인쇄용', platform: '크몽', price: '30,000원', options: 'A4/A3 단면 30,000원, 메뉴판+POP/SNS 60,000원, 배너 포함 세트 120,000원. 프리미엄 PPTX 원본 포함', stats: '미확인', url: 'https://kmong.com/gig/935327' },
      { seller: '세연디자인', product: '매장 휴무표 메뉴판 POP 리뷰QR 디자인', platform: '크몽', price: '30,000원', options: '공지 1장 30,000원, A4~A3 메뉴판/POP 60,000원, 3종 세트 100,000원. 시안 1~2개, 수정 2~3회', stats: '미확인', url: 'https://kmong.com/gig/852760' },
      { seller: '라운더스', product: '식당 카페 메뉴판 디자인 A4 인쇄용 가격표 제작', platform: '크몽', price: '15,000원', options: 'A4 단면 15,000원, 양면+POP 30,000원, 3종 55,000원. PDF·JPG, 인쇄·코팅 없음', stats: '미확인', url: 'https://kmong.com/gig/901714' },
      { seller: '안티포즈', product: '카페 식당 메뉴판 포스터 디자인', platform: '크몽', price: '30,000원', options: '텍스트형 30,000원, 이미지형 50,000원, 디테일형 80,000원. 수정 2회, 추가 수정 5,000원, 추가 시안 50,000원', stats: '미확인', url: 'https://kmong.com/gig/760801' },
      { seller: '예쁜손글씨 팝핀피오피', product: '손글씨 쇼카드 주문제작', platform: '아이디어스', price: '3,500원', options: '약 7×10cm 쇼카드, 코팅 배송, 색상 조합 2종. 글자 수 많으면 제작 어려움', stats: '4.9점, 리뷰 18건', url: 'https://www.idus.com/v2/product/c75af1b8-c236-475a-9824-6e74b3c449bc' },
      { seller: '앙키디자인', product: '눈에 띄는 입체 POP 가격표 코팅', platform: '아이디어스', price: '13,000원', options: '맞춤 제작, 코팅. 전통시장·반찬가게·김치가게·카페·식당 추천 문구', stats: '미확인', url: 'https://www.idus.com/v2/product/c4dd7764-1011-4f10-864a-efdd43863185' },
      { seller: 'POP예쁜글씨 제작 가격 정보', product: '숨고 가격 정보', platform: '숨고', price: '평균 35,000원', options: '최저 10,000원, 최고 100,000원. 사이즈가 클수록 가격 상승. 누적 견적요청 4,100건, 활동고수 493명', stats: '플랫폼 집계', url: 'https://soomgo.com/prices/POP예쁜글씨-제작' },
      { seller: '예쁜글씨POP 한혜선', product: '업종별 POP 주문제작', platform: '숨고', price: '13,000원', options: '선거포스터·응원도구·행사용품. 기간 2일 표기', stats: '미확인', url: 'https://soomgo.com/portfolio/detail/69083f99bc65844bee978fa0' },
      { seller: '햇살POP예쁜글씨', product: 'POP 수업·시연작 게시물', platform: '인스타그램', price: '미확인', options: 'POP 수업·시연작 게시물. 판매 방식은 게시물만으로 미확인', stats: '팔로워 3.9K 표기, 좋아요 40, 댓글 2', url: 'https://www.instagram.com/p/DazkhAzSZ5q/' }
    ],
    packages: [
      { id: 'basic', name: '베이직', price: 29000, recommended: false,
        includes: ['POP 1종', '시안 3안', '수정 2회', 'PNG·PDF', 'A4 가로'],
        memo: '시안 3안 · 수정 2회 · PNG·PDF · A4 가로',
        rowItem: '베이직 패키지 · POP 1종', rowType: '단품 A4' },
      { id: 'standard', name: '스탠다드', price: 69000, recommended: true,
        includes: ['상호 1종+품목 5종 또는 POP 6종', '3×3 9안 보드', '수정 3회', 'PNG·PDF', '출력 가이드'],
        memo: '3×3 9안 보드 · 수정 3회 · PNG·PDF · 출력 가이드',
        rowItem: '스탠다드 패키지 · 상호 1종+품목 5종 (POP 6종)', rowType: '단품 A4' },
      { id: 'premium', name: '프리미엄', price: 120000, recommended: false,
        includes: ['POP 6종+메뉴판 또는 안내문 1종', '시안 9안', '수정 5회', '원본 파일 협의', '급행 우선', '인쇄 사양 상담'],
        memo: '시안 9안 · 수정 5회 · 원본 파일 협의 · 급행 우선 · 인쇄 사양 상담',
        rowItem: '프리미엄 패키지 · POP 6종+메뉴판/안내문 1종', rowType: '단품 A4' }
    ],
    packageNote: '실물 인쇄·코팅·배송은 별도 견적. 원가와 배송비가 확인되지 않아 미확인. 추천은 스탠다드 69,000원(중가 밴드).',
    simulation: [
      { name: '저가', price: 30000, basis: '밤비자까 1종 5,000원 × 6종. 단, 시안 선택권과 검수는 약함.', url: 'https://kmong.com/gig/825972' },
      { name: '중가', price: 69000, basis: '라운더스 양면+POP 30,000원과 시아에셋 2종 39,000원 기준 6종 세트 할인 추정.', url: 'https://kmong.com/gig/901714' },
      { name: '고가', price: 120000, basis: '메뉴판·POP·배너 세트 120,000원, 세연디자인 3종 100,000원 프리미엄 밴드.', url: 'https://kmong.com/gig/935327' }
    ],

    /* ---------- 지과장 2026-12-26 교차 비교 (재능넷·진POP·POPO·글씨파는남자·숨고·비즈하우스 실측 12건) ---------- */
    cross: {
      checkedOn: '2026-12-26',
      jiSourceFile: 'downloads/지과장_2026-12-26_POP글씨_판매상품_단가·상세페이지_벤치마킹.md',
      museSourceFile: 'downloads/muse_pop_market_1226.md',
      stats: [
        { k: '지과장 실측', v: '12건', s: '재능넷 4 · 진POP 3 · POPO 2 · 글씨파는남자 1 · 숨고 1 · 비즈하우스 1' },
        { k: '뮤대리 실측', v: '12건', s: '크몽 7 · 아이디어스 2 · 숨고 2 · 인스타그램 1' },
        { k: '실측 합산', v: '24건', s: '지과장 12 + 뮤대리 12 · 겹치는 플랫폼 숨고(지 1 · 뮤 2)' },
        { k: '스마트스토어 원문', v: '미확인', s: '지과장·뮤대리 둘 다 접속 불가 · 원문 URL 미확보', unknown: true },
        { k: '수수료 최고', v: '크몽 21.67%', s: '10만원 판매 시 실수령 약 78,330원 (지과장 정리)' }
      ],
      note: '2026-12-26 같은 날 따로 실측한 두 벤치마킹을 교차 비교한 표다. 지과장은 자사몰·재능넷·숨고·비즈하우스 12건과 6종 세트 3안(저 49,000 / 중 89,000 추천 / 고 159,000원), 플랫폼 수수료율을 정리했고, 뮤대리안은 크몽·아이디어스·숨고·인스타 12건과 추천 3단(29,000 / 69,000 추천 / 120,000원)을 정리했다. 두 추천안과 모든 패키지를 견적표에 원클릭으로 불러올 수 있다.',
      compare: [
        { tier: '저가 (6종 세트)', muse: '30,000원', museBasis: '밤비자까 1종 5,000원 × 6종 (시안 선택권·검수는 약함)', ji: '49,000원 · 장당 약 8,160원', jiBasis: '진POP 정육점 POP A4 8,000 × 6 = 48,000 / POPO 7,000~9,000 × 6 = 42,000~54,000' },
        { tier: '중가 · 추천 (6종 세트)', muse: '69,000원 ★뮤대리 추천', museBasis: '라운더스 30,000원 · 시아에셋 39,000원 기준 6종 세트 할인 추정', ji: '89,000원 ★지과장 추천 · 장당 약 14,830원', jiBasis: '진POP 업종별 맞춤 A4 15,000 × 6 = 90,000 / 숨고 평균 35,000 대비 세트 할인' },
        { tier: '고가 (6종+)', muse: '120,000원', museBasis: '메뉴판·POP·배너 세트 120,000 / 세연디자인 3종 100,000 프리미엄 밴드', ji: '159,000원 · 장당 약 26,500원', jiBasis: '글씨파는남자 수작업 A4 30,000 × 6 = 180,000 / 재능넷 TOP캘리 상호 4자+저작권 80,000' },
        { tier: '단품 베이직', muse: '29,000원 (POP 1종)', museBasis: '시안 3안 · 수정 2회 · PNG·PDF · A4 가로', ji: '19,000원 (A4 1종)', jiBasis: '시안 3안 / 수정 1회 / 1~2일 / PDF+PNG' },
        { tier: '프리미엄', muse: '120,000원', museBasis: 'POP 6종+메뉴판·안내문 1종 · 시안 9안 · 수정 5회 · 원본 협의 · 급행 우선', ji: '149,000원', jiBasis: '상호 1 + 품목 9종(10종) + 투명 PNG · 9안 · 수정 3회 · 24시간 우선' }
      ],
      compareNote: '뮤대리 추천 69,000원(크몽·아이디어스 중가 밴드) vs 지과장 추천 89,000원(진POP 맞춤 15,000원 × 6 기준). 어느 쪽이든 실물 인쇄·코팅·배송은 별도이며, 최종 판매가는 한성 님이 정한다(대시보드는 가격을 정하지 않음).',
      jiPackages: [
        { id: 'ji-basic', name: '지과장안 · 베이직 (1종)', price: 19000, recommended: false,
          includes: ['A4 가로 POP 1종', '시안 3안', '수정 1회', '1~2일', 'PDF + PNG'],
          memo: '지과장안 · 시안 3안 · 수정 1회 · 1~2일 · PDF+PNG',
          rowItem: 'POP 베이직 (지과장안) · A4 1종', rowType: '단품 A4' },
        { id: 'ji-standard', name: '지과장안 · 스탠다드 (6종)', price: 89000, recommended: true,
          includes: ['상호 1 + 품목 5종 (총 6종)', '9안 시안 선택 (상호 기준)', '수정 2회', '2~3일', 'PDF + PNG · 상업적 이용 포함', '출력·코팅 가이드 PDF'],
          memo: '지과장안 · 9안 · 수정 2회 · 2~3일 · 상업적 이용 포함 · 가이드 PDF',
          rowItem: 'POP 스탠다드 6종 세트 (지과장안) · 상호 1 + 품목 5', rowType: '세트 6종' },
        { id: 'ji-premium', name: '지과장안 · 프리미엄 (10종+투명 PNG)', price: 149000, recommended: false,
          includes: ['상호 1 + 품목 9종 (총 10종)', '9안 시안 선택', '수정 3회', '24시간 우선 납품', 'PDF + PNG + 투명 PNG'],
          memo: '지과장안 · 10종 · 9안 · 수정 3회 · 24시간 우선 · 투명 PNG',
          rowItem: 'POP 프리미엄 10종+투명 PNG (지과장안) · 상호 1 + 품목 9', rowType: '세트 10종' }
      ],
      jiPackageNote: '지과장안 공통: A4 가로 297×210mm 300dpi 인쇄용 PDF + 고화질 PNG(흰 배경 #FFFFFF) · 매장 상업적 이용권 포함 · 출력·코팅 가이드 PDF. 추가 옵션: 품목 1종 추가 +15,000원 / 당일 급행 +20,000원 / A3 리사이징 +5,000원(장당).',
      jiSimulation: [
        { name: '저가안', price: 49000, per: '장당 약 8,160원', basis: '진POP 정육점 POP A4 8,000 × 6 = 48,000 · POPO 7,000~9,000 × 6', url: 'https://jinpop.com/Butcher/?idx=442' },
        { name: '중가안 (추천)', price: 89000, per: '장당 약 14,830원', basis: '진POP 업종별 맞춤 A4 15,000 × 6 = 90,000 · 숨고 평균 35,000 대비 세트 할인', url: 'https://jinpop.com/212/?bmode=view&idx=177050509' },
        { name: '고가안', price: 159000, per: '장당 약 26,500원', basis: '글씨파는남자 수작업 A4 30,000 × 6 = 180,000 · 재능넷 TOP캘리 상호 4자+저작권 80,000', url: 'https://www.glpanam.com/821/?idx=381' }
      ],
      jiEntries: [
        { seller: '글씨파는남자', product: '손글씨POP주문제작', platform: '자사몰 (아임웹)', price: '30,000원 (A4 기준)', options: '실물 수작업(물감)+코팅 무료. A5 20,000~ / A4 30,000~ / 8절 40,000~ / A3 50,000~ / 4절 60,000~ / 2절 70,000~ / A1 150,000~. 시안: 수작업 미제공(출력POP은 시안 제공·수정 2회). 배송비 3,500원(15만원↑ 무료) / 3~14일', stats: '미확인 · 리뷰 0건', url: 'https://www.glpanam.com/821/?idx=381' },
        { seller: '진POP', product: '음식메뉴가격표 pop 12', platform: '진POP (아임웹)', price: '15,000원 (A4 기준)', options: '실물 출력POP(종이+양면코팅). A4 15,000 / 8절 20,000. 원본파일(PSD/AI) 미제공 · 저작권 진POP 귀속. 배송비 4,000원(10만원↑ 무료)', stats: '미확인 · 리뷰 2건', url: 'https://jinpop.com/food/?idx=465' },
        { seller: '진POP', product: '정육점pop제작 한우가격표', platform: '진POP (아임웹)', price: '8,000원 (A4 기준)', options: '실물 출력POP(종이+양면코팅, 샘플 기반). A4 8,000 / 8절 12,000 / 4절 16,000. 1·3번 문구 무료 변경 / 2번 상품명 변경 +2,000. 원본 미제공. 배송비 4,000원(10만원↑ 무료)', stats: '미확인 · 리뷰 0건', url: 'https://jinpop.com/Butcher/?idx=442' },
        { seller: '진POP', product: '업종별 POP 가격안내 (셀프디자인 출력만)', platform: '진POP (아임웹)', price: '7,000원 (A4 출력만)', options: '고객 파일 출력·코팅·재단 포함. A4 7,000 / 8절·A3 10,000 / 4절 15,000 / A2 16,000 / 2절 25,000 / 60×90cm 30,000. 단순 색상 변경 +3,000 / 문구·이름 변경 +5,000', stats: '미확인', url: 'https://jinpop.com/212/?bmode=view&idx=177050509' },
        { seller: 'POPO (팬+걸)', product: '피오피 제작의뢰', platform: '자사몰 (pop1004)', price: '7,000원 (A4 이하)', options: '실물 출력POP. A4 이하(20자 이하) 7,000 / 20자 이상 +2,000. 8절 +3,000 / 4절 +5,000 / 2절 +16,000 / 전지 +38,000. 코팅·우드락·그림·LED 별도 옵션. 배송비 3,500원(8만원↑ 무료)', stats: '5.0 · 리뷰 1건', url: 'https://pop1004.net/product/%ED%94%BC%EC%98%A4%ED%94%BC-%EC%A0%9C%EC%9E%91%EC%9D%98%EB%A2%B0/29123/' },
        { seller: 'POPO (팬+걸)', product: '가격표 pop', platform: '자사몰 (pop1004)', price: '7,000원 (A4 이하)', options: '실물 출력POP(문구 100자 입력형). 사이즈·글자수 추가금 체계는 피오피 제작의뢰와 동일. 배송비 3,500원(8만원↑ 무료)', stats: '미확인 · 리뷰 0건', url: 'https://pop1004.net/product/%EA%B0%80%EA%B2%A9%ED%91%9C-pop/30435/' },
        { seller: 'wls5253', product: '각종 매장 예쁜글씨 POP를 컴퓨터로 깔끔하게 제작해드립니다', platform: '재능넷', price: '5,000원 (JPG, 5자)', options: '디지털 파일(고화질 JPG) 납품형, 기본 5자·추가 협의. 실물 옵션: A3 5장 인쇄 +10,000 / A3 5장 인쇄+단면코팅 +20,000(스노우지·아트지 250g, 택배 착불). 작업일 2일. 시안·수정 횟수 미확인', stats: '만족도 100% · 리뷰 1건', url: 'https://www.jaenung.net/view/3132' },
        { seller: 'TOP캘리', product: '전문작가가 캘리그라피를 써 드립니다', platform: '재능넷', price: '10,000원 (글자당)', options: '디지털 파일 납품형(상업용 한글 1자당 10,000원). 저작권 양도+원본 AI +30,000(상업용 필수) / 낙관 +10,000 / 간단 그림 +20,000~30,000 / 급행(당일·익일) +20,000. 기본 2~3일. 시안 3~5안 · 획·크기 등 수정 무제한(변심 재작업 별도)', stats: '만족도 99% · 리뷰 387건', url: 'https://www.jaenung.net/view/1816' },
        { seller: '반디글씨', product: '추가비용 없이 전문작가가 감각적인 상업용 캘리그라피 제작', platform: '재능넷', price: '10,000원 (글자당)', options: '디지털 파일 납품형(상업용 한글 1자당 +10,000원). 저작권 인계(상업용) +30,000 / 빠른작업 +20,000 / 간단 꾸밈그림 +30,000 / 고급그림 +100,000. 작업일 3일 · 시안 다수 제공', stats: '만족도 100% · 리뷰 64건', url: 'https://www.jaenung.net/view/17831' },
        { seller: '호량캘리', product: '깔끔하고 잘 읽히는 글씨 써 드립니다', platform: '재능넷', price: '8,000원 (개인 1자)', options: '디지털 파일 납품형(개인 1자 8,000원~ / 상업 1자 10,000원~). 저작권 양도+원본 AI +25,000 / 간단 그림 +20,000 / 빠른제작 +30,000. 시안: 개인 2개·상업 3개. 수정 2회 이상 추가금. 작업일 3일', stats: '만족도 100% · 리뷰 6건', url: 'https://www.jaenung.net/view/22495' },
        { seller: '숨고', product: 'POP예쁜글씨 제작 (공식 견적 + 지아누리 고수)', platform: '숨고', price: '평균 35,000원 (건당)', options: '숨고 공식: 최저 10,000 ~ 최고 100,000(평균 35,000). 지아누리 고수: 1시간~당일(간단) / 3~5일(디자인·제작), 선불·환불 불가', stats: '누적 요청 4,094건 · 고수 492명', url: 'https://soomgo.com/prices/POP%EC%98%88%EC%81%9C%EA%B8%80%EC%94%A8-%EC%A0%9C%EC%9E%91' },
        { seller: '비즈하우스', product: '자유형 POP 제작 (폼보드·포맥스)', platform: '인쇄 플랫폼', price: '26,430원 (A2 양면 기준)', options: '셀프디자인 실물 출력형(무료 템플릿 편집). A2 양면+폼보드 5T+무광코팅+타공+양면테이프 26,430원(쿠폰가 25,430원). 사이즈 A5~A2·직접입력 / 포맥스 3T 선택 / 10만원↑ 무료배송', stats: '미확인 · 리뷰 0건', url: 'https://www.bizhows.com/ko/v/option?mock=4000_200_4017_900' }
      ],
      fees: [
        { platform: '크몽', fee: '70만원 이하 16.4% (구간별 9.4%·4.4%)', pg: '3.3%', vat: '수수료의 10% 별도 — 합계 21.67%', net: '약 78,330원', note: '구매자도 별도 구매 수수료 4.5% 부담' },
        { platform: '네이버 스마트스토어', fee: '검색유입 3% / 내 링크·광고 1%', pg: '1.947~3.630% (등급별)', vat: '부가세 포함 요율', net: '약 93,370 ~ 97,053원', note: '디지털 파일은 배송없음 등록 가능' },
        { platform: '아이디어스', fee: '15% 이하 (작가 회원제 기준)', pg: '별도 (국내 미공개 / 글로벌 5%)', vat: '수수료의 10% 별도', net: '약 80,000~83,500원 (추정)', note: '전 작품 무료배송 정책 유의' },
        { platform: '숨고', fee: '거래 수수료 0% (견적 발송 시 숨고캐시 선차감)', pg: '숨고페이 결제 시 3.5% (구매자/협의)', vat: '캐시 충전 시 VAT 포함', net: '변동 (견적 전환율에 따라 상이)', note: '1:1 채팅 견적형, 단가 협상 유리' }
      ],
      feeNote: '10만원 판매 시 실수령액은 지과장이 2026-12-26 기준 공식·최신 자료로 정리한 추정치다 — 실제 정산은 등급·시점에 따라 달라질 수 있다.',
      access: [
        ['크몽', '지과장 접속 불가/미확인(검색 색인·직접 열람 차단) ↔ 뮤대리 실측 7건 URL 확보'],
        ['네이버 스마트스토어', '지과장·뮤대리 둘 다 접속 불가/미확인(봇 차단·동적 렌더링) — 원문 URL 미확보'],
        ['아이디어스', '지과장 접속 불가/미확인(동적 페이지) ↔ 뮤대리 실측 2건 URL 확보'],
        ['숨고', '양쪽 다 실측 — 공식 평균 35,000원(1만~10만) 동일. 누적 요청 4,094건·고수 492명(지과장) vs 4,100건·493명(뮤대리) — 집계 시점 차이']
      ],
      accessNote: '접속 상태는 2026-12-26 기준. 차단된 플랫폼은 한쪽 실측으로만 채워져 있어 두 실측을 합산(24건, 겹치는 숨고는 1곳으로 표기)해도 스마트스토어는 미확인으로 남는다.',
      wireframe: [
        ['1. 히어로 배너 (상단 훅)', '태그: 15년 차 디자이너 검수 | A4 가로 출력 최적화 | 상업적 이용 포함 / 헤드라인: 출력해서 코팅만 하세요. 멀리서도 1초 만에 읽히는 매장 POP 손글씨 / 서브: 식당·반찬가게·김치가게·카페·학원 전용 · 흰 배경(#FFFFFF) 고화질 PDF·PNG / 비주얼: 연희김치음식백화점 상호 + 6종 출력·코팅 연출컷'],
        ['2. 문제 제기 & 해결책', '이런 매장 사장님께 맞습니다 — 수작업 POP 장당 3~5만원 부담 / 무료 폰트 출력은 밋밋 / 시안 못 보고 결제 불안 → 디지털 파일 납품으로 배송비·인쇄 마진 제거, 15년 차 디자이너 레이아웃·가독성 검수는 유지'],
        ['3. 핵심 차별 포인트 3', 'POINT 01 3×3 9안(시안) 중 직접 선택(스탠다드 이상) / POINT 02 흰 배경 #FFFFFF 300dpi 출력·컷팅 최적화 / POINT 03 식당·반찬가게 실전 가독성 기준 설계'],
        ['4. 패키지·가격 비교표', '베이직 19,000(1종 · 시안 3안 · 수정 1회 · 1~2일 · PDF+PNG) / 스탠다드 89,000 ★인기(상호 1+품목 5종 · 9안 · 수정 2회 · 2~3일) / 프리미엄 149,000(10종+투명 PNG · 9안 · 수정 3회 · 24시간 우선) · 모든 패키지 상업적 이용 포함·출력 가이드 PDF'],
        ['5. 진행 절차 & 주문 양식', '문의·결제 → 9안 시안 발송 → 선택·수정 → 최종 고화질 파일 납품. 주문 양식 4항목: 업종·상호 / 품목 문구 / 원하는 분위기 / 부착 위치'],
        ['6. FAQ 및 환불·저작권', '실물 인쇄 배송 없음(디지털 파일 PDF·PNG) / 상업적 이용 추가금 없음 — 미선택 시안 무단 사용·제3자 재판매 불가 / 환불: 착수 전 100% · 시안 발송 후 작업비 50% 공제 · 최종 납품 후 불가']
      ]
    },
    unconfirmed: [
      '네이버 스마트스토어 원문 상품 가격·리뷰: 지과장·뮤대리 둘 다 접속 불가/미확인',
      '인스타그램·스레드 판매 계정의 실제 판매가와 주문 방식: 게시물만으로 미확인',
      '실물 인쇄·코팅 원가와 배송비: 미확인',
      '뉴랑 디자인 POP 상품의 실제 전환율과 리뷰: 아직 없음',
      '지과장 수수료율·10만원 판매 실수령액: 2026-12-26 정리 기준 추정치 — 등급·시점에 따라 변동',
      '지과장 실측은 크몽·아이디어스·스마트스토어 접속 불가 → 뮤대리 실측으로 보완, 스마트스토어는 미확인 유지'
    ],
    copy: {
      titles: [
        '식당·반찬가게 A4 POP 글씨 제작, 출력용 파일로 드립니다',
        '김치가게·반찬가게 품목 POP 6종 세트 제작',
        '매장 가격표·메뉴 POP 손글씨, 9안 보고 고르세요',
        'A4 가로 흰 배경 POP 글씨, 컷팅·출력까지 생각해 만듭니다',
        '카페·학원·매장 안내 POP 제작, 문구만 보내 주세요'
      ],
      hooks: [
        '품목은 많은데 가격표가 제각각이면, 손님 눈이 먼저 피곤해집니다.',
        '문구만 보내 주세요. A4 가로 출력용 POP로 정리해 드립니다.',
        '시안 9개를 보고 고르고, 최종 파일은 인쇄소에 바로 넘길 수 있게 드립니다.'
      ],
      points: [
        '3×3 9안 선택권: 한 장만 받고 끝내지 않고 방향을 비교해 고른다.',
        '흰 배경 컷팅·출력 최적화: A4 가로, #FFFFFF, 종이 질감·그림자 제거로 출력과 컷팅이 쉽다.',
        '식당·반찬가게 실전 맞춤: 상호와 품목 문구를 한 세트로 맞춰 매장 안에서 톤이 흔들리지 않는다.'
      ],
      aiNote: '시안 탐색에는 AI 이미지 생성을 활용하고, 최종 문구·오탈자·크기·출력 규격은 디자이너가 직접 검수합니다. 실제 음식 사진이 아닌 그림 요소는 매장 홍보용 일러스트로 사용하며, 인쇄 전 최종 확인을 거칩니다.',
      faq: [
        ['인쇄까지 해 주나요?', '기본 상품은 출력용 파일 납품입니다. 인쇄·코팅·배송은 수량과 규격을 확인한 뒤 별도 견적으로 안내합니다.'],
        ['문구만 보내면 되나요?', '상호, 품목명, 가격, 원하는 분위기, 출력 크기를 보내 주세요. 참고 이미지가 있으면 함께 보내 주세요.'],
        ['수정은 몇 번 가능한가요?', '패키지별 수정 횟수 안에서 문구·색상·배치를 고칠 수 있습니다. 전체 방향을 바꾸는 재작업은 추가 견적이 필요합니다.'],
        ['상업적으로 써도 되나요?', '구매한 매장의 홍보 목적으로 사용할 수 있습니다. 디자인 자체를 재판매하거나 템플릿으로 재배포하는 것은 불가합니다.'],
        ['파일은 무엇으로 받나요?', 'PNG와 PDF를 기본으로 드립니다. 원본 파일은 프리미엄 또는 별도 옵션으로 협의합니다.']
      ],
      praiseKeywords: ['가격 대비 품질', '손님 반응', '재주문 의사'],
      praiseReview: '가게 분위기를 화사하게 바꿔보고 싶어서 새로 맡긴 곳인데 저렴한 가격에 엄청난 퀄리티를 보여주셔서 깜짝 놀랐어요! 손님들도 너무 이쁘다고 만족하시고, 가게에 귀여운 마스코트까지! 진짜 만족합니다. 메뉴판 바꿀 때도 여기에 맡겨야겠어요.',
      complaintNote: '직접 확인한 불만 리뷰 원문은 부족해 미확인. 상세페이지 FAQ에서 반복되는 인쇄 포함 여부·수정 범위·오탈자·색감 차이는 리뷰 불만이 아니라 구매 전 불안 요소로, 판매자가 미리 방어하는 항목이다.'
    }
  }
});
