서울공덕초등학교 교표 — 정밀 벡터 v2 (2027-01-02)
====================================================
177×138px 저화질 캡처(repo-school-emblems/assets/emblems/kongduck.png)를 픽셀 추적이 아닌
수학적 기하로 다시 지은 벡터 세트입니다. 학교 공식 배포물이 아닌 디자인 연구·복원 시안입니다.

■ 들어 있는 것
- gongdeok-v2-1-faithful.svg/.png/.pdf  원형 충실 복원 (실측 비율 그대로)
- gongdeok-v2-2-inferred.svg/.png/.pdf  흐릿한 부분 예측 보정 (꽃잎 3로브 스캘럽 정돈, 햇살 끝단 둥근 캡 등)
- gongdeok-v2-3-crisp.svg/.png/.pdf     선명·또렷 강화 (소형 배지·자수용: 흰 여백·홈·햇살 폭 확대, 색·획 보강)
- emblem-01-classic-double.svg/.png     원본 로고 무변형 + 클래식 이중 원형 엠블럼
- emblem-02-laurel.svg/.png             헤리티지 월계수 원형 엠블럼
- emblem-03-minimal-ring.svg/.png       모던 미니멀 파인라인 원형 엠블럼
- emblem-04-stamp-gear.svg/.png         스탬프·기어(도트) 엣지 원형 엠블럼
- emblem-05-ribbon.svg/.png             하단 리본 배너 결합 원형 엠블럼
- emblem-06-crest-filled.svg/.png       딥 네이비 풀필드 크레스트 배지형 원형 엠블럼
- ai-team/muse-v2-*.svg/.png            뮤대리(Muse) 회신 3버전 (검수·비교용 원문)
- ai-team/muse-v2-의견.md               뮤대리 의견 원문
- 3자_의견교환_반박_합의_v2.md           피클·뮤대리(·지과장 대기) 의견 교환·반박 표
- school_emblem_vector_prompt_v2.md      다른 학교 교표에 재사용할 정밀 벡터 프롬프트 v2.1
- fonts/                                 사용 폰트(TTF/OTF + 웹용 woff2) · FONT_INFO.txt 참고
- FONT_INFO.txt                          폰트명·출처·라이선스·크기·자간·좌표

■ SVG 구조 (v2 3버전 공통)
- viewBox 0 0 1000 1000, 중심 (500,500), 1원본px = 7.1단위, 꽃잎 최대 반지름 480
- 모든 원은 <circle>. 링은 동심 <circle fill="none" stroke-width="41.8"> (바깥 250.6·안 208.8)
- 꽃잎 5장: 마스터 <path id="petal-master"> 1개를 <use transform="rotate(72)"> 로 5회 회전 대칭. 전부 cubic Bezier(C)
- 흰 햇살 15개: <g id="rays-master"> 3개(가운데 1 + 좌우 1쌍)를 같은 회전으로 15개
- 글자 공덕: 원본 그대로 0° 정방향 세로 쌓기(위 공 / 아래 덕) — 편집 가능한 <text> 2개(Gothic A1 Black, font-size 166.8, 가로 장평 1.35). rotate 없음
- 배경 투명. 흰 면은 #white-field·#inner-disc 두 <circle>만.

■ 색 (원본 실측)
- 꽃잎 #5DA682 · 링 #FB9956 · 글자 #1562AE  (v2-3 crisp: #4FA47B · #FF9245 · #0E5CAD)

■ 실측 요약 (원본 px)
- 중심 (78.28, 75.80) — 링 외곽 반값폭 원 피팅, 표준편차 0.99px (±0.3px)
- 링 바깥 35.30 · 안 29.41 · 두께 5.89 (꽃잎 R 67.6 대비 0.087R) · 흰 여백 2.3px
- 꽃잎 안쪽 기둥 반지름 37.6 · 홈 반폭 34.4° · 꽃잎 최대 67.6
- 햇살: 가운데 반각 3.4°·끝 r 46.0 / 좌우 ±15.2°·반각 1.6°·끝 r 41.6
- 글자: 0° 세로 쌓기(공 위 / 덕 아래) 잉크 27×45px, 중심 (78.5, 77.0) — 블록 중심 viewBox (501.6, 508.5)

■ 사용 안내
- 인쇄·현판·문서: PDF(600×600pt 벡터) 또는 SVG
- 자수·와펜·핀배지 25~45mm: v2-3 crisp 또는 emblem-04/05
- 글자를 바꾸려면 fonts/ 폰트(Gothic A1 Black 등) 설치 후 <text> 편집 → 아웃라인(윤곽선 만들기)
- 본 세트는 비공식 디자인 연구·복원 시안입니다. 학교 공식 사용 시 학교 측 협의가 필요합니다.
