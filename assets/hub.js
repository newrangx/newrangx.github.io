/* 메인 허브 · hub.js · v89 (01-02: 롱블랙 문체 비교 기존 22편·신규 12편 → 34편 1개 통합) */
(() => {
  'use strict';

  const KEY = 'newrang-hub-v1';
  const DEFAULT_TITLE = '메인 허브';
  /* 옛 기본 제목 — 저장본에 남아 있으면 새 기본 제목으로 바꾼다(직접 고친 다른 제목은 둔다). */
  const OLD_DEFAULT_TITLE = '뉴랑 메인 허브';

  /* 허브에서 내린 사이트 — 저장본이 남아 있어도 다시 붙이지 않고, 보이지도 않는다. */
  const RETIRED = [
    'https://newrangx.github.io/pickle-work-board/',
    'https://newrangx.github.io/banjang/',
    'https://newrangx.github.io/projects/sns-ai-benchmark-board/',
    'https://newrangx.github.io/sns-ai-benchmark-board/',
    /* 오늘의 인사이트 허브 하단으로 통합 — 단독 카드 제거 */
    'https://newrangx.github.io/ai-playbook-hub/',
    /* 도장 만들기 서비스 종료 — 허브에서 내림 */
    'https://newrangx.github.io/stamp-studio/',
    /* 오늘의 인사이트(insight-hub) — 제대로 올라오는 글이 없어 허브에서 내림 (2026-12-26) */
    'https://newrangx.github.io/insight-hub/',
    /* 12월 말 세무 체크리스트 — 뉴랑마켓 인사이트 카드 안 바로가기로 통합, 사이트·URL은 그대로 유지 (2026-12-28) */
    'https://newrangx.github.io/tax-checklist-2026/',
    /* 취업 에이전트 — 더 이상 업데이트하지 않고 허브에서 숨김. 사이트·URL·파일은 그대로 유지 (2026-12-28) */
    'https://newrangx.github.io/job-agent-dashboard/',
    /* 글반장 SNS 인기글 큐레이터 — 허브 목록에서 삭제. 사이트·URL·원본 파일은 그대로 유지 (2027-01-01) */
    'https://newrangx.github.io/quote-curation-board/',
    /* 뉴랑 작업실 — 본문 목록에서 빼고 하단 바로가기 버튼(문장 수집 옆)으로 옮김. 사이트·URL·원본 파일은 그대로 (2027-01-01) */
    'https://newrangx.github.io/note/',
    /* AI 협업 현황 — 메인 허브 목록·하단 섹션·전체 현황 버튼 모두 제거. 원본 사이트/디렉터리는 그대로 (2027-01-02) */
    'https://newrangx.github.io/ai-collab-dashboard/'
  ];
  /* 이름이 바뀐 사이트 — 저장본의 옛 이름만 새 이름으로 바꾼다(사용자가 직접 고친 이름은 둔다). */
  const RENAMED = [
    { url: 'https://newrangx.github.io/ops-dashboard/', from: '업무 대시보드', to: '매출 현황' },
    { url: 'https://newrangx.github.io/math4/', from: '초4 수학 놀이터', to: '한사랑 수학 놀이터' },
    { url: 'https://newrangx.github.io/math4/', from: '별이와 수학 놀이터', to: '한사랑 수학 놀이터' },
    { url: 'https://newrangx.github.io/newr-redesign/', from: '뉴랑 디자인 홈페이지 3안', to: '뉴랑 디자인 홈페이지' },
    { url: 'https://newrangx.github.io/english-adult/', from: '뉴랑 전화영어', to: '한성 전화영어' },
    { url: 'https://newrangx.github.io/bookmark-dashboard/', from: '북마크 보드', to: '북마크' },
    { url: 'https://newrangx.github.io/banjang-bg-lab/', from: '글반장 배경 랩', to: '글반장 배경 이미지' },
    { url: 'https://newrangx.github.io/circle-badge-lab/', from: '원형 배지 랩', to: '핀 배지 스튜디오' },
    { url: 'https://newrangx.github.io/prompt-reverse-studio/', from: '프롬프트 리버스 스튜디오', to: '프롬프트 분석' },
    { url: 'https://newrangx.github.io/badge-insight-web/', from: '배지·상장 레퍼런스 갤러리', to: '미니 상장 · 도장 레퍼런스' },
    { url: 'https://newrangx.github.io/completion-certs/', from: '전국 완주·인증 상장·뱃지 사례', to: '둘레길 인증상장' },
    { url: 'https://newrangx.github.io/pop-studio/', from: 'POP 글씨 스튜디오', to: 'POP 글씨 메이커' },
    { url: 'https://newrangx.github.io/mountain-goods/', from: '정상석·등산 굿즈 조사', to: '100대 명산 배지 · 마그넷' },
    { url: 'https://newrangx.github.io/school-emblems/', from: '초등 교표 복원 갤러리', to: '초등학교 교표 리디자인' },
    { url: 'https://newrangx.github.io/illustrators-gallery/', from: '일러스트레이터 화풍 갤러리', to: '그림 작가 스터디' },
    { url: 'https://newrangx.github.io/illustrators-gallery/', from: '일러스트레이터 스터디', to: '그림 작가 스터디' },
    { url: 'https://newrangx.github.io/style-checker/', from: 'AI티 · 문체 검사기', to: '문장 수정 · 롱블랙 스타일' },
    { url: 'https://newrangx.github.io/style-checker/', from: '문장검사_롱블랙 스타일', to: '문장 수정 · 롱블랙 스타일' },
    { url: 'https://newrangx.github.io/writing-coach/', from: '글쓰기 프레임워크 코치', to: '글쓰기 프레임워크 코치' }
  ];
  /* 하나로 묶은 카드 — 저장본에 옛 기본 카드가 남아 있으면 묶음 카드 하나로 바꾼다. */
  const MERGED_INTO = [
    { id: 'homes', from: ['gbhome', 'newr', 'newrredesign'] },
    { id: 'study', from: ['photoshoplab', 'illustratorlab', 'procreatelab', 'englishkids', 'englishadult', 'math4'] },
    { id: 'bloggroup', from: ['blogpreview'] },
    { id: 'snsgroup', from: ['gbsnspreview', 'quotecurator'] }
  ];
  /* 주소가 바뀐 기본 카드 — 저장본 카드의 옛 주소를 새 주소로 옮긴다(같은 카드가 둘로 늘지 않게).
     설명(DESC_UPDATES)은 저장본에 남은 옛 주소 기준으로 먼저 바꾸고, 그다음에 주소를 옮긴다. */
  const URL_UPDATES = [
    { id: 'bloggroup', from: 'https://newrangx.github.io/pop-origin/', to: 'https://newrangx.github.io/blog-preview/topics5-20261231/' }
  ];
  /* 설명이 바뀐 사이트 — 저장본의 옛 기본 설명만 새 설명으로 바꾼다(사용자가 직접 쓴 설명은 둔다). */
  const DESC_UPDATES = [
    { url: 'https://newrangx.github.io/style-checker/',
      from: 'PC 3열 비교(원문 | 내 일기 | 롱블랙) · 원클릭 대안 교체·되돌리기 · AI 상투어·어미 반복·맞춤법 사전 · 점수 게이지',
      to: '원문 | 롱블랙 수정본 2열 · 바로 편집·복사 · 상세 분석 접힘' },
    { url: 'https://newrangx.github.io/writing-coach/',
      from: '10종 프레임워크 · 무료 편집/규칙 체크 + Google Gemini API 재작성',
      to: '오토 모드 기본 · 10종 프레임워크 · 무료 규칙 체크 + Gemini 재작성' },
    { url: 'https://newrangx.github.io/ai-collab-dashboard/',
      from: '피클·제미나이·뮤즈 3안 비교 · 협업 진행·PM·전파',
      to: '협업 진행·PM·전파·이어하기 · 가로 진행바' },
    { url: 'https://newrangx.github.io/math4/',
      from: '3·4·5학년 수학 놀이 · 각도기·도형·분수 개념 체험',
      to: '3·4·5학년 수학 놀이 · 개념 실험실 5곳·게이미피케이션' },
    { url: 'https://newrangx.github.io/newr-redesign/',
      from: '탈-AI 리디자인 — Editorial · Swiss · Quiet Luxury 비교',
      to: '에버노트형 개편 — Unsplash 배경·크몽 리뷰 189건·전문 에이전시 톤' },
    { url: 'https://newrangx.github.io/math4/',
      from: '3·4·5학년 수학 놀이 · 개념 실험실 5곳·게이미피케이션',
      to: '3·4·5학년 수학 놀이 · 개념 실험실 5곳 · 폰·태블릿 풀이 동기화' },
    { url: 'https://newrangx.github.io/hanwha-interview.html',
      from: '배경 지식 · 강점·약점 전략 · 예상 Q&A 20 · 모의 연습',
      to: '배경 지식 · 강점·약점 전략 · 예상 Q&A 40 · 방산 제안서 실무 가이드' },
    { url: 'https://newrangx.github.io/mini-cert-studio/',
      from: '54×78mm 미니 상장 시안 · 실물 pt 기준 · 고해상도 PNG 저장',
      to: '54×78mm 미니 상장 시안 · 기본 직인 고정 · 실물 pt 기준 · 고해상도 PNG 저장' },
    { url: 'https://newrangx.github.io/hanwha-interview.html',
      from: '배경 지식 · 강점·약점 전략 · 예상 Q&A 40 · 방산 제안서 실무 가이드',
      to: '배경 지식 · 강점·약점 전략 · 예상 Q&A 40 · 제출 이력서 예상질문 26 · 방산 제안서 실무 가이드' },
    { url: 'https://newrangx.github.io/blog-preview/',
      from: '글반장 네이버 블로그 3편 · 본문 복사 · 예시 이미지 12장 저장',
      to: '글반장 운세·타로 2편 + 수학 놀이터 배포판 · 본문 복사·예시 이미지 28장 저장' },
    { url: 'https://newrangx.github.io/banjang-bg-lab/',
      from: '글반장 2:3 배경 이미지 자체 생성 10장 · 상단 35% 여백 · 톤 기준·AI 팀 진행 보드',
      to: '글반장 2:3 배경 이미지 22장(1차 10·2차 12) · 핀터레스트형 스크롤 · 다중 태그·검색 · 상단 35% 여백' },
    { url: 'https://newrangx.github.io/circle-badge-lab/',
      from: '원형 배지 44·58mm 6주제 48종 리뉴얼 v2 · 산·캠핑·유치원·초·대학·동아리 · 선택·메모·PDF 내보내기',
      to: '원형 배지 6주제 78종 · 정원(1:1·960px) 보정 · PSD/SVG/PNG 저장 · 좋아요 취향 학습 · 요청 큐' },
    { url: 'https://newrangx.github.io/circle-badge-lab/',
      from: '원형 배지 44·58mm 신규 시안 30종 · 기차역 스탬프 12곳 · AI 팀 진행 보드·메모',
      to: '원형 배지 6주제 78종 · 정원(1:1·960px) 보정 · PSD/SVG/PNG 저장 · 좋아요 취향 학습 · 요청 큐' },
    { url: 'https://newrangx.github.io/badge-insight-web/',
      from: '원형 배지 44·58mm · 미니 상장 · 도장 이미지 27장 + 규격 요약',
      to: '미니 상장·어워드 10건 + 도장 5건 · 출처 원본 페이지 직결 · 54×78mm 규격 요약' },
    { url: 'https://newrangx.github.io/prompt-reverse-studio/',
      from: '레퍼런스 이미지 → 스타일 DNA · 스타일 전이 프롬프트',
      to: '레퍼런스·새 주제 스타일 프롬프트 · 피클·제미나이·챗GPT·뮤즈 · 인라인 컬러칩 · 공유' },
    { url: 'https://newrangx.github.io/banjang-bg-lab/',
      from: '글반장 2:3 배경 이미지 22장(1차 10·2차 12) · 핀터레스트형 스크롤 · 다중 태그·검색 · 상단 35% 여백',
      to: '누적 92장 · 핀터레스트형 접기 · 정렬 9종 · 제미나이/뮤즈/피클 배지 · 확인 완료 교차 필터' },
    { url: 'https://newrangx.github.io/banjang-bg-lab/',
      from: '누적 92장 · 핀터레스트형 접기 · 정렬 9종 · 제미나이/뮤즈/피클 배지 · 확인 완료 교차 필터',
      to: '누적 92장 · 상단 안내/필터 접기 · 정렬 9종 · 제미나이·뮤즈·피클 AI 배지 · 확인 완료 교차 필터' },
    { url: 'https://newrangx.github.io/pop-studio/',
      from: '연희김치 3D 스타일 DNA·구도 미리보기·BYOK·단가 비교',
      to: '3D 스타일 DNA · 실시간 Canvas 미리보기 · BYOK Gemini API · 실측 24건(6종 69,000 vs 89,000원)' },
    { url: 'https://newrangx.github.io/tax-checklist-2026/',
      from: '세금·4대보험·부가세 4그룹 17항목 실시간 D-day',
      to: '연말 마감·부가세·사업자 행정 4그룹 17항목 · 실시간 D-day · 12/31~1/25' },
    { url: 'https://newrangx.github.io/gb-sns-preview/',
      from: '「오늘의 운세 × 문장」 캐러셀 7장 · 스토리 2장 · 대표 1200×630 · 캡션 복사 · PNG 다운로드',
      to: '「오늘의 운세 × 문장」 캐러셀 7·스토리 2·대표 1 PNG 10장 · 대본·3인 비교표' },
    { url: 'https://newrangx.github.io/ai-collab-dashboard/',
      from: '협업 진행·PM·전파·이어하기 · 가로 진행바',
      to: '협업 진행·PM·전파·이어하기 · 자동화 설계 22건(P1 8·P2 7·P3 7) 통합 탭' },
    { url: 'https://newrangx.github.io/newrang-market-insight/',
      from: '제미나이·뮤즈 시장 인사이트 · 이번 주 실행 정리',
      to: '제미나이·뮤즈 시장 인사이트 · 4일치·리포트 6건 · 파서 복구' },
    { url: 'https://newrangx.github.io/banjang-bg-lab/',
      from: '누적 92장 · 상단 안내/필터 접기 · 정렬 9종 · 제미나이·뮤즈·피클 AI 배지 · 확인 완료 교차 필터',
      to: 'v8 · 140장 (제미나이 102 · 뮤즈 16 · 피클 22 · 신규 실사 91 · 우하단 워터마크 제거 · 수정 요청·방향 안 맞음 10칩 · 인물 다양성·가드레일)' },
    { url: 'https://newrangx.github.io/pop-studio/',
      from: '3D 스타일 DNA · 실시간 Canvas 미리보기 · BYOK Gemini API · 실측 24건(6종 69,000 vs 89,000원)',
      to: 'v3.1 · 국내 20 + 해외 14건 실사 43장 (HEX 스와치 · 상세 분석 모달 · 한/영 프롬프트 · 12스타일 · Canvas · BYOK · 단가 교차 비교)' },
    { url: 'https://newrangx.github.io/gb-sns-preview/',
      from: '「오늘의 운세 × 문장」 캐러셀 7·스토리 2·대표 1 PNG 10장 · 대본·3인 비교표',
      to: '3인 통합 보드 (피클 A·B안 20장 + 지과장 7컷 대본·6채널 규격 + 뮤대리 대본·시안 PNG 8장 · 드라이브 문서 열람 불필요)' },
    { url: 'https://newrangx.github.io/korea-tour-badges/',
      from: '17개 지역 40종 (피클 AI 20 + SVG 20) · 시장조사 23건·트렌드 8스타일 · 취향 알고리즘',
      to: '40종 · 사유 12개 확대 (방향 안 맞음 12칩·복수 메모 → AVOID/DO 프롬프트 자동 개선 + AI 개선 요청서 5탭/JSON)' },
    { url: 'https://newrangx.github.io/completion-certs/',
      from: '둘레길·성곽·국립공원·박물관·민간 37건 · 상장·배지·기념품 리워드 · B2B 영업 후보 필터·동기화',
      to: '핀터레스트형 이미지 우선 보드 · 37건 전부 실사 37/37 · 공식/보도/실물 출처 표기 · 상단 접기' },
    { url: 'https://newrangx.github.io/ad-dashboard/',
      from: '뉴랑마켓 검색광고 진행 상황·비용·클릭·잔액 추적',
      to: '네이버 검색광고 API 실연동 (비즈머니 10,000원 · ELIGIBLE 노출가능 · 키워드·제외어·7/30일 통계 · 매일 08:35 자동 갱신 등록)' },
    { url: 'https://newrangx.github.io/job-agent-dashboard/',
      from: '지원·서류·면접 파이프라인과 판정까지의 부족분',
      to: '2026-12-27 반영 · 활성 77건 (일반 42 · 안정권 15 · 교육 강사 8 · 번외 12 · 학원/운영 제외 3건 첫 적용)' },
    { url: 'https://newrangx.github.io/newrang-market-insight/',
      from: '제미나이·뮤즈 시장 인사이트 · 4일치·리포트 6건 · 파서 복구',
      to: '제미나이·뮤즈 시장 인사이트 · 4일치·리포트 6건 · 12월 말 세무 체크리스트 바로가기' },
    { url: 'https://newrangx.github.io/photoshop-lab/',
      from: '포토샵·일러스트레이터·프로크리에이트 Study · 한사랑·한성 전화영어',
      to: '포토샵·일러스트레이터·프로크리에이트·수학 놀이터 Study · 한사랑·한성 전화영어' },
    { url: 'https://newrangx.github.io/banjang-bg-lab/',
      from: 'v8 · 140장 (제미나이 102 · 뮤즈 16 · 피클 22 · 신규 실사 91 · 우하단 워터마크 제거 · 수정 요청·방향 안 맞음 10칩 · 인물 다양성·가드레일)',
      to: 'v9 · 140장 · 상단 상태 탭 상시 노출 · 방향 안 맞음 사유 20개(누적순 정렬) · 제작 AI·생성 날짜 큰 배지 · 수정 요청 12칩 누적순 · 라이트박스 접기 정리' },
    { url: 'https://newrangx.github.io/pop-studio/',
      from: 'v3.1 · 국내 20 + 해외 14건 실사 43장 (HEX 스와치 · 상세 분석 모달 · 한/영 프롬프트 · 12스타일 · Canvas · BYOK · 단가 교차 비교)',
      to: 'POP 글씨 메이커 · v4 · 건너뛰기(방향 안 맞음)+사유 16칩 · 좋아요/건너뛰기 필터 탭 · AI 개선 요청서(DO/AVOID) · 제작 프롬프트 DO/AVOID 반영' },
    { url: 'https://newrangx.github.io/korea-tour-badges/',
      from: '40종 · 사유 12개 확대 (방향 안 맞음 12칩·복수 메모 → AVOID/DO 프롬프트 자동 개선 + AI 개선 요청서 5탭/JSON)',
      to: '40종 · 사유 12개 (방향 안 맞음·수정 요청 칩 누적 선택 횟수 내림차순 자동 정렬 · 카운트 표시) · AI 개선 요청서 5탭/JSON' },
    { url: 'https://newrangx.github.io/korea-tour-badges/',
      from: '40종 · 사유 12개 (방향 안 맞음·수정 요청 칩 누적 선택 횟수 내림차순 자동 정렬 · 카운트 표시) · AI 개선 요청서 5탭/JSON',
      to: '40종 정원·투명 배경 · 사유 12개 누적순 · 핀터레스트 3보드 스타일 축(볼드 아크·일본 활판·인증 위계·전통×현대·80s) 프롬프트 5종·AI 개선 요청서 조합 · 5탭/JSON' },
    { url: 'https://newrangx.github.io/banjang-bg-lab/',
      from: 'v9 · 140장 · 상단 상태 탭 상시 노출 · 방향 안 맞음 사유 20개(누적순 정렬) · 제작 AI·생성 날짜 큰 배지 · 수정 요청 12칩 누적순 · 라이트박스 접기 정리',
      to: 'v10 · 140장 · AI 팀 진행 보드·개선·승인 메모 정리 · 좋아요 이미지 = 10년 원본 톤 신규 생성·3인 프롬프트 고도화(✦ 인페인팅 제거) · 사유 20개 누적순 · 제작 AI·날짜 큰 배지' },
    { url: 'https://newrangx.github.io/circle-badge-lab/',
      from: '원형 배지 6주제 78종 · 정원(1:1·960px) 보정 · PSD/SVG/PNG 저장 · 좋아요 취향 학습 · 요청 큐',
      to: '원형 배지 6주제 78종 · 정원(1:1·960px) · PSD/SVG/PNG · 핀터레스트 3보드 스타일 축(볼드 아크·일본 활판·어워드·전통×현대·80s) 프롬프트·AI 개선 요청서 조합' },
    { url: 'https://newrangx.github.io/mountain-goods/',
      from: '정상석·산악회 굿즈 실물 25종 갤러리 · 저작권 가이드 · 일러스트 프롬프트 생성기',
      to: '디자인 3안 2개 나란히 비교 · 형태 3종(44/58/정사각/직사각, 75mm 중단) · 시장 레퍼런스 25종 비교 · 파일럿 10산 · 100대 명산 체크리스트' },
    { url: 'https://newrangx.github.io/school-emblems/',
      from: '서울·경기 오래된 초등학교 34곳 실제 교표(34/34 확보 · 실측 저화질 31곳) · 2곳 비교 · 복원 큐',
      to: '서울·경기 75곳 실제 교표(75/75 확보 · 저화질 64곳) · 전교생 2026 배지 · 폐교 위험 19곳 제외 · 2곳 비교 · 복원 큐' },
    { url: 'https://newrangx.github.io/illustrators-gallery/',
      from: '유명 일러스트레이터 71인 · 대표작 143장(꼭 알아야 할 작가 21인) · 2인 비교 · 그림 보드 취향 축',
      to: '165인 · 420장 · 4분류·랜덤·기사형 프로필' },
    { url: 'https://newrangx.github.io/vintage-calendar-board/',
      from: '국내·일본·해외·PD 아카이브 51건(실사 51/51) · 가격·형태 필터 · 2개 비교 · 2027 개편 후보',
      to: '75건 · 해외 베스트셀러 17건(Amazon US/JP·라쿠텐·Etsy) · 판매처·평점·리뷰·순위 · 2개 비교' },
    { url: 'https://newrangx.github.io/ops-dashboard/',
      from: '5채널 매출 장부 · 구글 시트 동기화 · 100일 실행',
      to: 'v7.4 · 총액·부가세10%·3.3% 분리 · 구글 시트 동기화 · 100일 실행' },
    { url: 'https://newrangx.github.io/illustrators-gallery/',
      from: '165인 · 420장 · 4분류·랜덤·기사형 프로필',
      to: '165인 · 441장 (전원 확보) · 4분류·랜덤·기사형 프로필' },
    { url: 'https://newrangx.github.io/school-emblems/',
      from: '서울·경기 75곳 실제 교표(75/75 확보 · 저화질 64곳) · 전교생 2026 배지 · 폐교 위험 19곳 제외 · 2곳 비교 · 복원 큐',
      to: '서울·경기 75곳 · 흰색 배경 · 핵심 정보·홍보 포인트 강조 · 전교생 2026 배지 · 폐교 위험 19곳 제외 · 2곳 비교' },
    { url: 'https://newrangx.github.io/math4/',
      from: '3·4·5학년 수학 놀이 · 개념 실험실 5곳 · 폰·태블릿 풀이 동기화',
      to: '3·4·5학년 수학 놀이 · 개념 실험실 5곳 · 익명 체험판(demo) · 따라 만들기 캐러셀 8장' },
    { url: 'https://newrangx.github.io/photoshop-lab/',
      from: '포토샵·일러스트레이터·프로크리에이트·수학 놀이터 Study · 한사랑·한성 전화영어',
      to: '실습 랩 v2(초급·중급·실무 시크릿 팁 · Before/After·블렌딩·마스크·패스파인더·ColorDrop) · 수학 놀이터 체험판 · 전화영어' },
    { url: 'https://newrangx.github.io/circle-badge-lab/',
      from: '원형 배지 6주제 78종 · 정원(1:1·960px) · PSD/SVG/PNG · 핀터레스트 3보드 스타일 축(볼드 아크·일본 활판·어워드·전통×현대·80s) 프롬프트·AI 개선 요청서 조합',
      to: '원형 배지 6주제 78종 · 정원(1:1·960px) · 상단 접기(기본 숨김)·시안 갤러리 바로 노출 · PSD/SVG/PNG · 핀터레스트 3보드 스타일 축 · AI 개선 요청서' },
    { url: 'https://newrangx.github.io/korea-tour-badges/',
      from: '40종 정원·투명 배경 · 사유 12개 누적순 · 핀터레스트 3보드 스타일 축(볼드 아크·일본 활판·인증 위계·전통×현대·80s) 프롬프트 5종·AI 개선 요청서 조합 · 5탭/JSON',
      to: '40종 정원·투명 배경 · 사유 12개 누적순 · 핀터레스트 3보드 + 그림 작가 스터디 화풍 축 6종(찜하기 4인·관심 없음 16건) · 프롬프트 5종·AI 개선 요청서 5탭/JSON' },
    { url: 'https://newrangx.github.io/ad-dashboard/',
      from: '네이버 검색광고 API 실연동 (비즈머니 10,000원 · ELIGIBLE 노출가능 · 키워드·제외어·7/30일 통계 · 매일 08:35 자동 갱신 등록)',
      to: '네이버 검색광고 API 실연동 (비즈머니 10,000원 · ELIGIBLE 노출가능 · 키워드·제외어·7/30일 통계 · 매일 08:35 자동 갱신) · 카드 간격 정리' },
    { url: 'https://newrangx.github.io/school-emblems/',
      from: '서울·경기 75곳 · 흰색 배경 · 핵심 정보·홍보 포인트 강조 · 전교생 2026 배지 · 폐교 위험 19곳 제외 · 2곳 비교',
      to: '서울·경기 75곳 · 흰색 배경 · 핵심 정보·홍보 포인트 강조 · 전교생 2026 배지 · 폐교 위험 19곳 제외' },
    { url: 'https://newrangx.github.io/vintage-calendar-board/',
      from: '75건 · 해외 베스트셀러 17건(Amazon US/JP·라쿠텐·Etsy) · 판매처·평점·리뷰·순위 · 2개 비교',
      to: '35건 · 추가 이미지 67장 · 쇼핑몰 22건 · 무채색·3분류 개편' },
    { url: 'https://newrangx.github.io/pop-origin/',
      from: 'POP 글씨 기원 · 해외사례 + 글반장 운세·타로 · 수학 놀이터 블로그 원고',
      to: 'POP 글씨 기원 · 해외사례 + 업로드용 안전 버전(PD/CC 15 + AI 연출 6 · 간결 블로그·캐러셀 8장) + 글반장 운세·타로 · 수학 놀이터 블로그 원고' },
    { url: 'https://newrangx.github.io/bookmark-dashboard/',
      from: '인스타·스레드·X 저장 글을 위젯 카드로 정리',
      to: '고유 207건 · 최근 +9건(스레드 3·텔레그램 4·X 2) · 2026-12-30 수집 · 인스타 @newrangx/@newr318 신규 0 · X @newrangx 미수집' },
    { url: 'https://newrangx.github.io/bookmark-dashboard/',
      from: '인스타·스레드·X·텔레그램 저장 글 · 고유 207건 · 최근 +9건(스레드 3·텔레그램 4·X 2) · 2026-12-30 수집 · 인스타 @newrangx/@newr318 신규 0 · X @newrangx 미수집',
      to: '고유 207건 · 최근 +9건(스레드 3·텔레그램 4·X 2) · 2026-12-30 수집 · 인스타 @newrangx/@newr318 신규 0 · X @newrangx 미수집' }
,
    { url: 'https://newrangx.github.io/banjang-bg-lab/',
      from: 'v10 · 140장 · AI 팀 진행 보드·개선·승인 메모 정리 · 좋아요 이미지 = 10년 원본 톤 신규 생성·3인 프롬프트 고도화(✦ 인페인팅 제거) · 사유 20개 누적순 · 제작 AI·날짜 큰 배지',
      to: 'v11 · 332장 (r2~r9 +140 · 뮤대리 r2 4 · 목록 48장 신규) · 제미나이 290·뮤즈 20·피클 22 · ✦ 워터마크 인페인팅 제거 · 사유 20개 누적순 · 제작 AI·날짜 큰 배지' },
    { url: 'https://newrangx.github.io/pop-origin/',
      from: 'POP 글씨 기원 · 해외사례 + 업로드용 안전 버전(PD/CC 15 + AI 연출 6 · 간결 블로그·캐러셀 8장) + 글반장 운세·타로 · 수학 놀이터 블로그 원고',
      to: 'POP 글씨 기원 · 해외사례 + 업로드용 안전 버전(PD/CC 15 + AI 연출 6 · 간결 블로그·캐러셀 8장) + 글반장 운세·타로 · 수학 놀이터 블로그 원고 + 치매 배지 HTML 미리보기(실판매 14건·공식 통계·A/B/C 사양 탭)' },
    /* 블로그 포스팅 — 주소를 옮기기(URL_UPDATES) 전, 옛 주소(pop-origin/) 기준으로 설명을 바꾼다 */
    { url: 'https://newrangx.github.io/pop-origin/',
      from: 'POP 글씨 기원 · 해외사례 + 업로드용 안전 버전(PD/CC 15 + AI 연출 6 · 간결 블로그·캐러셀 8장) + 글반장 운세·타로 · 수학 놀이터 블로그 원고 + 치매 배지 HTML 미리보기(실판매 14건·공식 통계·A/B/C 사양 탭)',
      to: '신규 6주제(74장) · 달력의 역사 v2 · 치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건' },
    /* v72 저장본(주소가 이미 topics5로 옮겨진 뒤) — 정리 체크리스트 15건이 붙은 6곳 설명으로 바꾼다 */
    { url: 'https://newrangx.github.io/blog-preview/topics5-20261231/',
      from: '신규 6주제(74장) · 달력의 역사 v2(29장) · 치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2',
      to: '신규 6주제(74장) · 달력의 역사 v2 · 치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건' },
    /* v77 — 미등록 7편을 뉴랑 작업실에 발행해 묶음 목록에서 숨김에 따라 설명 갱신 (2027-01-01) */
    { url: 'https://newrangx.github.io/blog-preview/topics5-20261231/',
      from: '신규 6주제(74장) · 달력의 역사 v2 · 치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건',
      to: '치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건' },
    /* v78 — 네온 롱블랙 문체 비교(12편) 링크를 블로그 포스팅 묶음 맨 위에 추가 (2027-01-01) */
    { url: 'https://newrangx.github.io/blog-preview/topics5-20261231/',
      from: '치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건',
      to: '네온 롱블랙 문체 비교 12편 · 치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건' },
    /* v79 — 기존 22편 롱블랙 비교 페이지 추가 (2027-01-01) */
    { url: 'https://newrangx.github.io/blog-preview/topics5-20261231/',
      from: '네온 롱블랙 문체 비교 12편 · 치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건',
      to: '롱블랙 문체 비교 12편·기존 22편 · 치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건' },
    /* v80 — 공덕초 교표 벡터 복원·리디자인 페이지 추가 (2027-01-02) */
    { url: 'https://newrangx.github.io/blog-preview/topics5-20261231/',
      from: '롱블랙 문체 비교 12편·기존 22편 · 치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건',
      to: '공덕초 교표 복원·리디자인(SVG·목업 6종) · 롱블랙 문체 비교 12편·기존 22편 · 치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건' },
    /* SNS 캐러셀 · 릴스 — 글반장 SNS 인기글 큐레이터를 허브에서 삭제해 설명에서 뺀다 (2027-01-01) */
    { url: 'https://newrangx.github.io/gb-sns-preview/',
      from: 'POP 글씨 기원 캐러셀 8장(3인) · 글반장 SNS 카드뉴스(A·B안·3인) · 글반장 SNS 인기글 큐레이터',
      to: 'POP 글씨 기원 캐러셀 8장(3인) · 글반장 SNS 카드뉴스(A·B안·3인)' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/ops-dashboard/',
      from: 'v7.4 · 총액·부가세10%·3.3% 분리 · 구글 시트 동기화 · 100일 실행',
      to: '총액·부가세·3.3% 분리 · 구글 시트 동기화' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/newrang-market-insight/',
      from: '제미나이·뮤즈 시장 인사이트 · 4일치·리포트 6건 · 12월 말 세무 체크리스트 바로가기',
      to: '시장 인사이트 리포트 · 세무 체크리스트' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/hanwha-interview.html',
      from: '배경 지식 · 강점·약점 전략 · 예상 Q&A 40 · 제출 이력서 예상질문 26 · 방산 제안서 실무 가이드',
      to: '예상 Q&A 40 · 이력서 예상질문 26' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/morning-briefing-dashboard/',
      from: '매일 아침 브리핑 · 날씨·3개 캘린더·할 일·중요 메일 · 피클·지과장 3안 비교',
      to: '날씨·캘린더·할 일·메일을 아침에 한눈에' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/bookmark-dashboard/',
      from: '고유 207건 · 최근 +9건(스레드 3·텔레그램 4·X 2) · 2026-12-30 수집 · 인스타 @newrangx/@newr318 신규 0 · X @newrangx 미수집',
      to: '인스타·스레드·X 저장 글 207건' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newr.kr/',
      from: '뉴랑 디자인 · 뉴랑 디자인 홈페이지 · 글반장 소개 홈페이지',
      to: '뉴랑 디자인 · 글반장 소개' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/banjang/routine/',
      from: '매일 3블록 체크·3줄 기록·실행률 회고',
      to: '매일 3블록 체크 · 3줄 기록' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/projects/drive-hub/',
      from: '드라이브 폴더 11곳의 용량과 백업 상태',
      to: '드라이브 폴더 11곳 용량·백업 상태' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/gb-sns-preview/',
      from: 'POP 글씨 기원 캐러셀 8장(3인) · 글반장 SNS 카드뉴스(A·B안·3인)',
      to: 'POP 글씨 캐러셀 · 글반장 카드뉴스' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/photoshop-lab/',
      from: '실습 랩 v2(초급·중급·실무 시크릿 팁 · Before/After·블렌딩·마스크·패스파인더·ColorDrop) · 수학 놀이터 체험판 · 전화영어',
      to: '포토샵·일러스트·프로크리에이트 실습 랩' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/prompt-reverse-studio/',
      from: '레퍼런스·새 주제 스타일 프롬프트 · 피클·제미나이·챗GPT·뮤즈 · 인라인 컬러칩 · 공유',
      to: '레퍼런스 스타일 프롬프트 · 컬러칩' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/mini-cert-studio/',
      from: '54×78mm 미니 상장 시안 · 기본 직인 고정 · 실물 pt 기준 · 고해상도 PNG 저장',
      to: '54×78mm 상장 시안 · PNG 저장' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/badge-insight-web/',
      from: '미니 상장·어워드 10건 + 도장 5건 · 출처 원본 페이지 직결 · 54×78mm 규격 요약',
      to: '상장·어워드 10건 · 도장 5건' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/blog-preview/topics5-20261231/',
      from: '공덕초 교표 v3(SVG 3종·배지 3종+AI 변형·목업 5종) · 롱블랙 문체 비교 12편·기존 22편 · 치매 배지 · 국내 마켓 15곳 · 해외판매 가이드 v2 · 정리 체크리스트 15건',
      to: '공덕초 교표 v4 · 문체 비교 12편 · 마켓 가이드' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/blog-review/',
      from: '발행 글 검수·문단 리라이팅 · 네이버/뉴랑 작업실 별도 체크 + API/정적 폴백',
      to: '발행 글 검수 · 문단 리라이팅' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/style-checker/',
      from: '원문 | 롱블랙 수정본 2열 · 바로 편집·복사 · 상세 분석 접힘',
      to: '원문 | 롱블랙 수정본 2열 비교' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/writing-coach/',
      from: '오토 모드 기본 · 10종 프레임워크 · 무료 규칙 체크 + Gemini 재작성',
      to: '오토 모드 · 10종 프레임워크 재작성' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/ad-dashboard/',
      from: '네이버 검색광고 API 실연동 (비즈머니 10,000원 · ELIGIBLE 노출가능 · 키워드·제외어·7/30일 통계 · 매일 08:35 자동 갱신) · 카드 간격 정리',
      to: '네이버 검색광고 API 연동 · 매일 08:35 갱신' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/circle-badge-lab/',
      from: '원형 배지 6주제 78종 · 정원(1:1·960px) · 상단 접기(기본 숨김)·시안 갤러리 바로 노출 · PSD/SVG/PNG · 핀터레스트 3보드 스타일 축 · AI 개선 요청서',
      to: '원형 배지 78종 · PSD·SVG·PNG' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/link-bio/',
      from: '뉴랑마켓·글반장·뉴랑 디자인·문의 링크 모음 · 3안 비교 · ?edit=1 편집 · 클릭 집계',
      to: '뉴랑마켓·글반장·뉴랑 디자인 링크 모음' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/pop-studio/',
      from: 'POP 글씨 메이커 · v4 · 건너뛰기(방향 안 맞음)+사유 16칩 · 좋아요/건너뛰기 필터 탭 · AI 개선 요청서(DO/AVOID) · 제작 프롬프트 DO/AVOID 반영',
      to: 'POP 글씨 생성 · 좋아요·건너뛰기 학습' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/korea-tour-badges/',
      from: '40종 정원·투명 배경 · 사유 12개 누적순 · 핀터레스트 3보드 + 그림 작가 스터디 화풍 축 6종(찜하기 4인·관심 없음 16건) · 프롬프트 5종·AI 개선 요청서 5탭/JSON',
      to: '40종 · 사유 칩 누적순 · 프롬프트' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/badge-72-review/',
      from: '72편 · 오타 5건 · bgts 79장 교체 · 완료 숨김',
      to: '72편 · 오타·이미지 교체 보드' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/school-emblems/',
      from: '서울·경기 75곳 · 흰색 배경 · 핵심 정보·홍보 포인트 강조 · 전교생 2026 배지 · 폐교 위험 19곳 제외',
      to: '서울·경기 75곳 교표 정리' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/banjang-bg-lab/',
      from: 'v11 · 332장 (r2~r9 +140 · 뮤대리 r2 4 · 목록 48장 신규) · 제미나이 290·뮤즈 20·피클 22 · ✦ 워터마크 인페인팅 제거 · 사유 20개 누적순 · 제작 AI·날짜 큰 배지',
      to: 'v11 · 332장 · 사유 20개 누적순' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/illustrators-gallery/',
      from: '165인 · 441장 (전원 확보) · 4분류·랜덤·기사형 프로필',
      to: '165인 · 441장 · 4분류' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/mountain-goods/',
      from: '디자인 3안 2개 나란히 비교 · 형태 3종(44/58/정사각/직사각, 75mm 중단) · 시장 레퍼런스 25종 비교 · 파일럿 10산 · 100대 명산 체크리스트',
      to: '명산 배지·마그넷 시안 · 체크리스트' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/vintage-calendar-board/',
      from: '35건 · 추가 이미지 67장 · 쇼핑몰 22건 · 무채색·3분류 개편',
      to: '35건 · 쇼핑몰 22건 · 무드보드' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/completion-certs/',
      from: '핀터레스트형 이미지 우선 보드 · 37건 전부 실사 37/37 · 공식/보도/실물 출처 표기 · 상단 접기',
      to: '이미지 우선 보드 · 37건 실사' },
    /* v88 — 서브 메시지 경량화(#54452) */
    { url: 'https://newrangx.github.io/banjang-b-preview/',
      from: '글반장 오늘의 운세 B안 전·후 비교 · 변경 강조 토글 (라이브 반영 완료)',
      to: '오늘의 운세 B안 전·후 비교' },
    /* v89 — 롱블랙 문체 비교 2종을 34편 1개로 통합 (2027-01-02) */
    { url: 'https://newrangx.github.io/blog-preview/topics5-20261231/',
      from: '공덕초 교표 v4 · 문체 비교 12편 · 마켓 가이드',
      to: '공덕초 교표 v4 · 문체 비교 34편 · 마켓 가이드' }
  ];

  const DEFAULT_SITES = [
    {
      id: 'ops',
      name: '매출 현황',
      url: 'https://newrangx.github.io/ops-dashboard/',
      desc: '총액·부가세·3.3% 분리 · 구글 시트 동기화',
      locked: true
    },
    {
      id: 'marketinsight',
      name: '뉴랑마켓 인사이트',
      url: 'https://newrangx.github.io/newrang-market-insight/',
      desc: '시장 인사이트 리포트 · 세무 체크리스트',
      locked: false
    },
    {
      id: 'hanwha',
      name: '한화시스템 면접 대비',
      url: 'https://newrangx.github.io/hanwha-interview.html',
      desc: '예상 Q&A 40 · 이력서 예상질문 26',
      locked: false
    },
    {
      id: 'morningbrief',
      name: '아침 브리핑 대시보드',
      url: 'https://newrangx.github.io/morning-briefing-dashboard/',
      desc: '날씨·캘린더·할 일·메일을 아침에 한눈에',
      locked: false
    },
    {
      id: 'bookmark',
      name: '북마크',
      url: 'https://newrangx.github.io/bookmark-dashboard/',
      desc: '인스타·스레드·X 저장 글 207건',
      locked: false
    },
    {
      id: 'homes',
      name: '홈페이지',
      url: 'https://newr.kr/',
      desc: '뉴랑 디자인 · 글반장 소개',
      locked: false
    },
    {
      id: 'routine',
      name: '100일 실행 루틴',
      url: 'https://newrangx.github.io/banjang/routine/',
      desc: '매일 3블록 체크 · 3줄 기록',
      locked: false
    },
    {
      id: 'drivehub',
      name: '구글 드라이브 대시보드',
      url: 'https://newrangx.github.io/projects/drive-hub/',
      desc: '드라이브 폴더 11곳 용량·백업 상태',
      locked: false
    },
    {
      id: 'snsgroup',
      name: 'SNS 캐러셀 · 릴스',
      url: 'https://newrangx.github.io/gb-sns-preview/',
      desc: 'POP 글씨 캐러셀 · 글반장 카드뉴스',
      locked: false
    },
    {
      id: 'study',
      name: 'Study',
      url: 'https://newrangx.github.io/photoshop-lab/',
      desc: '포토샵·일러스트·프로크리에이트 실습 랩',
      locked: false
    },
    {
      id: 'promptreverse',
      name: '프롬프트 분석',
      url: 'https://newrangx.github.io/prompt-reverse-studio/',
      desc: '레퍼런스 스타일 프롬프트 · 컬러칩',
      locked: false
    },
    {
      id: 'minicert',
      name: '미니 상장 시안 생성기',
      url: 'https://newrangx.github.io/mini-cert-studio/',
      desc: '54×78mm 상장 시안 · PNG 저장',
      locked: false
    },
    {
      id: 'badgeinsight',
      name: '미니 상장 · 도장 레퍼런스',
      url: 'https://newrangx.github.io/badge-insight-web/',
      desc: '상장·어워드 10건 · 도장 5건',
      locked: false
    },
    {
      id: 'bloggroup',
      name: '블로그 포스팅',
      url: 'https://newrangx.github.io/blog-preview/topics5-20261231/',
      desc: '공덕초 교표 v4 · 문체 비교 34편 · 마켓 가이드',
      locked: false
    },
    {
      id: 'blogreview',
      name: '블로그 통합 검수 수정',
      url: 'https://newrangx.github.io/blog-review/',
      desc: '발행 글 검수 · 문단 리라이팅',
      locked: false
    },
    {
      id: 'stylechecker',
      name: '문장 수정 · 롱블랙 스타일',
      url: 'https://newrangx.github.io/style-checker/',
      desc: '원문 | 롱블랙 수정본 2열 비교',
      locked: false
    },
    {
      id: 'writingcoach',
      name: '글쓰기 프레임워크 코치',
      url: 'https://newrangx.github.io/writing-coach/',
      desc: '오토 모드 · 10종 프레임워크 재작성',
      locked: false
    },
    {
      id: 'addash',
      name: '검색 광고',
      url: 'https://newrangx.github.io/ad-dashboard/',
      desc: '네이버 검색광고 API 연동 · 매일 08:35 갱신',
      locked: false
    },
    {
      id: 'badgelab',
      name: '핀 배지 스튜디오',
      url: 'https://newrangx.github.io/circle-badge-lab/',
      desc: '원형 배지 78종 · PSD·SVG·PNG',
      locked: false
    },
    {
      id: 'linkbio',
      name: '링크인바이오',
      url: 'https://newrangx.github.io/link-bio/',
      desc: '뉴랑마켓·글반장·뉴랑 디자인 링크 모음',
      locked: false
    },
    {
      id: 'popstudio',
      name: 'POP 글씨 메이커',
      url: 'https://newrangx.github.io/pop-studio/',
      desc: 'POP 글씨 생성 · 좋아요·건너뛰기 학습',
      locked: false
    },
    {
      id: 'koreatourbadges',
      name: '한국관광 원형 배지',
      url: 'https://newrangx.github.io/korea-tour-badges/',
      desc: '40종 · 사유 칩 누적순 · 프롬프트',
      locked: false
    },
    {
      id: 'badge72review',
      name: '뱃지 72편 검수 보드',
      url: 'https://newrangx.github.io/badge-72-review/',
      desc: '72편 · 오타·이미지 교체 보드',
      locked: false
    },
    {
      id: 'schoolemblems',
      name: '초등학교 교표 리디자인',
      url: 'https://newrangx.github.io/school-emblems/',
      desc: '서울·경기 75곳 교표 정리',
      locked: false
    },
    {
      id: 'banjangbglab',
      name: '글반장 배경 이미지',
      url: 'https://newrangx.github.io/banjang-bg-lab/',
      desc: 'v11 · 332장 · 사유 20개 누적순',
      locked: false
    },
    {
      id: 'illustratorsgallery',
      name: '그림 작가 스터디',
      url: 'https://newrangx.github.io/illustrators-gallery/',
      desc: '165인 · 441장 · 4분류',
      locked: false
    },
    {
      id: 'mountaingoods',
      name: '100대 명산 배지 · 마그넷',
      url: 'https://newrangx.github.io/mountain-goods/',
      desc: '명산 배지·마그넷 시안 · 체크리스트',
      locked: false
    },
    {
      id: 'vintagecalendar',
      name: '빈티지 캘린더 무드보드',
      url: 'https://newrangx.github.io/vintage-calendar-board/',
      desc: '35건 · 쇼핑몰 22건 · 무드보드',
      locked: false
    },
    {
      id: 'completioncerts',
      name: '둘레길 인증상장',
      url: 'https://newrangx.github.io/completion-certs/',
      desc: '이미지 우선 보드 · 37건 실사',
      locked: false
    },
    {
      id: 'banjangbpreview',
      name: '글반장 B안 시각 미리보기',
      url: 'https://newrangx.github.io/banjang-b-preview/',
      desc: '오늘의 운세 B안 전·후 비교',
      locked: false
    }
  ];

  /* 전화 영어 스피킹 앱 2종(초4·성인) — 배포 URL 확정 후 추가할 자리.
     아직 저장소·주소가 없으므로 카드에 넣지 않는다. 배포되면 아래 형식으로 DEFAULT_SITES 끝에 넣고
     ICONS·ICON_TONE·REPO_OF·CARD_QUICK·README를 함께 채운다.
     { id: 'english-phone-kids', name: '전화 영어 (초4)', url: 'https://newrangx.github.io/<repo>/', desc: '...', locked: false } */

  /* ---------- 섹션 — 가로 아코디언 리스트의 묶음 (v73) ----------
     사이트 id로 어느 섹션에 들어가는지 정한다. 목록에 없는 사이트(직접 추가한 사이트)는 'etc'로 간다.
     open: 처음 열었을 때 펼쳐 둘 섹션 — 상단 두 섹션(핵심·운영·콘텐츠)만 펼치고 나머지는 접는다. */
  const SECTIONS = [
    { id: 'core', title: '핵심', sub: '매일 여는 대시보드', open: true,
      icon: '<path d="M12 3.5 14.6 9l6 .9-4.3 4.2 1 5.9L12 17.2 6.7 20l1-5.9L3.4 9.9l6-.9z"/>',
      ids: ['ops', 'morningbrief', 'routine', 'hanwha'] },
    { id: 'ops', title: '운영 · 콘텐츠', sub: '인사이트 · 홈페이지 · 블로그 · SNS · 광고', open: true,
      icon: '<path d="M12 3.5 4 8l8 4.5L20 8z"/><path d="m4 12.5 8 4.5 8-4.5"/><path d="m4 16.5 8 4.5 8-4.5"/>',
      ids: ['marketinsight', 'homes', 'bloggroup', 'blogreview', 'stylechecker', 'writingcoach', 'snsgroup', 'linkbio', 'addash'] },
    { id: 'studio', title: '제작 스튜디오', sub: '배지 · 상장 · 굿즈 · 시안', open: false,
      icon: '<path d="M12 3.5 4.5 8v8l7.5 4.5 7.5-4.5V8z"/><path d="M12 12v8.5"/><path d="m4.5 8 7.5 4 7.5-4"/>',
      ids: ['promptreverse', 'minicert', 'badgeinsight', 'popstudio', 'badgelab', 'koreatourbadges', 'mountaingoods', 'schoolemblems', 'vintagecalendar', 'completioncerts', 'banjangbglab', 'illustratorsgallery', 'badge72review', 'banjangbpreview'] },
    { id: 'study', title: '스터디 · 자료', sub: '실습 랩 · 북마크 · 드라이브', open: false,
      icon: '<path d="M5 4.5h11a2.5 2.5 0 0 1 2.5 2.5v13H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M5 17.5A2.5 2.5 0 0 1 7.5 15h11"/>',
      ids: ['study', 'bookmark', 'drivehub'] },
    { id: 'etc', title: '기타', sub: '직접 추가한 사이트', open: false,
      icon: '<circle cx="6" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
      ids: [] }
  ];
  const SECTION_OF = (() => {
    const m = {};
    SECTIONS.forEach((sec) => sec.ids.forEach((id) => { m[id] = sec.id; }));
    return m;
  })();
  function sectionOf(s) {
    const ov = state && state.siteSection ? state.siteSection[s.id] : null;
    if (ov && sectionById(ov)) return ov;
    return SECTION_OF[s.id] || 'etc';
  }
  /* ---------- v85: 사용자 정의 폴더(섹션) · 구분선 · 항목 이동 ---------- */
  function allSections() {
    return SECTIONS.concat((state && state.customSections ? state.customSections : []).map((cs) => ({
      id: cs.id, title: cs.title, sub: cs.sub || '내가 만든 폴더', open: false, custom: true,
      icon: '<path d="M3.5 8a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'
    })));
  }
  function sectionById(id) {
    if (!id) return null;
    return allSections().find((s) => s.id === id) || null;
  }
  function secTitleOf(sec) {
    const ov = state.sectionTitles && state.sectionTitles[sec.id];
    return (typeof ov === 'string' && ov.trim()) ? ov : sec.title;
  }
  function ensureLayout() {
    const secs = allSections();
    const valid = new Set(secs.map((s) => s.id));
    let L = Array.isArray(state.layout) ? state.layout.filter((e) => e && ((e.type === 'section' && valid.has(e.id)) || e.type === 'divider')) : [];
    L = L.map((e) => (e.type === 'divider' ? { type: 'divider', id: String(e.id || uid()), title: String(e.title || '') } : { type: 'section', id: e.id }));
    /* 같은 섹션이 두 번 들어가면 한 번만 남긴다 (구분선은 여러 개 허용) */
    const seenSec = new Set();
    L = L.filter((e) => { if (e.type !== 'section') return true; if (seenSec.has(e.id)) return false; seenSec.add(e.id); return true; });
    const have = new Set(seenSec);
    secs.forEach((sec) => {
      if (have.has(sec.id)) return;
      const etcIdx = L.findIndex((e) => e.type === 'section' && e.id === 'etc');
      if (sec.id !== 'etc' && etcIdx >= 0) L.splice(etcIdx, 0, { type: 'section', id: sec.id });
      else L.push({ type: 'section', id: sec.id });
      have.add(sec.id);
    });
    state.layout = L;
    return L;
  }

  /* ---------- state ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const LINK_STATUS = ['done', 'hidden', 'deleted', 'purged'];

  function defaultState() {
    return {
      v: 2, title: DEFAULT_TITLE, sites: clone(DEFAULT_SITES), removed: [], removedCustom: [], purged: [], linkStates: {},
      /* v85 — 사용자 정의 섹션(폴더)·구분선·항목 자유 이동 (localStorage + dsync layout 동기화) */
      customSections: [], sectionTitles: {}, layout: [], siteSection: {}, linkMoves: {}
    };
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
    if (s.title === OLD_DEFAULT_TITLE) s.title = DEFAULT_TITLE;
    s.removed = Array.isArray(s.removed) ? s.removed : [];
    s.removedCustom = Array.isArray(s.removedCustom) ? s.removedCustom.filter((x) => x && x.name && x.url).map((x) => ({
      id: x.id || uid(),
      name: String(x.name),
      url: String(x.url),
      desc: String(x.desc || ''),
      locked: !!x.locked,
      hidden: false,
      folded: false,
      foldedAt: '',
      custom: true,
      deletedAt: x.deletedAt ? String(x.deletedAt) : ''
    })) : [];
    s.purged = Array.isArray(s.purged) ? s.purged.filter((u) => typeof u === 'string' && !RETIRED.includes(u)) : [];
    const lstate = {};
    if (s.linkStates && typeof s.linkStates === 'object' && !Array.isArray(s.linkStates)) {
      Object.keys(s.linkStates).forEach((url) => {
        const v = s.linkStates[url];
        if (!v || typeof v !== 'object') return;
        const status = String(v.status || '');
        if (!LINK_STATUS.includes(status)) return;
        const vu = String(v.url || url);
        lstate[vu] = {
          status,
          groupId: String(v.groupId || ''),
          label: String(v.label || ''),
          url: vu,
          at: v.at ? String(v.at) : ''
        };
      });
    }
    s.linkStates = lstate;
    s.v = 2;
    s.sites = s.sites.filter((x) => x && x.name && x.url).map((x) => ({
      id: x.id || uid(),
      name: String(x.name),
      url: String(x.url),
      desc: String(x.desc || ''),
      locked: !!x.locked,
      hidden: !!x.hidden,
      folded: !!x.folded && !x.hidden,
      foldedAt: x.foldedAt ? String(x.foldedAt) : '',
      custom: !!x.custom,
      origName: x.origName ? String(x.origName) : ''
    }));

    // 허브에서 내린 사이트는 저장본에서도 걸러낸다. '삭제한 사이트' 목록(removed)에서도 지운다.
    s.sites = s.sites.filter((x) => !RETIRED.includes(x.url));
    /* v90 — 뉴랑마켓 인사이트 카드에만 붙어 있던 태그 칩 흔적을 저장본에서도 제거 */
    s.sites.forEach((x) => {
      if (x && typeof x === 'object') { delete x.tags; delete x.tag; }
      if (x && x.url === 'https://newrangx.github.io/newrang-market-insight/') { delete x.quick; delete x.chips; delete x.chip; }
    });
    s.removed = s.removed.filter((url) => !RETIRED.includes(url));
    RENAMED.forEach((r) => {
      s.sites.forEach((x) => { if (x.url === r.url && x.name === r.from) x.name = r.to; });
    });
    DESC_UPDATES.forEach((d) => {
      s.sites.forEach((x) => { if (x.url === d.url && x.desc === d.from) x.desc = d.to; });
    });
    URL_UPDATES.forEach((u) => {
      s.sites.forEach((x) => { if (x.id === u.id && x.url === u.from) x.url = u.to; });
      s.removed = s.removed.map((url) => (url === u.from ? u.to : url));
    });
    // 홈페이지·Study 카드는 묶음 카드 하나로 합친다(처음 나오던 자리에 둔다).
    MERGED_INTO.forEach((m) => {
      const def = DEFAULT_SITES.find((d) => d.id === m.id);
      if (!def) return;
      const hasNew = s.sites.some((x) => x.id === m.id);
      const first = s.sites.findIndex((x) => m.from.includes(x.id));
      s.sites = s.sites.filter((x) => !m.from.includes(x.id));
      if (hasNew) return;
      if (first >= 0) s.sites.splice(Math.min(first, s.sites.length), 0, clone(def));
      else s.sites.push(clone(def));
    });

    // 새 기본 사이트가 생기면 기존 저장본에도 DEFAULT_SITES 순서의 자리에 넣는다. 사용자가 지운 것은 되살리지 않는다.
    const known = new Set(s.sites.map((x) => x.url));
    DEFAULT_SITES.forEach((d, di) => {
      if (known.has(d.url) || s.removed.includes(d.url) || s.purged.includes(d.url)) return;
      let at = -1;
      for (let k = di - 1; k >= 0 && at < 0; k--) {
        const prevIdx = s.sites.findIndex((x) => x.url === DEFAULT_SITES[k].url);
        if (prevIdx >= 0) at = prevIdx + 1;
      }
      if (at < 0) s.sites.push(clone(d)); else s.sites.splice(at, 0, clone(d));
      known.add(d.url);
    });
    /* v85 — 구분선·폴더·항목 이동 저장본 정규화 (구 버전 저장본은 빈 값으로 안전하게 시작) */
    s.sectionTitles = (s.sectionTitles && typeof s.sectionTitles === 'object' && !Array.isArray(s.sectionTitles)) ? s.sectionTitles : {};
    s.customSections = Array.isArray(s.customSections) ? s.customSections.filter((c) => c && c.id && c.title).map((c) => ({
      id: String(c.id), title: String(c.title).slice(0, 40), sub: String(c.sub || '')
    })).filter((c) => !SECTIONS.some((b) => b.id === c.id)) : [];
    s.layout = Array.isArray(s.layout) ? s.layout.filter((e) => e && (e.type === 'divider' || (e.type === 'section' && e.id))).map((e) => (
      e.type === 'divider' ? { type: 'divider', id: String(e.id || ('d' + Math.random().toString(36).slice(2, 8))), title: String(e.title || '') } : { type: 'section', id: String(e.id) }
    )) : [];
    s.siteSection = (s.siteSection && typeof s.siteSection === 'object' && !Array.isArray(s.siteSection)) ? s.siteSection : {};
    s.linkMoves = (s.linkMoves && typeof s.linkMoves === 'object' && !Array.isArray(s.linkMoves)) ? s.linkMoves : {};
    // 옮긴 링크 모양 정리 (실제 묶음 링크인지는 GROUP_LINKS 정의 뒤 sanitizeLinkMoves()에서 확인)
    Object.keys(s.linkMoves).forEach((url) => {
      const mv = s.linkMoves[url];
      if (mv && typeof mv === 'object' && mv.groupId && mv.sectionId) {
        s.linkMoves[url] = { groupId: String(mv.groupId), sectionId: String(mv.sectionId || 'etc'), label: String(mv.label || ''), sub: String(mv.sub || ''), name: String(mv.name || mv.label || ''), url: String(url) };
      } else delete s.linkMoves[url];
    });
    return s;
  }

  let state = load();
  let hubSync = null;

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      toast('저장 공간이 부족합니다. 관리에서 사이트를 정리해 주세요.');
    }
    pushLayout();
  }

  /* ---------- 폰·PC 동기화 (카드 순서·숨김·이름·제목) ---------- */
  const SYNC_APP = 'hub';
  const SYNC_TS = 'newrang-hub-v1-synced-at';

  function syncedAt() {
    try { return localStorage.getItem(SYNC_TS) || ''; } catch (e) { return ''; }
  }
  function setSyncedAt(v) {
    if (!v) return;
    try { localStorage.setItem(SYNC_TS, v); } catch (e) {}
  }
  function layoutDoc(s) {
    return {
      title: s.title, sites: s.sites, removed: s.removed, removedCustom: s.removedCustom || [], purged: s.purged || [], linkStates: s.linkStates || {},
      customSections: s.customSections || [], sectionTitles: s.sectionTitles || {}, layout: s.layout || [], siteSection: s.siteSection || {}, linkMoves: s.linkMoves || {}
    };
  }

  function pushLayout() {
    if (!hubSync || hubSync.status() !== 'on') return;
    hubSync.put('layout', layoutDoc(state)).then((row) => {
      if (row && row.updated_at) setSyncedAt(row.updated_at);
    });
  }

  function applyLayout(doc) {
    if (!doc || !Array.isArray(doc.sites)) return false;
    try { localStorage.setItem(KEY, JSON.stringify(doc)); } catch (e) { return false; }
    state = load();
    applyTitle();
    render();
    renderArchive();
    if (manageDlg && manageDlg.open) renderManager();
    return true;
  }

  function initSync() {
    if (!window.DSync) return;
    hubSync = DSync.open(SYNC_APP);
    hubSync.on((key, value) => {
      if (key === 'layout') {
        const at = hubSync.at('layout') || '';
        if (DSync.sameJSON(value, layoutDoc(state))) { setSyncedAt(at); return; }
        if (at && at > syncedAt()) {
          if (applyLayout(value)) { setSyncedAt(at); toast('다른 기기의 순서로 맞췄습니다'); }
        } else {
          pushLayout();
        }
        return;
      }
    });
    hubSync.start().then((ok) => {
      if (!ok) return;
      if (hubSync.value('layout') === undefined) pushLayout();
    });
  }

  function uid() {
    return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* ---------- helpers ---------- */
  const $ = (sel) => document.querySelector(sel);

  /* ---------- 클릭 통계 (Supabase 합산 · 로컬 폴백) ---------- */
  const SB_URL = 'https://ecwrolumnuajrkqmzeds.supabase.co';
  const SB_KEY = 'sb_publishable_GWhczqZ14Jir3UytthydNg_9BBUNhCD';
  const STATS_KEY = 'newrang-hub-clicks-v1';
  const SORT_KEY = 'newrang-hub-sort';
  const IS_MOBILE = window.matchMedia('(pointer: coarse)').matches;

  /* 카드가 아닌 작은 바로가기 — 카드와 똑같이 클릭 수를 센다. */
  const EXTRA_LINKS = [
    { url: 'https://newrangx.github.io/note/', name: '뉴랑 작업실', tag: '바로가기' },
    { url: 'https://newrangx.github.io/banjang/', name: '글반장 문장 수집', tag: '바로가기' },
    { url: 'https://newrangx.github.io/banjang/admin.html', name: '글반장 관리자', tag: '바로가기' },
    { url: 'https://newrangx.github.io/banjang/about.html', name: '글반장 소개', tag: '바로가기' },
    { url: 'https://newrangx.github.io/banjang/fortune-guide.html', name: '운세 이용 안내', tag: '바로가기' }
  ];

  let stats = {};
  try { stats = JSON.parse(localStorage.getItem(STATS_KEY) || '{}') || {}; } catch (e) { stats = {}; }
  let serverStats = null;
  let sortMode = 'custom';
  try { sortMode = localStorage.getItem(SORT_KEY) === 'freq' ? 'freq' : 'custom'; } catch (e) {}

  function saveStats() {
    try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch (e) {}
  }

  function statFor(site) {
    const local = stats[site.url] || null;
    const remote = serverStats ? serverStats[site.url] : null;
    if (remote) {
      const n = Math.max(remote.clicks || 0, local ? local.n : 0);
      return {
        n,
        pc: Math.max(remote.pc || 0, local ? local.pc : 0),
        mo: Math.max(remote.mobile || 0, local ? local.mo : 0),
        last: remote.last || (local ? local.last : 0),
        server: true
      };
    }
    return local ? { n: local.n, pc: local.pc, mo: local.mo, last: local.last, server: false } : null;
  }

  function loadStats() {
    fetch(SB_URL + '/rest/v1/hub_clicks?select=site_key,clicks,pc_clicks,mobile_clicks,last_clicked', {
      headers: { apikey: SB_KEY, Accept: 'application/json' }, cache: 'no-store'
    }).then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
      .then((rows) => {
        const map = {};
        (Array.isArray(rows) ? rows : []).forEach((r) => {
          if (r && r.site_key) map[r.site_key] = {
            clicks: Number(r.clicks) || 0,
            pc: Number(r.pc_clicks) || 0,
            mobile: Number(r.mobile_clicks) || 0,
            last: r.last_clicked || null
          };
        });
        serverStats = map;
        render();
        if (statsDlg && statsDlg.open) renderStats();
      })
      .catch(() => { /* 연동 전이거나 오프라인 — 이 기기 기록만 보여 준다 */ });
  }

  function pushClick(site) {
    if (!site || !site.url) return;
    const body = JSON.stringify({ p_key: site.url, p_name: site.name || null, p_device: IS_MOBILE ? 'mobile' : 'pc' });
    // sendBeacon 은 credentials 모드가 include 라 Supabase CORS(와일드카드)에서 막힌다. keepalive fetch 로 보낸다.
    try {
      fetch(SB_URL + '/rest/v1/rpc/hub_click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SB_KEY },
        body,
        credentials: 'omit',
        keepalive: true
      }).catch(() => {});
    } catch (e) {}
  }

  function recordClick(site) {
    if (!site || !site.url) return;
    const st = stats[site.url] || (stats[site.url] = { n: 0, pc: 0, mo: 0, last: 0 });
    st.n += 1;
    if (IS_MOBILE) st.mo += 1; else st.pc += 1;
    st.last = Date.now();
    saveStats();
    pushClick(site);
    /* 카드에는 횟수를 표시하지 않는다. 집계는 클릭 통계 창에서만 본다. */
    if (statsDlg && statsDlg.open) renderStats();
  }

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

  const LOCK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
  const NEWTAB_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-8.5 8.5"/><path d="M18.5 14.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7A1.5 1.5 0 0 1 5 5.5h4.5"/></svg>';
  const GRIP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.6" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.6" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.6" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.6" fill="currentColor" stroke="none"/></svg>';

  /* ---------- render ---------- */
  let filter = { q: '' };
  let editing = false;

  /* 검색어가 이름·설명·주소 중 하나에 걸리는지. 묶음 줄은 세부 링크의 이름·경로·주소도 함께 본다. */
  function siteMatches(s, q) {
    if ((s.name + ' ' + s.desc + ' ' + s.url).toLowerCase().includes(q)) return true;
    const g = groupOf(s);
    if (!g) return false;
    return g.some((l) => (l.label + ' ' + (l.sub || '') + ' ' + (l.name || '') + ' ' + l.url).toLowerCase().includes(q));
  }

  function visibleSites() {
    const q = filter.q.trim().toLowerCase();
    const list = state.sites.filter((s) => {
      if (s.hidden || s.folded) return false;
      if (!q) return true;
      return siteMatches(s, q);
    });
    if (sortMode === 'freq') {
      const order = new Map(list.map((s, i) => [s.id, i]));
      list.sort((a, b) => {
        const na = (statFor(a) || {}).n || 0;
        const nb = (statFor(b) || {}).n || 0;
        if (nb !== na) return nb - na;
        return order.get(a.id) - order.get(b.id);
      });
    }
    return list;
  }

  const LEFT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6"/><path d="m11.5 6-6 6 6 6"/></svg>';
  const RIGHT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13"/><path d="m12.5 6 6 6-6 6"/></svg>';

  function isGitHubHost(url) {
    try { return /(^|\.)github\.io$/.test(new URL(url).hostname); } catch (e) { return false; }
  }

  /* 카드 아이콘 — 대시보드 성격을 한 줄로 구분하는 단색 라인 SVG */
  const ICONS = {
    ops: '<path d="M4 19V11"/><path d="M10 19V6"/><path d="M16 19v-5"/><path d="M21 19H3"/>',
    marketinsight: '<path d="M4 17.5 9.5 12l3.5 3.5L20 8"/><path d="M15.5 8H20v4.5"/>',
    jobagent: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5"/><path d="M3.5 13h17"/>',
    bookmark: '<path d="M6.5 4.5h11v15l-5.5-4-5.5 4z"/>',
    gbhome: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M9.5 20v-5.5h5V20"/>',
    homes: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M9.5 20v-5.5h5V20"/><path d="M8 10.5h8"/>',
    routine: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3.5V6M16 3.5V6M3.5 9.5h17"/><path d="m9 14 2 2 4-4"/>',
    newr: '<path d="M12 3.5 4.5 8v8l7.5 4.5 7.5-4.5V8z"/><path d="M12 12v8.5"/><path d="m4.5 8 7.5 4 7.5-4"/>',
    drivehub: '<path d="M6.5 18.5h11a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.7-1.2A3.5 3.5 0 0 0 6.5 18.5Z"/>',
    hanwha: '<path d="M12 3.5 4.5 7v4.5c0 4.3 3.1 7.6 7.5 9 4.4-1.4 7.5-4.7 7.5-9V7z"/><path d="m9 11.8 2.2 2.2 4.1-4.2"/>',
    newrredesign: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17"/><path d="M9.5 9.5v10"/>'
    ,math4: '<path d="M12 3.6 14.5 9l5.9.8-4.3 4.1 1 5.9L12 17l-5.1 2.8 1-5.9L3.6 9.8 9.5 9z"/>'
    ,promptreverse: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 2-.7 2-1.7 0-.7-.4-1.2-.4-1.9 0-.8.7-1.4 1.6-1.4h1.7a3.8 3.8 0 0 0 3.8-3.8c0-4.3-3.9-8.2-8.7-8.2Z"/><circle cx="8.3" cy="12.5" r=".9" fill="currentColor" stroke="none"/><circle cx="10.8" cy="8.8" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="9.3" r=".9" fill="currentColor" stroke="none"/>'
    ,minicert: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8h6M9 11.5h6M9 15h3"/><circle cx="15.4" cy="16.2" r="1.6"/>'
    ,badgeinsight: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3.6v2.4M12 18v2.4M3.6 12H6M18 12h2.4"/>'
    ,morningbrief: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>'
    ,blogpreview: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5"/>'
    ,photoshoplab: '<rect x="3.5" y="5" width="17" height="13.5" rx="2.5"/><path d="m7.5 15 3-3 2.4 2.4 2-2 3.1 3.1"/><circle cx="9" cy="9.3" r="1.2"/>'
    ,study: '<path d="M4 5.5h6.5v13H4z"/><path d="M13.5 5.5H20v13h-6.5z"/><path d="M4 5.5c2.2-.6 4.4-.6 6.5 0M13.5 5.5c2.1-.6 4.3-.6 6.5 0"/>'
    ,illustratorlab: '<path d="M12 3.5 19 12l-7 8.5L5 12z"/><circle cx="12" cy="12" r="1.6"/>'
    ,procreatelab: '<path d="M4 20c2.5-.8 4.6-2.7 6.4-5.4L18 5.6l1.9 1.9-8.9 7.5C8.2 17.1 6.2 19.2 4 20z"/><path d="m14.5 9.5 2 2"/>'
    ,englishkids: '<path d="M5 5.5h14v10H9.5L5 19V5.5Z"/><path d="M9 9h6M9 12h4"/>'
    ,englishadult: '<path d="M5 4.5h3.2l1.6 4-2 1.5a11 11 0 0 0 5.7 5.7l1.5-2 4 1.6V19a1.5 1.5 0 0 1-1.5 1.5A15.5 15.5 0 0 1 3.5 6 1.5 1.5 0 0 1 5 4.5Z"/>'
    ,addash: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 4.5 4.5"/><path d="m8 11.4 1.8-1.9 1.7 1.7 2.7-2.9"/>'
    ,badgelab: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="6.1"/><circle cx="12" cy="12" r="2.3" fill="currentColor" stroke="none"/><path d="M12 3.4v2.1M12 18.5v2.1M3.4 12h2.1M18.5 12h2.1"/>'
    ,linkbio: '<path d="M10.4 13.6a4 4 0 0 0 5.6 0l2.9-2.9a4 4 0 0 0-5.6-5.6l-1.2 1.2"/><path d="M13.6 10.4a4 4 0 0 0-5.6 0l-2.9 2.9a4 4 0 0 0 5.6 5.6l1.2-1.2"/>'
    ,banjangbglab: '<rect x="4" y="3" width="16" height="18" rx="2.4"/><path d="M7.5 7.6h9M7.5 10.6h5"/><path d="M4 15l4.2-4 3.3 3.1L14.2 12l5.8 5.5"/>'
    ,mountaingoods: '<path d="M3.2 18.5 9 8.4l3.2 5.4 2.3-3.1 6.3 7.8z"/><path d="M8.2 10.6h1.8M16.2 14.1h1.6"/>'
    ,completioncerts: '<circle cx="12" cy="9" r="5.2"/><path d="M8.5 13.4 7 21l5-2.6L17 21l-1.5-7.6"/>'
    ,banjangbpreview: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M12 5v14M7 9.5h2.5M14.5 9.5H17M7 13h2.5M14.5 13H17"/>'
    ,taxcheck: '<path d="M6 3.5h12v17l-2.3-1.5-2.7 1.5-2.7-1.5L8 20.5l-2-1.5z"/><path d="M9 8.2h6M9 11.7h6M9 15.2h3.2"/>'
    ,popstudio: '<path d="M4 18 8 6l4 12"/><path d="M5.4 14h5.2"/><path d="M14 18v-8a3 3 0 0 1 6 0v8"/><path d="M14 14h6"/>'
    ,gbsnspreview: '<rect x="7" y="3.5" width="10" height="17" rx="2.2"/><path d="M10 7h4M10 10h4"/><path d="M3.5 8.5v7M20.5 8.5v7"/>'
    ,koreatourbadges: '<circle cx="12" cy="12" r="8.4"/><path d="m7.2 14.8 2.9-4 2.4 2.9 1.6-2 2.9 3.1"/><circle cx="15.3" cy="8.7" r="1" fill="currentColor" stroke="none"/>'
    ,bloggroup: '<path d="M6 3.5h8l4 4V20H6z"/><path d="M14 3.5V8h4"/><path d="M9 12.5h6M9 16h4"/>'
    ,snsgroup: '<rect x="3.5" y="7" width="10" height="12.5" rx="2"/><rect x="14.5" y="4.5" width="5.5" height="12.5" rx="1.6"/><path d="M6.5 11.5h4M6.5 15h3"/>'
    ,schoolemblems: '<circle cx="12" cy="12" r="8.4"/><path d="m12 7.2 1.4 2.9 3.2.4-2.3 2.2.6 3.2-2.9-1.6-2.9 1.6.6-3.2-2.3-2.2 3.2-.4z"/>'
    ,illustratorsgallery: '<path d="M15.5 4.5l4 4-8.2 8.2-4-4z"/><path d="M7.3 12.7 4.5 19.5l6.8-2.8"/><path d="m13.5 6.5 4 4"/>'
    ,vintagecalendar: '<rect x="3.5" y="5.5" width="17" height="14.5" rx="2.5"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17"/><path d="M8.5 14h2M13.5 14h2M8.5 17h2"/>'
    ,badge72review: '<rect x="4" y="3.5" width="16" height="17" rx="2.2"/><path d="M8 8.5h8M8 12h8M8 15.5h4.5"/><path d="m14.8 16.6 1.6 1.6 2.7-2.9"/>'
    ,stylechecker: '<rect x="3.5" y="4.5" width="5" height="15" rx="1.4"/><rect x="9.5" y="4.5" width="5" height="15" rx="1.4"/><rect x="15.5" y="4.5" width="5" height="15" rx="1.4"/><path d="m5 14.2 1.5 1.5 2.4-2.8"/>'
    ,writingcoach: '<path d="M5 7.5h10M5 11.5h7"/><path d="M5 16.5h5"/><path d="m13.5 18 5-5 2.2 2.2-5 5-2.9.7z"/>'
    ,blogreview: '<rect x="4" y="3.5" width="16" height="17" rx="2.2"/><path d="M8 8.5h8M8 12h5"/><path d="m8.5 16.2 1.8 1.8 3.4-3.6"/>'
  };
  const DEFAULT_ICON = '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>';
  /* 파스텔 원형 배지 색 — 저채도 7가지(라이트·다크 각각 hub.css에 정의) */
  const ICON_TONE = {
    ops: 'sand', marketinsight: 'sage', jobagent: 'mist', hanwha: 'sage',
    bookmark: 'rose', gbhome: 'sage', homes: 'sand', routine: 'mist',
    newr: 'sand', drivehub: 'sky',
    newrredesign: 'sand', math4: 'rose', promptreverse: 'lilac',
    minicert: 'sage', badgeinsight: 'sky',
    morningbrief: 'sand', blogpreview: 'mist', photoshoplab: 'sky', study: 'sky',
    illustratorlab: 'amber', procreatelab: 'lilac', englishkids: 'rose', englishadult: 'mist', addash: 'amber', badgelab: 'amber', linkbio: 'sky', banjangbglab: 'sage', mountaingoods: 'mist', completioncerts: 'sage', banjangbpreview: 'amber', taxcheck: 'sand', popstudio: 'amber', gbsnspreview: 'lilac', koreatourbadges: 'rose', bloggroup: 'mist', snsgroup: 'rose',
    schoolemblems: 'sage', illustratorsgallery: 'lilac', vintagecalendar: 'amber', badge72review: 'amber', stylechecker: 'sky', writingcoach: 'sage', blogreview: 'sky'
  };
  function rowIcon(s) {
    const body = ICONS[s.id] || DEFAULT_ICON;
    const tone = ICON_TONE[s.id] || 'mist';
    return `<span class="row-ico tone-${tone}" aria-hidden="true"><svg viewBox="0 0 24 24">${body}</svg></span>`;
  }

  /* ---------- 카드 하단 · 마지막 갱신 시각 ---------- */
  /* 각 사이트 저장소의 마지막 커밋 시각을 GitHub 공개 API에서 받아 카드 하단에 보여 준다.
     3시간 동안은 이 기기에 저장한 값을 그대로 쓰고, 받지 못하면 캐시를 유지한다. */
  const REPO_OF = {
    'https://newrangx.github.io/ops-dashboard/': ['newrangx/ops-dashboard', ''],
    'https://newrangx.github.io/newrang-market-insight/': ['newrangx/newrang-market-insight', ''],
    'https://newrangx.github.io/job-agent-dashboard/': ['newrangx/job-agent-dashboard', ''],
    'https://newrangx.github.io/hanwha-interview.html': ['newrangx/newrangx.github.io', 'hanwha-interview.html'],
    'https://newrangx.github.io/morning-briefing-dashboard/': ['newrangx/morning-briefing-dashboard', ''],
    'https://newrangx.github.io/bookmark-dashboard/': ['newrangx/bookmark-dashboard', ''],
    'https://newrangx.github.io/geulbanjang-home/': ['newrangx/geulbanjang-home', ''],
    'https://newrangx.github.io/banjang/routine/': ['newrangx/banjang', ''],
    'https://newrangx.github.io/projects/drive-hub/': ['newrangx/newrangx.github.io', 'projects/drive-hub'],
    'https://newrangx.github.io/newr-redesign/': ['newrangx/newrangx.github.io', 'newr-redesign'],
    'https://newrangx.github.io/math4/': ['newrangx/newrangx.github.io', 'math4'],
    'https://newrangx.github.io/prompt-reverse-studio/': ['newrangx/newrangx.github.io', 'prompt-reverse-studio'],
    'https://newrangx.github.io/mini-cert-studio/': ['newrangx/mini-cert-studio', ''],
    'https://newrangx.github.io/badge-insight-web/': ['newrangx/badge-insight-web', ''],
    'https://newrangx.github.io/blog-preview/': ['newrangx/newrangx.github.io', 'blog-preview'],
    'https://newrangx.github.io/blog-preview/topics5-20261231/': ['newrangx/newrangx.github.io', 'blog-preview/topics5-20261231'],
    'https://newrangx.github.io/blog-preview/new6-longblack-20270101.html': ['newrangx/newrangx.github.io', 'blog-preview/new6-longblack-20270101.html'],
    'https://newrangx.github.io/photoshop-lab/': ['newrangx/newrangx.github.io', 'photoshop-lab'],
    'https://newrangx.github.io/illustrator-lab/': ['newrangx/newrangx.github.io', 'illustrator-lab'],
    'https://newrangx.github.io/procreate-lab/': ['newrangx/newrangx.github.io', 'procreate-lab'],
    'https://newrangx.github.io/english-kids/': ['newrangx/newrangx.github.io', 'english-kids'],
    'https://newrangx.github.io/english-adult/': ['newrangx/newrangx.github.io', 'english-adult'],
    'https://newrangx.github.io/ad-dashboard/': ['newrangx/newrangx.github.io', 'ad-dashboard'],
    'https://newrangx.github.io/circle-badge-lab/': ['newrangx/newrangx.github.io', 'circle-badge-lab'],
    'https://newrangx.github.io/link-bio/': ['newrangx/newrangx.github.io', 'link-bio'],
    'https://newrangx.github.io/banjang-bg-lab/': ['newrangx/newrangx.github.io', 'banjang-bg-lab'],
    'https://newrangx.github.io/mountain-goods/': ['newrangx/newrangx.github.io', 'mountain-goods'],
    'https://newrangx.github.io/completion-certs/': ['newrangx/newrangx.github.io', 'completion-certs'],
    'https://newrangx.github.io/banjang-b-preview/': ['newrangx/newrangx.github.io', 'banjang-b-preview'],
    'https://newrangx.github.io/tax-checklist-2026/': ['newrangx/newrangx.github.io', 'tax-checklist-2026'],
    'https://newrangx.github.io/pop-studio/': ['newrangx/newrangx.github.io', 'pop-studio'],
    'https://newrangx.github.io/gb-sns-preview/': ['newrangx/newrangx.github.io', 'gb-sns-preview'],
    'https://newrangx.github.io/korea-tour-badges/': ['newrangx/newrangx.github.io', 'korea-tour-badges'],
    'https://newrangx.github.io/pop-origin/': ['newrangx/newrangx.github.io', 'pop-origin'],
    'https://newrangx.github.io/school-emblems/': ['newrangx/school-emblems', ''],
    'https://newrangx.github.io/illustrators-gallery/': ['newrangx/illustrators-gallery', ''],
    'https://newrangx.github.io/vintage-calendar-board/': ['newrangx/vintage-calendar-board', ''],
    'https://newrangx.github.io/badge-72-review/': ['newrangx/newrangx.github.io', 'badge-72-review'],
    'https://newrangx.github.io/style-checker/': ['newrangx/newrangx.github.io', 'style-checker'],
    'https://newrangx.github.io/writing-coach/': ['newrangx/newrangx.github.io', 'writing-coach'],
    'https://newrangx.github.io/blog-review/': ['newrangx/newrangx.github.io', 'blog-review'],
    'https://newrangx.github.io/blog-preview/gongdeok-emblem-redesign-20270101.html': ['newrangx/newrangx.github.io', 'blog-preview/gongdeok-emblem-redesign-20270101.html'],
    'https://newrangx.github.io/blog-preview/gongdeok-emblem-post-20270102.html': ['newrangx/newrangx.github.io', 'blog-preview/gongdeok-emblem-post-20270102.html'],
    'https://newrangx.github.io/blog-preview/compare-longblack-34-20270102.html': ['newrangx/newrangx.github.io', 'blog-preview/compare-longblack-34-20270102.html'],
  };
  const STATUS_KEY = 'newrang-hub-updated-v1';
  const STATUS_TTL = 6 * 60 * 60 * 1000;
  /* 카드에 처음부터 보여 줄 갱신 시각 — 허브를 고칠 때마다 저장소 마지막 커밋 시각으로 맞춰 둔다.
     (GitHub API가 막혀도 빈 칸 대신 이 값이 남고, 받아 오면 더 새 값으로 바뀐다) */
  const UPDATED_BAKED = {
    'https://newrangx.github.io/blog-review/': '2027-01-02T13:15:00+09:00',
    'https://newrangx.github.io/blog-preview/gongdeok-emblem-redesign-20270101.html': '2027-01-02T17:55:00+09:00',
    'https://newrangx.github.io/blog-preview/gongdeok-emblem-post-20270102.html': '2027-01-02T17:55:00+09:00',
    'https://newrangx.github.io/blog-preview/compare-longblack-34-20270102.html': '2027-01-02T18:15:00+09:00',
    'https://newrangx.github.io/writing-coach/': '2027-01-02T12:05:00+09:00',
    'https://newrangx.github.io/style-checker/': '2027-01-01T13:35:00+09:00',
    'https://newrangx.github.io/ops-dashboard/': '2026-12-29T11:56:22+09:00',
    'https://newrangx.github.io/newrang-market-insight/': '2026-12-26T23:21:21+09:00',
    'https://newrangx.github.io/job-agent-dashboard/': '2026-12-27T09:16:38+09:00',
    'https://newrangx.github.io/hanwha-interview.html': '2026-12-21T11:27:23+09:00',
    'https://newrangx.github.io/morning-briefing-dashboard/': '2026-12-18T22:34:14+09:00',
    'https://newrangx.github.io/bookmark-dashboard/': '2026-12-30T00:48:15+09:00',
    'https://newrangx.github.io/geulbanjang-home/': '2026-12-12T22:50:44+09:00',
    'https://newrangx.github.io/banjang/routine/': '2026-12-25T22:31:48+09:00',
    'https://newrangx.github.io/projects/drive-hub/': '2026-12-25T23:26:58+09:00',
    'https://newrangx.github.io/newr-redesign/': '2026-12-19T01:20:03+09:00',
    'https://newrangx.github.io/math4/': '2026-12-29T13:38:00+09:00',
    'https://newrangx.github.io/prompt-reverse-studio/': '2026-12-25T22:24:55+09:00',
    'https://newrangx.github.io/mini-cert-studio/': '2026-12-25T22:12:15+09:00',
    'https://newrangx.github.io/badge-insight-web/': '2026-12-25T22:24:49+09:00',
    'https://newrangx.github.io/blog-preview/': '2026-12-29T22:21:00+09:00',
    'https://newrangx.github.io/blog-preview/topics5-20261231/': '2026-12-31T16:55:10+09:00',
    'https://newrangx.github.io/blog-preview/new6-longblack-20270101.html': '2027-01-01T15:40:00+09:00',
    'https://newrangx.github.io/ad-dashboard/': '2026-12-29T13:38:00+09:00',
    'https://newrangx.github.io/circle-badge-lab/': '2026-12-29T13:38:00+09:00',
    'https://newrangx.github.io/link-bio/': '2026-12-24T02:34:29+09:00',
    'https://newrangx.github.io/tax-checklist-2026/': '2026-12-26T23:13:11+09:00',
    'https://newrangx.github.io/mountain-goods/': '2026-12-28T23:29:50+09:00',
    'https://newrangx.github.io/completion-certs/': '2026-12-28T00:05:30+09:00',
    'https://newrangx.github.io/banjang-b-preview/': '2026-12-25T03:12:41+09:00',
    'https://newrangx.github.io/photoshop-lab/': '2026-12-29T13:38:00+09:00',
    'https://newrangx.github.io/illustrator-lab/': '2026-12-29T13:38:00+09:00',
    'https://newrangx.github.io/procreate-lab/': '2026-12-29T13:38:00+09:00',
    'https://newrangx.github.io/english-kids/': '2026-12-22T22:45:51+09:00',
    'https://newrangx.github.io/english-adult/': '2026-12-24T00:36:38+09:00',
    'https://newrangx.github.io/pop-origin/': '2026-12-30T13:45:00+09:00',
    'https://newrangx.github.io/gb-sns-preview/': '2026-12-27T23:45:38+09:00',
    'https://newrangx.github.io/banjang-bg-lab/': '2026-12-30T13:45:00+09:00',
    'https://newrangx.github.io/pop-studio/': '2026-12-28T22:15:04+09:00',
    'https://newrangx.github.io/korea-tour-badges/': '2026-12-29T13:38:00+09:00',
    'https://newrangx.github.io/school-emblems/': '2026-12-29T13:04:41+09:00',
    'https://newrangx.github.io/illustrators-gallery/': '2026-12-29T13:38:00+09:00',
    'https://newrangx.github.io/vintage-calendar-board/': '2026-12-29T13:13:52+09:00',
    'https://newrangx.github.io/badge-72-review/': '2026-12-29T21:20:00+09:00'
  };
  let statusMap = readStatus();

  function readStatus() {
    const map = Object.assign({}, UPDATED_BAKED);
    let at = 0;
    try {
      const raw = JSON.parse(localStorage.getItem(STATUS_KEY) || 'null');
      if (raw && typeof raw.at === 'number' && raw.map && typeof raw.map === 'object') {
        at = raw.at;
        Object.keys(raw.map).forEach((url) => {
          const iso = raw.map[url];
          if (!iso) return;
          const keep = map[url];
          if (!keep || new Date(iso).getTime() > new Date(keep).getTime()) map[url] = iso;
        });
      }
    } catch (e) {}
    return { at, map };
  }
  function writeStatus() {
    try { localStorage.setItem(STATUS_KEY, JSON.stringify(statusMap)); } catch (e) {}
  }

  const KST_FMT = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  function kstParts(value) {
    const out = {};
    KST_FMT.formatToParts(value instanceof Date ? value : new Date(value)).forEach((p) => { out[p.type] = p.value; });
    return out;
  }
  const kstDay = (a) => Date.UTC(+a.year, +a.month - 1, +a.day) / 86400000;

  /* 오늘 09:12 / 어제 18:40 / 12.14 18:40 / 2025.12.14 */
  function fmtUpdated(iso) {
    const t = new Date(iso);
    if (isNaN(t.getTime())) return '';
    const p = kstParts(t), n = kstParts(new Date());
    const hhmm = p.hour + ':' + p.minute;
    const diff = kstDay(n) - kstDay(p);
    if (diff <= 0) return '오늘 ' + hhmm;
    if (diff === 1) return '어제 ' + hhmm;
    if (p.year === n.year) return (+p.month) + '.' + (+p.day) + ' ' + hhmm;
    return p.year + '.' + (+p.month) + '.' + (+p.day);
  }
  function fmtLastOpen(ms) {
    if (!ms) return '';
    const p = kstParts(new Date(ms)), n = kstParts(new Date());
    const diff = kstDay(n) - kstDay(p);
    if (diff <= 0) return '오늘 열어봄';
    if (diff === 1) return '어제 열어봄';
    if (diff < 7) return diff + '일 전 열어봄';
    return (+p.month) + '.' + (+p.day) + ' 열어봄';
  }
  /* v88 — 타이틀 옆에 붙는 짧은 갱신 날짜 (같은 해 MM.DD / 다른 해 YYYY.MM.DD) */
  function shortDate(iso) {
    const t = new Date(iso);
    if (isNaN(t.getTime())) return '';
    const p = kstParts(t), n = kstParts(new Date());
    if (p.year === n.year) return p.month + '.' + p.day;
    return p.year + '.' + p.month + '.' + p.day;
  }
  /* 카드 하나의 갱신 날짜 — 묶음 카드는 안의 링크 중 가장 최근 커밋 시각 */
  function statusDateShort(s) {
    let iso = statusMap.map[s.url];
    let best = iso ? new Date(iso).getTime() : 0;
    const g = typeof GROUP_LINKS !== 'undefined' ? GROUP_LINKS[s.id] : null;
    if (g) {
      g.forEach((l) => {
        const v = statusMap.map[l.url];
        const t = v ? new Date(v).getTime() : 0;
        if (t > best) { best = t; iso = v; }
      });
    }
    return iso ? shortDate(iso) : '';
  }
  /* 저장소가 있는 사이트는 마지막 커밋 시각, 없거나 모르면 이 기기에서 마지막으로 연 때 */
  function statusTextOf(url) {
    const iso = statusMap.map[url];
    if (iso) {
      const t = fmtUpdated(iso);
      if (t) return t + ' 갱신';
    }
    if (REPO_OF[url] && !statusMap.at && !statusMap.map[url]) return '갱신 확인 중';
    return fmtLastOpen(stats[url] && stats[url].last) || '갱신 정보 없음';
  }
  function paintStatus() {
    document.querySelectorAll('[data-status-url]').forEach((el) => {
      el.textContent = statusTextOf(el.getAttribute('data-status-url'));
    });
    document.querySelectorAll('[data-date-site]').forEach((el) => {
      const site = state.sites.find((x) => x.id === el.getAttribute('data-date-site'));
      const d = site ? statusDateShort(site) : '';
      el.textContent = d;
      el.hidden = !d;
    });
    if (typeof updateHubSub === 'function') updateHubSub();
  }

  let statusBusy = false;
  async function refreshStatus(force) {
    if (statusBusy || !navigator.onLine) return;
    if (!force && Date.now() - statusMap.at < STATUS_TTL) return;
    statusBusy = true;
    const map = Object.assign({}, statusMap.map);
    let changed = false, blocked = false;

    /* 한 번에 4개씩만 물어본다 — 공개 API 한도를 아끼고 폰에서도 부담이 없다 */
    const ask = async (url) => {
      const [repo, path] = REPO_OF[url];
      try {
        const res = await fetch('https://api.github.com/repos/' + repo + '/commits?per_page=1' +
          (path ? '&path=' + encodeURIComponent(path) : ''),
          { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
        if (res.status === 403 || res.status === 429) return { blocked: true };
        if (!res.ok) return {};
        const list = await res.json();
        const c = Array.isArray(list) && list[0] && list[0].commit && list[0].commit.committer;
        return { url, iso: c && c.date };
      } catch (e) {
        return {};               // 받지 못한 사이트는 저장된 값을 그대로 둔다
      }
    };

    const urls = Object.keys(REPO_OF);
    for (let i = 0; i < urls.length && !blocked; i += 4) {
      const out = await Promise.all(urls.slice(i, i + 4).map(ask));
      out.forEach((r) => {
        if (r.blocked) blocked = true;
        if (r.url && r.iso && map[r.url] !== r.iso) { map[r.url] = r.iso; changed = true; }
      });
    }
    statusBusy = false;
    if (!blocked) {               // 한도에 걸리면 저장된 값을 지키고 30분 뒤에 다시 시도한다
      statusMap = { at: Date.now(), map };
      writeStatus();
    } else {
      statusMap.at = Date.now() - STATUS_TTL + 30 * 60 * 1000;
    }
    if (changed) paintStatus();
  }

  /* ---------- 보관함 (완료 · 숨김 · 삭제) — 하단 3탭 + 개별 세부 링크 상태 (v81) ---------- */
  const ARC_KEY = 'newrang-hub-archive-v2';
  const STATUS_LABEL = { done: '완료', hidden: '숨김', deleted: '삭제' };
  let arcState = { open: false, tab: 'done' };
  try {
    const raw = JSON.parse(localStorage.getItem(ARC_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      arcState.open = !!raw.open;
      if (STATUS_LABEL[raw.tab]) arcState.tab = raw.tab;
    }
  } catch (e) {}
  function saveArcState() {
    try { localStorage.setItem(ARC_KEY, JSON.stringify(arcState)); } catch (e) {}
  }

  function linkState(url) {
    return (state.linkStates && state.linkStates[url]) || null;
  }
  /* 완료·숨김·삭제·영구 삭제로 보관하지 않은(활성) 세부 링크인지 */
  function isLinkActive(l) {
    const st = linkState(l.url);
    return !st || !st.status;
  }
  function groupName(groupId) {
    const s = state.sites.find((x) => x.id === groupId);
    if (s) return s.name;
    const d = DEFAULT_SITES.find((x) => x.id === groupId);
    return d ? d.name : (groupId || '묶음');
  }

  function deletedSitesList() {
    const out = [];
    const seen = new Set();
    state.removed.forEach((url) => {
      if (seen.has(url)) return;
      seen.add(url);
      const d = DEFAULT_SITES.find((x) => x.url === url);
      out.push({ url, name: d ? d.name : nameByUrl(url), sub: prettyUrl(url) });
    });
    (state.removedCustom || []).forEach((x) => {
      if (seen.has(x.url)) return;
      seen.add(x.url);
      out.push({ url: x.url, name: x.name, sub: prettyUrl(x.url) });
    });
    return out;
  }

  function restoreDeletedSite(url) {
    let restored = false;
    if (state.removed.includes(url)) {
      state.removed = state.removed.filter((u) => u !== url);
      const d = DEFAULT_SITES.find((x) => x.url === url);
      if (d && !state.sites.some((s) => s.url === d.url)) {
        const c = clone(d);
        c.hidden = false; c.folded = false; c.foldedAt = '';
        const di = DEFAULT_SITES.findIndex((x) => x.url === url);
        let pos = 0;
        if (di > 0) {
          pos = state.sites.length;
          for (let i = di - 1; i >= 0; i--) {
            const at = state.sites.findIndex((s) => s.url === DEFAULT_SITES[i].url);
            if (at >= 0) { pos = at + 1; break; }
          }
        }
        state.sites.splice(pos, 0, c);
        restored = true;
      }
    }
    const ci = (state.removedCustom || []).findIndex((x) => x.url === url);
    if (ci >= 0) {
      const c = state.removedCustom.splice(ci, 1)[0];
      if (!state.sites.some((s) => s.url === c.url)) {
        state.sites.push({ id: c.id || uid(), name: c.name, url: c.url, desc: c.desc || '', locked: !!c.locked, hidden: false, folded: false, foldedAt: '', custom: true });
      }
      restored = true;
    }
    return restored;
  }

  /* 보관함 3탭에 들어갈 항목 목록 — 완료=접은 사이트+링크, 숨김=숨긴 사이트+링크, 삭제=삭제 사이트+링크 */
  function archiveLists() {
    const lists = { done: [], hidden: [], deleted: [] };
    state.sites.forEach((s) => {
      if (s.hidden) {
        lists.hidden.push({ kind: 'site', status: 'hidden', key: s.id, url: s.url, title: s.name,
          sub: s.desc ? String(s.desc) : prettyUrl(s.url), badge: '사이트', at: '' });
      } else if (s.folded) {
        lists.done.push({ kind: 'site', status: 'done', key: s.id, url: s.url, title: s.name,
          sub: s.desc ? String(s.desc) : prettyUrl(s.url), badge: '사이트', at: s.foldedAt || '' });
      }
    });
    deletedSitesList().forEach((d) => {
      lists.deleted.push({ kind: 'site', status: 'deleted', key: d.url, url: d.url, title: d.name,
        sub: d.sub, badge: '사이트', at: '' });
    });
    Object.keys(state.linkStates || {}).forEach((url) => {
      const st = state.linkStates[url];
      if (!st || !STATUS_LABEL[st.status]) return;   /* 영구 삭제(purged) 항목은 어느 탭에도 나오지 않는다 */
      const base = (GROUP_LINKS[st.groupId] || []).find((l) => l.url === url);
      lists[st.status].push({
        kind: 'link', status: st.status, key: url, url,
        title: st.label || (base && base.label) || prettyUrl(url),
        sub: prettyUrl(url), badge: groupName(st.groupId), at: st.at || ''
      });
    });
    return lists;
  }

  function arcRowHTML(it, tab) {
    const btn = (act, label, to, cls) => `<button class="arc-btn${cls ? ' ' + cls : ''}" type="button" data-arc-act="${act}" data-arc-kind="${it.kind}" data-arc-key="${esc(it.key)}"${to ? ` data-arc-to="${to}"` : ''} aria-label="${esc(it.title)} ${esc(label)}">${label}</button>`;
    let acts = '';
    if (tab === 'done') acts = btn('restore', '복원', '', 'arc-primary') + btn('move', '숨김', 'hidden') + btn('move', '삭제', 'deleted');
    else if (tab === 'hidden') acts = btn('restore', '복원', '', 'arc-primary') + btn('move', '완료', 'done') + btn('move', '삭제', 'deleted');
    else acts = btn('restore', '복원', '', 'arc-primary') + btn('purge', '영구 삭제', '', 'arc-purge');
    return `
      <li class="arc-item" data-arc-status="${esc(it.status)}" data-arc-kind="${esc(it.kind)}" data-arc-key="${esc(it.key)}">
        <div class="arc-main">
          <div class="arc-top">
            <span class="arc-kind${it.kind === 'link' ? ' is-group' : ''}">${esc(it.badge)}</span>
            <span class="arc-title" title="${esc(it.title)}">${esc(it.title)}</span>
          </div>
          <p class="arc-sub">${esc(it.sub)}</p>
        </div>
        <div class="arc-acts" role="group" aria-label="${esc(it.title)} 보관함 작업">${acts}</div>
      </li>`;
  }

  function renderArchive() {
    const sec = $('#archive');
    if (!sec) return;
    const lists = archiveLists();
    const counts = { done: lists.done.length, hidden: lists.hidden.length, deleted: lists.deleted.length };
    const total = counts.done + counts.hidden + counts.deleted;
    sec.querySelectorAll('button[data-arc-tab]').forEach((b) => {
      const k = b.dataset.arcTab;
      const c = b.querySelector('.arc-count');
      if (c) c.textContent = String(counts[k] || 0);
      const on = arcState.open && arcState.tab === k;
      b.classList.toggle('is-open', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const tc = $('#trashCount');
    if (tc) tc.textContent = String(total);
    const mc = $('#manageTrashCount');
    if (mc) mc.textContent = total ? String(total) : '';
    const body = $('#archiveBody');
    if (body) body.hidden = !arcState.open;
    sec.classList.toggle('open', arcState.open);
    const note = $('#arcNote');
    if (note) note.textContent = arcState.tab === 'deleted'
      ? '삭제 항목입니다. 복원하거나 영구 삭제할 수 있습니다. 영구 삭제한 항목은 되돌릴 수 없습니다.'
      : (arcState.tab === 'done'
        ? '완료로 옮긴 항목입니다. 복원하면 기본 목록으로 돌아옵니다.'
        : '숨김으로 옮긴 항목입니다. 복원하면 기본 목록으로 돌아옵니다.');
    const listEl = $('#archiveList');
    if (listEl) {
      const rows = lists[arcState.tab] || [];
      listEl.innerHTML = rows.length ? rows.map((it) => arcRowHTML(it, arcState.tab)).join('')
        : `<li class="arc-empty">${STATUS_LABEL[arcState.tab]} 항목이 없습니다</li>`;
    }
  }

  /* 푸터·관리 창의 보관함 버튼 → 하단 보관함을 펼쳐 보여 준다 */
  function revealArchive(tab) {
    const lists = archiveLists();
    const c = { done: lists.done.length, hidden: lists.hidden.length, deleted: lists.deleted.length };
    if (!tab) {
      if (c[arcState.tab]) tab = arcState.tab;
      else if (c.deleted) tab = 'deleted';
      else if (c.hidden) tab = 'hidden';
      else if (c.done) tab = 'done';
      else tab = arcState.tab || 'done';
    }
    arcState.tab = tab;
    arcState.open = true;
    saveArcState();
    renderArchive();
    const sec = $('#archive');
    if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function restoreSnap(snap) {
    state = snap;
    save();
    render();
    if (manageDlg && manageDlg.open) renderManager();
    toast('되돌렸습니다');
  }
  function shortLabel(v) {
    const s = String(v || '');
    return s.length > 22 ? s.slice(0, 21) + '…' : s;
  }
  function linkStateEntry(groupId, link, status) {
    state.linkStates = state.linkStates || {};
    state.linkStates[link.url] = { status, groupId, label: link.label, url: link.url, at: new Date().toISOString() };
  }

  /* 줄에서 바로 누르는 완료 · 숨김 · 삭제 (상위 사이트) */
  function directSiteAction(id, status) {
    if (!STATUS_LABEL[status]) return;
    const s = state.sites.find((x) => x.id === id);
    if (!s) return;
    const snap = clone(state);
    const name = s.name;
    if (status === 'done') { s.folded = true; s.hidden = false; s.foldedAt = new Date().toISOString(); }
    else if (status === 'hidden') { s.hidden = true; s.folded = false; s.foldedAt = ''; }
    else if (status === 'deleted') {
      deleteSite(s);
      toast(`“${shortLabel(name)}” ${STATUS_LABEL[status]}로 옮겼습니다 · 하단 보관함`, { undo: () => restoreSnap(snap) });
      return;
    }
    save();
    render();
    toast(`“${shortLabel(name)}” ${STATUS_LABEL[status]}로 옮겼습니다 · 하단 보관함`, { undo: () => restoreSnap(snap) });
  }
  /* 줄에서 바로 누르는 완료 · 숨김 · 삭제 (묶음 안 개별 세부 링크) */
  function directLinkAction(groupId, url, status) {
    if (!STATUS_LABEL[status]) return;
    const link = (GROUP_LINKS[groupId] || []).find((l) => l.url === url);
    if (!link || !isLinkActive(link)) return;
    const snap = clone(state);
    linkStateEntry(groupId, link, status);
    save();
    render();
    toast(`“${shortLabel(link.label)}” ${STATUS_LABEL[status]}로 옮겼습니다 · 하단 보관함`, { undo: () => restoreSnap(snap) });
  }

  /* 보관함 행 작업: 복원 · 다른 상태로 이동 · 영구 삭제 */
  function handleArchiveAction(act, kind, key, to) {
    const snap = clone(state);
    const undo = () => restoreSnap(snap);
    if (kind === 'site') {
      if (act === 'restore') {
        if (/^https?:\/\//.test(key)) {
          if (!restoreDeletedSite(key)) return;
          save(); render();
          toast('삭제에서 되돌렸습니다', { undo });
          return;
        }
        const s = state.sites.find((x) => x.id === key);
        if (!s) return;
        const from = s.hidden ? 'hidden' : (s.folded ? 'done' : '');
        if (!from) return;
        s.hidden = false; s.folded = false; s.foldedAt = '';
        save(); render();
        toast(STATUS_LABEL[from] + '에서 되돌렸습니다', { undo });
        return;
      }
      if (act === 'move') {
        const s = state.sites.find((x) => x.id === key);
        if (!s || !STATUS_LABEL[to]) return;
        if (to === 'done') { s.folded = true; s.hidden = false; s.foldedAt = new Date().toISOString(); }
        else if (to === 'hidden') { s.hidden = true; s.folded = false; s.foldedAt = ''; }
        else if (to === 'deleted') { deleteSite(s); toast('삭제로 옮겼습니다', { undo }); return; }
        save(); render();
        toast(STATUS_LABEL[to] + '로 옮겼습니다', { undo });
        return;
      }
      if (act === 'purge') {
        const d = deletedSitesList().find((x) => x.url === key);
        const name = d ? d.name : prettyUrl(key);
        if (!window.confirm(`"${name}"을(를) 영구 삭제할까요?\n영구 삭제한 항목은 되돌릴 수 없습니다.`)) return;
        state.removed = state.removed.filter((u) => u !== key);
        state.removedCustom = (state.removedCustom || []).filter((x) => x.url !== key);
        if (DEFAULT_SITES.some((d2) => d2.url === key) && !state.purged.includes(key)) state.purged.push(key);
        save(); render();
        toast('영구 삭제했습니다');
      }
      return;
    }
    const st = state.linkStates && state.linkStates[key];
    if (act === 'restore') {
      if (!st) return;
      delete state.linkStates[key];
      save(); render();
      toast('되돌렸습니다', { undo });
      return;
    }
    if (act === 'move') {
      if (!st || !STATUS_LABEL[to]) return;
      st.status = to; st.at = new Date().toISOString();
      save(); render();
      toast(STATUS_LABEL[to] + '로 옮겼습니다', { undo });
      return;
    }
    if (act === 'purge') {
      const label = (st && st.label) || nameByUrl(key);
      if (!window.confirm(`"${label}"을(를) 영구 삭제할까요?\n영구 삭제한 항목은 되돌릴 수 없습니다.`)) return;
      if (st) st.status = 'purged';
      else {
        state.linkStates = state.linkStates || {};
        state.linkStates[key] = { status: 'purged', groupId: '', label, url: key, at: new Date().toISOString() };
      }
      save(); render();
      toast('영구 삭제했습니다');
    }
  }

  function deleteSite(s) {
    state.sites = state.sites.filter((x) => x.id !== s.id);
    if (DEFAULT_SITES.some((d) => d.url === s.url)) {
      if (!state.removed.includes(s.url)) state.removed.push(s.url);
    } else if (!(state.removedCustom || []).some((x) => x.url === s.url)) {
      state.removedCustom = state.removedCustom || [];
      state.removedCustom.push({ id: s.id, name: s.name, url: s.url, desc: s.desc || '', locked: !!s.locked, custom: true, deletedAt: new Date().toISOString() });
    }
    save();
    render();
  }

  const archiveSec = $('#archive');
  if (archiveSec) {
    archiveSec.addEventListener('click', (ev) => {
      const tabBtn = ev.target.closest('button[data-arc-tab]');
      if (tabBtn) {
        const k = tabBtn.dataset.arcTab;
        if (arcState.open && arcState.tab === k) arcState.open = false;
        else { arcState.open = true; arcState.tab = k; }
        saveArcState();
        renderArchive();
        return;
      }
      const actBtn = ev.target.closest('button[data-arc-act]');
      if (!actBtn) return;
      ev.preventDefault();
      handleArchiveAction(actBtn.dataset.arcAct, actBtn.dataset.arcKind, actBtn.dataset.arcKey, actBtn.dataset.arcTo || '');
    });
  }

  const trashBtn = $('#trashBtn');
  if (trashBtn) trashBtn.addEventListener('click', () => revealArchive());
  const manageTrashBtn = $('#manageTrashBtn');
  if (manageTrashBtn) manageTrashBtn.addEventListener('click', () => {
    if (manageDlg && manageDlg.open) manageDlg.close();
    revealArchive();
  });

  /* ---------- 카드 항목 관리 (완료·접기 · 숨기기 · 삭제) ---------- */
  const itemDlg = $('#itemDlg');
  let itemTarget = null;

  function resetItemView() {
    const acts = $('#itemActions'), conf = $('#itemConfirm'), foot = $('#itemDlgFoot');
    if (acts) acts.hidden = false;
    if (conf) conf.hidden = true;
    if (foot) foot.hidden = false;
  }

  function openItemDlg(type, id) {
    if (!itemDlg || type !== 'site') return;
    const s = state.sites.find((x) => x.id === id);
    if (!s) return;
    itemTarget = { type: 'site', id: s.id };
    const kindLabel = '사이트';
    const name = s.name;
    const desc = s.desc || prettyUrl(s.url);
    const confirmText = `"${s.name}"을(를) 목록에서 삭제할까요? 하단 보관함의 삭제 탭에서 언제든지 되돌릴 수 있습니다.`;
    $('#itemDlgKind').textContent = kindLabel;
    $('#itemDlgName').textContent = name;
    const descEl = $('#itemDlgDesc');
    descEl.textContent = desc;
    descEl.hidden = !desc;
    $('#itemConfirmDesc').textContent = confirmText;
    resetItemView();
    const renameBtn = $('#itemActions') ? $('#itemActions').querySelector('button[data-item-act="rename"]') : null;
    if (renameBtn) renameBtn.hidden = false;
    if (!itemDlg.open) itemDlg.showModal();
  }

  function foldTarget() {
    if (!itemTarget) return;
    const s = state.sites.find((x) => x.id === itemTarget.id);
    if (!s) return;
    s.folded = true; s.hidden = false; s.foldedAt = new Date().toISOString();
    save(); render();
    if (itemDlg.open) itemDlg.close();
    toast('완료로 옮겼습니다 · 하단 보관함에서 복원할 수 있습니다');
  }

  function hideTarget() {
    if (!itemTarget) return;
    const s = state.sites.find((x) => x.id === itemTarget.id);
    if (!s) return;
    s.hidden = true; s.folded = false; s.foldedAt = '';
    save(); render();
    if (itemDlg.open) itemDlg.close();
    toast('숨김으로 옮겼습니다 · 하단 보관함에서 복원할 수 있습니다');
  }

  const itemActions = $('#itemActions');
  if (itemActions) {
    itemActions.addEventListener('click', (ev) => {
      const btn = ev.target.closest('button[data-item-act]');
      if (!btn || !itemTarget) return;
      const act = btn.dataset.itemAct;
      if (act === 'rename') {
        if (itemTarget.type === 'site') openRename(itemTarget.id);
        return;
      }
      if (act === 'move') {
        if (itemTarget.type === 'site') openMoveDlg('site', itemTarget.id);
        return;
      }
      if (act === 'delete') {
        $('#itemActions').hidden = true;
        $('#itemConfirm').hidden = false;
        $('#itemDlgFoot').hidden = true;
        return;
      }
      if (act === 'fold') foldTarget();
      else if (act === 'hide') hideTarget();
    });
  }
  const itemConfirmCancel = $('#itemConfirmCancel');
  if (itemConfirmCancel) itemConfirmCancel.addEventListener('click', resetItemView);
  const itemConfirmYes = $('#itemConfirmYes');
  if (itemConfirmYes) {
    itemConfirmYes.addEventListener('click', () => {
      if (!itemTarget) return;
      const s = state.sites.find((x) => x.id === itemTarget.id);
      if (s) deleteSite(s);
      if (itemDlg.open) itemDlg.close();
      toast('삭제했습니다 · 하단 보관함에서 되돌릴 수 있습니다');
    });
  }
  if (itemDlg) {
    itemDlg.addEventListener('close', () => { itemTarget = null; resetItemView(); });
    /* 폰에서는 아래로 밀어 닫기 */
    let swX = 0, swY = 0;
    itemDlg.addEventListener('touchstart', (ev) => {
      if (ev.touches.length === 1) { swX = ev.touches[0].clientX; swY = ev.touches[0].clientY; }
    }, { passive: true });
    itemDlg.addEventListener('touchend', (ev) => {
      if (!ev.changedTouches.length) return;
      const dx = ev.changedTouches[0].clientX - swX, dy = ev.changedTouches[0].clientY - swY;
      const body = itemDlg.querySelector('.dlg-body');
      if (dy > 70 && Math.abs(dx) < 60 && (!body || body.scrollTop <= 0)) itemDlg.close();
    }, { passive: true });
  }

  /* ---------- 카드 이름 변경 (⋯ → 이름 변경) ---------- */
  const renameDlg = $('#renameDlg');
  let renameId = null;

  function defaultNameOf(s) {
    const d = DEFAULT_SITES.find((x) => x.id === s.id);
    if (d) return d.name;
    return s.origName || s.name;
  }

  function openRename(id) {
    const s = state.sites.find((x) => x.id === id);
    if (!s || !renameDlg) return;
    renameId = id;
    $('#renameTarget').textContent = `지금 이름: ${s.name}`;
    $('#fRename').value = s.name;
    $('#renameError').hidden = true;
    const def = defaultNameOf(s);
    const resetBtn = $('#renameReset');
    if (resetBtn) {
      resetBtn.hidden = !def;
      resetBtn.disabled = !def || def === s.name;
    }
    if (itemDlg && itemDlg.open) itemDlg.close();
    if (!renameDlg.open) renameDlg.showModal();
    setTimeout(() => { const f = $('#fRename'); if (f) { f.focus(); f.select(); } }, 30);
  }

  function commitRename(name, msg) {
    const s = state.sites.find((x) => x.id === renameId);
    if (!s) return false;
    const def = defaultNameOf(s);
    if (!DEFAULT_SITES.some((d) => d.id === s.id) && !s.origName && name !== def) s.origName = s.name;
    if (name === def) delete s.origName;
    s.name = name;
    save();
    render();
    if (manageDlg && manageDlg.open) renderManager();
    if (renameDlg && renameDlg.open) renameDlg.close();
    toast(msg);
    return true;
  }

  const renameForm = $('#renameForm');
  if (renameForm) {
    renameForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const s = state.sites.find((x) => x.id === renameId);
      if (!s) return;
      const v = $('#fRename').value.trim().replace(/\s+/g, ' ');
      const err = $('#renameError');
      if (!v) { err.textContent = '제목을 비울 수 없습니다. 이름을 입력해 주세요.'; err.hidden = false; $('#fRename').focus(); return; }
      err.hidden = true;
      if (v === s.name) { renameDlg.close(); return; }
      commitRename(v, '이름을 바꿨습니다');
    });
  }
  const renameResetBtn = $('#renameReset');
  if (renameResetBtn) {
    renameResetBtn.addEventListener('click', () => {
      const s = state.sites.find((x) => x.id === renameId);
      if (!s) return;
      const def = defaultNameOf(s);
      if (!def || def === s.name) return;
      commitRename(def, '기본 이름으로 되돌렸습니다');
    });
  }
  if (renameDlg) {
    renameDlg.addEventListener('click', (ev) => { if (ev.target === renameDlg) renameDlg.close(); });
    renameDlg.addEventListener('close', () => { renameId = null; });
    let rsX = 0, rsY = 0;
    renameDlg.addEventListener('touchstart', (ev) => {
      if (ev.touches.length === 1) { rsX = ev.touches[0].clientX; rsY = ev.touches[0].clientY; }
    }, { passive: true });
    renameDlg.addEventListener('touchend', (ev) => {
      if (!ev.changedTouches.length) return;
      const dx = ev.changedTouches[0].clientX - rsX, dy = ev.changedTouches[0].clientY - rsY;
      const body = renameDlg.querySelector('.dlg-body');
      if (dy > 70 && Math.abs(dx) < 60 && (!body || body.scrollTop <= 0)) renameDlg.close();
    }, { passive: true });
  }

  /* 카드 안 바로가기 칩 — 여러 AI에게 함께 시킨 사이트는 3안(최종·지과장·뮤대리·피클)을,
     나머지는 서브 페이지로 한 번에 갈 수 있게 한다. 카드 본체를 누르면 메인으로 열린다. */
  const CARD_QUICK = {
    'https://newrangx.github.io/pop-origin/': [
      { label: '통합 보드', url: 'https://newrangx.github.io/pop-origin/', name: 'POP 글씨 기원 — 통합 보드' },
      { label: '업로드용 안전 버전', url: 'https://newrangx.github.io/pop-origin/safe.html', name: 'POP 글씨 기원 — 업로드용 안전 버전' },
      { label: '안전 캐러셀 8장', url: 'https://newrangx.github.io/pop-origin/safe.html#carousel', name: 'POP 글씨 기원 — 캐러셀 안전 교체본 8장' }
    ],
    /* v90 — 뉴랑마켓 인사이트 카드에만 붙어 있던 태그 칩(인사이트 · 12월 세무 체크리스트) 제거 */
    'https://newrangx.github.io/math4/': [
      { label: '최종', url: 'https://newrangx.github.io/math4/', name: '한사랑 수학 놀이터 최종' },
      { label: '체험판', url: 'https://newrangx.github.io/math4/demo.html', name: '수학 놀이터 체험판' },
      { label: '캐러셀', url: 'https://newrangx.github.io/math4/carousel.html', name: '수학 놀이터 따라 만들기 캐러셀' },
      { label: '지과장 안', url: 'https://newrangx.github.io/math4/gemini.html', name: '한사랑 수학 놀이터 — 지과장 안' },
      { label: '뮤대리 안', url: 'https://newrangx.github.io/math4/muse.html', name: '한사랑 수학 놀이터 — 뮤대리 안' }
    ],
    'https://newrangx.github.io/morning-briefing-dashboard/': [
      { label: '피클 안', url: 'https://newrangx.github.io/morning-briefing-dashboard/', name: '아침 브리핑 대시보드 — 피클 안' },
      { label: '지과장 안', url: 'https://drive.google.com/file/d/1-3MUgGGNzHOep95TtmnUWT9jeplQAoY2/view', name: '아침 브리핑 대시보드 — 지과장 안 (드라이브)' },
      { label: '비교 폴더', url: 'https://drive.google.com/drive/folders/1EahBHQln0BkfgKE0NZrCEsX5JezoTnXZ', name: '05 AI 협업·대화기록 폴더' }
    ],
    'https://newrangx.github.io/newr-redesign/': [
      { label: '3안 비교', url: 'https://newrangx.github.io/newr-redesign/compare.html', name: '뉴랑 디자인 — 이전 3안 비교' },
      { label: '지과장 안', url: 'https://newrangx.github.io/newr-redesign/gemini.html', name: '뉴랑 디자인 — 지과장 안 (Editorial)' },
      { label: '뮤대리 안', url: 'https://newrangx.github.io/newr-redesign/muse.html', name: '뉴랑 디자인 — 뮤대리 안 (Swiss Grid)' },
      { label: '피클 안', url: 'https://newrangx.github.io/newr-redesign/pickle.html', name: '뉴랑 디자인 — 피클 안 (Quiet Luxury)' }
    ],
    'https://newrangx.github.io/geulbanjang-home/': [
      { label: '통합 소개', url: 'https://newrangx.github.io/banjang/about.html', name: '글반장 통합 소개 (about.html)' },
      { label: '지과장 안', url: 'https://newrangx.github.io/geulbanjang-home/gemini.html', name: '글반장 소개 — 지과장 안' },
      { label: '뮤대리 안', url: 'https://newrangx.github.io/geulbanjang-home/muse.html', name: '글반장 소개 — 뮤대리 안' },
      { label: '피클 안', url: 'https://newrangx.github.io/geulbanjang-home/pickle.html', name: '글반장 소개 — 피클 안' }
    ],
    'https://newrangx.github.io/job-agent-dashboard/': [
      { label: '진행 상황', url: 'https://newrangx.github.io/job-agent-dashboard/status.html', name: '취업 에이전트 — 지원 진행상황' },
      { label: '지과장 안', url: 'https://newrangx.github.io/job-agent-dashboard/gemini.html', name: '취업 에이전트 — 지과장 안' }
    ],
    'https://newrangx.github.io/link-bio/': [
      { label: '3안 비교', url: 'https://newrangx.github.io/link-bio/compare.html', name: '뉴랑 링크 — 3안 비교' },
      { label: 'A 리스트', url: 'https://newrangx.github.io/link-bio/?v=a', name: '뉴랑 링크 — A안 미니멀 리스트형' },
      { label: 'B 벤토', url: 'https://newrangx.github.io/link-bio/?v=b', name: '뉴랑 링크 — B안 벤토 그리드형' },
      { label: 'C 카드', url: 'https://newrangx.github.io/link-bio/?v=c', name: '뉴랑 링크 — C안 에디토리얼 카드형' }
    ]
  };

  /* 묶음 카드 안 세부 링크 — 카드 하나 안에서 각 사이트로 바로 열고, 링크별로 클릭 통계를 센다. */
  const GROUP_LINKS = {
    homes: [
      { label: '뉴랑 디자인', sub: 'newr.kr', url: 'https://newr.kr/', name: '뉴랑 디자인' },
      { label: '뉴랑 디자인 홈페이지', sub: 'newr-redesign', url: 'https://newrangx.github.io/newr-redesign/', name: '뉴랑 디자인 홈페이지' },
      { label: '글반장 소개 홈페이지', sub: 'geulbanjang-home', url: 'https://newrangx.github.io/geulbanjang-home/', name: '글반장 소개 홈페이지' }
    ],
    study: [
      { label: '포토샵 Study', sub: 'photoshop-lab', url: 'https://newrangx.github.io/photoshop-lab/', name: '포토샵 Study' },
      { label: '일러스트레이터 Study', sub: 'illustrator-lab', url: 'https://newrangx.github.io/illustrator-lab/', name: '일러스트레이터 Study' },
      { label: '프로크리에이트 Study', sub: 'procreate-lab', url: 'https://newrangx.github.io/procreate-lab/', name: '프로크리에이트 Study' },
      { label: '한사랑 전화영어', sub: 'english-kids', url: 'https://newrangx.github.io/english-kids/', name: '한사랑 전화영어' },
      { label: '한성 전화영어', sub: 'english-adult', url: 'https://newrangx.github.io/english-adult/', name: '한성 전화영어' },
      { label: '한사랑 수학 놀이터', sub: 'math4', url: 'https://newrangx.github.io/math4/', name: '한사랑 수학 놀이터' },
      { label: '수학 놀이터 체험판', sub: 'math4/demo', url: 'https://newrangx.github.io/math4/demo.html', name: '수학 놀이터 체험판' },
      { label: '따라 만들기 캐러셀 8장', sub: 'math4/carousel', url: 'https://newrangx.github.io/math4/carousel.html', name: '수학 놀이터 따라 만들기 캐러셀' }
    ],
    bloggroup: [
      { label: '공덕초 교표 벡터 v4', sub: '피클·지과장·좌우 대칭', url: 'https://newrangx.github.io/blog-preview/gongdeok-emblem-redesign-20270101.html', name: '공덕초 교표 정밀 벡터 v4 — 원본↔7종 겹침 비교 · 좌/우 기준 대칭 · 봉투 스테이셔너리 · 목업 5종' },
      { label: '공덕초 교표 포스팅 초안', sub: '원본↔벡터·폰트 비교', url: 'https://newrangx.github.io/blog-preview/gongdeok-emblem-post-20270102.html', name: '공덕초 교표 블로그 포스팅 초안 — 원본↔벡터·폰트 비교 (발행 전 미리보기)' },
      { label: '롱블랙 문체 비교 (34편)', sub: '기존 22편 · 신규 12편', url: 'https://newrangx.github.io/blog-preview/compare-longblack-34-20270102.html', name: '롱블랙 문체 비교 (34편) — 기존 22편·신규 12편 탭 전환 통합' },
      { label: '치매 배지 HTML 미리보기', sub: 'blog-preview/dementia-badge-preview-20261230.html', url: 'https://newrangx.github.io/blog-preview/dementia-badge-preview-20261230.html', name: '치매 배지 HTML 미리보기 — 실판매 14건 링크 · 공식 통계 · A/B/C 사양 탭' },
      { label: '국내 마켓 15곳 비교 가이드 (출처 52건)', sub: 'blog-preview/korea-markets-guide-20270101.html', url: 'https://newrangx.github.io/blog-preview/korea-markets-guide-20270101.html', name: '국내 마켓 15곳 비교 가이드 — 스마트스토어·쿠팡·아이디어스 등 수수료·정산·입점 조건 (2027-01-01 확인, 출처 52건)' },
      { label: '해외판매 준비 가이드 v2 (출처 65건)', sub: 'blog-preview/global-sales-guide-20261231.html', url: 'https://newrangx.github.io/blog-preview/global-sales-guide-20261231.html', name: '해외판매 준비 가이드 v2 — 가입 순서·수수료·통관·세무 (지과장·뮤대리 교차 검증 55건, 출처 65건, 체크리스트 25항목, 영문 CS 6종)' },
      { label: '자잘한 정리 체크리스트 (15건 · 이미지 크롭)', sub: 'blog-preview/cleanup-checklist-20270101.html', url: 'https://newrangx.github.io/blog-preview/cleanup-checklist-20270101.html', name: '자잘한 정리 체크리스트 — 15건 · 이미지 크롭 · 2027-01-01' }
    ],
    snsgroup: [
      { label: 'POP 글씨 기원 · 캐러셀 8장 (3인)', sub: 'pop-origin#carousel', url: 'https://newrangx.github.io/pop-origin/#carousel', name: 'POP 글씨 기원 — SNS 캐러셀 8장' },
      { label: '캐러셀 안전 교체본 8장 (PD/CC + AI 연출)', sub: 'pop-origin/safe.html#carousel', url: 'https://newrangx.github.io/pop-origin/safe.html#carousel', name: 'POP 글씨 기원 — 캐러셀 안전 교체본 8장' },
      { label: '글반장 SNS 카드뉴스 (A·B안 · 3인)', sub: 'gb-sns-preview', url: 'https://newrangx.github.io/gb-sns-preview/', name: '글반장 SNS 카드뉴스 (A·B안 · 3인)' }
    ]
  };
  const LINK_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';

  /* 저장본의 옮긴 링크(linkMoves) 중 실제 묶음 링크가 아닌 항목은 정리한다 (GROUP_LINKS 정의 뒤에 실행) */
  (function sanitizeLinkMoves() {
    if (!state.linkMoves) { state.linkMoves = {}; return; }
    Object.keys(state.linkMoves).forEach((url) => {
      const mv = state.linkMoves[url];
      const arr = mv ? GROUP_LINKS[mv.groupId] : null;
      if (!arr || !arr.some((l) => l.url === url)) delete state.linkMoves[url];
    });
  })();

  /* 묶음 줄(홈페이지 · Study · 블로그 포스팅 · SNS)은 그 줄을 누르면 그 자리 아래로 세부 링크가 펼쳐진다(중첩 아코디언). */
  function groupOf(s) {
    const g = GROUP_LINKS[s.id];
    if (!g || !g.length) return null;
    /* 완료·숨김·삭제·영구 삭제된 개별 링크와, 다른 섹션·폴더로 옮긴 링크는 이 묶음에서 뺀다 */
    return g.filter((l) => isLinkActive(l) && !(state.linkMoves && state.linkMoves[l.url]));
  }

  function quickLinksHTML(s) {
    if (groupOf(s)) return '';
    const list = CARD_QUICK[s.url];
    if (!list || !list.length) return '';
    return `
            <div class="row-quick" role="group" aria-label="${esc(s.name)} 바로가기">
              ${list.map((q) => `<a class="q-chip" href="${esc(q.url)}" data-track data-track-name="${esc(q.name)}" title="${esc(q.name)}">${esc(q.label)}</a>`).join('')}
            </div>`;
  }

  /* ---------- 아코디언 열림/접힘 상태 (newrang-hub-acc-v1) ----------
     섹션 열림은 처음에 SECTIONS[].open을 따르고, 사용자가 접고 편 값만 이 기기에 저장한다.
     묶음(홈페이지·Study·블로그 포스팅·SNS)은 기본 접힘. 검색 중에는 일시적으로만 접는다. */
  const ACC_KEY = 'newrang-hub-acc-v1';
  const accState = { sec: {}, grp: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(ACC_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      if (raw.sec && typeof raw.sec === 'object') Object.assign(accState.sec, raw.sec);
      if (raw.grp && typeof raw.grp === 'object') Object.assign(accState.grp, raw.grp);
    }
  } catch (e) {}
  const searchClosed = { sec: new Set(), grp: new Set() };

  function saveAcc() {
    try { localStorage.setItem(ACC_KEY, JSON.stringify(accState)); } catch (e) {}
  }
  function searching() {
    return !!filter.q.trim();
  }
  function secDefaultOpen(id) {
    const d = SECTIONS.find((x) => x.id === id);
    return !!(d && d.open);
  }
  function isSecOpen(id) {
    if (editing) return true;
    if (searching()) return !searchClosed.sec.has(id);
    if (typeof accState.sec[id] === 'boolean') return accState.sec[id];
    return secDefaultOpen(id);
  }
  function isGrpOpen(id) {
    if (editing) return false;
    if (searching()) return !searchClosed.grp.has(id);
    return accState.grp[id] === true;
  }

  /* 검색 중에는 묶음 안에서 검색어에 걸린 링크만 보여 준다(묶음 자체가 걸렸으면 전부). */
  function groupLinksFor(s, group) {
    const q = filter.q.trim().toLowerCase();
    if (!q) return group;
    if ((s.name + ' ' + s.url).toLowerCase().includes(q)) return group;
    const hit = group.filter((g) => (g.label + ' ' + (g.sub || '') + ' ' + (g.name || '') + ' ' + g.url).toLowerCase().includes(q));
    return hit.length ? hit : group;
  }

  function rowHTML(s, i, total) {
    const allLinks = groupOf(s);
    const links = allLinks ? groupLinksFor(s, allLinks) : null;
    const pin = s.locked ? `<span class="pin">${LOCK_ICON}PIN</span>` : '';
    const countBadge = allLinks ? `<span class="row-count">${links.length}곳</span>` : '';
    const dshort = statusDateShort(s);
    const when = `<span class="row-date" data-date-site="${esc(s.id)}"${dshort ? '' : ' hidden'}>${esc(dshort)}</span>`;
    const desc = `<p class="row-desc" title="${esc(s.desc)}">${esc(s.desc)}</p>`;

    let hit = '';
    let more = '';
    let chev = '';
    if (editing) {
      /* 순서 편집 중에는 줄을 누르면 안 열리고, 줄 자체를 끌어 옮긴다 */
    } else if (allLinks) {
      const open = isGrpOpen(s.id);
      const n = links.length;
      hit = `<button class="row-hit" type="button" data-acc-group="${esc(s.id)}" aria-expanded="${open ? 'true' : 'false'}" aria-controls="grp-${esc(s.id)}" aria-label="${esc(s.name)} 링크 ${n}곳 ${open ? '접기' : '펼치기'}" title="${n ? (open ? '접기' : '링크 ' + n + '곳 펼치기') : '표시할 세부 항목 없음 — 하단 보관함에서 되돌리기'}"></button>`;
      chev = `<span class="row-chev" aria-hidden="true">${LINK_ARROW}</span>`;
    } else {
      hit = `<a class="row-hit" href="${esc(s.url)}" data-track data-track-name="${esc(s.name)}" aria-label="${esc(s.name)} 열기"></a>`;
      chev = `<span class="row-chev" aria-hidden="true">${LINK_ARROW}</span>`;
    }
    if (!editing) {
      more = `<button class="row-more" type="button" data-site-more="${esc(s.id)}" aria-label="${esc(s.name)} 관리" title="관리 — 이름 변경 · 완료·접기 · 숨기기 · 삭제">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/></svg>
            </button>`;
    }
    /* 바로 누르는 완료 · 숨김 · 삭제 (상위 사이트 줄) — 순서 편집 중에는 숨긴다 */
    const siteActs = editing ? '' : `
          <div class="row-acts" role="group" aria-label="${esc(s.name)} 빠른 처리">
            <button class="act-btn" type="button" data-site-act="done" data-id="${esc(s.id)}" aria-label="${esc(s.name)} 완료로 옮기기" title="완료로 옮기기">완료</button>
            <button class="act-btn" type="button" data-site-act="hidden" data-id="${esc(s.id)}" aria-label="${esc(s.name)} 숨김으로 옮기기" title="숨김으로 옮기기">숨김</button>
            <button class="act-btn act-del" type="button" data-site-act="deleted" data-id="${esc(s.id)}" aria-label="${esc(s.name)} 삭제로 옮기기" title="삭제로 옮기기">삭제</button>
            <button class="act-btn act-move" type="button" data-site-move="${esc(s.id)}" aria-label="${esc(s.name)} 다른 섹션·폴더로 이동" title="다른 섹션·폴더로 이동">이동</button>
          </div>`;
    const editCtl = editing ? `
            <div class="row-edit">
              <span class="grip" aria-hidden="true">${GRIP_ICON}</span>
              <button class="ed-btn" type="button" data-move="-1" aria-label="앞으로 이동" ${i === 0 ? 'disabled' : ''}>${LEFT_ICON}<span>앞</span></button>
              <button class="ed-btn" type="button" data-move="1" aria-label="뒤로 이동" ${i === total - 1 ? 'disabled' : ''}><span>뒤</span>${RIGHT_ICON}</button>
            </div>` : '';
    const isOpenGrp = !!allLinks && !editing && isGrpOpen(s.id);
    const row = `
        <article class="row${editing ? ' is-editing' : ''}${allLinks ? ' is-group' : ''}${isOpenGrp ? ' is-open' : ''}" data-id="${esc(s.id)}">
          ${hit}
          ${rowIcon(s)}
          <div class="row-main">
            <div class="row-head">
              <h3 class="row-name" title="${esc(s.name)}">${esc(s.name)}</h3>
              ${when}
              ${countBadge}
              ${pin}
            </div>
            <div class="row-subline">
              ${desc}
            </div>
            ${editing ? '' : quickLinksHTML(s)}
          </div>
          ${siteActs}
          <div class="row-act">${editCtl}${more}${chev}</div>
        </article>`;

    if (!allLinks || editing) return row;
    const sub = links.length ? links.map((q) => `
              <li class="sub-item" data-link-url="${esc(q.url)}">
                <a class="sub-link" href="${esc(q.url)}" data-track data-track-name="${esc(q.name)}" title="${esc(q.name)}">
                  <span class="sl-main">
                    <span class="sl-label">${esc(q.label)}</span>
                    <span class="sl-sub">${esc(q.sub || prettyUrl(q.url))}</span>
                  </span>
                  ${LINK_ARROW}
                </a>
                <div class="sub-acts" role="group" aria-label="${esc(q.label)} 빠른 처리">
                  <button class="act-btn" type="button" data-link-act="done" data-group="${esc(s.id)}" data-url="${esc(q.url)}" aria-label="${esc(q.label)} 완료로 옮기기" title="완료로 옮기기">완료</button>
                  <button class="act-btn" type="button" data-link-act="hidden" data-group="${esc(s.id)}" data-url="${esc(q.url)}" aria-label="${esc(q.label)} 숨김으로 옮기기" title="숨김으로 옮기기">숨김</button>
                  <button class="act-btn act-del" type="button" data-link-act="deleted" data-group="${esc(s.id)}" data-url="${esc(q.url)}" aria-label="${esc(q.label)} 삭제로 옮기기" title="삭제로 옮기기">삭제</button>
                  <button class="act-btn act-move" type="button" data-link-move="${esc(q.url)}" data-group="${esc(s.id)}" aria-label="${esc(q.label)} 다른 섹션·폴더로 이동" title="다른 섹션·폴더로 이동">이동</button>
                </div>
              </li>`).join('')
      : `<li class="sub-empty">표시할 세부 항목이 없어요<span>하단 보관함에서 되돌릴 수 있습니다</span></li>`;
    return row + `
        <div class="acc-panel row-sub${isOpenGrp ? ' is-open' : ''}" id="grp-${esc(s.id)}"${isOpenGrp ? '' : ' inert'}>
          <div class="acc-inner">
            <ul class="sub-list">${sub}
            </ul>
          </div>
        </div>`;
  }

  const LINK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>';

  /* 다른 섹션·폴더로 옮긴 개별 링크 한 줄 (v85) */
  function looseRowHTML(lr) {
    const link = lr.link, url = lr.url, gid = lr.groupId;
    const acts = editing ? '' : `
          <div class="row-acts" role="group" aria-label="${esc(link.label)} 빠른 처리">
            <button class="act-btn" type="button" data-link-act="done" data-group="${esc(gid)}" data-url="${esc(url)}" aria-label="${esc(link.label)} 완료로 옮기기" title="완료로 옮기기">완료</button>
            <button class="act-btn" type="button" data-link-act="hidden" data-group="${esc(gid)}" data-url="${esc(url)}" aria-label="${esc(link.label)} 숨김으로 옮기기" title="숨김으로 옮기기">숨김</button>
            <button class="act-btn act-del" type="button" data-link-act="deleted" data-group="${esc(gid)}" data-url="${esc(url)}" aria-label="${esc(link.label)} 삭제로 옮기기" title="삭제로 옮기기">삭제</button>
            <button class="act-btn act-move" type="button" data-link-move="${esc(url)}" data-group="${esc(gid)}" aria-label="${esc(link.label)} 다른 섹션·폴더로 이동" title="다른 섹션·폴더로 이동">이동</button>
          </div>`;
    const editCtl = editing ? `<div class="row-edit"><span class="grip" aria-hidden="true">${GRIP_ICON}</span></div>` : '';
    return `
        <article class="row is-linkrow${editing ? ' is-editing' : ''}" data-linkrow="${esc(url)}" data-group="${esc(gid)}">
          <a class="row-hit" href="${esc(url)}" data-track data-track-name="${esc(link.name || link.label)}" aria-label="${esc(link.label)} 열기"></a>
          <span class="row-ico tone-sky">${LINK_ICON}</span>
          <div class="row-main">
            <div class="row-head">
              <h3 class="row-name" title="${esc(link.label)}">${esc(link.label)}</h3>
              <span class="row-count">옮긴 링크</span>
            </div>
            <div class="row-subline">
              <p class="row-desc" title="${esc(link.sub || prettyUrl(url))}">${esc(link.sub || prettyUrl(url))}</p>
            </div>
          </div>
          ${acts}
          <div class="row-act">${editCtl}<span class="row-chev" aria-hidden="true">${LINK_ARROW}</span></div>
        </article>`;
  }

  function dividerHTML(ent) {
    const acts = editing ? `<span class="hd-acts">
        <span class="lay-grip hd-grip" data-layout-grip="divider" data-id="${esc(ent.id)}" title="끌어서 순서 이동" aria-label="구분선 끌어서 이동">${GRIP_ICON}</span>
        <button class="hd-btn" type="button" data-layout-act="dividerRename" data-id="${esc(ent.id)}">이름</button>
        <button class="hd-btn" type="button" data-layout-act="dividerUp" data-id="${esc(ent.id)}" aria-label="위로">↑</button>
        <button class="hd-btn" type="button" data-layout-act="dividerDown" data-id="${esc(ent.id)}" aria-label="아래로">↓</button>
        <button class="hd-btn" type="button" data-layout-act="dividerDelete" data-id="${esc(ent.id)}" aria-label="구분선 삭제">삭제</button>
      </span>` : '';
    return `<div class="hub-divider" data-divider="${esc(ent.id)}">
        <span class="hd-line" aria-hidden="true"></span>
        ${ent.title ? `<span class="hd-title">${esc(ent.title)}</span>` : ''}
        ${acts}
      </div>`;
  }

  function layoutBarHTML() {
    return `<div class="layout-bar" role="group" aria-label="구분선·폴더 추가">
        <span class="lb-text">줄을 길게 끌어 다른 섹션·폴더로 옮기거나, 폴더·구분선은 손잡이를 끌어 순서를 바꿉니다(↑↓ 버튼도 그대로).</span>
        <button class="btn sm" type="button" data-layout-act="addFolder">+ 폴더</button>
        <button class="btn sm" type="button" data-layout-act="addDivider">+ 구분선</button>
      </div>`;
  }

  function secHTML(sec, items, looseLinks) {
    const open = isSecOpen(sec.id);
    const bodyId = 'sec-' + sec.id;
    const rows = items.map((s, i) => rowHTML(s, i, items.length)).join('') + (looseLinks || []).map(looseRowHTML).join('');
    const total = items.length + (looseLinks ? looseLinks.length : 0);
    const secActs = editing ? `<span class="sec-acts">
            <button class="sec-btn" type="button" data-sec-act="rename" data-sec-id="${esc(sec.id)}">이름</button>
            <button class="sec-btn" type="button" data-sec-act="up" data-sec-id="${esc(sec.id)}" aria-label="섹션 위로">↑</button>
            <button class="sec-btn" type="button" data-sec-act="down" data-sec-id="${esc(sec.id)}" aria-label="섹션 아래로">↓</button>
            ${sec.custom ? `<button class="sec-btn" type="button" data-sec-act="delete" data-sec-id="${esc(sec.id)}">폴더 삭제</button>` : ''}
          </span>` : '';
    return `
      <section class="sec${open ? ' open' : ''}${sec.custom ? ' is-custom' : ''}" data-sec="${esc(sec.id)}" aria-labelledby="h-${esc(sec.id)}">
        <h2 class="sec-head" id="h-${esc(sec.id)}">
          ${editing ? `<span class="lay-grip sec-grip" data-layout-grip="section" data-id="${esc(sec.id)}" title="끌어서 순서 이동" aria-label="폴더 끌어서 이동">${GRIP_ICON}</span>` : ''}
          <button class="sec-toggle" type="button" data-acc-sec="${esc(sec.id)}" aria-expanded="${open ? 'true' : 'false'}" aria-controls="${bodyId}">
            <span class="sec-ico" aria-hidden="true"><svg viewBox="0 0 24 24">${sec.icon}</svg></span>
            <span class="sec-title">${esc(secTitleOf(sec))}</span>
            <span class="sec-count num">${total}</span>
            <span class="sec-sub">${esc(sec.custom ? '내가 만든 폴더' : (sec.sub || ''))}</span>
            <svg class="sec-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          ${secActs}
        </h2>
        <div class="acc-panel${open ? ' is-open' : ''}" id="${bodyId}"${open ? '' : ' inert'}>
          <div class="acc-inner">
            <div class="sec-list">${rows}
            </div>
          </div>
        </div>
      </section>`;
  }

  function accPanels() {
    return [...document.querySelectorAll('#sites .acc-panel')];
  }

  /* 모두 펼치기 / 모두 접기 버튼 — 지금 화면의 모든 섹션과 묶음이 펼쳐져 있으면 '모두 접기'로 바뀐다. */
  function updateAccAll() {
    const btn = $('#accAllBtn');
    if (!btn) return;
    const panels = accPanels();
    btn.hidden = panels.length === 0 || editing;
    const allOpen = panels.length > 0 && panels.every((p) => p.classList.contains('is-open'));
    btn.querySelector('.et-label').textContent = allOpen ? '모두 접기' : '모두 펼치기';
    btn.setAttribute('aria-pressed', allOpen ? 'true' : 'false');
    btn.title = allOpen ? '모든 섹션과 묶음을 접습니다' : '모든 섹션과 묶음을 펼칩니다';
  }

  function setPanelOpen(panel, open) {
    panel.classList.toggle('is-open', open);
    if (open) panel.removeAttribute('inert'); else panel.setAttribute('inert', '');
  }

  function toggleSec(btn) {
    const sec = btn.closest('.sec');
    if (!sec) return;
    const id = sec.dataset.sec;
    const panel = sec.querySelector('.acc-panel');
    if (!panel) return;
    const open = !panel.classList.contains('is-open');
    if (searching()) { if (open) searchClosed.sec.delete(id); else searchClosed.sec.add(id); }
    else { accState.sec[id] = open; saveAcc(); }
    setPanelOpen(panel, open);
    sec.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    updateAccAll();
  }

  function toggleGrp(btn) {
    const id = btn.getAttribute('data-acc-group');
    const row = btn.closest('.row');
    if (!row) return;
    const panel = row.nextElementSibling;
    if (!panel || !panel.classList.contains('row-sub')) return;
    const open = !panel.classList.contains('is-open');
    if (searching()) { if (open) searchClosed.grp.delete(id); else searchClosed.grp.add(id); }
    else { accState.grp[id] = open; saveAcc(); }
    setPanelOpen(panel, open);
    row.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    updateAccAll();
  }

  function toggleAllAcc() {
    const panels = accPanels();
    const allOpen = panels.length > 0 && panels.every((p) => p.classList.contains('is-open'));
    const open = !allOpen;
    if (searching()) {
      if (open) { searchClosed.sec.clear(); searchClosed.grp.clear(); }
      else {
        allSections().forEach((sec) => searchClosed.sec.add(sec.id));
        Object.keys(GROUP_LINKS).forEach((id) => searchClosed.grp.add(id));
      }
      render();
      return;
    }
    allSections().forEach((sec) => { accState.sec[sec.id] = open; });
    Object.keys(GROUP_LINKS).forEach((id) => { accState.grp[id] = open; });
    saveAcc();
    render();
    toast(open ? '모두 펼쳤습니다' : '모두 접었습니다');
  }

  function render() {
    const list = visibleSites();
    const secs = allSections();
    const buckets = new Map(secs.map((sec) => [sec.id, []]));
    const looseBuckets = new Map(secs.map((sec) => [sec.id, []]));
    list.forEach((s) => {
      const sid = sectionOf(s);
      (buckets.get(sid) || buckets.get('etc')).push(s);
    });
    /* 다른 섹션·폴더로 옮긴 개별 링크 (v85) */
    const q = filter.q.trim().toLowerCase();
    Object.keys(state.linkMoves || {}).forEach((url) => {
      const mv = state.linkMoves[url];
      if (!mv) return;
      const base = (GROUP_LINKS[mv.groupId] || []).find((l) => l.url === url);
      if (!base || !isLinkActive(base)) return;
      const link = { label: mv.label || base.label, sub: mv.sub || base.sub || '', name: mv.name || base.name || base.label, url };
      if (q && !((link.label + ' ' + link.sub + ' ' + link.name + ' ' + url).toLowerCase().includes(q))) return;
      const sid = sectionById(mv.sectionId) ? mv.sectionId : 'etc';
      (looseBuckets.get(sid) || looseBuckets.get('etc')).push({ url, groupId: mv.groupId, link });
    });
    const layout = ensureLayout();
    $('#sites').innerHTML = (editing ? layoutBarHTML() : '') + layout.map((ent) => {
      if (ent.type === 'divider') return dividerHTML(ent);
      const sec = sectionById(ent.id);
      if (!sec) return '';
      const items = buckets.get(sec.id) || [];
      const lns = looseBuckets.get(sec.id) || [];
      if (!items.length && !lns.length && !sec.custom && !editing) return '';
      return secHTML(sec, items, lns);
    }).join('');
    const shownTotal = [...buckets.values()].reduce((a, b) => a + b.length, 0) + [...looseBuckets.values()].reduce((a, b) => a + b.length, 0);
    $('#empty').hidden = shownTotal > 0 || editing;
    $('#sites').classList.toggle('is-editing', editing);

    const total = state.sites.filter((s) => !s.hidden && !s.folded).length;
    updateHubSub();
    $('#footCount').textContent = `사이트 ${total}곳`;
    document.body.dataset.count = String(total);
    $('#editBar').hidden = !editing;
    $('#editToggle').setAttribute('aria-pressed', editing ? 'true' : 'false');
    $('#editToggle').querySelector('.et-label').textContent = editing ? '완료' : '순서 편집';
    const ft = $('#freqToggle');
    if (ft) {
      ft.setAttribute('aria-pressed', sortMode === 'freq' ? 'true' : 'false');
      ft.querySelector('.et-label').textContent = sortMode === 'freq' ? '자주 연 순' : '자주 연 순';
    }
    const note = $('#statsNote');
    if (note) note.textContent = serverStats ? 'PC·모바일 합산' : '이 기기 기록';
    if (note) note.title = serverStats ? 'Supabase에 쌓인 PC·모바일 클릭 합산' : 'Supabase 연동 전에는 이 브라우저에서 연 횟수만 셉니다';
    renderArchive();
    updateAccAll();
  }

  /* v88 — 상단 타이틀 옆 한 줄: 사이트 N곳 · MM.DD (#54468) */
  function updateHubSub() {
    const total = state.sites.filter((s) => !s.hidden && !s.folded).length;
    let latest = 0;
    Object.keys(statusMap.map).forEach((u) => {
      const t = new Date(statusMap.map[u]).getTime();
      if (t > latest) latest = t;
    });
    const d = latest ? shortDate(new Date(latest).toISOString()) : '';
    const el = $('#hubSub');
    if (el) el.textContent = `사이트 ${total}곳` + (d ? ` · ${d}` : '');
  }

  /* 순서가 바뀔 때 줄이 제자리에서 미끄러지듯 이동한다(FLIP). */
  function moveSiteAnimated(id, dir) {
    const first = new Map();
    document.querySelectorAll('#sites .row').forEach((r) => first.set(r.dataset.id, r.getBoundingClientRect()));
    const ok = moveSite(id, dir);
    if (!ok) return;
    document.querySelectorAll('#sites .row').forEach((r) => {
      const f = first.get(r.dataset.id);
      if (!f) return;
      const l = r.getBoundingClientRect();
      const dx = f.left - l.left, dy = f.top - l.top;
      if (!dx && !dy) return;
      r.style.transition = 'none';
      r.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        r.style.transition = 'transform 200ms cubic-bezier(.2,0,0,1)';
        r.style.transform = 'translate(0,0)';
      });
    });
  }

  /* 순서는 같은 섹션 안에서만 바꾼다 — 이웃한 같은 섹션 사이트와 state.sites의 자리를 맞바꾼다. */
  function moveSite(id, dir) {
    const s = state.sites.find((x) => x.id === id);
    if (!s) return false;
    const sid = sectionOf(s);
    const peers = visibleSites().filter((x) => sectionOf(x) === sid);
    const k = peers.findIndex((x) => x.id === id);
    const j = k + dir;
    if (k < 0 || j < 0 || j >= peers.length) return false;
    const a = state.sites.indexOf(peers[k]);
    const b = state.sites.indexOf(peers[j]);
    if (a < 0 || b < 0) return false;
    [state.sites[a], state.sites[b]] = [state.sites[b], state.sites[a]];
    save();
    render();
    return true;
  }

  function applyTitle() {
    $('#hubTitle').textContent = state.title;
    document.title = state.title;
  }

  /* ---------- toast (실행 취소 버튼 지원) ---------- */
  let toastTimer, toastUndo = null;
  function toast(msg, opts) {
    const box = $('#toasts');
    if (!box) return;
    const undo = opts && typeof opts.undo === 'function' ? opts.undo : null;
    toastUndo = undo;
    box.innerHTML = `<div class="toast"><span>${esc(msg)}</span>${undo ? '<button class="toast-undo" type="button">실행 취소</button>' : ''}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.innerHTML = ''; toastUndo = null; }, undo ? 5200 : 2200);
  }
  const toastBox = $('#toasts');
  if (toastBox) {
    toastBox.addEventListener('click', (ev) => {
      if (!ev.target.closest('.toast-undo')) return;
      const fn = toastUndo;
      toastUndo = null;
      clearTimeout(toastTimer);
      toastBox.innerHTML = '';
      if (fn) fn();
    });
  }

  /* ---------- theme ---------- */
  const THEME_KEY = 'newrang-hub-theme';

  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $('#themeBtn').setAttribute('aria-label', t === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#101214' : '#F4F6F8');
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
    if (!window.confirm(`"${s.name}"을(를) 목록에서 삭제할까요?\n하단 보관함의 삭제 탭에서 언제든지 되돌릴 수 있습니다.`)) return;
    deleteSite(s);
    editDlg.close();
    toast('삭제했습니다 · 하단 보관함에서 되돌릴 수 있습니다');
  });

  /* ---------- manage dialog ---------- */
  const manageDlg = $('#manageDlg');

  /* 사이트 관리 목록도 허브 화면과 같은 섹션 순서로 묶어 보여 주고, 위아래 화살표는 같은 섹션 안에서만 움직인다. */
  function renderManager() {
    const total = state.sites.length;
    $('#manageCount').textContent = `${total}곳`;
    $('#fHubTitle').value = state.title;

    const html = [];
    allSections().forEach((sec) => {
      const items = state.sites.filter((s) => sectionOf(s) === sec.id);
      if (!items.length && !sec.custom) return;
      html.push(`<div class="m-sec"><span>${esc(secTitleOf(sec))}</span><em>${items.length}</em></div>`);
      items.forEach((s, k) => html.push(`
      <div class="m-row" data-id="${esc(s.id)}" data-hidden="${!!s.hidden || !!s.folded}">
        <div class="m-main">
          <div class="m-name">${esc(s.name)}${s.hidden ? '<span class="m-hidden">숨김</span>' : ''}${s.folded ? '<span class="m-hidden">완료</span>' : ''}</div>
          ${isGitHubHost(s.url) ? '' : `<div class="m-url">${esc(prettyUrl(s.url))}</div>`}
        </div>
        <div class="m-actions">
          <button class="m-btn" type="button" data-act="up" aria-label="위로" ${k === 0 ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>
          </button>
          <button class="m-btn" type="button" data-act="down" aria-label="아래로" ${k === items.length - 1 ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24"><path d="M12 5v14"/><path d="m6 13 6 6 6-6"/></svg>
          </button>
          <button class="m-btn text" type="button" data-act="edit">수정</button>
          <button class="m-btn text" type="button" data-act="move">이동</button>
          <button class="m-btn text" type="button" data-act="hide">${s.hidden ? '보이기' : '숨기기'}</button>
        </div>
      </div>
    `));
    });
    $('#manageList').innerHTML = html.join('');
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

    if (act === 'up' || act === 'down') {
      /* 같은 섹션 안의 이웃과 자리를 맞바꾼다 */
      const sec = sectionOf(state.sites[idx]);
      const peers = state.sites.filter((x) => sectionOf(x) === sec);
      const k = peers.findIndex((x) => x.id === id);
      const j = k + (act === 'up' ? -1 : 1);
      if (k < 0 || j < 0 || j >= peers.length) return;
      const a = state.sites.indexOf(peers[k]);
      const b = state.sites.indexOf(peers[j]);
      [state.sites[a], state.sites[b]] = [state.sites[b], state.sites[a]];
    } else if (act === 'edit') {
      openEdit(id);
      return;
    } else if (act === 'move') {
      openMoveDlg('site', id);
      return;
    } else if (act === 'hide') {
      if (state.sites[idx].hidden) {
        state.sites[idx].hidden = false;
      } else {
        state.sites[idx].hidden = true;
        state.sites[idx].folded = false;
        state.sites[idx].foldedAt = '';
      }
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
    searchClosed.sec.clear();
    searchClosed.grp.clear();
    render();
  });

  $('#emptyReset').addEventListener('click', () => {
    filter = { q: '' };
    $('#search').value = '';
    searchClosed.sec.clear();
    searchClosed.grp.clear();
    render();
  });

  /* ---------- 순서 편집 ---------- */
  function setEditing(on) {
    editing = on;
    if (!on) filter.q = $('#search').value = '';
    document.body.classList.toggle('is-editing', on);
    render();
    if (on) toast('줄을 길게 눌러 끌면 다른 섹션·폴더로도 옮길 수 있습니다');
  }

  $('#editToggle').addEventListener('click', () => {
    if (!editing && sortMode === 'freq') {
      sortMode = 'custom';
      try { localStorage.setItem(SORT_KEY, sortMode); } catch (e) {}
    }
    setEditing(!editing);
  });
  $('#editDone').addEventListener('click', () => { setEditing(false); toast('순서를 저장했습니다'); });

  const freqBtn = $('#freqToggle');
  if (freqBtn) {
    freqBtn.addEventListener('click', () => {
      sortMode = sortMode === 'freq' ? 'custom' : 'freq';
      try { localStorage.setItem(SORT_KEY, sortMode); } catch (e) {}
      if (sortMode === 'freq' && editing) setEditing(false);
      /* 많이 연 순서로 보는 동안에는 접혀 있던 섹션도 펼쳐 보여 준다 */
      if (sortMode === 'freq') { allSections().forEach((sec) => { accState.sec[sec.id] = true; }); saveAcc(); }
      render();
      toast(sortMode === 'freq' ? '많이 연 순서로 봅니다' : '직접 정한 순서로 봅니다');
    });
  }

  const accAllBtn = $('#accAllBtn');
  if (accAllBtn) accAllBtn.addEventListener('click', toggleAllAcc);

  $('#sites').addEventListener('click', (ev) => {
    const linkMove = ev.target.closest('button[data-link-move]');
    if (linkMove) {
      ev.preventDefault(); ev.stopPropagation();
      openMoveDlg('link', linkMove.getAttribute('data-link-move'), linkMove.getAttribute('data-group'));
      return;
    }
    const siteMove = ev.target.closest('button[data-site-move]');
    if (siteMove) {
      ev.preventDefault(); ev.stopPropagation();
      openMoveDlg('site', siteMove.getAttribute('data-site-move'));
      return;
    }
    const layoutAct = ev.target.closest('button[data-layout-act]');
    if (layoutAct) {
      ev.preventDefault(); ev.stopPropagation();
      handleLayoutAct(layoutAct.getAttribute('data-layout-act'), layoutAct.getAttribute('data-id'));
      return;
    }
    const secAct = ev.target.closest('button[data-sec-act]');
    if (secAct) {
      ev.preventDefault(); ev.stopPropagation();
      handleSecAct(secAct.getAttribute('data-sec-act'), secAct.getAttribute('data-sec-id'));
      return;
    }
    const siteAct = ev.target.closest('button[data-site-act]');
    if (siteAct) {
      ev.preventDefault();
      ev.stopPropagation();
      directSiteAction(siteAct.getAttribute('data-id'), siteAct.getAttribute('data-site-act'));
      return;
    }
    const linkAct = ev.target.closest('button[data-link-act]');
    if (linkAct) {
      ev.preventDefault();
      ev.stopPropagation();
      directLinkAction(linkAct.getAttribute('data-group'), linkAct.getAttribute('data-url'), linkAct.getAttribute('data-link-act'));
      return;
    }
    const secBtn = ev.target.closest('button[data-acc-sec]');
    if (secBtn) {
      ev.preventDefault();
      toggleSec(secBtn);
      return;
    }
    const grpBtn = ev.target.closest('button[data-acc-group]');
    if (grpBtn) {
      ev.preventDefault();
      toggleGrp(grpBtn);
      return;
    }
    const more = ev.target.closest('button[data-site-more]');
    if (more) {
      ev.preventDefault();
      openItemDlg('site', more.getAttribute('data-site-more'));
      return;
    }
    const btn = ev.target.closest('button[data-move]');
    if (!btn) return;
    ev.preventDefault();
    const row = btn.closest('.row');
    if (row) moveSiteAnimated(row.dataset.id, Number(btn.dataset.move));
  });

  /* ---------- v85: 폴더·구분선 관리 + 항목 자유 이동 ---------- */
  function newSectionId() { return 'cs' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function moveLayoutEntry(type, id, dir) {
    const L = ensureLayout();
    const k = L.findIndex((e) => e.type === type && e.id === id);
    const j = k + dir;
    if (k < 0 || j < 0 || j >= L.length) return false;
    [L[k], L[j]] = [L[j], L[k]];
    save(); render();
    return true;
  }
  function handleLayoutAct(act, id) {
    if (act === 'addFolder') {
      const name = (window.prompt('새 폴더 이름을 입력하세요', '새 폴더') || '').trim();
      if (!name) return;
      const sec = { id: newSectionId(), title: name.slice(0, 40), sub: '' };
      state.customSections = state.customSections || [];
      state.customSections.push(sec);
      ensureLayout();   /* 새 폴더를 '기타' 앞에 자동으로 넣는다 */
      accState.sec[sec.id] = true; saveAcc();
      save(); render();
      toast(`‘${sec.title}’ 폴더를 만들었습니다 — 항목의 [이동]이나 끌기로 옮겨 보세요`);
      return;
    }
    if (act === 'addDivider') {
      const title = (window.prompt('구분선 이름 (비워도 됩니다)', '') || '').trim();
      const L = ensureLayout();
      const ent = { type: 'divider', id: 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: title.slice(0, 40) };
      const etcIdx = L.findIndex((e) => e.type === 'section' && e.id === 'etc');
      if (etcIdx >= 0) L.splice(etcIdx, 0, ent); else L.push(ent);
      save(); render();
      toast('구분선을 추가했습니다 — 편집 중 손잡이를 끌거나 ↑↓로 순서를 바꿀 수 있습니다');
      return;
    }
    if (act === 'dividerRename') {
      const L = ensureLayout(); const ent = L.find((e) => e.type === 'divider' && e.id === id); if (!ent) return;
      const v = window.prompt('구분선 이름', ent.title || ''); if (v === null) return;
      ent.title = v.trim().slice(0, 40); save(); render(); return;
    }
    if (act === 'dividerDelete') {
      const L = ensureLayout(); const k = L.findIndex((e) => e.type === 'divider' && e.id === id); if (k < 0) return;
      const snap = clone(state);
      L.splice(k, 1); save(); render();
      toast('구분선을 삭제했습니다', { undo: () => restoreSnap(snap) });
      return;
    }
    if (act === 'dividerUp') moveLayoutEntry('divider', id, -1);
    else if (act === 'dividerDown') moveLayoutEntry('divider', id, 1);
  }
  function handleSecAct(act, id) {
    const sec = sectionById(id); if (!sec) return;
    if (act === 'rename') {
      const v = window.prompt('섹션 이름', secTitleOf(sec)); if (v === null) return;
      const name = v.trim().slice(0, 40); if (!name) return;
      state.sectionTitles = state.sectionTitles || {};
      state.sectionTitles[id] = name;
      if (sec.custom) { const c = (state.customSections || []).find((x) => x.id === id); if (c) c.title = name; }
      save(); render();
      return;
    }
    if (act === 'up') moveLayoutEntry('section', id, -1);
    else if (act === 'down') moveLayoutEntry('section', id, 1);
    else if (act === 'delete') deleteCustomSection(id);
  }
  function deleteCustomSection(id) {
    const sec = sectionById(id); if (!sec || !sec.custom) return;
    const snap = clone(state);
    ensureLayout();
    state.layout = state.layout.filter((e) => !(e.type === 'section' && e.id === id));
    state.customSections = (state.customSections || []).filter((c) => c.id !== id);
    if (state.sectionTitles) delete state.sectionTitles[id];
    Object.keys(state.siteSection || {}).forEach((k) => { if (state.siteSection[k] === id) delete state.siteSection[k]; });
    Object.keys(state.linkMoves || {}).forEach((u) => { if (state.linkMoves[u].sectionId === id) delete state.linkMoves[u]; });
    delete accState.sec[id]; saveAcc();
    save(); render(); if (manageDlg && manageDlg.open) renderManager();
    toast('폴더를 삭제했습니다 — 안의 항목은 기본 섹션으로 돌아갔습니다', { undo: () => restoreSnap(snap) });
  }

  /* 이동 메뉴 (PC·모바일 공통 시트) */
  const moveDlg = $('#moveDlg');
  let moveTarget = null;
  function openMoveDlg(kind, key, groupId) {
    if (!moveDlg) return;
    let name = '', cur = '';
    if (kind === 'site') {
      const s = state.sites.find((x) => x.id === key); if (!s) return;
      name = s.name; cur = sectionOf(s);
      moveTarget = { kind: 'site', key, groupId: '' };
    } else {
      const link = (GROUP_LINKS[groupId] || []).find((l) => l.url === key); if (!link) return;
      name = link.label; const mv = state.linkMoves && state.linkMoves[key];
      const gs = state.sites.find((x) => x.id === groupId);
      cur = mv && sectionById(mv.sectionId) ? mv.sectionId : (gs ? sectionOf(gs) : 'etc');
      moveTarget = { kind: 'link', key, groupId };
    }
    $('#moveTarget').textContent = `“${shortLabel(name)}”을(를) 어디로 옮길까요?`;
    $('#moveList').innerHTML = allSections().map((sec) => {
      const on = sec.id === cur;
      return `<button type="button" class="move-item${on ? ' on' : ''}" data-move-to="${esc(sec.id)}"${on ? ' aria-current="true"' : ''}>
        <span class="mi-title">${esc(secTitleOf(sec))}</span>${on ? '<span class="mi-now">지금 여기</span>' : ''}
      </button>`;
    }).join('');
    if (itemDlg && itemDlg.open) itemDlg.close();
    if (!moveDlg.open) moveDlg.showModal();
  }
  function moveSiteToSection(siteId, targetId) {
    const s = state.sites.find((x) => x.id === siteId); if (!s || !sectionById(targetId)) return;
    const snap = clone(state);
    const cur = sectionOf(s);
    if (cur === targetId) { if (moveDlg && moveDlg.open) moveDlg.close(); return; }
    state.siteSection = state.siteSection || {};
    if ((SECTION_OF[s.id] || 'etc') === targetId) delete state.siteSection[s.id]; else state.siteSection[s.id] = targetId;
    accState.sec[targetId] = true; saveAcc();
    save(); render(); if (manageDlg && manageDlg.open) renderManager();
    if (moveDlg && moveDlg.open) moveDlg.close();
    toast(`“${shortLabel(s.name)}” → ${secTitleOf(sectionById(targetId))}(으)로 옮겼습니다`, { undo: () => restoreSnap(snap) });
  }
  function moveLinkToSection(groupId, url, targetId) {
    const link = (GROUP_LINKS[groupId] || []).find((l) => l.url === url); if (!link || !sectionById(targetId)) return;
    const snap = clone(state);
    const gs = state.sites.find((x) => x.id === groupId);
    const groupSection = gs ? sectionOf(gs) : 'etc';
    state.linkMoves = state.linkMoves || {};
    if (targetId === groupSection) delete state.linkMoves[url];
    else state.linkMoves[url] = { groupId, sectionId: targetId, label: link.label, sub: link.sub || '', name: link.name || link.label, url };
    accState.sec[targetId] = true; saveAcc();
    save(); render();
    if (moveDlg && moveDlg.open) moveDlg.close();
    toast(`“${shortLabel(link.label)}” → ${secTitleOf(sectionById(targetId))}(으)로 옮겼습니다`, { undo: () => restoreSnap(snap) });
  }
  if (moveDlg) {
    const ml = $('#moveList');
    if (ml) ml.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-move-to]'); if (!b || !moveTarget) return;
      const to = b.getAttribute('data-move-to');
      if (moveTarget.kind === 'site') moveSiteToSection(moveTarget.key, to);
      else moveLinkToSection(moveTarget.groupId, moveTarget.key, to);
    });
    moveDlg.addEventListener('close', () => { moveTarget = null; });
  }

  /* ---------- 끌어서 순서 바꾸기 (터치·마우스 공통 · Pointer Events) ---------- */
  const HOLD_MS = 190;
  let drag = null;

  function rowAt(x, y) {
    const el = document.elementFromPoint(x, y);
    return el ? el.closest('#sites .row') : null;
  }

  function beginDrag(ev) {
    const el = drag.el;
    const r = el.getBoundingClientRect();
    drag.active = true;
    drag.offX = ev.clientX - r.left;
    drag.offY = ev.clientY - r.top;
    drag.lastX = ev.clientX;
    drag.lastY = ev.clientY;

    const ph = document.createElement('div');
    ph.className = 'row-ph';
    ph.style.height = Math.round(r.height) + 'px';
    drag.list = el.parentNode;
    el.parentNode.insertBefore(ph, el);
    drag.ph = ph;

    document.body.appendChild(el);
    el.classList.add('is-dragging');
    el.style.position = 'fixed';
    el.style.left = Math.round(r.left) + 'px';
    el.style.top = Math.round(r.top) + 'px';
    el.style.width = Math.round(r.width) + 'px';
    el.style.margin = '0';
    document.body.classList.add('is-dragging');

    try { el.setPointerCapture(drag.pointerId); } catch (e) {}
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
    autoScroll();
  }

  function placePh(x, y) {
    const ph = drag.ph;
    if (!ph) return;
    const elAt = document.elementFromPoint(x, y);
    if (!elAt) return;
    const over = elAt.closest('#sites .row');
    if (over && over !== drag.el && over.parentNode && over.parentNode.classList.contains('sec-list')) {
      const list = over.parentNode;
      const r = over.getBoundingClientRect();
      if (y > r.top + r.height / 2) list.insertBefore(ph, over.nextSibling);
      else list.insertBefore(ph, over);
      return;
    }
    /* 줄이 아닌 섹션 본문 위(빈 폴더 포함)에 놓으면 그 섹션 끝으로 옮긴다 (v85 — 다른 섹션·폴더로 이동) */
    const secList = elAt.closest('#sites .sec-list');
    if (secList) {
      const rows = [...secList.querySelectorAll(':scope > .row')].filter((r) => r !== ph);
      if (!rows.length) { secList.appendChild(ph); return; }
      const last = rows[rows.length - 1];
      const r = last.getBoundingClientRect();
      if (y > r.top + r.height / 2) secList.insertBefore(ph, last.nextSibling);
    }
  }

  function autoScroll() {
    if (!drag || !drag.active) return;
    const y = drag.lastY;
    let d = 0;
    if (y > window.innerHeight - 96) d = 14;
    else if (y < 104) d = -14;
    if (d) {
      window.scrollBy(0, d);
      placePh(drag.lastX, drag.lastY);
    }
    requestAnimationFrame(autoScroll);
  }

  function stopTouchScroll(ev) {
    if (drag && drag.active && ev.cancelable) ev.preventDefault();
  }

  function cleanupDrag() {
    if (!drag) return;
    clearTimeout(drag.hold);
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onUp);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('touchmove', stopTouchScroll, { passive: false });
    drag = null;
  }

  function cancelDrag() {
    if (!drag) return;
    const el = drag.el, ph = drag.ph;
    el.classList.remove('is-dragging');
    el.removeAttribute('style');
    if (ph) { ph.parentNode.insertBefore(el, ph); ph.remove(); }
    document.body.classList.remove('is-dragging');
    cleanupDrag();
    render();
  }

  function commitOrder() {
    const lists = [...document.querySelectorAll('#sites .sec-list')];
    if (!lists.length) return false;
    const byId = new Map(state.sites.map((s) => [s.id, s]));
    const next = state.sites.slice();
    let changed = false;
    lists.forEach((list) => {
      const domIds = [...list.querySelectorAll(':scope > .row[data-id]')].map((r) => r.dataset.id);
      if (!domIds.length) return;
      const positions = domIds.map((id) => state.sites.findIndex((s) => s.id === id)).filter((n) => n >= 0).sort((a, b) => a - b);
      domIds.forEach((id, k) => {
        const s = byId.get(id);
        if (!s || positions[k] == null) return;
        if (next[positions[k]] !== s) changed = true;
        next[positions[k]] = s;
      });
    });
    /* v85 — 다른 섹션·폴더로 끌어다 놓은 줄은 그 섹션 소속으로 옮긴다 */
    lists.forEach((list) => {
      const secEl = list.closest('.sec');
      const secId = secEl && secEl.dataset.sec;
      if (!secId) return;
      [...list.querySelectorAll(':scope > .row[data-id]')].forEach((row) => {
        const s = byId.get(row.dataset.id);
        if (!s) return;
        if (sectionOf(s) !== secId) {
          state.siteSection = state.siteSection || {};
          if ((SECTION_OF[s.id] || 'etc') === secId) delete state.siteSection[s.id];
          else state.siteSection[s.id] = secId;
          accState.sec[secId] = true;
          changed = true;
        }
      });
    });
    if (!changed) return false;
    state.sites = next;
    saveAcc();
    save();
    return true;
  }

  function onMove(ev) {
    if (!drag || ev.pointerId !== drag.pointerId) return;
    const dx = ev.clientX - drag.sx;
    const dy = ev.clientY - drag.sy;

    if (!drag.active) {
      if (drag.touch) {
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { cleanupDrag(); return; }
        return;
      }
      if (Math.abs(dx) + Math.abs(dy) > 4) beginDrag(ev);
      return;
    }

    if (ev.cancelable) ev.preventDefault();
    const el = drag.el;
    el.style.left = Math.round(ev.clientX - drag.offX) + 'px';
    el.style.top = Math.round(ev.clientY - drag.offY) + 'px';
    drag.lastX = ev.clientX;
    drag.lastY = ev.clientY;
    placePh(ev.clientX, ev.clientY);
  }

  function onUp(ev) {
    if (!drag || (ev.pointerId != null && ev.pointerId !== drag.pointerId)) return;
    if (!drag.active) { cleanupDrag(); return; }

    const el = drag.el, ph = drag.ph;
    const before = el.getBoundingClientRect();
    el.classList.remove('is-dragging');
    el.removeAttribute('style');
    if (ph) { ph.parentNode.insertBefore(el, ph); ph.remove(); }
    document.body.classList.remove('is-dragging');

    const after = el.getBoundingClientRect();
    const dx = before.left - after.left, dy = before.top - after.top;
    if (dx || dy) {
      el.style.transition = 'none';
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => {
        el.style.transition = 'transform 170ms cubic-bezier(.2,0,0,1)';
        el.style.transform = 'translate(0,0)';
      });
    }

    cleanupDrag();
    const moved = commitOrder();
    setTimeout(() => { render(); if (moved) toast('순서를 저장했습니다'); }, dx || dy ? 190 : 0);
  }

  function onKey(ev) {
    if (ev.key === 'Escape' && drag && drag.active) { ev.preventDefault(); cancelDrag(); }
  }

  $('#sites').addEventListener('pointerdown', (ev) => {
    if (!editing || ev.button > 0) return;
    const row = ev.target.closest('.row');
    if (!row || ev.target.closest('button')) return;
    if (row.hasAttribute('data-linkrow')) return;   /* 옮긴 개별 링크는 끌기 대신 [이동] 메뉴로 */
    if (drag) return;
    drag = {
      el: row,
      id: row.dataset.id,
      sx: ev.clientX,
      sy: ev.clientY,
      pointerId: ev.pointerId,
      touch: ev.pointerType !== 'mouse',
      active: false,
      ph: null,
      hold: null
    };
    if (drag.touch) {
      drag.hold = setTimeout(() => {
        if (!drag || drag.active) return;
        beginDrag({ clientX: drag.sx, clientY: drag.sy, pointerId: drag.pointerId });
        placePh(drag.lastX, drag.lastY);
      }, HOLD_MS);
    }
    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
    document.addEventListener('keydown', onKey);
    document.addEventListener('touchmove', stopTouchScroll, { passive: false });
  });

  /* ---------- v90: 구분선·폴더 끌어서 순서 이동 (Pointer Events · 데스크톱·터치 공통) ---------- */
  let ldrag = null;
  let suppressLayoutClick = false;
  function layoutEntries() {
    return [...document.querySelectorAll('#sites > .hub-divider, #sites > .sec')];
  }
  function beginLayoutDrag(ev) {
    if (!ldrag) return;
    const el = ldrag.el;
    const r = el.getBoundingClientRect();
    ldrag.active = true;
    ldrag.offX = ev.clientX - r.left;
    ldrag.offY = ev.clientY - r.top;
    ldrag.lastX = ev.clientX;
    ldrag.lastY = ev.clientY;
    const ph = document.createElement('div');
    ph.className = 'layout-ph';
    ph.style.height = Math.round(r.height) + 'px';
    ph.setAttribute('aria-hidden', 'true');
    el.parentNode.insertBefore(ph, el);
    ldrag.ph = ph;
    const ghost = el.cloneNode(true);
    ghost.classList.add('layout-ghost');
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    ghost.style.width = Math.round(r.width) + 'px';
    ghost.style.left = Math.round(r.left) + 'px';
    ghost.style.top = Math.round(r.top) + 'px';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.setAttribute('inert', '');
    document.body.appendChild(ghost);
    ldrag.ghost = ghost;
    el.classList.add('is-layout-src');
    document.body.classList.add('is-layout-dragging');
    try { if (ldrag.grip) ldrag.grip.setPointerCapture(ldrag.pointerId); } catch (e) {}
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
    autoScrollLayout();
  }
  function placeLayoutPh(x, y) {
    if (!ldrag || !ldrag.ph) return;
    const ph = ldrag.ph;
    const entries = layoutEntries().filter((e) => e !== ldrag.el);
    let placed = false;
    for (let i = 0; i < entries.length; i++) {
      const ent = entries[i];
      const r = ent.getBoundingClientRect();
      if (y < r.top + r.height / 2) { ent.parentNode.insertBefore(ph, ent); placed = true; break; }
    }
    if (!placed) {
      const sites = $('#sites');
      if (sites.lastElementChild !== ph) sites.appendChild(ph);
    }
  }
  function autoScrollLayout() {
    if (!ldrag || !ldrag.active) return;
    const y = ldrag.lastY;
    let d = 0;
    if (y > window.innerHeight - 96) d = 14;
    else if (y < 104) d = -14;
    if (d) { window.scrollBy(0, d); placeLayoutPh(ldrag.lastX, ldrag.lastY); }
    requestAnimationFrame(autoScrollLayout);
  }
  function layoutCleanup() {
    if (!ldrag) return;
    clearTimeout(ldrag.hold);
    document.removeEventListener('pointermove', onLayoutMove);
    document.removeEventListener('pointerup', onLayoutUp);
    document.removeEventListener('pointercancel', onLayoutUp);
    document.removeEventListener('keydown', onLayoutKey);
    ldrag = null;
  }
  function cancelLayoutDrag() {
    if (!ldrag) return;
    if (ldrag.ghost) ldrag.ghost.remove();
    if (ldrag.el) ldrag.el.classList.remove('is-layout-src');
    document.body.classList.remove('is-layout-dragging');
    layoutCleanup();
    render();
  }
  function commitLayoutOrder() {
    const ph = ldrag && ldrag.ph;
    if (!ph) return false;
    const order = [];
    [...$('#sites').children].forEach((c) => {
      if (c === ldrag.el) return;   /* 원래 자리의 원본은 건너뛰고, 끌어 놓은 자리(placeholder)만 반영 */
      if (c === ph) { order.push({ type: ldrag.type, id: ldrag.id }); return; }
      if (!c.classList) return;
      if (c.classList.contains('hub-divider') && c.dataset.divider) { order.push({ type: 'divider', id: c.dataset.divider }); return; }
      if (c.classList.contains('sec') && c.dataset.sec) { order.push({ type: 'section', id: c.dataset.sec }); return; }
    });
    const L = ensureLayout();
    const before = L.map((e) => e.type + ':' + e.id).join('|');
    const after = order.map((e) => e.type + ':' + e.id).join('|');
    if (!order.length || before === after) return false;
    state.layout = order;
    save();
    return true;
  }
  function onLayoutMove(ev) {
    if (!ldrag || ev.pointerId !== ldrag.pointerId) return;
    const dx = ev.clientX - ldrag.sx, dy = ev.clientY - ldrag.sy;
    if (!ldrag.active) {
      if (ldrag.touch) {
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { layoutCleanup(); return; }
        return;
      }
      if (Math.abs(dx) + Math.abs(dy) > 5) beginLayoutDrag(ev);
      return;
    }
    if (ev.cancelable) ev.preventDefault();
    ldrag.lastX = ev.clientX;
    ldrag.lastY = ev.clientY;
    if (ldrag.ghost) {
      ldrag.ghost.style.left = Math.round(ev.clientX - ldrag.offX) + 'px';
      ldrag.ghost.style.top = Math.round(ev.clientY - ldrag.offY) + 'px';
    }
    placeLayoutPh(ev.clientX, ev.clientY);
  }
  function onLayoutUp(ev) {
    if (!ldrag || (ev.pointerId != null && ev.pointerId !== ldrag.pointerId)) return;
    if (!ldrag.active) { layoutCleanup(); return; }
    const moved = commitLayoutOrder();
    if (ldrag.ghost) ldrag.ghost.remove();
    if (ldrag.el) ldrag.el.classList.remove('is-layout-src');
    document.body.classList.remove('is-layout-dragging');
    suppressLayoutClick = true;
    setTimeout(() => { suppressLayoutClick = false; }, 80);
    layoutCleanup();
    render();
    if (moved) toast('순서를 저장했습니다');
  }
  function onLayoutKey(ev) { if (ev.key === 'Escape' && ldrag && ldrag.active) { ev.preventDefault(); cancelLayoutDrag(); } }
  $('#sites').addEventListener('click', (ev) => {
    if (!suppressLayoutClick) return;
    suppressLayoutClick = false;
    ev.preventDefault();
    ev.stopPropagation();
  }, true);
  $('#sites').addEventListener('pointerdown', (ev) => {
    if (!editing || ev.button > 0 || ldrag || drag) return;
    const grip = ev.target.closest('[data-layout-grip]');
    let el = null, type = '', id = '';
    if (grip) {
      type = grip.getAttribute('data-layout-grip');
      id = grip.getAttribute('data-id');
      el = type === 'divider' ? grip.closest('.hub-divider') : grip.closest('.sec');
    } else if (ev.target.closest('.hub-divider') && !ev.target.closest('button')) {
      el = ev.target.closest('.hub-divider');
      type = 'divider'; id = el ? el.dataset.divider : '';
    } else if (ev.target.closest('.sec-head') && !ev.target.closest('.sec-acts') && !ev.target.closest('button[data-sec-act]')) {
      const sec = ev.target.closest('.sec');
      el = sec; type = 'section'; id = sec ? sec.dataset.sec : '';
    }
    if (!el || !id) return;
    ldrag = { el: el, type: type, id: id, grip: grip || null, sx: ev.clientX, sy: ev.clientY, pointerId: ev.pointerId, touch: ev.pointerType !== 'mouse', active: false, ph: null, ghost: null, hold: null };
    if (ldrag.touch) {
      ldrag.hold = setTimeout(() => {
        if (!ldrag || ldrag.active) return;
        beginLayoutDrag({ clientX: ldrag.sx, clientY: ldrag.sy });
        placeLayoutPh(ldrag.lastX, ldrag.lastY);
      }, HOLD_MS);
    }
    document.addEventListener('pointermove', onLayoutMove, { passive: false });
    document.addEventListener('pointerup', onLayoutUp);
    document.addEventListener('pointercancel', onLayoutUp);
    document.addEventListener('keydown', onLayoutKey);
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

  /* ---------- 클릭 통계 화면 ---------- */
  const statsDlg = $('#statsDlg');

  function nameByUrl(url) {
    const s = state.sites.find((x) => x.url === url);
    if (s) return s.name;
    for (const id in GROUP_LINKS) {
      const g = GROUP_LINKS[id].find((y) => y.url === url);
      if (g) return g.name;
    }
    for (const k in CARD_QUICK) {
      const q = CARD_QUICK[k].find((y) => y.url === url);
      if (q) return q.name;
    }
    const x = EXTRA_LINKS.find((y) => y.url === url);
    return x ? x.name : prettyUrl(url);
  }

  function statRows() {
    const seen = new Set();
    const rows = [];
    state.sites.forEach((s) => {
      seen.add(s.url);
      rows.push({ url: s.url, name: s.name, tag: s.hidden ? '숨김' : (s.folded ? '완료' : ''), st: statFor(s), order: rows.length });
    });
    Object.keys(GROUP_LINKS).forEach((id) => {
      GROUP_LINKS[id].forEach((x) => {
        if (seen.has(x.url)) return;
        seen.add(x.url);
        rows.push({ url: x.url, name: x.name, tag: '묶음 링크', st: statFor(x), order: rows.length });
      });
    });
    EXTRA_LINKS.forEach((x) => {
      if (seen.has(x.url)) return;
      seen.add(x.url);
      rows.push({ url: x.url, name: x.name, tag: x.tag, st: statFor(x), order: rows.length });
    });
    Object.keys(Object.assign({}, serverStats || {}, stats)).forEach((url) => {
      if (seen.has(url)) return;
      seen.add(url);
      const st = statFor({ url });
      if (!st || !st.n) return;
      rows.push({ url, name: nameByUrl(url), tag: '목록 밖', st, order: rows.length });
    });
    return rows;
  }

  function fmtDay(v) {
    if (!v) return '';
    const d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')}`;
  }

  function statRowHTML(r, rank, max) {
    const st = r.st || { n: 0, pc: 0, mo: 0, last: 0 };
    const pct = st.n && max ? Math.max(5, Math.round((st.n / max) * 100)) : 0;
    const day = fmtDay(st.last);
    const meta = st.n
      ? `PC ${st.pc} · 모바일 ${st.mo}${day ? ' · 최근 ' + day : ''}`
      : '기록 없음';
    return `
      <div class="s-row${st.n ? '' : ' is-zero'}">
        <span class="s-rank">${st.n ? rank : ''}</span>
        <div class="s-main">
          <div class="s-name"><span>${esc(r.name)}</span>${r.tag ? `<em class="s-tag">${esc(r.tag)}</em>` : ''}</div>
          <div class="s-bar"><i style="width:${pct}%"></i></div>
          <div class="s-meta">${esc(meta)}</div>
        </div>
        <span class="s-count">${st.n}회</span>
      </div>`;
  }

  function renderStats() {
    if (!statsDlg) return;
    const rows = statRows();
    const hit = rows.filter((r) => r.st && r.st.n > 0).sort((a, b) => (b.st.n - a.st.n) || (a.order - b.order));
    const zero = rows.filter((r) => !r.st || !r.st.n);
    const total = hit.reduce((a, r) => a + r.st.n, 0);
    const pc = hit.reduce((a, r) => a + (r.st.pc || 0), 0);
    const mo = hit.reduce((a, r) => a + (r.st.mo || 0), 0);
    const max = hit.length ? hit[0].st.n : 0;
    $('#statTotal').textContent = total.toLocaleString('ko-KR');
    $('#statSplit').textContent = `PC ${pc.toLocaleString('ko-KR')} · 모바일 ${mo.toLocaleString('ko-KR')}`;
    $('#statNote').textContent = serverStats
      ? 'Supabase에 쌓인 PC·모바일 클릭을 합산한 값입니다. 위에서부터 많이 연 순서입니다.'
      : 'Supabase 연동 전이라 이 브라우저에서 연 횟수만 셉니다. 연동하면 PC·모바일이 합산됩니다.';
    const note = $('#statsNote');
    if (note) note.textContent = serverStats ? 'PC·모바일 합산' : '이 기기 기록';
    const sep = hit.length && zero.length ? '<p class="stat-sep">아직 열지 않은 곳</p>' : '';
    $('#statList').innerHTML = hit.map((r, i) => statRowHTML(r, i + 1, max)).join('') +
      sep + zero.map((r) => statRowHTML(r, 0, max)).join('');
  }

  if (statsDlg) {
    $('#statsBtn').addEventListener('click', () => { loadStats(); renderStats(); statsDlg.showModal(); });
    $('#statClear').addEventListener('click', () => {
      if (!window.confirm('이 브라우저에 쌓인 클릭 기록을 지울까요?\nSupabase에 저장된 기록은 그대로 남습니다.')) return;
      stats = {};
      saveStats();
      render();
      renderStats();
      toast('이 기기 클릭 기록을 지웠습니다');
    });
  }

  /* ---------- 뒤로 가기 복귀: 스크롤 위치 · 직전 줄 표시 ---------- */
  const SCROLL_KEY = 'newrang-hub-scroll';

  /* 줄 · 세부 링크 · 작은 바로가기까지 모든 이동 링크를 한곳에서 기록한다. */
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[data-track]');
    if (!a) return;
    const row = a.closest('.row');
    recordClick({
      url: a.getAttribute('href') || '',
      name: a.getAttribute('data-track-name') || '',
      id: row ? row.dataset.id : ''
    });
    try {
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ y: window.scrollY, id: row ? row.dataset.id : '' }));
    } catch (e) {}
  }, true);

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
      const row = document.querySelector('.row[data-id="' + saved.id.replace(/"/g, '') + '"]');
      if (!row) return;
      row.classList.add('is-return');
      setTimeout(() => row.classList.remove('is-return'), 1400);
    });
  });

  // 뒤로 가기로 돌아왔을 때 보던 위치를 그대로 되살린다.
  if ('scrollRestoration' in history) history.scrollRestoration = 'auto';

  /* ---------- 모든 <dialog>: ESC·바깥(백드롭) 클릭으로 닫기 (2026-12-28) ---------- */
  document.querySelectorAll('dialog').forEach((dlg) => {
    dlg.addEventListener('click', (ev) => { if (ev.target === dlg) dlg.close(); });
    dlg.addEventListener('cancel', (ev) => { ev.preventDefault(); if (dlg.open) dlg.close(); });
  });

  applyTitle();
  applyTheme(document.documentElement.dataset.theme);
  render();
  renderArchive();
  loadStats();
  initSync();
  refreshStatus();
})();
