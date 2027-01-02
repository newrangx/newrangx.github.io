# 글쓰기 프레임워크 코치 (`/writing-coach/`)

- 라이브: https://newrangx.github.io/writing-coach/
- 기준: 한성 님이 2027-01-02에 전달한 **10종 글쓰기 프레임워크** 원문 그대로 (01 픽사 · 02 오길비 · 03 스트라이프 · 06 피라미드 · 08 폴 그레이엄 · 11 AIDA · 12 슈거맨 · 15 PAS · 17 SCQA · 19 구글 테크니컬 라이팅). **기존 롱블랙 스타일 제외.**
- 04·05·07·09·10·13·14·16·18·20 은 아직 전달되지 않아 넣지 않았습니다 — `frameworks.js`의 `WC.FRAMEWORKS`에 추가하면 탭·추천·체크리스트·Before/After가 자동으로 붙습니다(`WC.PURPOSES`의 `recs`에 id만 더하면 추천에도 반영).

## 파일
- `index.html` — 화면 구조 (PC 2열 `원문 | 수정본`, 하단 탭 5개, API 키 설정 모달, 3자 설계 메모 접힘)
- `style.css` — 라이트 기본 + 다크 토글. 왼쪽 삭제·규칙 표시는 전부 무채색 회색(빨강 없음), 오른쪽 추가만 차분한 녹색.
- `frameworks.js` — 10종 기준 데이터·목적칩 추천·규칙 패턴·3자 설계 메모
- `app.js` — 무료 규칙 체크, diff, Gemini 2단계 호출, 기록·습관(localStorage 최대 20건, JSON 내보내기/가져오기)
- `icon.svg` — 파비콘

## 무료 기능 (키 없이)
- 규칙 체크: 긴 문장(공백 포함 80자+, 인용문·목록·URL 제외), 상투어·피동(주의/제안 구분), 문단 나누기 후보(5문장+)·첫 문단 4문장 제안, 항목별 `무시`(localStorage), 프레임워크 특화 제안 3종(오길비·AIDA·PAS 마지막 행동 요청 / 구글 테크니컬 번호 목록 / 스트라이프 30자 이상 괄호 각주)
- 목적·채널 6칩 → 1순위 1개 + 대안 2개 추천
- 단계 체크리스트(4단계, 프레임워크별 저장) + Before/After 원문 비교 + Before를 원문 칸에 넣기
- 2열 직접 편집·복사, 변경 비교(diff: 삭제 회색 취소선 / 추가 녹색 밑줄), 기록 저장·불러오기·내보내기/가져오기, 약점 메모

## Google Gemini API (선택)
- 키는 브라우저 `localStorage`(`wc_gemini_key_v1`)에만 저장됩니다. 소스·Git에 키가 없습니다.
- 모델: `gemini-2.5-flash`(기본) · `gemini-2.5-pro` · 직접 입력.
- 호출: `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` (`x-goog-api-key` 헤더)
  1. 1차 — 선택한 프레임워크 4단계로 수정본 전문
  2. 2차 — `responseMimeType: application/json` + responseSchema: `rewritten`, `changes[{before, after, step_tag, reason}]`, `missing_info[]`, `why_it_works`, `lesson`, `recurring_habits[]`
- 안전장치: 2차 rewritten이 1차와 크게 달라지면(글자 2-gram 유사도 0.30 미만) 1차를 최종본으로 유지, 2차 실패·파싱 실패 시 1차 수정본 폴백, 원문에 없던 숫자가 수정본에 생기면 코치 피드백에 경고.
- 오류는 모두 쉬운 한국어 안내(키 오류·한도·모델 없음·서버·연결 실패 등) + `자세히`에 원문 코드.

## 3자 협업 (2027-01-02)
- 피클 초안 + 뮤대리(Muse)·지과장(Gemini Pro) 의견을 드라이브에서 회수해 반영. 반영·보류 내역은 페이지 하단 `3자 설계 메모` 접힘 섹션과 `work/writing-coach/전달기록_20270102.md` 참조.
- 기록: `work/writing-coach/전달기록_20270102.md` · 의견 원문 `work/writing-coach/ai/`

## v2 (2027-01-02 · 지과장 UI 설계 반영)
- **오토(Auto) 모드가 기본** — 글 길이·구조·키워드로 10종 중 문맥에 맞는 프레임워크를 자동 판별(`detectFramework`), `자동 적용: 02 오길비 · …` 1줄 배지 + 규칙·체크리스트 자동 적용
- 상단 주 선택: **오토(추천·기본) · 블로그 포스팅(1순위) · SNS(2순위)** 3개 세그먼트 + **직접 선택(10종)** 드롭다운(수동 고정 · 모바일은 인라인 1열)
- Gemini API 오토: 후보 프레임워크를 프롬프트에 넣어 AI가 스스로 고르고 2차 JSON의 `selected_framework` · `framework_name` · `reason`으로 돌려받아 `AI 선택: 12 슈거맨 · 이유` 배지로 표시(수동 선택은 해당 프레임워크 고정)
- UI: 색 띠(`border-top`/`border-left` 액센트) 전면 제거 · `#FFFFFF` ↔ `#F5F5F7` · `#1D1D1F` · 하단 패널(변경 비교·코치 피드백·체크리스트·규칙·기록)과 3자 메모는 기본 접힘
- 기존 무료 기능(규칙 체크·무시/되돌리기·4단계 체크리스트·Before/After·직접 편집·복사·기록 20건·JSON 백업·다크 토글·회색/녹색 diff)과 API 키 안전 처리 그대로 유지
