# 한사랑 전화영어 (Kids)

초등학교 4학년 한사랑 양 전용 전화 영어 스피킹 허브.
**전화는 피클(Pickle)이 실제 음성 통화로 진행**하고, 이 앱은 예습 · 전화 예약 · 통화 후 피드백 · 단어장 · 출석률을 관리한다.

- 라이브: https://newrangx.github.io/english-kids/
- 저장소: `newrangx/newrangx.github.io` → `english-kids/` (메인 허브 카드 등록)
- 제작: 2026-12-22 · 피클 · 지과장·뮤대리 벤치마킹 리포트 반영

## 탭 구성

| 탭 | 내용 |
| --- | --- |
| **오늘** | 요일별 오늘의 주제(초4 A1~A2 7개) · 핵심 표현 5개 + 🔊 듣기(Web Speech API) · 오늘의 단어 5개 · 다음 전화 · 지난번 교정 재사용 문장 · 오늘의 통화 결과 |
| **전화** | 요일·시간·길이(5/10/15분)·난이도(쉬움/보통/도전)·주제·메모 설정, 다음 전화 D-day, **피클에게 보낼 요청 문구 복사** |
| **기록** | 통화 기록 목록 → 상세(점수·별점·잘한 점·교정 문장·새 단어 · 말하기 지표 · 피클 한마디 · 대화 스크립트), 직접 추가·수정·삭제, JSON 붙여넣기 |
| **단어장** | 통화에서 모은 단어 카드(뒤집기), 🔊 발음, 복습 전/외운 단어 필터·토글 |
| **출석** | 월간 캘린더(⭐ 출석 · 🔄 보강 · ✕ 결석 · ○ 예정), **이번 달 출석률 %**, 연속 출석, 이번 달 통화, 최근 8주 통화 횟수·평균 시간, 누적 기록 |

## 요일별 커리큘럼 (자동)

| 요일 | 주제 | 레벨 |
| --- | --- | --- |
| 월 | 🏫 My School Day · 학교 생활 | A1 |
| 화 | 🍕 My Favorite Food · 좋아하는 음식 | A1 |
| 수 | 🎨 My Hobbies · 취미와 놀이 | A1 |
| 목 | 🐼 Amazing Animals · 동물 | A2 |
| 금 | 🚆 Weekend Plans · 여행·주말 계획 | A2 |
| 토 | 🌤️ My Day and Weather · 일기·날씨 | A2 |
| 일 | 💬 Free Talk · 자유 대화 | A2 |

[전화] 탭에서 특정 주제로 고정할 수도 있고, 통화마다 [기록] 탭에서 날짜를 바꿔 넣을 수도 있다.
기본 전화 일정은 **화·목·토 19:30 · 10분 · 쉬움**이며 [전화] 탭에서 바꾼다.

## 피클이 통화한 뒤 기록 넣는 방법

### A. `data/sessions.json`에 추가하고 커밋 (권장 · 이력이 남음)

`english-kids/data/sessions.json`의 `sessions` 배열에 기록 객체를 추가하고 `main`에 푸시한다.
앱은 열릴 때·동기화될 때 이 파일을 읽어 없는 기록·더 새 기록(`updatedAt`)을 자동으로 합친다.

### B. Supabase에 바로 넣기 (배포 없이 즉시 · 앱에 8초 내 반영)

```bash
# record.json = 아래 스키마의 객체 1개 (또는 배열)
python3 english-kids/scripts/push_session.py record.json
```

`dashboard_state`(`app='english-kids'`, `key='state'`) 행을 읽어 `id` 기준으로 합친 뒤 upsert한다.

### C. 앱에서 직접 넣기

[기록] → `＋ 기록 추가` → **JSON 붙여넣기** 탭에 객체·배열·`{"sessions":[...]}`를 붙여넣거나 **기본 입력** 폼으로 입력.
URL로도 넣을 수 있다: `.../english-kids/?import=<encodeURIComponent(JSON)>` (또는 `?import=https://...json`).

## 통화 기록 스키마 (`data/sessions.json`)

