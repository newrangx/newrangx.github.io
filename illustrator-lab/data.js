/* 일러스트레이터 Study — 커리큘럼 데이터 (2026-12-21, 24레슨 + 캡스톤 4)
   출처: documents/2026-12-21_피클_디자인툴3종_학습사이트_시장조사.md §4.2
   유튜브·공식 링크는 2026-12-20~21 조사값. 링크가 깨지면 각 항목의 '검색으로 찾기'(fallback)를 쓴다. */
(function () {
  'use strict';

  var YT = {
    envato: {
      label: 'Adobe Illustrator for Beginners | FREE COURSE (3:17:14)',
      channel: 'Envato Tuts+', url: 'https://www.youtube.com/watch?v=Ib8UBwu3yGA', kind: 'video',
      note: 'Dan Scott의 풀코스. 도형·쉐입 빌더·곡률·펜·브러시·컬러·타이포·패턴·이미지 트레이스·내보내기를 단원별 연습과 함께 다룹니다.'
    },
    envatoLogo: {
      label: 'Mastering Logo Design in Adobe Illustrator',
      channel: 'Envato Tuts+', url: 'https://youtu.be/YycxaAK2MZ4', kind: 'video',
      note: '로고 설계 과정 — 아이디어에서 최종 마크까지.'
    },
    tuts: {
      label: 'Learn Adobe Illustrator 시리즈 (글+영상)',
      channel: 'Envato Tuts+', url: 'https://design.tutsplus.com/series/learn-adobe-illustrator--cms-1110', kind: 'video',
      note: '단원별 글과 영상, 소스 파일·연습문제가 함께 있는 시리즈.'
    },
    adobeKnow: {
      label: 'Get to know Illustrator',
      channel: 'Adobe Learn', url: 'https://www.adobe.com/learn/illustrator/web/ai-basics-fundamentals', kind: 'official',
      note: '공식 기초 — 작업 공간·아트보드·저장.'
    },
    adobeTech: {
      label: 'Essential techniques for beginners',
      channel: 'Adobe Learn', url: 'https://www.adobe.com/learn/illustrator/web/illustration-techniques', kind: 'official',
      note: '공식 — 도형·패스파인더·곡률·문자 기술.'
    },
    adobeLearn: {
      label: 'Learn Illustrator — 튜토리얼 모음',
      channel: 'Adobe Learn', url: 'https://www.adobe.com/learn/illustrator', kind: 'official',
      note: 'Hands-on 튜토리얼(로고·패키지 목업·패턴·레터링).'
    },
    adobeBrand: {
      label: 'Branding and identity 학습 경로 (2시간 42분)',
      channel: 'Adobe Learn', url: 'https://www.adobe.com/learn/illustrator/paths/branding-and-identity', kind: 'official',
      note: 'Orientation → Build skills → Next level 경로형 커리큘럼.'
    },
    designbase: {
      label: '일러스트레이터 기초 강좌 (17강)',
      channel: '디자인베이스', url: 'https://designbase.co.kr/category/illustrator_course/', kind: 'video',
      note: '한국어 기능 단위 실무 예제(로고·명함·패턴·그레인).'
    },
    jovely: {
      label: '일러스트레이터 기초 1~4강',
      channel: '조블리 영상편집&디자인 클래스', url: 'https://www.youtube.com/@jovelyclass', kind: 'video',
      note: '왕초보 눈높이의 한국어 기초 강좌.'
    },
    dansky: {
      label: 'Dansky — 펜툴·로고·패턴·아이콘',
      channel: 'Dansky', url: 'https://www.youtube.com/@ForeverDansky', kind: 'video',
      note: '99.6만 구독. 펜툴·브랜딩·타이포·아이소메트릭 실전 워크플로.'
    },
    danskyMaster: {
      label: 'The Adobe Illustrator Masterclass 소개',
      channel: 'Dansky', url: 'https://www.youtube.com/watch?v=-s2-lI6J3uc', kind: 'video',
      note: '10모듈 유료 코스의 구성 미리보기.'
    },
    spoons: {
      label: 'Spoon Graphics — 레트로·타이포·패턴',
      channel: 'Spoon Graphics', url: 'https://www.youtube.com/@spoongraphics', kind: 'video',
      note: '58.1만 구독. 그레인 셰이딩·커스텀 타이포·빈티지 그래픽.'
    },
    spoonType: {
      label: 'How To Create Custom Type Designs in Adobe Illustrator',
      channel: 'Spoon Graphics', url: 'https://www.youtube.com/watch?v=Rt15_OclsyI', kind: 'video',
      note: '커스텀 타이포 제작 전 과정.'
    },
    rollstory: {
      label: 'Adobe 실무 강좌 — 인쇄·패키지·포트폴리오',
      channel: '롤스토리디자인연구소', url: 'https://www.youtube.com/@rollstory', kind: 'video',
      note: '32.7만 구독. 국내 인쇄·제작 감각의 실무 강좌.'
    },
    adobeKorea: {
      label: '어도비코리아 — 공식 한국어 튜토리얼',
      channel: '어도비코리아', url: 'https://www.youtube.com/@AdobeKorea', kind: 'video',
      note: '공식 한국어 신기능·튜토리얼.'
    }
  };

  /* 추천 링크 1개 = 원본 URL + 채널명 + fallback 검색 URL */
  function yt(key, query) {
    var v = YT[key];
    if (!v) throw new Error('unknown youtube key: ' + key);
    var q = query || (v.channel + ' ' + v.label.replace(/\s*\(.*?\)\s*/g, ' '));
    return {
      label: v.label, channel: v.channel, url: v.url, kind: v.kind, note: v.note,
      search: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q)
    };
  }

  function L(o) {
    return {
      id: o.id, num: o.num, type: 'lesson', stageId: o.stageId,
      title: o.title, minutes: o.minutes, why: o.why,
      learn: o.learn, keys: o.keys || [],
      example: o.example, exampleSpec: o.exampleSpec || [], exampleWatch: o.exampleWatch || [],
      task: { name: o.taskName, steps: o.steps || [], deliverable: o.deliverable || '' },
      apply: o.apply, applyNote: o.applyNote || '',
      youtube: o.youtube || []
    };
  }

  function C(o) {
    return {
      id: o.id, num: o.num, type: 'capstone', stageId: o.stageId, capLabel: o.capLabel,
      title: o.title, minutes: o.minutes, why: o.why,
      learn: o.learn, keys: o.keys || [],
      example: o.example, exampleSpec: o.exampleSpec || [], exampleWatch: o.exampleWatch || [],
      task: { name: o.taskName, steps: o.steps || [], deliverable: o.deliverable || '' },
      apply: o.apply, applyNote: o.applyNote || '',
      youtube: o.youtube || []
    };
  }

  /* ───────────────────────── 1단계 · 초급 (225분) ───────────────────────── */
  var s1 = [
    L({
      id: 'ai-01', num: 1, stageId: 'ai-s1',
      title: '벡터와 아트보드 — 문서 세팅',
      minutes: 30,
      why: '아트보드 규격과 컬러 모드가 틀리면 납품 단계에서 다시 만들어야 한다. 시작 세팅을 고정해 둔다.',
      learn: [
        '벡터(패스·앵커·핸들)와 비트맵의 차이 — 확대해도 깨지지 않는 이유와 저장 구조',
        '새 문서(Ctrl+N): 프로필(웹 RGB / 인쇄 CMYK), 단위(px·mm), 아트보드 개수와 간격',
        '아트보드 도구(Shift+O)로 크기·이름·복제, 아트보드 패널에서 순서 정리',
        '눈금자(Ctrl+R)·안내선(Ctrl+; 표시/숨김)·그리드(Ctrl+\')·스마트 가이드(Ctrl+U)',
        '작업 영역 저장(Window > Workspace)과 필수 패널(제어·정렬·패스파인더·스와치·레이어) 배치'
      ],
      keys: ['Ctrl+N', 'Shift+O', 'Ctrl+R', 'Ctrl+;', 'Ctrl+U', 'Ctrl+0'],
      example: '한 파일에 아트보드 3개를 나란히 둔다 — 명함 90×50mm(CMYK, 블리드 3mm), 인스타 카드 1080×1080px(RGB), A4 210×297mm. 아트보드 패널에 이름을 붙여 저장한다.',
      exampleSpec: [
        ['아트보드', '3개 — biz_90x50 / card_1080 / a4_210x297'],
        ['단위·모드', '명함·A4는 mm·CMYK, 카드는 px·RGB'],
        ['안내선', '명함 4면 3mm 안전 여백, A4 4면 3mm 블리드'],
        ['저장', 'ai-01_artboards.ai (PDF 호환 켜기)']
      ],
      exampleWatch: [
        '아트보드마다 단위와 컬러 모드를 따로 가져갈 수 있는지(문서 설정 vs 아트보드 옵션)',
        '아트보드 도구에서 이름을 더블클릭해 바꾸는 위치',
        '스마트 가이드가 켜졌을 때 정렬선이 어떻게 붙는지'
      ],
      taskName: '아트보드 3종 문서 세팅',
      steps: [
        '새 문서(Ctrl+N)로 웹 RGB·px 단위의 1080×1080px 아트보드를 만들고 이름을 card_1080으로 붙인다',
        '아트보드 도구(Shift+O)로 명함 90×50mm 아트보드를 추가하고 이름을 biz_90x50으로 붙인다',
        'A4 210×297mm 아트보드를 추가하고 이름을 a4_210x297로 붙인다',
        '명함 아트보드에 3mm 안전 여백 안내선을 4면에 배치한다',
        '아트보드 패널에서 이름·순서를 확인하고 .ai로 저장한다'
      ],
      deliverable: '아트보드 3개와 안내선이 보이는 .ai 파일 + 아트보드 패널 스크린샷 1장',
      apply: '실무 제안서 표지(1920×1080px)를 같은 이름 규칙으로 추가하고, 자주 쓰는 3규격을 새 문서 프리셋으로 저장한다.',
      applyNote: '다음부터 Ctrl+N > 저장된 프리셋에서 3규격을 한 번에 불러온다.',
      youtube: [
        yt('envato', 'Envato Tuts+ Adobe Illustrator for Beginners artboard workspace'),
        yt('adobeKnow', 'Adobe Learn Get to know Illustrator artboard workspace'),
        yt('designbase', '디자인베이스 일러스트레이터 아트보드 문서 만들기')
      ]
    }),
    L({
      id: 'ai-02', num: 2, stageId: 'ai-s1',
      title: '도형과 쉐입 빌더·패스파인더 기초',
      minutes: 40,
      why: '도형을 합치고 빼는 조합만으로 아이콘·로고 골격의 대부분이 나온다. 손으로 그리기 전에 도형부터 조립한다.',
      learn: [
        '기본 도형 도구(M 사각형, L 원, 다각형·별)와 클릭 입력으로 정확한 크기 지정',
        '쉐입 빌더(Shift+M): 겹친 영역을 합치기·빼기·교차로 바로 조각',
        '패스파인더 패널(Shift+Ctrl+F9): 합치기·빼기·교차·제외, 확장(Expand)',
        '정렬·분포(Shift+F7)와 시각적 중심 보정, 그룹(Ctrl+G)·그룹 해제(Ctrl+Shift+G)',
        '스마트 가이드(Ctrl+U)·격자 스냅으로 균일한 간격 유지'
      ],
      keys: ['M', 'L', 'Shift+M', 'Shift+F7', 'Shift+Ctrl+F9', 'Ctrl+G', 'Ctrl+Shift+G'],
      example: '정사각형 2개와 원 3개를 쉐입 빌더로 합치고 빼서 만든 기본 아이콘 4종(집·카메라·재생·잠금) 골격. 겹친 선을 남기지 않고 정렬선에 맞춘다.',
      exampleSpec: [
        ['아트보드', '1080×1080px, 아이콘 4종 2×2 배치'],
        ['조합', '도형 5개 이하로 아이콘 1개'],
        ['정렬', '정렬 패널의 키 오브젝트 기준, 간격 40px'],
        ['저장', 'ai-02_shapes.ai']
      ],
      exampleWatch: [
        '쉐입 빌더에서 Alt(빼기)·Shift(합치기 영역 고정)를 언제 누르는지',
        '패스파인더 적용 전과 후의 앵커 개수 차이',
        '시각적 중심 때문에 정렬 패널 값과 눈으로 보는 중심이 다른 경우'
      ],
      taskName: '도형 5개로 아이콘 3종',
      steps: [
        '하트·별·종 아이콘 3종의 골격을 도형 조합으로 설계한다',
        '쉐입 빌더(Shift+M)로 합치기·빼기를 각각 1회 이상 사용한다',
        '패스파인더로 불필요한 겹친 선을 제거한다',
        '정렬 패널(Shift+F7)로 아이콘 3종의 중심과 간격을 맞춘다',
        '아이콘 3종을 아트보드에 나란히 정렬해 저장한다'
      ],
      deliverable: '아이콘 3종 .ai + 완성 화면 캡처 1장',
      apply: '같은 아이콘을 16·32·64px 크기로 각각 맞춰 픽셀 정렬하고, 세트로 묶어 내보낸다.',
      applyNote: '작은 크기에서는 선 굵기와 간격을 키워 1px 이하 여백을 없앤다.',
      youtube: [
        yt('envato', 'Envato Tuts+ Illustrator Shape Builder Pathfinder beginner'),
        yt('adobeTech', 'Adobe Illustrator Essential techniques shape builder pathfinder'),
        yt('designbase', '디자인베이스 일러스트레이터 쉐입 빌더 패스파인더')
      ]
    }),
    L({
      id: 'ai-03', num: 3, stageId: 'ai-s1',
      title: '펜툴과 곡률 도구 — 패스 다루기',
      minutes: 45,
      why: '곡선 품질은 핸들 방향과 앵커 수에서 결정된다. 앵커를 줄이면 패스가 깔끔해지고 수정도 빨라진다.',
      learn: [
        '펜툴(P): 클릭 = 각진 앵커, 드래그 = 곡선 핸들. 핸들 길이와 방향이 곡률을 만든다',
        '직접 선택(A)·앵커 도구(Shift+C)로 핸들 재조정, 앵커 추가(+)·삭제(-)',
        '곡률 도구(Shift+~): 클릭만으로 부드러운 곡선 — 원호·물결에 빠르다',
        '패스 연결(Ctrl+J)·가위 도구(C)로 자르기, 패스 지우개·연결',
        '단순화(Object > Path > Simplify)로 앵커 줄이기, 패스 방향과 열린/닫힌 패스'
      ],
      keys: ['P', 'Shift+~', 'A', 'Shift+C', 'Ctrl+J', 'C', 'Ctrl+2', 'Shift+Ctrl+P'],
      example: '잎사귀 3개와 물결 라인 1개를 곡률 도구와 펜툴로 각각 트레이싱한다. 곡선 하나당 앵커 8개 이내로 정리하고 200% 확대에서 핸들 어긋남이 없는지 본다.',
      exampleSpec: [
        ['아트보드', '1080×1080px, 참고 이미지 1장 + 패스 4개'],
        ['앵커', '곡선 1개당 8개 이내'],
        ['확대', '200%에서 핸들 방향 확인'],
        ['레이어', '참고 이미지(잠금) / 패스(작업) 분리']
      ],
      exampleWatch: [
        '펜툴로 한 번에 곡선을 만들 때 드래그 시작·끝 위치',
        '곡률 도구가 앵커를 자동으로 곡선 앵커로 바꾸는 지점',
        '단순화 수치를 올렸을 때 형태가 무너지는 기준'
      ],
      taskName: '곡선 개체 1개 직접 트레이싱',
      steps: [
        '참고 이미지를 배치(Shift+Ctrl+P)하고 잠근다(Ctrl+2)',
        '펜툴로 곡선 개체(잎·물결·산 중 1개)의 외곽을 따라 그린다',
        '곡률 도구(Shift+~)로 2차 패스 1개를 추가한다',
        '앵커 수를 확인하고 불필요한 앵커를 삭제·단순화한다',
        '참고 이미지를 숨기고 200%로 확대해 곡선 매끄러움을 확인한다'
      ],
      deliverable: '완성 패스 .ai + 200% 확대 캡처 1장',
      apply: '방금 만든 패스에 오프셋 패스(Object > Path > Offset Path)로 이중 테두리를 만들어 굿즈 외곽선에 재사용한다.',
      applyNote: '오프셋 값은 인쇄 재단 여백(보통 2~3mm)과 맞춰 두면 스티커·상장 외곽선에 바로 쓴다.',
      youtube: [
        yt('dansky', 'Dansky Illustrator pen tool curvature tool tutorial'),
        yt('envato', 'Envato Tuts+ Illustrator Pen tool Curvature tool'),
        yt('designbase', '디자인베이스 일러스트레이터 펜툴 곡률 도구')
      ]
    }),
    L({
      id: 'ai-04', num: 4, stageId: 'ai-s1',
      title: '채색 — 면·선·스와치·그라디언트',
      minutes: 35,
      why: '전역 색상과 스와치를 쓰면 색 변경이 1클릭으로 끝난다. 개별 오브젝트에 색을 직접 칠하지 않는다.',
      learn: [
        '채움/획(X), 채움·획 교환(Shift+X), 스포이드(I)로 스타일 복사',
        '스와치 패널과 전역 색상(Global) — 색 1개를 바꾸면 연결된 모든 오브젝트가 바뀐다',
        '그라디언트(G)·그라디언트 패널(Ctrl+F9)과 자유형 그라디언트',
        '획 패널: 두께·캡(둥근/각진)·모서리·점선·화살표',
        '색상 가이드·색상 패널(F6)로 배색 잡기, 색상 모드(RGB/CMYK) 확인'
      ],
      keys: ['X', 'Shift+X', 'I', 'G', 'Ctrl+F9', 'F6'],
      example: '5색 팔레트(주황 #F08A00, 먹 #1B1F24, 크림 #F7F0E6, 슬레이트 #334155, 라이트 그레이 #E4E7EC)를 스와치에 등록하고, 강조색 1개를 전역 색상으로 지정해 아이콘 세트에 면·선·강조를 구분해 채색한다.',
      exampleSpec: [
        ['팔레트', '5색 — 강조 #F08A00 전역 색상'],
        ['면·선', '면 1색 + 획 1색 + 강조 1색 규칙'],
        ['획', '둥근 캡·둥근 모서리, 굵기 통일'],
        ['저장', 'ai-04_color.ai (스와치 패널 포함)']
      ],
      exampleWatch: [
        '전역 색상과 일반 스와치의 아이콘 차이',
        '그라디언트(G) 핸들의 시작·끝 위치로 방향 바꾸기',
        '획 정렬을 안쪽·중앙·바깥쪽 중 어디에 두는지'
      ],
      taskName: '5색 팔레트로 아이콘 세트 채색',
      steps: [
        '스와치 패널에 5색을 추가한다',
        '그중 강조색 1개를 전역 색상으로 등록한다',
        '만든 아이콘 3종에 채움·획을 구분해 채색한다',
        '전역 색상 값을 바꿔 전체 색이 함께 바뀌는지 확인한다',
        '그라디언트(G) 1개를 배경 요소에 적용한다'
      ],
      deliverable: '채색 완료 아이콘 세트 .ai + 스와치 패널 스크린샷',
      apply: '전역 색상으로 색 1개를 바꿔 브랜드 버전 2종(오리지널·모노)을 한 파일에서 만들어 비교한다.',
      applyNote: '모노 버전은 색을 빼는 게 아니라 명도 차이로 구분이 살아 있는지 확인한다.',
      youtube: [
        yt('designbase', '디자인베이스 일러스트레이터 채색 스와치 그라디언트'),
        yt('envato', 'Envato Tuts+ Illustrator color swatches global color gradient'),
        yt('adobeLearn', 'Adobe Learn Illustrator color swatches gradient')
      ]
    }),
    L({
      id: 'ai-05', num: 5, stageId: 'ai-s1',
      title: '타이포 기초 — 문자·아웃라인·정렬',
      minutes: 40,
      why: '아웃라인은 마지막에 따로 보관한다. 원본 텍스트가 없으면 글자 하나 고치는 데 다시 그려야 한다.',
      learn: [
        '문자 도구(T): 포인트 문자(클릭)와 영역 문자(드래그)의 차이',
        '문자 패널(Ctrl+T): 자간·행간·커닝·세로/가로 배율',
        '아웃라인(Ctrl+Shift+O)으로 글자를 도형으로 변환, 되돌리기(Ctrl+Z)',
        '글자 크기·굵기·색으로 위계 만들기 — 3단 이내',
        '단어 변형 도구(Shift+T)·글자 변형으로 로고 글자 다듬기, 정렬(Shift+F7)'
      ],
      keys: ['T', 'Ctrl+T', 'Ctrl+Shift+O', 'Shift+T', 'Shift+F7'],
      example: '같은 회사명으로 텍스트 로고 2안 — 자간·굵기·글자 변형으로 형태를 구분하고, 원본 텍스트 레이어를 숨긴 채 아웃라인 버전과 함께 보관한다.',
      exampleSpec: [
        ['아트보드', '2개(2안 비교), 각 1080×1080px'],
        ['레이어', '원본 텍스트(숨김·잠금) + 아웃라인'],
        ['위계', '제목 1 + 보조 문구 1'],
        ['저장', 'ai-05_type.ai']
      ],
      exampleWatch: [
        '포인트 문자와 영역 문자를 바꿀 때 기준점(오버플로) 위치',
        '아웃라인 전후의 자간 차이와 커닝 조정 방법',
        '단어 변형 도구의 기준점 핸들을 어디에 두는지'
      ],
      taskName: '텍스트 로고 2안',
      steps: [
        '포인트·영역 문자로 로고 문구 1개를 입력한다',
        '자간·행간을 조정해 2안의 형태를 구분한다',
        '원본 텍스트를 복제해 백업 레이어에 두고 잠근다(Ctrl+2)',
        '아웃라인(Ctrl+Shift+O)을 적용해 도형으로 변환한다',
        '글자 일부를 단어 변형 도구로 변형한 뒤 윤곽을 정리한다'
      ],
      deliverable: '텍스트 로고 2안 .ai (원본 텍스트 레이어 + 아웃라인 레이어 포함)',
      apply: '같은 로고의 한글·영문 버전을 만들고 최소 크기(가로 20mm)에서도 읽히는지 확인한다.',
      applyNote: '최소 크기에서는 자간을 조금 넓히고 장식 요소를 덜어낸다.',
      youtube: [
        yt('adobeLearn', 'Adobe Learn Illustrator typography type tool outline'),
        yt('designbase', '디자인베이스 일러스트레이터 문자 타이포 아웃라인'),
        yt('envato', 'Envato Tuts+ Illustrator typography type tool')
      ]
    }),
    L({
      id: 'ai-06', num: 6, stageId: 'ai-s1',
      title: '저장과 내보내기 — AI·SVG·PDF·PNG',
      minutes: 35,
      why: '용도마다 포맷이 다르다. 웹은 SVG, 인쇄·공유는 PDF, 클라이언트 원본은 .ai로 건넨다.',
      learn: [
        '.ai 저장(파일 옵션: PDF 호환·연결 이미지 포함·ICC 프로필)',
        'PDF 저장(다른 이름으로 저장 Ctrl+Shift+S, Adobe PDF 프리셋)',
        'SVG 저장(글자는 아웃라인, CSS 속성·반응형 옵션)',
        'Export for Screens(Ctrl+Alt+E)로 아트보드·크기별 PNG 일괄 내보내기',
        'Export As와 Save for Web(Alt+Shift+Ctrl+S) 차이, 파일명 규칙'
      ],
      keys: ['Ctrl+S', 'Ctrl+Shift+S', 'Ctrl+Alt+S', 'Ctrl+Alt+E', 'Alt+Shift+Ctrl+S'],
      example: '로고 1개를 .ai(원본), .pdf(인쇄·공유), .svg(웹), .png 3크기(64·256·512px)로 내보낸 세트. 내보낸 파일을 용도별 폴더에 나눠 둔다.',
      exampleSpec: [
        ['원본', 'logo.ai — PDF 호환 켜기'],
        ['공유·인쇄', 'logo.pdf — High Quality Print'],
        ['웹', 'logo.svg — 글자 아웃라인'],
        ['이미지', 'logo_64.png / logo_256.png / logo_512.png']
      ],
      exampleWatch: [
        'SVG 저장 옵션에서 글자 아웃라인 설정',
        'Export for Screens에서 아트보드 이름이 파일명이 되는 방식',
        'PDF 저장 시 "편집 기능 유지" 체크 여부'
      ],
      taskName: '로고 1개 4포맷 내보내기',
      steps: [
        '.ai 원본을 저장한다',
        'PDF로 다른 이름 저장(Ctrl+Shift+S)한다',
        'SVG로 저장하고 글자가 아웃라인 상태인지 확인한다',
        'Export for Screens(Ctrl+Alt+E)로 PNG 3크기를 일괄 내보낸다',
        '내보낸 파일을 용도별 폴더로 정리한다'
      ],
      deliverable: '로고 1개의 .ai·.pdf·.svg·.png(3크기) 6개 파일',
      apply: 'Export for Screens 프리셋(접두어·배율 1x·2x)을 저장해 반복 납품에 사용한다.',
      applyNote: '납품 폴더를 `원본 / 공유 / 웹 / 이미지` 4개로 고정하면 매번 같은 구조로 건넨다.',
      youtube: [
        yt('adobeLearn', 'Adobe Learn Illustrator export SVG PDF PNG Export for Screens'),
        yt('spoons', 'Spoon Graphics Illustrator export SVG PNG'),
        yt('envato', 'Envato Tuts+ Illustrator export save for web')
      ]
    })
  ];
  var c1 = C({
    id: 'ai-c1', num: 1, stageId: 'ai-s1', capLabel: '캡스톤 C1',
    title: '텍스트 기반 로고 1안',
    minutes: 90,
    why: '1~6레슨을 한 번에 묶는다. 도형·펜툴·채색·타이포·내보내기가 실제 로고 1안으로 이어지는지 확인한다.',
    learn: [
      '로고 제작 순서: 아이디어 스케치 → 골격(도형·펜툴) → 채색 → 타이포 → 버전 정리 → 내보내기',
      '단색·반전·가로형 3버전은 같은 골격을 유지해야 한다',
      '아트보드 3개에 버전별로 배치하고 이름을 붙인다',
      '내보내기 전 불필요한 앵커·겹친 선을 정리한다'
    ],
    keys: ['Shift+O', 'Shift+M', 'Ctrl+Shift+O', 'Ctrl+Alt+E'],
    example: '텍스트 기반 로고 1안과 단색·반전·가로형 3버전. 아트보드 3개(정사각·가로형·반전)에 배치하고 PNG 3크기로 내보낸다.',
    exampleSpec: [
      ['아트보드', '3개 — 정사각 / 가로형 / 반전'],
      ['버전', '컬러·단색·반전'],
      ['팔레트', '5색 이내, 강조 1색'],
      ['내보내기', 'PNG 64·256·512px']
    ],
    exampleWatch: [
      '세 버전의 글자 비례가 같은지',
      '단색에서 형태 구분이 유지되는지',
      '여백(클리어 스페이스)이 충분한지'
    ],
    taskName: '로고 3버전 완성',
    steps: [
      '로고 아이디어 스케치(종이 또는 아트보드)를 3안 만든다',
      '도형·펜툴로 심볼 또는 글자 골격을 제작한다',
      '5색 팔레트로 채색하고 전역 색상을 등록한다',
      '타이포를 정리하고 원본 텍스트 레이어를 보관한다',
      '단색·반전·가로형 3버전을 아트보드 3개에 배치한다',
      'PNG 3크기로 내보내고 제작 메모를 1줄 남긴다'
    ],
    deliverable: '로고 3버전 .ai + PNG 3크기 + 제작 메모',
    apply: '완성 로고를 명함 90×50mm 아트보드에 적용한 미리보기 1장을 추가한다.',
    applyNote: '로고 최소 크기는 인쇄 기준 가로 20mm — 그 아래에서는 심볼만 쓴다.',
    youtube: [
      yt('envatoLogo', 'Envato Tuts+ Mastering Logo Design Adobe Illustrator'),
      yt('adobeBrand', 'Adobe Learn Illustrator branding identity logo')
    ]
  });

  /* ───────────────────────── 2단계 · 중급 (250분) ───────────────────────── */
  var s2 = [
    L({
      id: 'ai-07', num: 7, stageId: 'ai-s2',
      title: '패스파인더·모양 모드·오프셋·단순화 심화',
      minutes: 40,
      why: '엠블럼처럼 복잡한 마크는 도형을 쪼개고 합치는 순서로 만든다. 패스가 살아 있어야 색·형태 수정이 된다.',
      learn: [
        '모양 모드(합치기·빼기·교차·제외)와 패스파인더의 차이 — 모양 모드는 라이브',
        '패스 찾기(Pathfinder > Pathfinders > Pathfinder)·자르기 패스로 겹친 선 정리',
        '오프셋 패스(Object > Path > Offset Path)로 안쪽·바깥쪽 여백 만들기',
        '라이브 코너(모서리 위젯)·모서리 둥글기 통일',
        '단순화(Object > Path > Simplify)·불필요한 앵커 삭제'
      ],
      keys: ['Shift+M', 'A', 'Shift+C', 'Shift+Ctrl+F9'],
      example: '도형 10개로 엠블럼 마크 1개를 만든다 — 원·방패·리본을 합치고 빼서 골격을 만든 뒤 라이브 코너로 모서리를 둥글게 맞추고 단순화로 앵커를 줄인다.',
      exampleSpec: [
        ['도형', '기본 도형 10개 이하로 시작'],
        ['모양 모드', '합치기·빼기·교차 각 1회 이상'],
        ['모서리', '라이브 코너 반지름 통일'],
        ['앵커', '단순화 후 30% 이상 감소']
      ],
      exampleWatch: [
        '모양 모드로 만든 개체를 확장해야 패스가 살아 있는 지점',
        '라이브 코너 위젯이 나타나지 않을 때(그룹 해제·확장)',
        '단순화의 직선 옵션과 곡선 정밀도 차이'
      ],
      taskName: '도형 10개로 엠블럼 마크 1개',
      steps: [
        '원·사각형·삼각형 등 기본 도형 10개로 엠블럼 골격을 구성한다',
        '모양 모드로 합치기·빼기·교차를 각각 1회 이상 사용한다',
        '라이브 코너로 모서리 둥글기를 통일한다',
        '단순화로 앵커 수를 30% 이상 줄인다',
        '패스 찾기로 겹친 선을 정리하고 그룹화한다'
      ],
      deliverable: '엠블럼 마크 .ai + 확대 캡처 1장',
      apply: '같은 엠블럼을 선 굵기 다른 3단 모노그램(원형·가로형·세로형)으로 변형한다.',
      applyNote: '3단 모노그램은 같은 시각 크기(옵티컬 사이즈)로 보이도록 굵기를 따로 조정한다.',
      youtube: [
        yt('dansky', 'Dansky Illustrator emblem badge monogram shape builder'),
        yt('adobeBrand', 'Adobe Learn Illustrator logo monogram shape modes')
      ]
    }),
    L({
      id: 'ai-08', num: 8, stageId: 'ai-s2',
      title: '반복 패턴과 브러시·심볼',
      minutes: 45,
      why: '패턴과 브러시를 직접 만들어 두면 배경·굿즈·포장지 같은 반복 작업이 빨라진다.',
      learn: [
        '패턴 만들기(Object > Pattern > Make): 타일 크기와 모티프 배치',
        '패턴 옵션(간격·겹침·타일 유형)과 패턴 편집(Ctrl+Shift+F8)',
        '아트 브러시·스캐터 브러시 만들기(새 브러시), 브러시 패널(F5)·옵션',
        '심볼 등록(드래그)·심볼 스프레이어·심볼 편집',
        '패턴 스와치를 도형에 적용해 이음매 확인'
      ],
      keys: ['B', 'Shift+B', 'F5', 'Ctrl+Shift+F8'],
      example: '같은 모티프(잎·꽃)를 반복 배치한 패턴 1종을 스와치에 등록하고, 아트 브러시 1종을 만들어 곡선 패스에 적용한다.',
      exampleSpec: [
        ['패턴', '1종 — 타일 200×200px'],
        ['브러시', '아트 브러시 1종(곡선 적용)'],
        ['적용', '사각형 배경 + 곡선 1개'],
        ['저장', 'ai-08_pattern.ai']
      ],
      exampleWatch: [
        '패턴 편집 모드에서 타일 밖 모티프가 잘리는 기준',
        '아트 브러시 생성 시 "선에 적용"의 굵기 옵션',
        '브러시 확대 시 늘어나는 문제 — 획 확장(Expand)으로 굳히기'
      ],
      taskName: '패턴 1종 + 아트 브러시 1종',
      steps: [
        '타일 크기(가로·세로)를 정하고 모티프를 배치한다',
        'Object > Pattern > Make로 패턴을 등록하고 간격·겹침을 조정한다',
        '패턴 스와치를 사각형에 적용해 이음매를 확인한다',
        '만든 도형으로 아트 브러시 1종을 생성한다',
        '곡선 패스에 브러시를 적용하고 굵기를 확인한다'
      ],
      deliverable: '패턴·브러시 .ai + 적용 화면 캡처',
      apply: '패턴을 의류·패키지 목업 위에 입혀 실제 제품 미리보기를 만든다.',
      applyNote: '목업에는 패턴을 심볼로 바꿔 배치하면 원근·굴곡을 흉내 낼 수 있다.',
      youtube: [
        yt('adobeLearn', 'Adobe Learn Illustrator pattern brush symbol'),
        yt('designbase', '디자인베이스 일러스트레이터 패턴 브러시 만들기'),
        yt('dansky', 'Dansky Illustrator pattern brush symbol tutorial')
      ]
    }),
    L({
      id: 'ai-09', num: 9, stageId: 'ai-s2',
      title: '벡터 일러스트 — 클리핑·블렌드·그라디언트',
      minutes: 45,
      why: '사진과 도형을 자르고 섞는 세 도구(클리핑·블렌드·그라디언트)로 벡터 일러스트의 완성도가 달라진다.',
      learn: [
        '클리핑 마스크(Ctrl+7) 만들기·해제(Ctrl+Alt+7), 클리핑 그룹',
        '블렌드 도구(W)·블렌드 옵션(단계 수·지정 거리)으로 형태 사이 연결',
        '그라디언트 메시·자유형 그라디언트(G)로 배경 흐름 만들기',
        '그레인·노이즈 질감을 블렌드 모드와 함께 얹기',
        '레이어 정리(F7)·이름 붙이기'
      ],
      keys: ['Ctrl+7', 'Ctrl+Alt+7', 'W', 'G', 'U', 'F7'],
      example: '사진 1장을 도형 안에 클리핑하고, 블렌드 1개와 그라디언트 메시 배경을 결합한 일러스트 1점을 만든다.',
      exampleSpec: [
        ['아트보드', '1080×1080px'],
        ['요소', '클리핑 1 + 블렌드 1 + 메시 배경 1 + 그레인'],
        ['레이어', '배경 / 클리핑 / 블렌드 / 질감 4개 이름'],
        ['저장', 'ai-09_illust.ai + PNG']
      ],
      exampleWatch: [
        '클리핑 마스크에서 맨 위 오브젝트가 마스크가 되는 순서',
        '블렌드 옵션의 "지정 단계" 숫자와 파일 크기 관계',
        '그레인 효과를 오브젝트에만 적용하는 방법'
      ],
      taskName: '클리핑 마스크 일러스트 1점',
      steps: [
        '배경(그라디언트 메시)을 만든다',
        '사진·도형을 클리핑 마스크(Ctrl+7)로 결합한다',
        '블렌드 도구(W)로 도형 2개 사이에 단계를 생성한다',
        '그레인 효과로 질감을 추가한다',
        '레이어를 이름 붙여 정리하고 저장한다'
      ],
      deliverable: '일러스트 1점 .ai + PNG 미리보기',
      apply: '같은 일러스트를 가로형·세로형 구도로 재배치해 SNS와 포스터에 함께 사용한다.',
      applyNote: '가로·세로는 같은 요소를 다시 배치하지 말고 아트보드만 바꿔 여백을 재조정한다.',
      youtube: [
        yt('spoons', 'Spoon Graphics Illustrator clipping mask blend gradient grain illustration'),
        yt('adobeLearn', 'Adobe Learn Illustrator clipping mask blend gradient'),
        yt('dansky', 'Dansky Illustrator clipping mask blend tool')
      ]
    }),
    L({
      id: 'ai-10', num: 10, stageId: 'ai-s2',
      title: '타이포 응용 — 패스 위 문자·엔벨롭·어피어런스',
      minutes: 40,
      why: '패스 위 문자와 어피어런스(다중 채움·획)를 쓰면 글자가 없어도 로고급 타이포를 만든다.',
      learn: [
        '패스 위 문자(타입 온 패스) — 곡선·원형 위에 글자 배치',
        '엔벨롭 워프(Effect > Warp)로 글자 형태 변형',
        '어피어런스 패널(Shift+F6): 채움·획·외곽선 여러 겹 쌓기',
        '스태킹(밀어내기·교차) 옵션으로 글자 병합',
        '커닝·자간 미세 조정과 아웃라인 보관'
      ],
      keys: ['T', 'Shift+F6', 'Ctrl+T', 'Ctrl+Shift+O'],
      example: '제목 타이포 1개 — 원형 패스 위 문자 + 어피어런스 3중 채움(외곽선·그림자·면)으로 입체 커스텀 타입을 만든다.',
      exampleSpec: [
        ['아트보드', '1080×1080px'],
        ['어피어런스', '채움 2 + 획 2 이상'],
        ['원본', '텍스트 레이어 숨김 보관'],
        ['저장', 'ai-10_type_art.ai + PNG']
      ],
      exampleWatch: [
        '패스 위 문자에서 시작점·중앙 정렬 핸들 조작',
        '어피어런스에서 획을 아래로 끌어 그림자 순서 만들기',
        '엔벨롭 워프 적용 후 글자 간격이 흐트러지는 부분'
      ],
      taskName: '제목 타이포 1개',
      steps: [
        '원 또는 곡선 패스를 그리고 타입 온 패스로 문구를 배치한다',
        '어피어런스 패널에 채움·획을 2개 이상 추가한다',
        '3D 느낌의 다중 스트로크·그림자를 설정한다',
        '패스 위 문자 위치 핸들로 시작점·간격을 조정한다',
        '원본 텍스트와 아웃라인 버전을 모두 보관한다'
      ],
      deliverable: '타이포 아트워크 .ai + PNG 미리보기',
      apply: '같은 타이포를 포스터(가로·세로)에 배치해 시선 흐름을 확인한다.',
      applyNote: '입체 획은 작은 크기에서 뭉치므로 포스터용 1벌, 웹용 단순 1벌로 나눠 둔다.',
      youtube: [
        yt('spoonType', 'Spoon Graphics Custom Type Designs Adobe Illustrator'),
        yt('dansky', 'Dansky Illustrator type on a path appearance typography')
      ]
    }),
    L({
      id: 'ai-11', num: 11, stageId: 'ai-s2',
      title: '아이콘·UI 세트 — 그리드와 픽셀 정렬',
      minutes: 40,
      why: '아이콘은 하나씩 그리면 들쭉날쭉하다. 같은 그리드·굵기·둥글기 규칙 안에서 그려야 세트로 보인다.',
      learn: [
        '24×24px 아트보드와 2px 그리드 만들기, 그리드에 그리기·스냅',
        '픽셀 미리보기(Alt+Ctrl+Y)로 1px 어긋남 확인',
        '획 패널(정렬·프로파일·캡·모서리)과 둥글기 통일',
        '패스파인더·쉐입 빌더로 겹친 선 정리',
        'Export for Screens로 아이콘 세트 일괄 내보내기'
      ],
      keys: ['Ctrl+Alt+Y', 'Ctrl+\'', 'Shift+Ctrl+\'', 'M', 'L', 'Shift+M'],
      example: '24×24 그리드 기준 아이콘 6종 세트 — 선 굵기 2px, 둥글기 통일, 픽셀 미리보기로 가장자리 확인. 아트보드 이름을 icon_이름으로 붙인다.',
      exampleSpec: [
        ['그리드', '24×24px, 2px 격자'],
        ['획', '2px, 둥근 캡·둥근 모서리'],
        ['세트', '아이콘 6종, 아트보드 6개'],
        ['내보내기', 'SVG + PNG 1x·2x']
      ],
      exampleWatch: [
        '픽셀 미리보기에서 선이 흐려지는 위치(정렬을 정수에 맞추기)',
        '스트로크 정렬 안쪽·중앙·바깥쪽 선택에 따른 크기 차이',
        '아이콘마다 시각적 무게(선 밀도)를 맞추는 보정'
      ],
      taskName: '아이콘 6종 세트 제작',
      steps: [
        '24×24px 아트보드와 2px 그리드를 설정한다',
        '아이콘 6종을 같은 선 굵기로 제작한다',
        '픽셀 미리보기로 1px 어긋남을 확인·수정한다',
        '모든 아이콘의 둥글기를 통일한다',
        '아트보드 6개를 Export for Screens로 SVG·PNG로 내보낸다'
      ],
      deliverable: '아이콘 6종 .ai + SVG·PNG 세트',
      apply: '아이콘 세트를 앱 런처·웹에 쓰일 SVG 스프라이트로 정리한다.',
      applyNote: 'SVG는 `currentColor`로 두면 다크 모드에서 색 변경이 자동이다.',
      youtube: [
        yt('dansky', 'Dansky Illustrator icon design grid pixel perfect'),
        yt('designbase', '디자인베이스 일러스트레이터 아이콘 그리드 만들기'),
        yt('adobeLearn', 'Adobe Learn Illustrator icon design grid')
      ]
    }),
    L({
      id: 'ai-12', num: 12, stageId: 'ai-s2',
      title: '이미지 트레이스와 페인트(벡터화)',
      minutes: 40,
      why: '손그림·사진을 벡터로 옮길 때 원본보다 "단순하게 정리"가 핵심이다. 트레이스 결과를 그대로 쓰지 않는다.',
      learn: [
        '이미지 트레이스(Window > Image Trace) 프리셋 — 자동·스케치·사진 고품질',
        '패스·코너·노이즈·무시 색상 옵션으로 결과 조정',
        '확장(Expand) 후 그룹 해제·불필요 패스 삭제',
        '리컬러(Color > Recolor)로 색 수 줄이기',
        '벡터화 전/후 비교와 앵커 정리'
      ],
      keys: ['V', 'A', 'Y', 'I'],
      example: '손그림 스케치(또는 사진) 1장을 벡터화 → 3색으로 단순화 → 패스 정리. 전/후 비교 이미지를 만든다.',
      exampleSpec: [
        ['원본', '스케치·사진 1장(고해상도)'],
        ['트레이스', '프리셋 2종 비교 → 최종 1종'],
        ['색', '3색 이내로 단순화'],
        ['결과', 'ai-12_trace.ai + 전/후 PNG']
      ],
      exampleWatch: [
        '노이즈 수치를 올리면 작은 얼룩이 사라지는 변화',
        '패스 옵션(정확도·각도)에 따른 앵커 수 차이',
        '확장 전에는 개별 패스 편집이 안 된다는 점'
      ],
      taskName: '스케치 벡터화 1장',
      steps: [
        '스케치·사진 1장을 배치하고 이미지 트레이스를 실행한다',
        '프리셋 2가지를 적용해 비교한다',
        '패스·코너·노이즈 값을 조정해 깔끔하게 정리한다',
        '확장(Expand) 후 그룹 해제·불필요 패스를 정리한다',
        '리컬러로 3색으로 단순화하고 저장한다'
      ],
      deliverable: '벡터화 전/후 비교 이미지 + .ai',
      apply: '로고 원안을 트레이스로 재정리해 깔끔한 벡터 로고로 변환한다.',
      applyNote: '손글씨 트레이스는 단순화·매끄럽게를 함께 올려 모서리를 정리한다.',
      youtube: [
        yt('adobeLearn', 'Adobe Learn Illustrator image trace vectorize'),
        yt('dansky', 'Dansky Illustrator image trace vectorize logo')
      ]
    })
  ];
  var c2 = C({
    id: 'ai-c2', num: 2, stageId: 'ai-s2', capLabel: '캡스톤 C2',
    title: '브랜드 미니 세트',
    minutes: 100,
    why: '7~12레슨을 묶어 로고 3변형 + 아이콘 3종 + 명함 양면 + 5색 팔레트를 하나의 세트로 정리한다.',
    learn: [
      '세트 일관성: 로고·아이콘·명함이 같은 그리드·굵기·색 규칙을 공유한다',
      '명함 양면 아트보드 90×50mm, 재단 여백 3mm',
      '색 팔레트 5색을 스와치에 등록하고 CMYK·RGB·HEX 값을 병기한다',
      '납품 폴더 규칙: 원본 / 공유 / 이미지'
    ],
    keys: ['Shift+O', 'Ctrl+Shift+F8', 'Ctrl+Alt+E'],
    example: '로고 3변형, 아이콘 3종, 명함 양면, 팔레트 5색을 아트보드 6개에 정리하고 PDF 미리보기 1부를 만든다.',
    exampleSpec: [
      ['아트보드', '로고 3 + 아이콘 3 + 명함 앞뒤 2'],
      ['규격', '명함 90×50mm, 여백 3mm'],
      ['팔레트', '5색(CMYK·RGB·HEX 병기)'],
      ['산출물', '브랜드 미니 세트 .ai + PDF']
    ],
    exampleWatch: [
      '로고와 아이콘의 선 굵기·둥글기가 같은 규칙인지',
      '명함에서 로고 최소 크기 규칙을 지켰는지',
      '세트 전체의 시각 무게가 고른지'
    ],
    taskName: '브랜드 미니 세트 완성',
    steps: [
      '로고 3변형(가로·세로·엠블럼)을 정리한다',
      '아이콘 3종을 같은 그리드로 제작한다',
      '명함 양면(90×50mm) 아트보드를 만들고 로고·아이콘을 배치한다',
      '색 팔레트 5색에 CMYK·RGB·HEX 값을 적는다',
      '납품 폴더 규칙대로 정리하고 PDF 미리보기를 내보낸다'
    ],
    deliverable: '브랜드 미니 세트 .ai + PDF 미리보기',
    apply: '세트를 카드뉴스 템플릿 1장으로 확장해 SNS 세트로 이어 간다.',
    applyNote: '카드뉴스는 로고·아이콘·색만 세트에서 가져오고 레이아웃은 새로 짠다.',
    youtube: [
      yt('adobeBrand', 'Adobe Learn Illustrator branding identity brand set'),
      yt('dansky', 'Dansky Illustrator brand identity logo icon set')
    ]
  });

  /* ───────────────────────── 3단계 · 고급 (270분) ───────────────────────── */
  var s3 = [
    L({
      id: 'ai-13', num: 13, stageId: 'ai-s3',
      title: '그라디언트 심화와 그레인·메시',
      minutes: 45,
      why: '최근 배경·오브는 메시 그라디언트와 그레인 질감이 기본이다. 한 겹으로는 밋밋하다.',
      learn: [
        '자유형 그라디언트: 포인트·원형·패스 모드, 포인트 색과 크기',
        '그라디언트 메시(줄·열·포인트 추가)와 메시 사이 색 흐름',
        '그레인 효과(Effect > Texture > Grain)와 확산(Effect > Stylize > Inner/Outer Glow·Blur)',
        '블렌드 모드(Transparency)와 불투명도로 대비 조정',
        '그라디언트·그레인을 확장 가능한 상태로 정리'
      ],
      keys: ['G', 'U', 'Ctrl+F9', 'Shift+F10'],
      example: '트렌디 그라디언트 오브 1점 — 메시 3색 + 그레인 질감 + 오버레이 블렌드. 축소해도 색 흐름이 끊기지 않아야 한다.',
      exampleSpec: [
        ['아트보드', '1080×1080px'],
        ['오브', '원 1개 — 메시 포인트 3개'],
        ['질감', '그레인 + 오버레이 블렌드'],
        ['결과', 'ai-13_gradient.ai + PNG']
      ],
      exampleWatch: [
        '자유형 그라디언트 포인트를 더블클릭해 색·크기 바꾸기',
        '메시 줄을 추가할 때 생기는 색 번짐 방향',
        '그레인 효과의 강도·대비·유형 차이'
      ],
      taskName: '그라디언트 오브 1점',
      steps: [
        '원 1개에 자유형 그라디언트로 포인트 3개를 배치한다',
        '그라디언트 메시로 색 흐름을 확장한다',
        '그레인 효과를 적용해 질감을 추가한다',
        '블렌드 모드와 불투명도로 대비를 조정한다',
        'PNG로 내보낸다'
      ],
      deliverable: '그라디언트 오브 .ai + PNG',
      apply: '같은 오브를 3색 변형으로 시리즈화해 배경 세트로 저장한다.',
      applyNote: '오브 색상을 전역 색으로 바꾸면 시리즈 변형이 몇 초 만에 끝난다.',
      youtube: [
        yt('spoons', 'Spoon Graphics Illustrator gradient mesh grain texture'),
        yt('designbase', '디자인베이스 일러스트레이터 그라디언트 그레인 질감')
      ]
    }),
    L({
      id: 'ai-14', num: 14, stageId: 'ai-s3',
      title: '3D·원근·아이소메트릭',
      minutes: 50,
      why: '아이소메트릭은 축(30°)만 지키면 누구나 같은 깊이를 낼 수 있다. 3D·재질은 입체를 빠르게 만든다.',
      learn: [
        '3D and Materials: 돌출·회전·조명·재질(창 > 3D 및 재질)',
        '원근 그리드(1점·2점·3점)와 그리드에 그리기',
        '아이소메트릭 구성: 3D > 회전(등각) 또는 30° 그리드',
        '원근 선택 도구로 면 이동',
        '명도·그림자로 앞뒤 깊이 구분'
      ],
      keys: ['V', 'A', 'P', 'R', 'O'],
      example: '아이소메트릭 도시/제품 일러스트 1점 — 30° 축을 따라 정육면체·건물을 쌓아 구성하고, 한쪽 광원 방향으로 그림자를 통일한다.',
      exampleSpec: [
        ['아트보드', '1080×1080px'],
        ['축', '아이소메트릭 30°'],
        ['요소', '건물·상자 5개 이상'],
        ['저장', 'ai-14_iso.ai + PNG']
      ],
      exampleWatch: [
        '3D 돌출에서 깊이와 원근 설정 차이',
        '회전(등각) 설정 값으로 정육면체 3면 만들기',
        '그림자 방향을 한 광원으로 통일하는 법'
      ],
      taskName: '아이소메트릭 일러스트 1점',
      steps: [
        '아트보드에 아이소메트릭 그리드(30°)를 설정한다',
        '정육면체 1개를 만들고 3D와 재질로 돌출·조명을 연습한다',
        '같은 축을 따라 건물·상자 5개 이상을 배치한다',
        '색·명도로 앞뒤 깊이를 구분한다',
        '그림자 방향을 일관되게 추가 후 저장한다'
      ],
      deliverable: '아이소메트릭 일러스트 .ai + PNG',
      apply: '도형을 3D·재질로 변환해 포스터 메인 비주얼에 사용한다.',
      applyNote: '3D 결과는 래스터화보다 "오브젝트 확장"으로 두어야 색·재질을 다시 손볼 수 있다.',
      youtube: [
        yt('dansky', 'Dansky Illustrator isometric 3D perspective tutorial'),
        yt('adobeLearn', 'Adobe Learn Illustrator 3D and materials perspective grid')
      ]
    }),
    L({
      id: 'ai-15', num: 15, stageId: 'ai-s3',
      title: '고급 타이포 — 레터링·가변 폰트·OpenType',
      minutes: 45,
      why: '브랜드 전용 워드마크는 폰트를 그대로 쓰지 않는다. 획과 끝을 조금씩 변형해 이름만의 형태를 만든다.',
      learn: [
        '가변 폰트 축(굵기·폭·기울기)을 문자 패널에서 조절',
        'OpenType 대체·합자·장식 문자(문자 패널 > OpenType)',
        '아웃라인 후 글자 획·끝 변형(직접 선택 A·핸들 조절)',
        '글자 간격·시각 보정(커닝)',
        '원본 텍스트 레이어와 아웃라인 버전 보관'
      ],
      keys: ['T', 'Ctrl+T', 'Ctrl+Shift+O', 'A'],
      example: '브랜드 전용 워드마크 1개 — 글자 3~4개의 획 길이와 끝을 직접 변형해 로고로 쓸 수 있는 형태를 만든다.',
      exampleSpec: [
        ['글자', '3~4자'],
        ['변형', '획·끝·비례 직접 수정'],
        ['원본', '텍스트 레이어 숨김 보관'],
        ['저장', 'ai-15_wordmark.ai']
      ],
      exampleWatch: [
        '가변 폰트 축을 움직일 때 글자 폭이 변하는 방식',
        'OpenType 합자 적용 전후의 글자 형태',
        '아웃라인 후 기준점을 잡는 위치'
      ],
      taskName: '브랜드 워드마크 1개',
      steps: [
        '가변 폰트 또는 기본 폰트로 워드마크 문구를 입력한다',
        '아웃라인 후 글자 3~4개의 획·끝을 직접 변형한다',
        'OpenType 기능(합자·대체)을 적용해 비교한다',
        '글자 간격을 시각적으로 보정한다',
        '원본 텍스트 레이어와 아웃라인 버전을 보관한다'
      ],
      deliverable: '워드마크 .ai + 적용 미리보기',
      apply: '워드마크를 로고 시스템(가로·세로·엠블럼)으로 확장한다.',
      applyNote: '워드마크는 최소 20mm, 그 아래에서는 엠블럼만 쓰는 규칙을 정해 둔다.',
      youtube: [
        yt('spoonType', 'Spoon Graphics Custom Type Designs Adobe Illustrator'),
        yt('danskyMaster', 'Dansky Adobe Illustrator Masterclass typography lettering')
      ]
    }),
    L({
      id: 'ai-16', num: 16, stageId: 'ai-s3',
      title: '그래픽 스타일·리컬러·라이브러리',
      minutes: 40,
      why: '같은 아트워크를 색·스타일만 바꿔 여러 버전으로 낼 때 리컬러와 그래픽 스타일이 가장 빠르다.',
      learn: [
        '그래픽 스타일 패널(Shift+F5): 등록·적용·스타일 옵션',
        '리컬러 아트워크(Color > Recolor): 색 매핑·자동 제안',
        '무드별 색 변주 4종 설계(오리지널·뉴트럴·다크·포인트)',
        'CC Libraries·에셋 내보내기로 스타일 공유',
        '아트보드에 버전별 나열해 비교'
      ],
      keys: ['Shift+F5', 'Shift+F6', 'I'],
      example: '일러스트 1점을 리컬러 아트워크로 4색 버전(오리지널·뉴트럴·다크·포인트)으로 변환해 아트보드 4개에 나열한다.',
      exampleSpec: [
        ['아트보드', '4개 — 버전별 1개'],
        ['스타일', '그래픽 스타일 2종 등록'],
        ['색', '리컬러 매핑 후 수동 보정'],
        ['저장', 'ai-16_recolor.ai + 비교 캡처']
      ],
      exampleWatch: [
        '그래픽 스타일 적용 시 기존 선·글자에 생기는 부작용',
        '리컬러에서 "고급 옵션"의 색 수 줄이기',
        '다크 버전에서 대비가 떨어지는 색'
      ],
      taskName: '리컬러 4버전 생성',
      steps: [
        '그래픽 스타일 2종을 등록하고 적용해 본다',
        'Color > Recolor Artwork로 색을 매핑한다',
        '무드가 다른 색 버전 4종을 생성한다',
        '아트보드 4개에 버전별로 나열한다',
        '스타일을 조정해 시리즈 일관성을 확인한다'
      ],
      deliverable: '리컬러 4버전 .ai + 비교 캡처',
      apply: '스타일을 조정해 포스터 시리즈의 일관된 룩을 유지한다.',
      applyNote: '시리즈의 포인트 색은 하나만 바꾸고 나머지 명도 단계는 고정한다.',
      youtube: [
        yt('adobeLearn', 'Adobe Learn Illustrator recolor artwork graphic styles'),
        yt('adobeKorea', '어도비코리아 일러스트레이터 리컬러 아트워크')
      ]
    }),
    L({
      id: 'ai-17', num: 17, stageId: 'ai-s3',
      title: '데이터 시각화·다이어그램',
      minutes: 45,
      why: '제안서·리포트에 들어가는 그래프·도표는 일러스트레이터에서 직접 그려야 다른 요소와 결이 맞는다.',
      learn: [
        '그래프 도구(J): 세로·가로·원형·산점, 그래프 데이터 편집',
        '그래프 디자인 적용(색·글꼴·축)과 데이터 수정',
        '플로차트·조직도: 그리드와 연결선(직각·곡선)',
        '표 만들기·표 변환과 글자 정렬',
        '아이콘과 도표의 일관성(선 굵기·반올림·색)'
      ],
      keys: ['J', 'V', 'M', 'L', 'T'],
      example: '인포그래픽 1장 — 세로 막대 1종 + 원형 1종 + 3~4단계 도표. 숫자와 라벨의 위계가 분명해야 한다.',
      exampleSpec: [
        ['아트보드', 'A4 가로 297×210mm(RGB 또는 CMYK 선택)'],
        ['그래프', '막대 1 + 원형 1'],
        ['도표', '3~4단계 흐름'],
        ['결과', 'ai-17_infographic.ai + PDF']
      ],
      exampleWatch: [
        '그래프 데이터 창에서 값을 붙여넣는 방법',
        '그래프 색을 개별 오브젝트로 바꾸는 순서(그룹 해제 → 직접 선택)',
        '원형 그래프 조각 정렬과 범례 정리'
      ],
      taskName: '데이터 인포그래픽 1장',
      steps: [
        '샘플 데이터로 세로 막대 그래프를 생성하고 스타일을 적용한다',
        '원형 그래프 1종을 추가한다',
        '3~4단계 흐름 도표를 그리드로 설계한다',
        '아이콘을 곁들여 시각 위계를 정리한다',
        '숫자·라벨 가독성을 확인하고 PDF로 저장한다'
      ],
      deliverable: '인포그래픽 .ai + PDF',
      apply: '제안서용 다이어그램 세트로 재구성한다.',
      applyNote: '제안서용은 그라디언트·입체를 빼고 2색·선 위주로 단순하게 만든다.',
      youtube: [
        yt('rollstory', '롤스토리디자인연구소 일러스트레이터 그래프 인포그래픽 다이어그램'),
        yt('adobeLearn', 'Adobe Learn Illustrator graphs data visualization')
      ]
    }),
    L({
      id: 'ai-18', num: 18, stageId: 'ai-s3',
      title: 'Illustrator AI 기능과 제어',
      minutes: 45,
      why: 'AI가 만든 벡터는 그대로 쓰면 브랜드와 결이 어긋난다. 결과를 벡터로 정리하고 색·패스를 통일하는 일이 남는다.',
      learn: [
        'Generative Shape Fill·Text to Pattern·Concept to Vector·Retype 등 AI 기능 위치',
        '프롬프트 대신 모양·색·스타일 지정으로 결과 통제',
        '생성 결과 확장·패스 정리·불필요한 클리핑 제거',
        '브랜드 색 팔레트로 리컬러',
        'AI 사용 여부·프롬프트·수정 내역을 메모로 남기기'
      ],
      keys: ['V', 'A', 'I', 'Shift+F5'],
      example: 'AI 생성 그래픽 1개 이상을 패턴·오브에 적용한 뒤 패스 정리·브랜드 색 통일. 결과물과 사용 메모를 함께 남긴다.',
      exampleSpec: [
        ['생성', 'AI 그래픽 1개 이상'],
        ['정리', '확장 → 패스 정리 → 리컬러'],
        ['기록', '프롬프트·수정 내역 메모'],
        ['결과', 'ai-18_ai.ai + 메모']
      ],
      exampleWatch: [
        'AI 생성 결과가 벡터인지 래스터인지 확인하는 법',
        '결과를 확장했을 때 생기는 과도한 앵커',
        '브랜드 색과 어긋난 부분을 리컬러로 맞추는 순서'
      ],
      taskName: 'AI 생성 벡터 정리 1점',
      steps: [
        'Generative Shape Fill 또는 Text to Pattern으로 그래픽 1개를 생성한다',
        '결과를 확장하고 패스를 정리한다',
        '브랜드 색 팔레트로 리컬러한다',
        '불필요한 클리핑·그룹을 정리한다',
        'AI 사용 여부·프롬프트를 메모에 기록한다'
      ],
      deliverable: 'AI 생성 그래픽 정리본 .ai + 사용 메모',
      apply: 'AI 결과를 브랜드 스타일 가이드에 맞춰 통일한다.',
      applyNote: 'AI 결과는 최종 납품에 그대로 쓰지 않고 참고·초안 소재로만 두는 것을 기본으로 한다.',
      youtube: [
        yt('adobeKorea', '어도비코리아 일러스트레이터 AI 기능 Generative Shape Fill'),
        yt('adobeLearn', 'Adobe Learn Illustrator AI features text to pattern')
      ]
    })
  ];
  var c3 = C({
    id: 'ai-c3', num: 3, stageId: 'ai-s3', capLabel: '캡스톤 C3',
    title: '브랜드 응용 패키지',
    minutes: 100,
    why: '13~18레슨을 묶어 패키지 전개도 + A3 포스터 + SNS 2규격 템플릿을 하나의 응용 세트로 만든다.',
    learn: [
      '패키지 전개도: 치수·풀림면·칼선·접는선 레이어 분리',
      'A3 포스터 297×420mm — 제목 타이포·그라디언트·3D 요소 조합',
      'SNS 2규격(1080×1080, 1080×1350) 템플릿 파생',
      '색·타이포·여백 규칙을 세 산출물에 동일하게 적용'
    ],
    keys: ['Shift+O', 'Ctrl+Alt+E', 'Ctrl+7'],
    example: '패키지 전개도 1종, A3 포스터 1장, SNS 2규격 템플릿 2장 — 같은 브랜드 색·타이포로 묶는다.',
    exampleSpec: [
      ['패키지', '전개도 1종(칼선·접는선 레이어)'],
      ['포스터', 'A3 297×420mm'],
      ['SNS', '1080×1080 / 1080×1350'],
      ['결과', 'ai-c3_package.ai + PDF']
    ],
    exampleWatch: [
      '전개도 칼선이 디자인과 같은 여백을 유지하는지',
      '포스터에서 시선이 제목 → 이미지 → 정보 순서로 흐르는지',
      'SNS 규격에서 글자 크기가 모바일에서 읽히는지'
    ],
    taskName: '브랜드 응용 패키지 완성',
    steps: [
      '패키지 전개도 1종을 제작하고 칼선·접는선을 별도 레이어로 분리한다',
      'A3 포스터 1장을 완성한다(타이포·그라디언트·오브)',
      'SNS 1080×1080 템플릿 1장을 만든다',
      'SNS 1080×1350 템플릿 1장을 만든다',
      '세 산출물의 색·타이포 규칙을 맞춰 정리한다'
    ],
    deliverable: '응용 패키지 세트 .ai + PDF',
    apply: '패키지를 3D 목업으로 만들어 납품 미리보기에 넣는다.',
    applyNote: '목업은 패키지 색이 그대로 보이도록 배경을 저채도로 둔다.',
    youtube: [
      yt('adobeBrand', 'Adobe Learn Illustrator branding identity packaging poster'),
      yt('rollstory', '롤스토리디자인연구소 일러스트레이터 패키지 전개도 포스터')
    ]
  });

  /* ───────────────────────── 4단계 · 프로 실전 (270분) ───────────────────────── */
  var s4 = [
    L({
      id: 'ai-19', num: 19, stageId: 'ai-s4',
      title: '인쇄 제작 워크플로 — 재단선·블리드·칼선',
      minutes: 50,
      why: '화면에서 예쁜 파일이 인쇄에서 잘리거나 색이 틀어지는 건 설정 누락 때문이다. 마감 체크는 순서대로 한다.',
      learn: [
        '문서 설정(Alt+Ctrl+P): 블리드 3mm·단위·투명도 격자',
        '재단선·접는선·칼선을 별도 레이어로 분리(도무송·오시)',
        '오버프린트·인쇄 가능 영역·안전 여백',
        'CMYK·프로파일 확인, 별색·출력선',
        'PDF/X 저장(Adobe PDF 프리셋)과 체크리스트 10항목'
      ],
      keys: ['Ctrl+Alt+P', 'Ctrl+Shift+S', 'Shift+O', 'F7'],
      example: '명함·전단을 인쇄 마감본 PDF/X로 제작 — 블리드 3mm, 칼선 레이어 분리, 체크리스트 10항목 통과.',
      exampleSpec: [
        ['규격', '명함 90×50mm / 전단 A4'],
        ['블리드', '4면 3mm'],
        ['레이어', '디자인 / 재단선 / 칼선·접는선'],
        ['저장', 'PDF/X-4']
      ],
      exampleWatch: [
        '문서 설정에서 블리드 값이 4면에 함께 들어가는지',
        '칼선을 별색·레이어로 두는 이유',
        'PDF 저장 창의 프리셋 선택과 표시 결과'
      ],
      taskName: '인쇄 마감본 PDF/X 제작',
      steps: [
        '아트보드 90×50mm에 블리드 3mm를 설정한다',
        '재단선·안전 여백 안내선을 4면에 배치한다',
        '디자인 작업 후 칼선·접는선을 별도 레이어로 분리한다',
        '문서 색상 모드를 CMYK로 확인한다',
        'PDF/X-4 프리셋으로 저장 후 체크리스트 10항목을 확인한다'
      ],
      deliverable: '인쇄 마감 PDF + 체크리스트',
      apply: '패키지 전개도에 칼선·접는선 별도 레이어를 그대로 적용한다.',
      applyNote: '인쇄소마다 칼선 별색 이름 규칙이 다르니 발주 전에 확인한다.',
      youtube: [
        yt('rollstory', '롤스토리디자인연구소 일러스트레이터 인쇄 재단선 블리드 PDF/X'),
        yt('adobeLearn', 'Adobe Learn Illustrator print bleed trim marks PDF/X')
      ]
    }),
    L({
      id: 'ai-20', num: 20, stageId: 'ai-s4',
      title: '패키지·사이니지 실무',
      minutes: 45,
      why: '패키지는 접히고 잘리는 면을 먼저 계산해야 디자인이 살아남는다. 치수에서 시작한다.',
      learn: [
        '전개도 설계: 치수·풀림면·접는선·여백',
        '목업 적용: 목업 이미지·스마트 오브젝트(포토샵) 연동',
        '재질·후가공(금박·형압) 표기 — 별도 레이어·주석',
        '옥외 사이니지 배율(실물 1/10)과 해상도 체크',
        '현수막 등 대형 출력의 글자 크기·안전 여백'
      ],
      keys: ['Shift+O', 'M', 'Ctrl+7', 'Ctrl+Alt+P'],
      example: '파우치(또는 박스) 전개도 1종 + 목업 이미지 1장 — 칼선·접는선 레이어를 분리하고 후가공 위치를 표기한다.',
      exampleSpec: [
        ['전개도', '파우치 또는 박스 1종'],
        ['레이어', '디자인 / 칼선 / 접는선 / 후가공'],
        ['목업', '합성 이미지 1장'],
        ['결과', 'ai-20_package.ai + 목업 PNG']
      ],
      exampleWatch: [
        '접는선 안쪽 여백이 글자를 침범하지 않는지',
        '칼선에 도무송(반칼)이 필요한 위치',
        '목업에 얹었을 때 패턴이 어긋나는 부위'
      ],
      taskName: '파우치 전개도 + 목업',
      steps: [
        '실제 치수를 정하고 전개도 템플릿을 작성한다',
        '칼선·접는선 레이어를 분리한다',
        '디자인을 전개도에 맞춰 배치한다',
        '목업 이미지에 합성해 1장을 제작한다',
        '후가공(금박·형압) 위치를 표기한다'
      ],
      deliverable: '전개도 .ai + 목업 이미지 1장',
      apply: '현수막(6000mm) 등 옥외 사이니지의 배율·해상도를 체크한다.',
      applyNote: '현수막은 1/10 축소 작업 후 300% 이상 확대 출력 — 글자 최소 높이를 정해 둔다.',
      youtube: [
        yt('rollstory', '롤스토리디자인연구소 일러스트레이터 패키지 전개도 목업'),
        yt('adobeKorea', '어도비코리아 일러스트레이터 패키지 디자인')
      ]
    }),
    L({
      id: 'ai-21', num: 21, stageId: 'ai-s4',
      title: '브랜드 가이드라인 제작',
      minutes: 40,
      why: '로고 파일만 건네면 클라이언트가 로고를 망가뜨린다. 최소한의 규칙을 1~2쪽으로 정리해 건넨다.',
      learn: [
        '로고 여백(Clear Space)·최소 크기·금지 예시',
        '컬러 시스템: CMYK·RGB·HEX 병기, 주·보조·포인트 구분',
        '타이포 위계: 제목·본문·캡션 폰트·크기·자간',
        '그리드와 여백 규칙',
        '가이드북 6~8p 구성과 PDF 납품'
      ],
      keys: ['Shift+O', 'T', 'Ctrl+Shift+S'],
      example: '가이드북 6~8p — 로고 규칙 1쪽 + 컬러·타이포 1쪽 + 적용 예시. 각 쪽은 같은 마스터 그리드를 쓴다.',
      exampleSpec: [
        ['분량', '6~8쪽(A4 가로)'],
        ['로고', '여백·최소 크기·금지 예시'],
        ['컬러', 'CMYK·RGB·HEX 병기'],
        ['결과', 'ai-21_guide.ai + PDF']
      ],
      exampleWatch: [
        '로고 주변 여백을 글자 높이 또는 심볼 기준으로 정의하는 법',
        '금지 예시(늘리기·색 변형·회전)가 한눈에 보이는 배치',
        '타이포 위계 표의 정렬'
      ],
      taskName: '로고 규칙·컬러·타이포 1쪽씩',
      steps: [
        '로고 여백·최소 크기·금지 예시를 1쪽으로 정리한다',
        '컬러 팔레트에 CMYK·RGB·HEX 값을 병기한다',
        '타이포 위계(제목·본문·캡션) 표를 작성한다',
        '적용 예시 이미지 2~3개를 배치한다',
        'PDF로 내보낸다'
      ],
      deliverable: '브랜드 가이드 PDF 1부',
      apply: '가이드북을 사이트 스타일 가이드(변수·컬러 토큰)로 변환한다.',
      applyNote: 'HEX 값은 사이트 CSS 변수 이름과 같게 적어 두면 그대로 옮겨 쓸 수 있다.',
      youtube: [
        yt('dansky', 'Dansky Illustrator brand guidelines logo clear space'),
        yt('adobeLearn', 'Adobe Learn Illustrator brand identity guidelines')
      ]
    }),
    L({
      id: 'ai-22', num: 22, stageId: 'ai-s4',
      title: '일러스트레이터↔포토샵 연동',
      minutes: 45,
      why: '벡터는 일러스트레이터에서, 사진 합성·질감은 포토샵에서 하는 분업이 가장 빠르다. 파일이 오갈 때 레이어가 살아 있어야 한다.',
      learn: [
        'PDF 호환 저장 후 포토샵에서 스마트 오브젝트로 열기(레이어 유지)',
        '레이어 가져오기(File > Import > Layers to Files 대안: Open as Smart Object)',
        '링크 vs 포함 — 수정 반영 방식',
        '벡터+사진 합성: 그림자·색 맞춤',
        'After Effects로 넘길 때 레이어 분리'
      ],
      keys: ['Ctrl+Shift+S', 'Ctrl+Alt+S'],
      example: '일러스트레이터 벡터를 포토샵 합성에 스마트 오브젝트로 얹어 마감 — 더블클릭하면 벡터가 열리고 저장하면 합성에 반영된다.',
      exampleSpec: [
        ['벡터', 'PDF 호환 .ai'],
        ['합성', '포토샵 PSD — 스마트 오브젝트'],
        ['마감', '색·그림자·크기 맞춤'],
        ['결과', '합성 PSD + 벡터 .ai']
      ],
      exampleWatch: [
        '스마트 오브젝트로 열었을 때와 "열기"의 차이',
        '벡터를 수정했을 때 PSD에 반영되는 절차',
        '스마트 오브젝트에 적용한 색 보정의 비파괴 여부'
      ],
      taskName: '벡터+사진 합성 마감',
      steps: [
        '일러스트레이터 벡터를 PDF 호환으로 저장한다',
        '포토샵에서 스마트 오브젝트로 열어 레이어를 유지한다',
        '사진 배경 위에 배치하고 그림자·색을 조정한다',
        '벡터 수정이 반영되는지 더블클릭으로 확인한다',
        '마감 파일을 저장하고 사용 메모를 남긴다'
      ],
      deliverable: '합성 마감 PSD + 벡터 .ai',
      apply: '같은 벡터를 After Effects로 넘겨 모션 작업의 소스로 사용한다.',
      applyNote: 'AE로 넘길 때는 아트워크를 레이어별로 나눠 두면 애니메이션 분리가 쉽다.',
      youtube: [
        yt('rollstory', '롤스토리디자인연구소 일러스트레이터 포토샵 스마트 오브젝트 연동'),
        yt('adobeLearn', 'Adobe Learn Illustrator Photoshop smart object workflow')
      ]
    }),
    L({
      id: 'ai-23', num: 23, stageId: 'ai-s4',
      title: '자동화·템플릿 — 액션·스크립트·에셋 내보내기',
      minutes: 45,
      why: '아이콘 세트·명찰·상장처럼 반복되는 작업은 액션과 변수 데이터로 넘긴다. 한 번 만들어 두면 계속 쓴다.',
      learn: [
        '액션 패널: 녹화·재생·예약·단축키 배정(오브젝트·내보내기)',
        'Export for Screens: 아트보드·배율·접두어·저장 폴더',
        '변수(Variables)와 데이터 세트·XML 연결로 명찰·상장 일괄 생성',
        '스크립트 맛보기(File > Scripts > Other Script, Ctrl+F12)',
        '템플릿(.ait) 저장으로 재사용'
      ],
      keys: ['Ctrl+Alt+E', 'Ctrl+F12', 'Shift+Ctrl+S'],
      example: '아이콘 세트 20개를 Export for Screens로 3크기 일괄 내보내기. 액션 1개를 녹화해 단축키를 배정한다.',
      exampleSpec: [
        ['대상', '아트보드 20개'],
        ['배율', '1x·2x·3x PNG'],
        ['액션', '1개 녹화 + 단축키'],
        ['결과', '내보내기 파일 세트 + 액션 목록']
      ],
      exampleWatch: [
        'Export for Screens에서 아트보드 이름·접두어가 파일명이 되는 방식',
        '액션이 기록하는 동작 범위(보기 변경은 기록되지 않음)',
        '변수 데이터의 이미지 열 연결'
      ],
      taskName: '아이콘 세트 3크기 일괄 내보내기',
      steps: [
        '아트보드 이름을 파일명 규칙에 맞게 정리한다',
        'Export for Screens에서 1x·2x·3x를 설정한다',
        '접두어·접미어·저장 폴더를 지정하고 내보낸다',
        '액션 1개를 녹화해 단축키를 배정한다',
        '변수 데이터로 명찰·상장 시도(선택)를 한다'
      ],
      deliverable: '일괄 내보내기 파일 세트 + 액션 목록',
      apply: '명찰·상장 5장을 변수 데이터로 자동 생성한다.',
      applyNote: '명찰처럼 글자만 바뀌는 작업은 데이터 세트 1개 = 아트보드 1개로 묶는다.',
      youtube: [
        yt('adobeLearn', 'Adobe Learn Illustrator actions variables Export for Screens'),
        yt('designbase', '디자인베이스 일러스트레이터 Export for Screens 일괄 내보내기')
      ]
    }),
    L({
      id: 'ai-24', num: 24, stageId: 'ai-s4',
      title: '포트폴리오·케이스 스터디',
      minutes: 45,
      why: '작업물만 보여 주면 과정이 안 보인다. 문제 → 과정 → 결과 순서로 1쪽 케이스를 만든다.',
      learn: [
        '케이스 스터디 구조: 문제 → 과정 → 결과',
        '비포/애프터와 과정 이미지 3~5장 고르기',
        '결과 지표·역할·기간·사용 툴 기록',
        'Behance·노트폴리오 형식과 썸네일 비율',
        'PDF 포트폴리오 1장 구성'
      ],
      keys: ['Shift+O', 'Ctrl+Alt+E'],
      example: '브랜드 케이스 1편 — 로고·아이콘·명함 적용 과정을 3단계로 정리한 1쪽 PDF.',
      exampleSpec: [
        ['분량', 'PDF 1쪽'],
        ['이미지', '3~5장(전·후 포함)'],
        ['기록', '역할·기간·툴'],
        ['결과', 'ai-24_case.pdf']
      ],
      exampleWatch: [
        '문제 정의가 한 문장으로 읽히는지',
        '과정 이미지가 결과를 설명하는 순서인지',
        '글자 크기가 모바일에서 읽히는지'
      ],
      taskName: '케이스 스터디 1p',
      steps: [
        '최근 벡터 작업 1건을 선정한다',
        '문제·과정·결과를 3단 구성으로 작성한다',
        '이미지 3~5장을 정리한다(전·후 포함)',
        '사용 툴·역할·기간을 기재한다',
        'PDF 1쪽으로 저장한다'
      ],
      deliverable: '케이스 스터디 PDF 1p',
      apply: '케이스를 PDF 포트폴리오(베스트 6작)에 편입한다.',
      applyNote: '베스트 6작은 최신·다양성·본인 기여도 순으로 고른다.',
      youtube: [
        yt('adobeLearn', 'Adobe Learn Illustrator portfolio case study'),
        yt('adobeKorea', '어도비코리아 포트폴리오 케이스 스터디')
      ]
    })
  ];
  var c4 = C({
    id: 'ai-c4', num: 4, stageId: 'ai-s4', capLabel: '캡스톤 C4',
    title: '클라이언트 납품 세트',
    minutes: 120,
    why: '19~24레슨을 묶어 로고 원본 + 가이드 PDF + 목업 3종 + 인쇄 마감 PDF + 케이스 스터디를 하나의 납품 ZIP으로 정리한다.',
    learn: [
      '납품 폴더: 01_원본 / 02_인쇄 / 03_목업 / 04_가이드 / 05_케이스',
      '납품 전 체크: 규격·블리드·CMYK·링크·글자 아웃라인·파일명 규칙',
      '목업 3종(명함·패키지·굿즈)에 같은 브랜드 적용',
      '케이스 스터디 1쪽으로 과정 기록'
    ],
    keys: ['Ctrl+Alt+P', 'Ctrl+Alt+E', 'Ctrl+F12'],
    example: '납품 ZIP 1개 — 로고 원본(.ai), 가이드 PDF, 목업 3종, 인쇄 마감 PDF, 케이스 스터디 1p.',
    exampleSpec: [
      ['원본', '로고 .ai (PDF 호환)'],
      ['인쇄', '마감 PDF/X'],
      ['목업', '3종 PNG'],
      ['가이드·케이스', 'PDF 각 1부']
    ],
    exampleWatch: [
      '납품 전 파일명·버전 규칙이 정리됐는지',
      '인쇄 마감본과 화면용 RGB 파일이 섞이지 않았는지',
      '케이스 스터디가 납품물 설명과 맞는지'
    ],
    taskName: '클라이언트 납품 세트 완성',
    steps: [
      '로고 원본 .ai를 정리한다',
      '브랜드 가이드 PDF를 작성한다',
      '명함·패키지·굿즈 목업 3종을 만든다',
      '인쇄 마감 PDF/X를 만든다',
      '케이스 스터디 1쪽을 쓰고 납품 ZIP으로 묶는다'
    ],
    deliverable: '납품 ZIP — 로고 .ai · 가이드 PDF · 목업 3종 · 인쇄 마감 PDF · 케이스 스터디',
    apply: '납품 세트를 포트폴리오 사이트(또는 노트폴리오)에 게시한다.',
    applyNote: '게시할 때는 클라이언트명을 가린 공개용 버전으로 올린다.',
    youtube: [
      yt('rollstory', '롤스토리디자인연구소 일러스트레이터 클라이언트 납품'),
      yt('adobeLearn', 'Adobe Learn Illustrator package deliver files')
    ]
  });

  var stages = [
    {
      id: 'ai-s1', level: 1, name: '초급', short: '기초 체력',
      title: '벡터 사고·도형·펜툴·채색·타이포', minutes: 225,
      goal: '벡터의 기본 단위(패스·앵커)와 아트보드·도형·펜툴·채색·타이포·내보내기를 손에 익혀 텍스트 로고 1안을 완성한다.',
      lessons: s1, capstone: c1
    },
    {
      id: 'ai-s2', level: 2, name: '중급', short: '제작 도구',
      title: '패턴·브러시·일러스트·아이콘·트레이스', minutes: 250,
      goal: '패턴·브러시·심볼, 클리핑·블렌드, 타이포 응용, 아이콘 그리드, 이미지 트레이스를 다뤄 브랜드 미니 세트를 만든다.',
      lessons: s2, capstone: c2
    },
    {
      id: 'ai-s3', level: 3, name: '고급', short: '표현 확장',
      title: '그라디언트·3D/원근·타이포·데이터·AI', minutes: 270,
      goal: '그라디언트·3D·원근, 레터링·가변 폰트, 스타일·리컬러, 데이터 시각화, AI 기능을 브랜드 응용 패키지로 묶는다.',
      lessons: s3, capstone: c3
    },
    {
      id: 'ai-s4', level: 4, name: '프로 실전', short: '납품 실무',
      title: '인쇄·패키지·가이드·연동·자동화', minutes: 270,
      goal: '인쇄 마감, 패키지 전개도, 브랜드 가이드, 포토샵 연동, 자동화를 거쳐 클라이언트 납품 세트를 만든다.',
      lessons: s4, capstone: c4
    }
  ];

  /* 전체 순서(레슨 → 캡스톤 → 다음 단계) */
  var order = [];
  var byId = {};
  stages.forEach(function (st) {
    st.lessons.forEach(function (l) { l.stageName = st.name; order.push(l); byId[l.id] = l; });
    st.capstone.stageName = st.name;
    order.push(st.capstone);
    byId[st.capstone.id] = st.capstone;
  });

  /* 유튜브 라이브러리 — 레슨 링크 중복 제거 + 단계별 묶음 */
  var seen = {};
  var ytLibrary = [];
  order.forEach(function (item) {
    (item.youtube || []).forEach(function (y) {
      var key = y.url;
      if (seen[key]) { seen[key].lessons.push(item.id); return; }
      var entry = {
        label: y.label, channel: y.channel, url: y.url, kind: y.kind, note: y.note, search: y.search,
        stageId: item.stageId, stageName: item.stageName, lessons: [item.id]
      };
      seen[key] = entry;
      ytLibrary.push(entry);
    });
  });

  window.AI_LAB = {
    meta: {
      id: 'illustrator-lab',
      tool: 'Illustrator',
      ko: '일러스트레이터',
      title: '일러스트레이터 Study',
      point: '#F08A00',
      storageKey: 'illustrator_lab_state_v1',
      app: 'illustrator-lab',
      year: '2026',
      totalLessons: 24,
      totalCapstones: 4
    },
    stages: stages,
    order: order,
    byId: byId,
    ytLibrary: ytLibrary
  };
})();
