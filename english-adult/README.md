# 뉴랑 전화영어 (Adult)

한성 님(15년 차 시니어 디자이너 · 1인 스튜디오) 전용 성인 실전 전화 영어 허브.
**전화는 피클(Pickle)이 실제 음성 통화로 진행**하고, 이 앱은 트랙 예습 · 전화 설정 · 통화 후 교정 리포트 · 표현 노트 · 출석률을 관리한다.

- 라이브: https://newrangx.github.io/english-adult/
- 저장소: `newrangx/newrangx.github.io` → `english-adult/` (메인 허브 카드 등록)
- 제작: 2026-12-22 · 피클 · 지과장·뮤대리 벤치마킹 리포트 반영
- 디자인: 라이트 기본 + 다크 토글, Pretendard, 저채도 슬레이트(`#4C6B8F`), 2중 박스 대신 구분선, PC 우선(1440) + 모바일(390)

## 탭 구성

| 탭 | 내용 |
| --- | --- |
| **오늘** | 오늘의 트랙·시나리오(상황·핵심 패턴 4개·핵심 어휘 + 🔊) · 이번 달 출석률·연속 출석·주간 목표 · 다음 전화 · 다시 쓸 표현(지난 교정·미션) · 최근 통화 |
| **트랙** | 6개 트랙 × 시나리오 3개(총 18개): 상황 · 워밍업 질문 · 핵심 패턴 4개 · 핵심 어휘 6개, `오늘 통화로 선택` |
| **전화** | 요일·시간·길이(10/15/20분)·난이도(B1/B2/C1)·말하기 속도·피드백 강도·트랙·주당 목표·메모, **피클에게 보낼 요청 문구 복사** |
| **피드백** | 아카이브 + 검색(제목·교정·표현·미션·스크립트) + 트랙 필터 → 상세: 체크리스트(유창성·어휘·문법·발음/자연스러움) · 교정 비교(원문 / 자연스러운 표현 / 이유) · 표현·단어 · 다음 통화 미션 · 말하기 지표 · 스크립트 |
| **표현** | 모든 회차의 표현·단어 통합 노트, 검색·필터, 🔊 듣기, 복습 완료 토글 |
| **출석** | 이번 달·전체 출석률 %, 연속 출석, 주간 목표 달성률, 월간 출석 히트맵(강도 3단계), 최근 8주 통화, 트랙별 학습 비중, 누적 기록 |

## 6개 트랙

| 트랙 | 레벨 | 시나리오 |
| --- | --- | --- |
| 면접·포트폴리오 (Interview & Portfolio) | B1–B2 | 60초 자기소개 · 포트폴리오 프로젝트 설명 · 지원 동기와 강점 |
| 디자인 피드백 (Design Critique) | B2 | 후배 디자인에 피드백 · 클라이언트 피드백에 답하기 · 디자인 의도 설명 |
| 해외 출장·여행 (Business Travel) | B1 | 공항·호텔 체크인 · 낯선 도시 이동 · 예상치 못한 지연 |
| 비즈니스 미팅 (Meetings & Clients) | B2 | 미팅 시작 · 범위·일정 협상 · 업무 인수인계 |
| 스몰토크 (Small Talk) | B1 | 새 동료와 커피 한 잔 · 주말 이야기 · 약속 잡기 |
| 뉴스·오피니언 (News & Opinion) | B2 | AI와 디자인 일자리 · 재택근무 정착 · 한국 디자인의 세계화 |

요일별 자동 트랙: 월 면접 · 화 디자인 피드백 · 수 해외 출장 · 목 비즈니스 미팅 · 금 스몰토크 · 토 스몰토크 · 일 뉴스·오피니언.
기본 전화 일정은 **월·수·금 21:00 · 15분 · B2 · 보통 속도 · 통화 후 몰아서 피드백**, 주당 목표 3회. [전화] 탭에서 바꾼다.

## 피클이 통화한 뒤 기록 넣는 방법

### A. `data/sessions.json`에 추가하고 커밋 (권장 · 이력이 남음)

`english-adult/data/sessions.json`의 `sessions` 배열에 기록 객체를 추가하고 `main`에 푸시한다.
앱은 열릴 때·동기화될 때 이 파일을 읽어 없는 기록·더 새 기록(`updatedAt`)을 자동으로 합친다.

### B. Supabase에 바로 넣기 (배포 없이 즉시 · 앱에 8초 내 반영)

```bash
# record.json = 아래 스키마의 객체 1개 (또는 배열)
python3 english-adult/scripts/push_session.py record.json
```

`dashboard_state`(`app='english-adult'`, `key='state'`) 행을 읽어 `id` 기준으로 합친 뒤 upsert한다.

### C. 앱에서 직접 넣기

[피드백] → `＋ 기록 추가` → **JSON 붙여넣기** 탭에 객체·배열·`{"sessions":[...]}`를 붙여넣거나 **기본 입력** 폼으로 입력.
URL로도 넣을 수 있다: `.../english-adult/?import=<encodeURIComponent(JSON)>` (또는 `?import=https://...json`).

## 통화 기록 스키마 (`data/sessions.json`)