```json
{
  "id": "k-2026-12-22",
  "date": "2026-12-22",
  "time": "19:30",
  "status": "done",
  "topicId": "food",
  "topicLabel": "좋아하는 음식",
  "emoji": "🍕",
  "title": "My Favorite Food",
  "durationMin": 10,
  "stars": 5,
  "score": 92,
  "summary": "좋아하는 음식과 맛을 영어로 말했어요.",
  "good": ["I like pizza with cheese.", "It’s a little spicy."],
  "corrections": [
    { "said": "I like pizza cheese.", "better": "I like pizza with cheese.", "why": "‘치즈가 들어간’은 with cheese로 이어요." }
  ],
  "vocab": [
    { "word": "spicy", "meaning": "매운", "example": "It’s a little spicy.", "reviewed": false }
  ],
  "metrics": { "sentences": 12, "wpm": 80, "filler": 3 },
  "parentNote": "맛을 나타내는 단어를 세 개나 썼어요!",
  "transcript": [
    { "who": "pickle", "text": "What’s your favorite food?" },
    { "who": "me", "text": "I like pizza with cheese." }
  ],
  "updatedAt": 1797945600000
}
```

- `status`: `done`(출석) · `makeup`(보강 출석) · `missed`(결석) · `planned`(예정)
- `score`(0~100)와 `stars`(0~5)는 선택 — 없으면 표시를 건너뛴다.
- `topicId`는 `school · food · hobby · animal · travel · diary · freetalk` 중 하나(모르면 생략).
- `updatedAt`은 ms 타임스탬프 또는 ISO 문자열. 같은 `id`는 더 새 값이 이긴다. 생략하면 불러온 시각으로 채운다.
- `id`를 생략하면 `k-YYYYMMDD` 규칙으로 만든다(하루 한 통 기준).
- `example: true`인 기록은 예시 데이터로 취급되어 동기화·통계에서 분리된다(앱의 [예시 지우기]로 삭제).

## 출석률 계산

- **출석** = `done` + `makeup` 기록이 있는 날
- **결석** = `missed` 기록이 있는 날 + 전화 요일인데 지난 날짜면서 기록이 없는 날
- **예정** = 앞으로의 전화 요일(또는 `planned` 기록)
- **출석률** = 출석 ÷ (출석 + 결석) × 100 (기록이 없으면 `—`)
- **연속 출석** = 오늘부터 거꾸로 전화 요일을 세며 출석이 이어진 횟수(오늘 예정은 아직 결석으로 치지 않음)
- 계산 시작일은 `schedule.startDate`(처음 연 날)와 가장 이른 기록 날짜 중 빠른 쪽.

## 저장 · 동기화

- `localStorage` 키: `english_kids_state_v1` (테마는 `english_kids_theme`)
- `dsync.js` → Supabase `geulbanjang`(`ecwrolumnuajrkqmzeds`) `dashboard_state` 표, **`app='english-kids'` · `key='state'`**
- 기존 `dashboard_state` 사용 앱(`hub`, `insight`, `math4` 등)과 키가 겹치지 않는다. 쓰기 테스트(insert/update/delete) 완료.
- 병합 규칙: 통화 기록은 `id`별 최신 `updatedAt` 승, 일정은 `schedule.updatedAt` 최신 승, 오늘의 주제는 날짜별 최신 승.
- 연결이 안 되면 조용히 이 기기에만 저장하고 헤더에 `이 기기에만 저장`으로 표시한다.
- **백업**: 설정(⚙) → JSON 내보내기 / 불러오기.

## 예시 데이터

처음에는 기록이 비어 있다. [기록]·[단어장] 빈 화면의 `🧪 예시로 미리 보기` 또는 `?demo=1`로 예시를 넣을 수 있고,
예시가 있으면 상단에 **"지금 예시 데이터를 보고 있어요. 실제 통화 기록이 아니에요."** 배너와 `예시 지우기`가 뜬다. 예시는 동기화·내보내기에 포함되지 않는다.

## 파일

- `index.html` · `assets/kids.css` · `assets/kids-data.js` · `assets/kids-app.js` · `dsync.js`
- `data/sessions.json` (피클 기록용, 현재 빈 배열) · `scripts/push_session.py`
- `manifest.json` · `icon.svg`

## 주의

- `noindex` — 검색에 노출되지 않는다. 아동 이름이 들어가므로 저장소 외에 공유하지 않는다.
- 통화 음성 파일은 저장하지 않는다. 대화 스크립트는 앱에 입력한 텍스트만 보관한다(보호자 기기 + 비공개 동기화 행).
