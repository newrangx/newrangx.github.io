/* 포토샵 학습실 — 커리큘럼 데이터 (2026-12-21)
   출처: 피클 시장조사·설계서 「디자인 툴 3종 학습 사이트」 중 Photoshop 파트.
   유튜브·공식 링크는 2026-12-20~21 조사 기준. 링크가 깨지면 채널명 검색 링크로 대체한다. */
window.PSLAB = {
  tool: {
    id: 'photoshop', ko: '포토샵 학습실', en: 'Photoshop Lab', point: '#2B9BE8', platform: 'PC (Windows)', standard: '2026년 기준'
  },

  /* 유튜브·공식 자료 라이브러리 — 레슨은 key로 참조 */
  youtube: {
    'adobe-learn':    { label: 'Adobe Learn — Learn Photoshop', channel: 'Adobe', url: 'https://www.adobe.com/learn/photoshop', lang: 'en', type: 'page', note: '공식 튜토리얼 전체' },
    'adobe-beginners':{ label: 'Adobe Learn — Photoshop for Beginners', channel: 'Adobe', url: 'https://www.adobe.com/learn/photoshop/web/photoshop-for-beginners', lang: 'en', type: 'page', note: '레이어·마스크·개체 선택·내보내기 5단계' },
    'adobe-basics':   { label: 'Adobe Learn — Photoshop workspace basics', channel: 'Adobe', url: 'https://www.adobe.com/learn/photoshop/web/ps-basics-fundamentals', lang: 'en', type: 'page', note: '작업 공간 기초' },
    'adobe-photo':    { label: 'Adobe Learn — Edit your first photo', channel: 'Adobe', url: 'https://www.adobe.com/learn/photoshop/web/photo-editor', lang: 'en', type: 'page', note: '첫 사진 보정' },
    'adobe-design':   { label: 'Adobe Learn — Create your first design', channel: 'Adobe', url: 'https://www.adobe.com/learn/photoshop/web/graphic-design-basics', lang: 'en', type: 'page', note: '첫 디자인·내보내기' },
    'pix-beginners':  { label: 'PiXimperfect — Photoshop for Beginners: Complete Course (13강)', channel: 'PiXimperfect', url: 'https://www.youtube.com/playlist?list=PLLlSBGLVsEPIFGSGw2zJ2K43V5vxMMMTE', lang: 'en', type: 'playlist', note: 'L1 기초 → L13 색조/채도' },
    'pix-best':       { label: 'PiXimperfect — The Best of PiXimperfect (31영상)', channel: 'PiXimperfect', url: 'https://www.youtube.com/playlist?list=PLLlSBGLVsEPL2sFpfMQ5EfmyZtdPSuNiF', lang: 'en', type: 'playlist', note: '커브·블렌드·주파수 분리·컬러 그레이딩' },
    'pix-ch':         { label: 'PiXimperfect — 채널 최신 영상', channel: 'PiXimperfect', url: 'https://www.youtube.com/@PiXimperfect', lang: 'en', type: 'channel', note: '개념 중심 설명' },
    'phlearn-30':     { label: 'PHLEARN — 30 Days of Photoshop', channel: 'PHLEARN', url: 'https://phlearn.com/playlist/30-days-of-photoshop-2025-edition/', lang: 'en', type: 'page', note: '하루 1레슨·샘플 이미지·PSD 제공' },
    'phlearn-tut':    { label: 'PHLEARN — Photoshop Tutorials', channel: 'PHLEARN', url: 'https://phlearn.com/photoshop-tutorials/', lang: 'en', type: 'page', note: '프로젝트 기반 무료 튜토리얼' },
    'phlearn-ch':     { label: 'PHLEARN — 채널', channel: 'PHLEARN', url: 'https://www.youtube.com/c/phlearn', lang: 'en', type: 'channel', note: '리터칭·보정' },
    'ptc-composite':  { label: 'Photoshop Training Channel — Compositing 재생목록 (72영상)', channel: 'Photoshop Training Channel', url: 'https://www.youtube.com/playlist?list=PL3bfN-31F9RdzVhwXPj0yEceDozZGGVxP', lang: 'en', type: 'playlist', note: '합성·리터칭' },
    'ptc-ch':         { label: 'Photoshop Training Channel — 채널', channel: 'Photoshop Training Channel', url: 'https://www.youtube.com/@photoshoptrainingchannel', lang: 'en', type: 'channel', note: '합성·텍스트 이펙트·리터칭' },
    'ptc-site':       { label: 'Photoshop Training Channel — 무료 튜토리얼·단축키 치트시트', channel: 'Photoshop Training Channel', url: 'https://photoshoptrainingchannel.com/', lang: 'en', type: 'page', note: '실무 튜토리얼·단축키' },
    'terry':          { label: 'Terry Lee White — Photoshop 신기능·업데이트', channel: 'Terry Lee White', url: 'https://www.youtube.com/@TerryLeeWhite', lang: 'en', type: 'channel', note: 'Adobe Photography Evangelist' },
    'spoon':          { label: 'Spoon Graphics — 그레인·빈티지·커스텀 타이포', channel: 'Spoon Graphics', url: 'https://www.youtube.com/@spoongraphics', lang: 'en', type: 'channel', note: '레트로·그레인 셰이딩·타이포' },
    'envato-ps':      { label: 'Envato — Photoshop for Beginners (풀코스)', channel: 'Envato Tuts+', url: 'https://youtu.be/IyR_uYsRdPs', lang: 'en', type: 'video', note: 'Adobe 인증 강사 풀코스' },
    'designbase':     { label: '디자인베이스 — 포토샵·일러스트 기능 단위 강좌', channel: '디자인베이스', url: 'https://designbase.co.kr/', lang: 'ko', type: 'page', note: '한국어 짧은 기능 예제' },
    'jovely':         { label: '조블리 영상편집&디자인 클래스', channel: '조블리', url: 'https://www.youtube.com/@jovelyclass', lang: 'ko', type: 'channel', note: '왕초보 눈높이 설명' },
    'rollstory':      { label: '롤스토리디자인연구소 — Adobe 실무 강좌', channel: '롤스토리디자인연구소', url: 'https://www.youtube.com/@rollstory', lang: 'ko', type: 'channel', note: '실무·인쇄·포트폴리오' },
    'johnkoba':       { label: '존코바 JohnKOBA Design — 실무 디자인 팁', channel: '존코바', url: 'https://www.youtube.com/@johnkobadesign', lang: 'ko', type: 'channel', note: '모션그래픽 디자이너의 실무 팁' },
    'coax':           { label: '콕스Illust — 포토샵 채색·그림 강의', channel: '콕스Illust', url: 'https://www.youtube.com/@coax', lang: 'ko', type: 'channel', note: '게임 일러스트레이터의 채색 강의' },
    'adobekr':        { label: '어도비코리아 — 공식 한국어 튜토리얼', channel: '어도비코리아', url: 'https://www.youtube.com/@AdobeKorea', lang: 'ko', type: 'channel', note: '신기능·한국어 해설' },
    'ib96':           { label: 'IB96 — 포토샵·일러스트 기초 강좌', channel: 'IB96', url: 'https://www.youtube.com/@IB9696', lang: 'ko', type: 'channel', note: '기초 강좌' },
    'madia':          { label: 'Madia Designer — 실무 UI/UX 디자인 팁', channel: 'Madia Designer', url: 'https://www.youtube.com/@uxuidesign', lang: 'ko', type: 'channel', note: '실무 UI·디자인 팁' },
    'behance':        { label: 'Behance — 케이스 스터디 참고', channel: 'Behance', url: 'https://www.behance.net', lang: 'en', type: 'page', note: '문제 → 과정 → 결과 형식' },
    'notefolio':      { label: '노트폴리오 — 국내 포트폴리오', channel: '노트폴리오', url: 'https://www.notefolio.net', lang: 'ko', type: 'page', note: '국내 디자이너 포트폴리오' }
  },

  /* 단계별 유튜브 라이브러리(탭 필터용) */
  ytLibrary: [
    { stage: 's1', title: '초보 — 완주용', keys: ['pix-beginners', 'phlearn-30', 'adobe-beginners', 'envato-ps', 'designbase', 'jovely', 'ib96'] },
    { stage: 's2', title: '중급 — 실전 튜토리얼', keys: ['pix-ch', 'ptc-composite', 'phlearn-tut', 'rollstory', 'johnkoba', 'madia'] },
    { stage: 's3', title: '고급 — 심화', keys: ['pix-best', 'ptc-ch', 'terry', 'spoon', 'coax'] },
    { stage: 's4', title: '프로 실전 — 납품·포트폴리오', keys: ['ptc-site', 'adobekr', 'rollstory', 'adobe-learn', 'behance', 'notefolio'] }
  ],

  stages: [
    {
      id: 's1', level: 1, title: '초보', sub: '기초 체력', tagline: '문서·레이어·선택·마스크·기본 보정',
      goal: '문서·레이어·선택·마스크·기본 보정을 비파괴 방식으로 익힌다', minutes: 240,
      lessons: [
        {
          id: 'ps-01', title: '문서 만들기와 해상도·컬러 모드', minutes: 35,
          why: '72ppi 웹 / 300ppi 인쇄 — 시작점이 틀리면 마감에서 다시 해야 한다.',
          learn: [
            '새 문서(Ctrl+N): 폭·높이 단위, 해상도(ppi), RGB/CMYK, 비트 심도 8/16bit',
            '용도별 규격: 상세페이지 860×1200(72ppi·sRGB) · 인스타 1080×1080 · A4 300ppi·CMYK + 3mm 블리드',
            '이미지 크기(Ctrl+Alt+I)는 픽셀을 늘리고 줄이는 리샘플링, 캔버스 크기(Ctrl+Alt+C)는 여백만 조정',
            'sRGB와 Adobe RGB의 차이, 인쇄용 CMYK 프로파일(U.S. Web Coated 등) 지정',
            '작업 중 해상도 변경은 마지막에 한 번만 — 먼저 규격을 확정한다'
          ],
          keys: [
            { k: 'Ctrl+N', d: '새 문서' }, { k: 'Ctrl+Alt+I', d: '이미지 크기' },
            { k: 'Ctrl+Alt+C', d: '캔버스 크기' }, { k: 'Ctrl+Shift+S', d: '다른 이름으로 저장' }, { k: 'Ctrl+Alt+W', d: 'Export As' }
          ],
          example: {
            title: '상세페이지 배너 vs A4 전단',
            spec: '860×1200px · 72ppi · sRGB ↔ 210×297mm · 300ppi · CMYK + 3mm 블리드',
            look: ['문서 탭에 표시되는 ppi와 컬러 모드', 'A4 프리셋의 블리드 설정', '단위(mm/px)를 바꾸는 드롭다운']
          },
          task: {
            name: '규격 3종 문서 세팅',
            steps: ['상세페이지 860×1200px · 72ppi · sRGB', '인스타 1080×1080px · 72ppi · sRGB', 'A4 210×297mm · 300ppi · CMYK + 3mm 블리드', '세 문서를 각각 별도 프리셋으로 저장'],
            deliverable: '세 문서의 스크린샷 또는 .psd 3개'
          },
          apply: '실무 제안서 표지(1920×1080, sRGB)를 같은 설정으로 새로 만들고 용도별 프리셋으로 저장',
          youtube: ['adobe-basics', 'pix-beginners']
        },
        {
          id: 'ps-02', title: '레이어 기초 — 쌓는 순서가 작업 속도', minutes: 40,
          why: '레이어를 쪼개 두면 수정 요청이 와도 그 레이어만 고치면 된다.',
          learn: [
            '레이어 추가·삭제·순서(Ctrl+[ / Ctrl+]), 그룹(Ctrl+G)·그룹 해제(Ctrl+Shift+G)',
            '레이어 이름 변경(F2)·색상 라벨·잠금(전체/위치/투명 영역)',
            '투명도(Opacity)와 칠(Fill)의 차이, 블렌드 모드의 기본 계열',
            'Ctrl+J로 레이어 복제, Alt+드래그로 복사, Alt+[ / Alt+]로 레이어 선택',
            '레이어 병합 전에는 원본을 남긴다(Ctrl+Alt+Shift+E 스탬프 병합)'
          ],
          keys: [
            { k: 'Ctrl+J', d: '레이어 복제' }, { k: 'Ctrl+G', d: '그룹' }, { k: 'Ctrl+Shift+G', d: '그룹 해제' },
            { k: 'Ctrl+Shift+N', d: '새 레이어' }, { k: 'F2', d: '레이어 이름' }, { k: 'Alt+[ / Alt+]', d: '아래/위 레이어 선택' }
          ],
          example: {
            title: '레이어 8개로 분해한 배너',
            spec: '배경 · 사진 · 그라데이션 · 글자(제목/부제) · 로고 · 보정 레이어',
            look: ['그룹 이름과 색상 라벨', '글자 레이어가 따로 살아 있는 상태', '보정이 조정 레이어로 분리된 구조']
          },
          task: {
            name: '배너 레이어 분해',
            steps: ['기존 배너 또는 새 배너를 레이어 6개 이상으로 분리', '그룹 2개(예: 배경·콘텐츠)로 정리', '레이어 이름을 한 번에 알아볼 수 있게 변경', 'PSD 저장'],
            deliverable: '레이어가 정리된 .psd'
          },
          apply: '인계용 레이어 명명 규칙 적용: BG_(배경) · IMG_(사진) · TXT_(텍스트) · ADJ_(보정)',
          youtube: ['pix-beginners', 'phlearn-30']
        },
        {
          id: 'ps-03', title: '선택과 누끼 1 — 개체 선택·선택 및 마스크', minutes: 45,
          why: '누끼는 "잘 따는 도구"보다 "엣지를 다듬고 마스크로 남기는" 절차가 결과를 가른다.',
          learn: [
            '개체 선택(Object Selection) · 퀵 선택 · 마술봉의 쓰임 차이',
            '선택 및 마스크 워크스페이스(Ctrl+Alt+R): 반경·엣지 정리·스마트 반경',
            '선택을 레이어 마스크로 저장 — 지우개로 지운 픽셀은 되돌릴 수 없다',
            '선택 복원(Ctrl+Shift+D), 선택 해제(Ctrl+D), 선택 영역 반전(Ctrl+Shift+I)'
          ],
          keys: [
            { k: 'W', d: '개체 선택/퀵 선택' }, { k: 'Ctrl+Alt+R', d: '선택 및 마스크' },
            { k: 'Ctrl+D', d: '선택 해제' }, { k: 'Ctrl+Shift+D', d: '선택 복원' }, { k: 'Ctrl+Shift+I', d: '선택 반전' }
          ],
          example: {
            title: '인물 누끼 비포/애프터',
            spec: '머리카락 경계까지 정리한 인물 컷아웃 · 100% 확대로 확인',
            look: ['머리카락 사이로 배경이 통과하는지', '어깨선의 계단 현상', '마스크 썸네일이 남아 있는지']
          },
          task: {
            name: '제품 사진 누끼',
            steps: ['제품 사진 1장을 개체 선택으로 1차 선택', '선택 및 마스크에서 엣지 다듬기', '레이어 마스크로 저장', '투명 PNG로 내보내고 전/후 비교 이미지 만들기'],
            deliverable: '투명 PNG + 전/후 비교 이미지 1장'
          },
          apply: '배경이 있는 장면 사진에서 주인공만 분리해 다른 배경에 배치 — 같은 마스크를 재사용',
          youtube: ['adobe-beginners', 'pix-beginners']
        },
        {
          id: 'ps-04', title: '레이어 마스크 — 지우지 않고 가리는 법', minutes: 40,
          why: '마스크는 "지운 것"이 아니라 "가린 것"이라 언제든 다시 보여 줄 수 있다.',
          learn: [
            '레이어 마스크 추가: 흰색=보임, 검정=숨김, 회색=반투명',
            '브러시로 마스크 칠하기(검정/흰색 전환 X), 브러시 크기 [ ] · 경도 Shift+[ ]',
            '그라데이션 마스크로 두 사진을 부드럽게 이어 붙이기',
            'Alt+클릭으로 마스크만 보고 다듬기, Shift+클릭으로 마스크 일시 해제',
            '마스크 복제·복사로 같은 가림을 다른 버전에 재사용'
          ],
          keys: [
            { k: 'X', d: '전경/배경색 전환' }, { k: 'Shift+[ / ]', d: '브러시 경도' }, { k: '[ / ]', d: '브러시 크기' },
            { k: 'Alt+클릭', d: '마스크만 보기' }, { k: 'Ctrl+I', d: '마스크 반전' }
          ],
          example: {
            title: '그라데이션 마스크 합성',
            spec: '좌측 인물 사진 · 우측 배경 사진 · 중앙이 부드럽게 섞이는 1장',
            look: ['이음매에 밴딩이 없는지', '마스크 썸네일의 그라데이션', '원본 레이어가 그대로 남아 있는지']
          },
          task: {
            name: '인물 사진 가장자리 녹이기',
            steps: ['인물 사진의 배경을 마스크로 정리', '그라데이션 마스크로 아래쪽을 배경에 자연스럽게 연결', '가장자리 브러시 다듬기', 'PSD 저장'],
            deliverable: '마스크가 살아 있는 .psd'
          },
          apply: '마스크를 복제(Ctrl+J)해 색보정이 다른 두 버전을 동시에 비교 — 마스크만 껐다 켜며 확인',
          youtube: ['pix-beginners', 'phlearn-30']
        },
        {
          id: 'ps-05', title: '기본 보정 — 밝기·레벨·커브·색조', minutes: 45,
          why: '원본 픽셀을 직접 고치지 말고 조정 레이어로 얹어야 언제든 세기를 되돌릴 수 있다.',
          learn: [
            '조정 레이어(비파괴): 레벨·커브·색조/채도·활기·컬러 밸런스',
            '레벨(Ctrl+L): 입력/출력값으로 검정점·흰점 잡기',
            '커브(Ctrl+M): S자 대비·피부톤(RGB 각 채널) 보정',
            '색조/채도(Ctrl+U)와 활기(Vibrance)의 차이 — 채도 포화 방지',
            '조정 레이어에 클리핑(Ctrl+Alt+G)해 아래 레이어에만 적용'
          ],
          keys: [
            { k: 'Ctrl+L', d: '레벨' }, { k: 'Ctrl+M', d: '커브' }, { k: 'Ctrl+U', d: '색조/채도' },
            { k: 'Ctrl+B', d: '컬러 밸런스' }, { k: 'Ctrl+Alt+G', d: '클리핑 마스크' }
          ],
          example: {
            title: '어둡고 누런 실내 사진 보정',
            spec: '레벨 1 + 커브 1 + 색조 1 = 조정 레이어 3개 · 전/후 비교',
            look: ['흰색 벽이 중성으로 바뀌었는지', '그림자 디테일이 살아 있는지', '피부톤이 붉거나 초록으로 치우치지 않았는지']
          },
          task: {
            name: '조정 레이어 3개 보정',
            steps: ['사진 1장을 레벨로 밝기 정리', '커브로 대비·톤 조정', '색조/채도(또는 컬러 밸런스)로 색 정리', '전/후 비교 이미지 저장'],
            deliverable: '조정 레이어 3개가 든 .psd + 전/후 비교 이미지'
          },
          apply: '같은 보정을 스마트 필터·조정 레이어로 재현 가능하게 저장해 다른 사진에 복사·붙여넣기',
          youtube: ['phlearn-tut', 'pix-best']
        },
        {
          id: 'ps-06', title: '텍스트·도형·변형·내보내기', minutes: 35,
          why: '디자인은 반드시 "저장"이 아니라 "용도에 맞게 내보내기"까지 해야 끝난다.',
          learn: [
            '문자 도구(T): 글꼴·크기·자간·행간, 텍스트 레이어 유지',
            '자유 변형(Ctrl+T): 비율 유지(Shift), 회전, 왜곡·원근',
            '도형 도구(U)·선 도구·정렬/분포 패널',
            'PNG(투명)·JPG(사진)·PSD(원본) 용도 구분, Export As(Ctrl+Alt+W)와 Save a Copy',
            '내보내기 전 문서 해상도·색상 프로파일 확인'
          ],
          keys: [
            { k: 'T', d: '문자 도구' }, { k: 'U', d: '도형 도구' }, { k: 'Ctrl+T', d: '자유 변형' },
            { k: 'Ctrl+Shift+N', d: '새 레이어' }, { k: 'Ctrl+Alt+W', d: 'Export As' }, { k: 'Ctrl+Shift+Alt+W', d: 'Export As(구 단축키)' }
          ],
          example: {
            title: '카드뉴스 1장',
            spec: '1080×1080px · 제목·부제·도형 배경 · PNG + PSD 동시 저장',
            look: ['제목과 부제의 크기 차이(위계)', '텍스트가 선명한지(리샘플링 없음)', '내보낸 PNG의 파일 크기']
          },
          task: {
            name: '카드뉴스 1장 제작',
            steps: ['1080×1080 문서 만들기', '도형 배경 + 제목·부제 배치', '자유 변형으로 요소 정렬', 'PNG와 PSD로 동시 저장'],
            deliverable: 'PNG 1장 + .psd 1개'
          },
          apply: '같은 디자인을 1080×1350(4:5)으로 재배치 — 세로형 카드뉴스로 확장',
          youtube: ['adobe-design', 'designbase']
        },
        {
          type: 'capstone', id: 'ps-c1', title: '캡스톤 C1 · 상세페이지 배너 1장', minutes: 60,
          why: '초보 6레슨(문서→레이어→누끼→마스크→보정→타이포)을 한 장에 묶는다.',
          learn: [
            '문서 세팅(860×1200 sRGB) → 레이어 분리 → 제품 누끼 → 마스크 합성 → 조정 레이어 → 텍스트',
            '제목·가격·CTA의 위계 — 한눈에 읽히는 3단 구조',
            '모든 합성·보정은 비파괴(마스크·조정 레이어)로 남긴다'
          ],
          keys: [{ k: 'Ctrl+N', d: '새 문서' }, { k: 'Ctrl+T', d: '자유 변형' }, { k: 'Ctrl+Alt+W', d: 'Export As' }],
          example: {
            title: '완성 예시 1장',
            spec: '860×1200px · sRGB · 제품 누끼 합성 · 조정 레이어 · 제목/가격/CTA',
            look: ['제품이 배경에서 자연스럽게 떠 있는지', '글자 3단 위계(제목→가격→CTA)', '레이어가 그룹으로 정리됐는지']
          },
          task: {
            name: '상세페이지 배너 제작',
            steps: ['860×1200px sRGB 문서 세팅', '제품 누끼 + 레이어 마스크 합성', '조정 레이어로 색·밝기 보정', '제목·가격·CTA 텍스트 배치', '레이어 정리 후 PSD 저장 + PNG 내보내기'],
            deliverable: 'PNG 1장 + 레이어 정리된 .psd'
          },
          apply: '같은 배너를 1080×1080 광고 소재로 리사이즈 — 레이아웃만 재배치',
          rubric: ['규격·설정 준수(해상도·컬러 모드)', '비파괴 레이어 구조(마스크·조정 레이어)', '완성도(가독성·정렬·색)', '제출물·메모 기록'],
          youtube: ['phlearn-30', 'pix-beginners', 'designbase']
        }
      ]
    },

    {
      id: 's2', level: 2, title: '중급', sub: '정밀 작업', tagline: '펜툴·정밀 누끼·리터칭·합성·그레이딩',
      goal: '펜툴·정밀 누끼·리터칭·합성·그레이딩으로 "손맛"을 붙인다', minutes: 270,
      lessons: [
        {
          id: 'ps-07', title: '펜툴·패스와 벡터 마스크', minutes: 45,
          why: '자동 선택이 못 잡는 곡선 제품은 패스로 따야 매끄럽고, 벡터 마스크는 크기를 바꿔도 유지된다.',
          learn: [
            '펜툴(P): 앵커 추가·핸들 조절, Alt+클릭으로 방향 전환',
            '패스 선택 도구(A)로 앵커 이동, 곡선은 핸들을 적게 쓰는 쪽이 매끄럽다',
            '패스를 선택 영역으로(Ctrl+Enter) → 레이어 마스크 또는 벡터 마스크로 저장',
            '패스 저장·이름 변경 — 다시 찾을 수 있게 패널에 남긴다',
            '곡률 도구(Curvature Pen)로 빠르게 곡선 따기'
          ],
          keys: [
            { k: 'P', d: '펜툴' }, { k: 'A', d: '패스 선택 도구' }, { k: 'Ctrl+Enter', d: '패스 → 선택 영역' },
            { k: 'Ctrl+Alt+R', d: '선택 및 마스크' }, { k: 'Ctrl+Shift+I', d: '선택 반전' }
          ],
          example: {
            title: '곡선 제품(병·컵) 패스 따기',
            spec: '패스 앵커 흐름이 보이는 과정 컷 · 200% 확대',
            look: ['핸들이 곡선을 따라 짧게 놓였는지', '직선부 앵커가 최소인지', '벡터 마스크 썸네일']
          },
          task: {
            name: '곡선 제품 정밀 누끼',
            steps: ['곡선이 있는 제품 1개를 펜툴로 패스 따기', '패스를 선택 영역 → 벡터 마스크로 저장', '200% 확대해서 엣지 점검', 'PSD 저장'],
            deliverable: '벡터 마스크가 든 .psd'
          },
          apply: '같은 패스를 Stroke(선)으로 저장해 라벨 목업·도면에 재사용',
          youtube: ['pix-ch', 'designbase']
        },
        {
          id: 'ps-08', title: '정밀 누끼 — 머리카락·리파인 엣지', minutes: 45,
          why: '머리카락·털처럼 반투명 엣지는 자동 선택 후 "리파인"을 거쳐야 배경에 뜨지 않는다.',
          learn: [
            '선택 후 선택 및 마스크에서 리파인 엣지·스마트 반경·디테일 복원',
            '엣지 이동·출력 설정: 레이어 마스크 + Decontaminate Colors(색 번짐 제거)',
            '반투명 소재(베일·유리)는 채널 마스크로 분리',
            '누끼 후 새 배경 위에서 100% 확대로 경계 점검'
          ],
          keys: [
            { k: 'W', d: '개체 선택' }, { k: 'Ctrl+Alt+R', d: '선택 및 마스크' },
            { k: '[ / ]', d: '브러시 크기(리파인 브러시)' }, { k: 'Ctrl+Shift+D', d: '선택 복원' }
          ],
          example: {
            title: '머리카락·털 누끼 전/후',
            spec: '100% 확대 크롭 · 새 배경 합성 후 확인',
            look: ['머리카락 끝이 하얗게 남지 않았는지', '배경색이 머리카락에 번지지 않았는지', '피부 경계가 깎이지 않았는지']
          },
          task: {
            name: '인물(머리카락) 누끼',
            steps: ['인물 사진에서 머리카락을 포함해 선택', '리파인 엣지로 디테일 복원·엣지 이동', '새 배경에 합성해 경계 확인', '100% 확대 크롭 저장'],
            deliverable: '합성 결과 .psd + 100% 확대 크롭 이미지'
          },
          apply: '반투명 소재(베일·유리) 누끼에 도전해 채널 그래프로 마스크 만들기',
          youtube: ['pix-ch', 'ptc-ch']
        },
        {
          id: 'ps-09', title: '인물 보정 기초 — 스팟힐링·도장·주파수 분리', minutes: 45,
          why: '질감은 남기고 결점만 지워야 "보정한 티"가 안 난다.',
          learn: [
            '스팟 힐링(J)·힐링 브러시: 작은 결점·잡티 지우기',
            '도장(S)·복제 원본: 경계 있는 결점 옮기기, Alt+클릭으로 소스 지정',
            '주파수 분리(하이패스) 원리 — 색·톤(로우)과 질감(하이)을 분리',
            '레이어 마스크로 보정 부위만 보이게 제한',
            '100% 확대로 보고, 화면 축소해서 과보정 확인'
          ],
          keys: [
            { k: 'J', d: '스팟 힐링' }, { k: 'S', d: '도장' }, { k: 'O', d: '닷지/번' },
            { k: '[ / ]', d: '브러시 크기' }, { k: 'Alt+클릭', d: '도장 소스 지정' }
          ],
          example: {
            title: '여드름·모공 보정 전/후',
            spec: '100% 크롭 비교 · 피부 질감 유지',
            look: ['모공 질감이 사라지지 않았는지', '피부 톤이 고르게 정리됐는지', '눈가·입술을 건드리지 않았는지']
          },
          task: {
            name: '결점만 보정',
            steps: ['인물(셀프) 사진 1장 선택', '스팟 힐링으로 결점 제거', '주파수 분리로 톤·질감 분리 보정', '전/후 100% 크롭 저장'],
            deliverable: '전/후 비교 이미지 + 보정 레이어가 든 .psd'
          },
          apply: '같은 인물의 표정·눈매만 미세하게 정리 — 리퀴파이 없이 주파수 분리 레이어에서 조정',
          youtube: ['phlearn-tut', 'pix-best']
        },
        {
          id: 'ps-10', title: '합성 기초 — 스마트 오브젝트·블렌드 모드', minutes: 50,
          why: '스마트 오브젝트로 배치하면 크기를 바꿔도 원본 화질이 유지되고, 되돌리기도 쉽다.',
          learn: [
            '스마트 오브젝트로 배치(레이어 우클릭 → 스마트 개체로 변환)',
            '블렌드 모드: 곱하기(어두운 것), 스크린(밝은 것), 오버레이(중간 대비)',
            '클리핑 마스크(Ctrl+Alt+G)로 아래 레이어 모양 안에만 그리기',
            '접지 그림자·반사 만들기 — 자유 변형 + 블러 + 투명도',
            '합성 후 색 맞춤(매치 컬러·컬러 밸런스)과 광원 방향 확인'
          ],
          keys: [
            { k: 'Ctrl+Alt+G', d: '클리핑 마스크' }, { k: 'Ctrl+T', d: '자유 변형' },
            { k: 'Shift+Alt+M', d: '곱하기' }, { k: 'Shift+Alt+S', d: '스크린' }, { k: 'Shift+Alt+O', d: '오버레이' }
          ],
          example: {
            title: '인물을 카페 배경에 앉힌 합성',
            spec: '인물 + 배경 + 그림자 · 색 맞춤 완료',
            look: ['그림자 방향이 배경 광원과 맞는지', '인물의 색온도가 배경과 어울리는지', '스마트 오브젝트 아이콘이 붙어 있는지']
          },
          task: {
            name: '인물/제품 합성',
            steps: ['인물(또는 제품)을 다른 배경에 스마트 오브젝트로 배치', '그림자 레이어 만들기', '블렌드 모드·색 맞춤으로 통일', 'PSD 저장'],
            deliverable: '합성 .psd + 결과 이미지'
          },
          apply: '배경 위에 텍스트를 클리핑 마스크로 얹어 사진 질감 글자 만들기',
          youtube: ['ptc-composite', 'pix-beginners']
        },
        {
          id: 'ps-11', title: '컬러 그레이딩 — Camera Raw 필터·컬러 밸런스', minutes: 45,
          why: '톤은 "한 번에"가 아니라 "레퍼런스를 정하고 하나씩" 맞춘다.',
          learn: [
            'Camera Raw 필터(Shift+Ctrl+A): 컬러 그레이딩·HSL·커브·텍스처',
            '컬러 밸런스: 그림자·중간톤·하이라이트의 색 분리',
            '선택적 색상: 특정 색만 채도·명도 조정',
            '그라디언트 맵으로 하이라이트/그림자 색을 입히는 톤 기법',
            'LUT 미리보기 — 스마트 필터로 저장하면 나중에 세기 조절 가능'
          ],
          keys: [
            { k: 'Shift+Ctrl+A', d: 'Camera Raw 필터' }, { k: 'Ctrl+B', d: '컬러 밸런스' },
            { k: 'Ctrl+U', d: '색조/채도' }, { k: 'Ctrl+I', d: '반전' }
          ],
          example: {
            title: '같은 풍경 사진 3톤',
            spec: '청량 · 시네마틱 · 빈티지 — 나란히 비교',
            look: ['하늘·그림자의 색 분리', '피부/주요 색이 치우치지 않았는지', '톤마다 같은 밝기 기준인지']
          },
          task: {
            name: '3톤 그레이딩 비교 시트',
            steps: ['사진 1장을 청량 톤으로 보정', '시네마틱 톤으로 변형', '빈티지 톤으로 변형', '3장을 나란히 비교 시트로 저장'],
            deliverable: '3톤 비교 시트 + 톤별 조정 레이어/스마트 필터 .psd'
          },
          apply: '톤 3종을 스마트 필터·프리셋으로 저장해 다른 사진에 한 번에 적용',
          youtube: ['phlearn-tut', 'pix-best']
        },
        {
          id: 'ps-12', title: '목업·타이포그래피', minutes: 40,
          why: '목업은 "사진처럼" 보이게 만드는 게 아니라 스마트 오브젝트 교체 구조를 갖추는 일이다.',
          learn: [
            '스마트 오브젝트 목업 교체: 썸네일 더블클릭 → 내용 저장 → 저장하면 자동 반영',
            '문자 스타일·자간/행간·기준선 이동, 표절 아닌 타이포 위계',
            '엔벨롭 워프·아치로 곡면 위 문자 변형',
            '그림자·베벨로 3D 느낌 텍스트 만들기(레이어 스타일)',
            '목업용 목재·천·유리 질감 합성과 광원 일치'
          ],
          keys: [
            { k: 'T', d: '문자 도구' }, { k: 'Ctrl+T', d: '자유 변형(워프)' },
            { k: 'Ctrl+Shift+N', d: '새 레이어' }, { k: 'Ctrl+J', d: '레이어 복제' }
          ],
          example: {
            title: '굿즈 목업에 로고·문구 얹기',
            spec: '명함 · 머그컵 목업 2종 · 스마트 오브젝트 교체 전/후',
            look: ['목업의 원근이 유지되는지', '로고의 색·질감이 재질에 맞는지', '썸네일 더블클릭으로 내용이 열리는지']
          },
          task: {
            name: '목업 2종 교체',
            steps: ['명함 목업용 스마트 오브젝트 준비', '로고·문구 배치 후 저장', '머그컵 목업에도 같은 로고 적용', '각각 JPG로 내보내기'],
            deliverable: '목업 교체 .psd 2개 + JPG 2장'
          },
          apply: '텍스트를 3D처럼 보이는 스타일(그림자·베벨)로 변형해 포스터 제목에 적용',
          youtube: ['spoon', 'designbase']
        },
        {
          type: 'capstone', id: 'ps-c2', title: '캡스톤 C2 · SNS 카드뉴스 5장 세트', minutes: 80,
          why: '중급 6레슨(펜툴·정밀 누끼·리터칭·합성·그레이딩·타이포)을 5장 세트로 묶는다.',
          learn: [
            '정보 설계: 5장의 순서(후킹 → 문제 → 해결 → 디테일 → CTA)',
            '공통 그리드·색·폰트 크기 규칙을 먼저 정하고 시작',
            '사진 2장 이상 합성 + 톤 통일, 제목·본문 위계'
          ],
          keys: [{ k: 'Ctrl+G', d: '그룹' }, { k: 'Ctrl+Alt+G', d: '클리핑 마스크' }, { k: 'Ctrl+Alt+W', d: 'Export As' }],
          example: {
            title: '완성 5장 세트',
            spec: '1080×1080px · 공통 그리드 · 색 2~3색 · 제목/본문 위계',
            look: ['5장을 썸네일로 붙였을 때 한 세트로 보이는지', '제목 크기가 일정한지', '여백이 무너지지 않았는지']
          },
          task: {
            name: 'SNS 카드뉴스 5장',
            steps: ['1080×1080 문서 5개(또는 아트보드 5개)', '공통 그리드·색·타이포 규칙 적용', '사진 2장 이상 합성·보정', '제목·본문 위계 배치', '5장 PNG 일괄 내보내기'],
            deliverable: 'PNG 5장 + .psd 5개'
          },
          apply: '세트를 1080×1350(4:5)으로 재배열 — 인스타 피드용 세로형',
          rubric: ['규격·설정 준수(1080×1080)', '비파괴 레이어 구조', '세트 일관성(그리드·색·타이포)', '제출물·메모 기록'],
          youtube: ['phlearn-tut', 'designbase', 'rollstory']
        }
      ]
    },

    {
      id: 's3', level: 3, title: '고급', sub: '심화 합성', tagline: '블렌드 심화·고급 합성·리터칭·AI 워크플로',
      goal: '블렌드·빛·주파수 분리·AI 기능을 조합해 "통일감 있는" 고급 합성을 만든다', minutes: 285,
      lessons: [
        {
          id: 'ps-13', title: '블렌드 모드 심화와 Blend If', minutes: 45,
          why: 'Blend If는 마스크 없이도 밝기 범위로 레이어를 섞는 — 하늘 교체에 가장 빠른 도구다.',
          learn: [
            '블렌드 모드 6계열: 노멀·어둡게·밝게·대비·차이·색상',
            'Blend If(레이어 스타일): 이번 레이어 / 아래 레이어 분할 슬라이더',
            'Alt+슬라이더 분할로 부드러운 경계(반투명 구간) 만들기',
            '합성에서 블렌드 모드를 고르는 기준: 어두운 건 곱하기, 밝은 건 스크린',
            '블렌드 결과가 안 맞으면 레이어 순서·색 먼저 의심'
          ],
          keys: [
            { k: 'Shift+Alt+[문자]', d: '블렌드 모드 순환' }, { k: 'Alt+슬라이더', d: 'Blend If 분할' },
            { k: 'Alt+Shift+클릭', d: '레이어 스타일 대화상자' }, { k: 'Ctrl+J', d: '레이어 복제' }
          ],
          example: {
            title: '하늘 교체 합성',
            spec: '풍경 사진 2장 · Blend If로 하늘만 교체 · 빛 얹기',
            look: ['산 능선의 하늘 경계가 자연스러운지', '새 하늘의 밝기에 맞춰 지면 색이 조정됐는지', '분할 슬라이더 위치']
          },
          task: {
            name: 'Blend If 하늘 교체',
            steps: ['풍경 사진 A의 하늘을 사진 B의 하늘로 교체', 'Blend If 분할 슬라이더로 경계 정리', '지면·빛 보정', 'PSD 저장'],
            deliverable: '합성 .psd + 결과 이미지'
          },
          apply: '같은 기법으로 제품 라벨의 금박 텍스처 합성 — 아래 레이어 밝기 범위로만 얹기',
          youtube: ['pix-best', 'phlearn-tut']
        },
        {
          id: 'ps-14', title: '주파수 분리·닷지&번', minutes: 50,
          why: '주파수 분리로 질감과 톤을 나눠야 피부를 "매끈한 플라스틱"으로 만들지 않는다.',
          learn: [
            '주파수 분리: 로우(블러·톤) / 하이(이미지-로우 질감) 레이어 분리',
            '닷지&번: 50% 회색 레이어 + 오버레이(또는 소프트 라이트)로 빛만 그리기',
            '커브 + 마스크로 밝기 범위를 제한해 불필요한 영역 보호',
            '하이 레이어에서 결점·주름을 정리할 때는 낮은 불투명도로 여러 번',
            '레이어 그룹으로 묶어 전/후 비교(Toggle)'
          ],
          keys: [
            { k: 'O', d: '닷지/번' }, { k: 'Shift+Alt+O', d: '오버레이(50% 회색 레이어)' },
            { k: 'Ctrl+Alt+F', d: '같은 필터 반복' }, { k: 'Ctrl+G', d: '그룹' }
          ],
          example: {
            title: '고급 피부 리터칭 전/후',
            spec: '100% 크롭 · 로우/하이 레이어 분리',
            look: ['피부 질감(모공)이 유지되는지', '얼굴 윤곽의 명암이 자연스러운지', '레이어 구조가 재수정 가능한지']
          },
          task: {
            name: '주파수 분리 리터칭',
            steps: ['인물 사진 1장에 주파수 분리 구조 만들기', '로우 레이어에서 톤 고르기', '하이 레이어에서 질감 정리', '닷지&번으로 빛·윤곽 보정', '전/후 저장'],
            deliverable: '리터칭 구조가 든 .psd + 전/후 비교 이미지'
          },
          apply: '같은 레이어 구조로 의류 주름 정리 — 로우 레이어 톤만 조절',
          youtube: ['pix-best', 'phlearn-ch']
        },
        {
          id: 'ps-15', title: '고급 합성 — 빛·그림자·원근·색 맞추기', minutes: 50,
          why: '합성은 요소를 붙이는 게 아니라 "빛과 색의 규칙"을 맞추는 일이다.',
          learn: [
            '광원 방향 정하기 — 모든 하이라이트와 그림자를 한 방향으로',
            '접지 그림자·캐스트 그림자·앰비언트 오클루전 건',
            'Relight/Light 레이어 개념(소프트 라이트·오버레이로 빛 패스 그리기)',
            '원근법 맞추기: 소실점·지평선, 변형 → 원근으로 평면 맞추기',
            '컬러 매칭: 매치 컬러 + Camera Raw 그레이딩으로 톤 통일',
            '반사(Reflection) — 복제·반전·블러·마스크'
          ],
          keys: [
            { k: 'Ctrl+T', d: '자유 변형(원근·왜곡)' }, { k: 'Shift+Alt+O', d: '오버레이' },
            { k: 'Shift+Ctrl+A', d: 'Camera Raw 필터' }, { k: 'Ctrl+Alt+G', d: '클리핑 마스크' }
          ],
          example: {
            title: '인물 + 배경 + 소품 3요소 합성',
            spec: '광원·그림자·색 일관성 · 포스터 사이즈',
            look: ['그림자가 모두 같은 방향인지', '인물의 색온도가 배경광과 맞는지', '원근(소실점)이 어긋나지 않았는지']
          },
          task: {
            name: '3요소 합성 포스터',
            steps: ['배경·인물·소품 3요소 이상 배치', '광원 방향에 맞춰 그림자·하이라이트 추가', '원근·색 맞추기', 'Camera Raw로 통일감 추가', 'PSD 저장'],
            deliverable: '합성 .psd + 포스터 이미지 1장'
          },
          apply: '합성 결과에 Camera Raw 그레이딩으로 통일감을 추가한 버전 2 저장',
          youtube: ['ptc-composite', 'terry']
        },
        {
          id: 'ps-16', title: '리퀴파이·필터·패턴·브러시 제작', minutes: 45,
          why: '필터는 "재료"다. 직접 만든 브러시·패턴·그레인이 다른 작업에서 차이를 만든다.',
          learn: [
            '리퀴파이(Ctrl+Shift+X): 얼굴 인식 터뷸런스, 손가락 도구, 얼굴/몸매 보정',
            '필터 갤러리·스마트 필터(비파괴) — 필터 다시 조절',
            '패턴 정의(Edit → Define Pattern)와 패턴 오버레이',
            '커스텀 브러시(Brush Settings → New Brush) + 그레인 텍스처',
            '그레인 셰이딩: 노이즈 → 모션 블러 → 레벨로 텍스처 만들기'
          ],
          keys: [
            { k: 'Ctrl+Shift+X', d: '리퀴파이' }, { k: 'Ctrl+Alt+F', d: '같은 필터 반복' },
            { k: 'B', d: '브러시' }, { k: 'Ctrl+T', d: '자유 변형' }
          ],
          example: {
            title: '그레인 셰이딩 일러스트',
            spec: '그레인 브러시 + 패턴 텍스처 · 텍스처 전/후',
            look: ['그레인이 그림자 방향에 맞는지', '패턴이 이음매 없이 반복되는지', '리퀴파이 후 원본 대비 자연스러운지']
          },
          task: {
            name: '리퀴파이 + 커스텀 그레인 브러시',
            steps: ['인물 사진 리퀴파이로 실루엣 정리', '그레인 텍스처를 직접 만들어 브러시로 등록', '그레인 브러시로 텍스처 적용', '패턴 1종 정의 후 배경에 적용', 'PSD 저장'],
            deliverable: '결과 .psd + 그레인 텍스처/패턴'
          },
          apply: '패턴을 배경·의류에 재사용 — 배경 패턴을 의류 레이어에 클리핑',
          youtube: ['spoon', 'pix-best']
        },
        {
          id: 'ps-17', title: 'AI 기능과 비파괴 워크플로', minutes: 50,
          why: 'AI 기능은 "몇 초 만에 초안"이지 "완성"이 아니다. 언제 쓰고 언제 손으로 고칠지가 기준이다.',
          learn: [
            'Generative Fill / Expand: 선택 영역·캔버스 확장 후 프롬프트',
            'Remove Tool·개체 지우개: 불필요한 사물 제거',
            'Harmonize(색·빛 통일), Neural Filters의 용도와 한계',
            'Firefly 연동 — 결과물을 생성형 레이어로 유지(비파괴)',
            'AI 결과 위에 수작업 보정(주파수 분리·컬러 매칭)을 얹는 순서',
            '생성형 레이어는 해상도·이음매·문자 왜곡 점검 체크리스트로 검수'
          ],
          keys: [
            { k: 'Ctrl+Shift+N', d: '새 레이어' }, { k: 'Shift+F5', d: '채우기' },
            { k: 'Ctrl+0', d: '화면 맞추기' }, { k: 'Ctrl+1', d: '100% 확대' }
          ],
          example: {
            title: 'AI 배경 확장 후 수작업 보정',
            spec: '원본 → Generative Expand → 수작업 보정 3단 비교',
            look: ['확장된 영역의 질감이 이어지는지', '이음매에 반복 패턴이 없는지', '문자·얼굴 왜곡 여부']
          },
          task: {
            name: 'AI 3버전 비교',
            steps: ['같은 사진에 ① Remove Tool ② Generative Expand ③ 수작업 보정', '3버전 나란히 비교 이미지로 정리', 'AI 결과에 수작업 보정 1단계 추가', 'PSD 저장'],
            deliverable: '3버전 비교 이미지 + .psd'
          },
          apply: 'AI 생성 이미지를 합성 소재로 쓸 때 해상도·결 보정 체크리스트 만들기(출처·해상도·이음매·문자)',
          youtube: ['terry', 'ptc-ch']
        },
        {
          id: 'ps-18', title: '3D·텍스처·모션 맛보기', minutes: 45,
          why: '3D와 프레임 애니메이션은 자주 쓰지 않지만, 텍스트·로고에 깊이와 움직임을 빠르게 얹는 도구다.',
          learn: [
            '3D 레이어 기본: 텍스트·모양을 3D로 돌출, 조명·카메라',
            '텍스처 오버레이: 곱하기·오버레이로 재질 얹기',
            '타임라인 프레임 애니메이션: 프레임 복제·트위닝·GIF 저장',
            '프레임 6~12개로 짧은 애니메이션 루프 만들기',
            '3D·모션을 After Effects로 넘길 레이어 분리 규칙(PSD 레이어 이름 유지)'
          ],
          keys: [
            { k: 'Ctrl+Shift+Alt+N', d: '새 레이어' }, { k: 'Ctrl+J', d: '프레임 복제' },
            { k: 'Ctrl+Alt+Shift+S', d: '웹용으로 저장(구)' }, { k: 'Ctrl+Alt+W', d: 'Export As' }
          ],
          example: {
            title: '3D 로고 목업 · 움직이는 배너',
            spec: '3D 텍스트 1개 + GIF 1개(6~12프레임)',
            look: ['조명이 텍스트 면을 어떻게 비추는지', '프레임 간 위치 변화가 자연스러운지', 'GIF 반복 시 끊김']
          },
          task: {
            name: '3D 텍스트 + GIF',
            steps: ['텍스트에 3D 효과 1개 적용', '텍스처 오버레이 추가', '타임라인으로 프레임 6~12개 애니메이션', 'GIF로 내보내기'],
            deliverable: '3D 텍스트 .psd + GIF 1개'
          },
          apply: '같은 소스를 After Effects로 넘길 레이어 분리 — PSD 레이어 이름·그룹을 AE와 같게',
          youtube: ['adobekr', 'coax']
        },
        {
          type: 'capstone', id: 'ps-c3', title: '캡스톤 C3 · 브랜드 키비주얼 포스터', minutes: 90,
          why: '고급 6레슨(블렌드·주파수 분리·고급 합성·텍스처·AI·3D)을 한 장의 키비주얼로 묶는다.',
          learn: [
            '합성 3요소 이상 + 광원·그림자·색 일관성',
            '비파괴 레이어 구조(스마트 오브젝트·마스크·조정 레이어·생성형 레이어)',
            'A4/A3 포스터 300ppi 기준과 SNS 파생 규격(1080×1080 · 1080×1920)'
          ],
          keys: [{ k: 'Ctrl+Shift+S', d: '저장' }, { k: 'Shift+Ctrl+A', d: 'Camera Raw 필터' }, { k: 'Ctrl+Alt+W', d: 'Export As' }],
          example: {
            title: 'A3 포스터 1장 + SNS 2종',
            spec: 'A3 300ppi · 합성 3요소 이상 · 비파괴 · SNS 파생 2종',
            look: ['멀리서 봐도 주인공이 보이는지', '인쇄 해상도(300ppi)인지', 'SNS 파생에서 크롭이 어색하지 않은지']
          },
          task: {
            name: '브랜드 키비주얼 포스터',
            steps: ['A4/A3 300ppi 포스터 문서 세팅', '합성 3요소 이상 + 광원·그림자·색 맞추기', '비파괴 레이어 구조 정리', 'SNS 1080×1080·1080×1920 파생 2종', 'PSD 정리 + 내보내기'],
            deliverable: '포스터 1장 + SNS 파생 2종 + .psd'
          },
          apply: '인쇄용 PDF·CMYK 변환본 추가 — 프로 실전(ps-20)과 연결',
          rubric: ['규격·설정 준수(300ppi·크기)', '비파괴 레이어 구조', '합성 완성도(광원·그림자·색)', '제출물·메모 기록'],
          youtube: ['ptc-composite', 'pix-best', 'spoon']
        }
      ]
    },

    {
      id: 's4', level: 4, title: '프로 실전', sub: '납품·자동화', tagline: '납품·인쇄·자동화·협업·포트폴리오',
      goal: '납품 규격·인쇄 마감·자동화·핸드오프까지 실무 흐름을 완성한다', minutes: 270,
      lessons: [
        {
          id: 'ps-19', title: '실무 파일 워크플로 — 명명·버전·스마트 오브젝트', minutes: 45,
          why: '납품 후 "그 파일에 있던 그 버전"을 찾을 수 있어야 프로다.',
          learn: [
            '폴더 규칙: 프로젝트 / 소스 / 참고 / 납품(export)',
            '레이어·그룹 명명 규칙(BG_ · IMG_ · TXT_ · ADJ_)과 색상 라벨',
            '버전 규칙: _v01 · _v02, 최종은 _final — 덮어쓰지 않는다',
            '스마트 오브젝트·링크(연결) vs 포함의 차이',
            '클라우드 문서·Libraries로 팀에 공유, PSD 사용설명 1쪽'
          ],
          keys: [
            { k: 'Ctrl+Shift+S', d: '다른 이름으로 저장' }, { k: 'Ctrl+Alt+Shift+W', d: 'Export As' },
            { k: 'F2', d: '레이어 이름' }, { k: 'Ctrl+G', d: '그룹' }
          ],
          example: {
            title: '납품 PSD 체크리스트',
            spec: '레이어 이름 · 그룹 · 버전 파일 · 사용설명 1쪽',
            look: ['레이어가 3단 이내 그룹으로 정리됐는지', '링크 파일이 누락되지 않았는지', '파일명에 버전·날짜가 있는지']
          },
          task: {
            name: '기존 작업물 납품 재정리',
            steps: ['기존 작업물 1개 선택', '레이어 이름·그룹·색상 라벨 규칙 적용', '버전 파일(_v01) 저장', 'PSD 사용설명 1쪽 작성'],
            deliverable: '재정리한 .psd + 사용설명 1쪽'
          },
          apply: '팀 인계용 "PSD 사용설명" 1쪽을 템플릿으로 만들어 다음 작업에 재사용',
          youtube: ['ptc-site', 'rollstory']
        },
        {
          id: 'ps-20', title: '인쇄 마감 — CMYK·블리드·재단선·PDF/X', minutes: 50,
          why: '인쇄 사고의 대부분은 해상도·블리드·컬러 모드 셋에서 시작된다.',
          learn: [
            '300ppi·CMYK 변환(프로파일 지정: Edit → Convert to Profile)',
            '블리드 3mm·안전 여백·재단선(Trim Marks) 표시',
            '오버프린트(검정 100% K만), 총잉크량 300~320% 이하 점검',
            'PDF/X-4 저장과 프리셋 설정, 폰트·이미지 포함 확인',
            '인쇄 감리 체크리스트 10항목으로 최종 점검'
          ],
          keys: [
            { k: 'Ctrl+Alt+I', d: '이미지 크기(ppi 확인)' }, { k: 'Ctrl+Alt+C', d: '캔버스 크기(블리드)' },
            { k: 'Ctrl+Shift+S', d: '사본 저장(PDF)' }, { k: 'Ctrl+;', d: '안내선 표시' }
          ],
          example: {
            title: '잘못된 인쇄 파일 vs 마감 완료 파일',
            spec: 'RGB·블리드 없음 ↔ CMYK·3mm 블리드·재단선·PDF/X-4',
            look: ['문서 프로파일이 CMYK인지', '캔버스가 블리드만큼 큰지', '재단선·안전 여백']
          },
          task: {
            name: 'A4 전단 인쇄 마감본',
            steps: ['A4 전단을 300ppi·CMYK로 변환', '블리드 3mm 캔버스 + 재단선·안전 여백', 'PDF/X-4로 저장', '체크리스트 10항목 점검 메모'],
            deliverable: '인쇄 마감 PDF 1개 + 체크리스트 메모'
          },
          apply: '명함(90×50mm, 블리드 포함) 마감본 추가 제작',
          youtube: ['ptc-site', 'adobekr']
        },
        {
          id: 'ps-21', title: '상세페이지·광고 소재 제작 규격', minutes: 45,
          why: '한 제품으로 여러 규격을 만들 때는 "규격표"를 먼저 정하고 템플릿화해야 반복이 줄어든다.',
          learn: [
            '스마트스토어 상세 860×1200, 인스타/메타 1080×1080, 1080×1920(스토리·릴스)',
            '규격별 세이프 영역과 모바일 첫 화면(상단 3초 훅)',
            '공통 템플릿화: 배경·그리드·폰트 크기 규칙을 정해 복제',
            '해상도·용량 비교표 만들기 — 채널별 제한 확인',
            '가독성 수치: 모바일에서 본문 최소 크기·여백 기준'
          ],
          keys: [
            { k: 'Ctrl+N', d: '새 문서' }, { k: 'Ctrl+Alt+I', d: '이미지 크기' },
            { k: 'Ctrl+Shift+N', d: '새 레이어' }, { k: 'Ctrl+Alt+W', d: 'Export As' }
          ],
          example: {
            title: '규격별 해상도 비교표',
            spec: '860×1200 · 1080×1080 · 1080×1920 · 용도·특징 정리',
            look: ['각 규격의 세이프 영역', '모바일에서 잘리는 부분', '파일 용량']
          },
          task: {
            name: '제품 3규격 소재 세트',
            steps: ['제품 1개로 860×1200 상세 배너', '1080×1080 광고 소재', '1080×1920 스토리 소재', '공통 템플릿 레이어 구조로 정리', '각각 내보내기'],
            deliverable: '3규격 이미지 + 템플릿 .psd'
          },
          apply: '모바일 첫 화면(상단 3초 훅) 기준으로 카피를 재배치한 버전 저장',
          youtube: ['rollstory', 'ptc-site']
        },
        {
          id: 'ps-22', title: '배치·자동화 — Actions·이미지 프로세서', minutes: 45,
          why: '반복 작업은 액션 하나로 줄인다. 손으로 20번 하지 말고 한 번 녹화해서 10번 돌린다.',
          learn: [
            '액션 녹화·재생·단축키 지정, Actions 패널에서 세트 관리',
            '이미지 프로세서(File → Scripts → Image Processor): 일괄 리사이즈·포맷',
            '데이터 세트(변수·데이터 세트): 명찰·수료증 5장 자동 생성',
            '스크립트 맛보기 — Photoshop JSX로 간단한 자동화',
            '자동화 전 테스트 폴더에서 1장 검증'
          ],
          keys: [
            { k: 'F12', d: '액션 재생(기본 단축키)' }, { k: 'Alt+F9', d: 'Actions 패널' },
            { k: 'Ctrl+Shift+N', d: '새 레이어' }, { k: 'Ctrl+Alt+S', d: '사본 저장' }
          ],
          example: {
            title: '20장 일괄 리사이즈·워터마크',
            spec: '액션 1개 + 이미지 프로세서 · 폴더 단위 처리',
            look: ['워터마크 위치·불투명도가 같은지', '파일명 규칙이 유지되는지', '원본은 건드리지 않았는지']
          },
          task: {
            name: '액션 + 일괄 처리',
            steps: ['워터마크 삽입 + 리사이즈 액션 녹화', '액션에 단축키 지정', '폴더 10장을 일괄 처리', '결과 파일명·개수 확인'],
            deliverable: '액션 세트(.atn) + 결과 이미지 10장'
          },
          apply: '데이터 세트로 명찰·수료증 5장 자동 생성 — 텍스트 소스만 바꿔 일괄 출력',
          youtube: ['ptc-site', 'designbase']
        },
        {
          id: 'ps-23', title: '포토샵↔일러스트레이터↔AE 핸드오프', minutes: 40,
          why: '툴 사이를 옮길 때 "무엇을 벡터로, 무엇을 레이어로" 남길지 정해 두면 재작업이 없다.',
          learn: [
            'PSD-일러스트레이터 스마트 오브젝트 왕복(그대로 유지)',
            'Illustrator 레이어를 Photoshop으로 가져오기(열기 → 레이어 유지)',
            'CC Libraries로 색·문자 스타일 공유',
            'After Effects로 보낼 때 레이어 이름·그룹 유지, AE Open in After Effects',
            '합성 소재(이미지)는 벡터와 분리 — 납품 파일에 포함 여부 정리'
          ],
          keys: [
            { k: 'Ctrl+Shift+S', d: '저장' }, { k: 'Ctrl+O', d: '일러스트레이터 파일 열기' },
            { k: 'Ctrl+G', d: '그룹(레이어 정리)' }, { k: 'Alt+Shift+[ ]', d: '레이어 다중 선택' }
          ],
          example: {
            title: '로고·일러스트 합성 워크플로',
            spec: '포토샵 합성 소재 + 일러스트레이터 벡터 결합',
            look: ['스마트 오브젝트 더블클릭으로 원본이 열리는지', '벡터가 흐려지지 않았는지', '레이어 이름이 유지되는지']
          },
          task: {
            name: '툴 간 결합 납품 파일',
            steps: ['포토샵 합성 소재 준비', '일러스트레이터 벡터를 스마트 오브젝트로 배치', '필요 레이어 정리', '납품 파일로 저장'],
            deliverable: '결합 .psd + 원본 .ai'
          },
          apply: '움직이는 배너로 넘길 레이어 정리 — AE에서 이름이 그대로 보이게',
          youtube: ['adobe-learn', 'rollstory']
        },
        {
          id: 'ps-24', title: '포트폴리오·케이스 스터디', minutes: 45,
          why: '결과만 보여 주면 도구는 보이지만, 과정을 보여 주면 실력이 보인다.',
          learn: [
            '케이스 스터디 구조: 문제 → 제약(규격·기한) → 과정 → 결과 → 배운 점',
            '비포/애프터·레이어 구조·시간·수치(전환율·조회수) 기록',
            'Behance·노트폴리오 형식에 맞춘 커버 + 본문 1p',
            '본인 작업물에서 개인정보·클라이언트 보호 가리기',
            '베스트 6작을 골라 PDF 포트폴리오 1장으로'
          ],
          keys: [
            { k: 'Ctrl+N', d: '케이스 스터디 문서' }, { k: 'Ctrl+Alt+W', d: 'Export As' },
            { k: 'Ctrl+Shift+S', d: 'PDF 사본 저장' }
          ],
          example: {
            title: '케이스 스터디 1편',
            spec: '문제 → 과정 → 결과 · 이미지 3~5컷 · 1페이지',
            look: ['첫 화면에 결과가 보이는지', '수치·기간이 구체적으로 적혔는지', '클라이언트 정보가 가려졌는지']
          },
          task: {
            name: '케이스 스터디 1p',
            steps: ['최근 작업 1건 선택', '문제·과정·결과 3단 구성', '이미지 3~5컷 정리', 'PDF·PNG 내보내기'],
            deliverable: '케이스 스터디 1p (PDF 또는 PNG)'
          },
          apply: '포트폴리오 PDF 1장(베스트 6작)으로 정리 — 지원·제안서에 첨부할 버전',
          youtube: ['behance', 'notefolio', 'rollstory']
        },
        {
          type: 'capstone', id: 'ps-c4', title: '캡스톤 C4 · 실무 납품 패키지', minutes: 90,
          why: '프로 6레슨(파일 워크플로·인쇄 마감·규격·자동화·핸드오프·케이스)을 하나의 납품 세트로 묶는다.',
          learn: [
            '광고 소재 3규격 + 인쇄용 PDF + PSD 정리본 + 사용설명 1쪽 + 케이스 스터디 1p',
            '모든 납품물의 파일명·버전·컬러 모드 일치',
            '납품 목록(체크리스트)을 먼저 만들고 채운다'
          ],
          keys: [{ k: 'Ctrl+Alt+W', d: 'Export As' }, { k: 'Ctrl+Shift+S', d: 'PDF 사본 저장' }, { k: 'F12', d: '액션 재생' }],
          example: {
            title: '납품 ZIP',
            spec: '소재 3종 · 인쇄 PDF 1종 · PSD · 사용설명 · 케이스 스터디',
            look: ['압축을 풀었을 때 폴더 구조가 보이는지', '규격·파일명이 하나로 통일됐는지', '체크리스트 5항목이 모두 있는지']
          },
          task: {
            name: '실무 납품 패키지',
            steps: ['광고 소재 3종(ps-21 기준)', '인쇄용 PDF 1종(ps-20 기준)', 'PSD 정리본(ps-19 기준)', '사용설명 1쪽', '케이스 스터디 1p', '납품 ZIP으로 묶기'],
            deliverable: '납품 ZIP 1개'
          },
          apply: '납품 세트를 포트폴리오 사이트에 게시 — 표지·과정 컷 추가',
          rubric: ['규격·설정 준수(규격·컬러·해상도)', '비파괴 레이어 구조·파일 정리', '납품 완성도(누락 없음)', '제출물·메모 기록'],
          youtube: ['ptc-site', 'rollstory', 'behance']
        }
      ]
    }
  ],

  /* 배지 — 조건은 app.js에서 판정 */
  badges: [
    { id: 'first-doc',    title: '첫 문서',        desc: 'ps-01 완료', icon: '📄' },
    { id: 'first-cutout', title: '첫 누끼',        desc: 'ps-03 완료', icon: '✂️' },
    { id: 'layer-master', title: '레이어 정리왕',  desc: 'ps-02 · ps-19 완료', icon: '🗂️' },
    { id: 'pen-master',   title: '펜툴 통과',      desc: 'ps-07 완료', icon: '✒️' },
    { id: 'print-pass',   title: '인쇄 마감 통과', desc: 'ps-20 완료', icon: '🖨️' },
    { id: 'auto-pro',     title: '자동화 첫 액션', desc: 'ps-22 완료', icon: '⚡' },
    { id: 'first-capstone', title: '첫 캡스톤',    desc: '캡스톤 C1 완료', icon: '🏁' },
    { id: 'streak-7',     title: '7세션 연속',     desc: '학습일 7회 연속 완료', icon: '🔥' }
  ]
};