```json
{
  "id": "a-2026-12-22",
  "date": "2026-12-22",
  "time": "21:00",
  "status": "done",
  "trackId": "critique",
  "trackLabel": "디자인 피드백",
  "scenarioId": "critique-give",
  "title": "Giving feedback on a junior’s design",
  "ko": "후배 디자인에 피드백",
  "durationMin": 15,
  "score": 86,
  "summary": "좋은 점을 먼저 말하고 고칠 곳을 구체적으로 짚었다.",
  "checklist": {
    "fluency": { "level": "ok", "note": "문장이 길어지면 끊어 말하기" },
    "vocabulary": { "level": "strong", "note": "hierarchy, tighten 사용" },
    "grammar": { "level": "weak", "note": "현재완료 진행 " },
    "naturalness": { "level": "ok", "note": "강세를 조금 더" }
  },
  "corrections": [
    { "said": "This design is not good.", "better": "The layout is clean, but the hierarchy isn’t clear yet.", "why": "좋은 점 → 구체적 지적 순서로." }
  ],
  "vocab": [
    { "word": "hierarchy", "meaning": "위계", "example": "The visual hierarchy needs more contrast.", "reviewed": false }
  ],
  "metrics": { "wpm": 118, "filler": 4, "talkRatio": 52, "sentences": 18 },
  "nextMission": "다음 통화에서 What if we… 제안 세 문장 말하기",
  "transcript": [
    { "who": "pickle", "text": "Take a look at this screen. What do you think?" },
    { "who": "me", "text": "The layout is clean, but the hierarchy isn’t clear yet." }
  ],
  "updatedAt": 1797945600000
}
```

- `status`: `done`(출석) · `makeup`(보강) · `missed`(결석) · `planned`(예정)
- `checklist.*.level`: `strong`(강점) · `ok`(양호) · `weak`(보완) — 빈 값이어도 됨
- `trackId`: `interview · critique · travel · meeting · smalltalk · opinion`
- `updatedAt`은 ms 타임스탬프 또는 ISO 문자열. 같은 `id`는 더 새 값이 이긴다. 생략하면 불러온 시각으로 채운다.
- `id`를 생략하면 `a-YYYYMMDD` 규칙(하루 한 통 기준).
- `example: true`인 기록은 예시 데이터로 취급되어 동기화·통계에서 분리된다.

## 출석률·통계 계산

- **출석** = `done` + `makeup` 기록이 있는 날
- **결석** = `missed` 기록이 있는 날 + 전화 요일인데 지난 날짜면서 기록이 없는 날
- **예정** = 앞으로의 전화 요일(또는 `planned` 기록)
- **이번 달 / 전체 출석률** = 출석 ÷ (출석 + 결석) × 100 (기록이 없으면 `—`)
- **연속 출석** = 오늘부터 거꾸로 전화 요일을 세며 출석이 이어진 횟수(오늘 예정은 아직 결석으로 치지 않음)
- **주간 목표 달성률** = 이번 주(월~일) 출석 ÷ `goalPerWeek` × 100
- **히트맵 강도** = 그날 통화 시간(~9분 / 10~14분 / 15분~)
- **트랙별 학습 비중** = 출석 회차를 `trackId`로 묶어 % 막대
- 계산 시작일은 `schedule.startDate`(처음 연 날)와 가장 이른 기록 날짜 중 빠른 쪽.

## 저장 · 동기화

- `localStorage` 키: `english_adult_state_v1` (테마는 `english_adult_theme`)
- `dsync.js` → Supabase `geulbanjang`(`ecwrolumnuajrkqmzeds`) `dashboard_state` 표, **`app='english-adult'` · `key='state'`**
- 기존 `dashboard_state` 사용 앱(`hub`, `insight`, `math4` 등)과 키가 겹치지 않는다. 쓰기 테스트(insert/update/delete) 완료.
- 병합 규칙: 통화 기록은 `id`별 최신 `updatedAt` 승, 일정은 `schedule.updatedAt` 최신 승, 오늘의 시나리오는 날짜별 최신 승.
- 연결이 안 되면 이 기기에만 저장하고 헤더에 `이 기기에만 저장`으로 표시한다.
- **백업**: 설정(⚙) → JSON 내보내기 / 불러오기. 전체 초기화도 설정에서.

## 예시 데이터

처음에는 기록이 비어 있다. [피드백]·[표현] 빈 화면의 `예시로 미리 보기` 또는 `?demo=1`로 예시를 넣을 수 있고,
예시가 있으면 상단에 **"지금 예시 데이터를 보고 있습니다. 실제 통화 기록이 아닙니다."** 배너와 `예시 지우기`가 뜬다. 예시는 동기화·내보내기에 포함되지 않는다.

## 파일

- `index.html` · `assets/adult.css` · `assets/adult-data.js` · `assets/adult-app.js` · `dsync.js`
- `data/sessions.json` (피클 기록용, 현재 빈 배열) · `scripts/push_session.py`
- `manifest.json` · `icon.svg`

## 주의

- `noindex` — 검색에 노출되지 않는다. 개인 회화 기록이므로 저장소 밖에 공유하지 않는다.
- 통화 음성 파일은 저장하지 않는다. 대화 스크립트는 앱에 입력한 텍스트만 보관한다.
