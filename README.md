# 뉴랑 메인 허브

뉴랑이 운영하는 사이트들을 한 화면 카드로 모아 두는 개인 런처입니다.
카드를 누르면 같은 창에서 사이트가 열리고, PC는 뒤로 가기·폰은 오른쪽으로 밀기 한 번이면 이 화면으로 돌아옵니다.

- 주소: https://newrangx.github.io/
- 구성: `index.html` · `assets/hub.css` · `assets/hub.js` · `manifest.json` · `icons/`
- 사이트 추가·수정·숨김·순서 변경: 상단 **관리** (설정은 브라우저 `localStorage`에 저장)
- 설정 백업: 관리 → **내보내기** / **불러오기**
- 폰 홈 화면 추가: 브라우저 메뉴 → 홈 화면에 추가 (manifest 지원)

## 수록 사이트 (2026-12-21 기준 20곳)

| 사이트 | 주소 |
|---|---|
| 매출 현황 (PIN) | https://newrangx.github.io/ops-dashboard/ |
| 뉴랑마켓 인사이트 | https://newrangx.github.io/newrang-market-insight/ |
| 취업 에이전트 | https://newrangx.github.io/job-agent-dashboard/ |
| 한화시스템 면접 대비 | https://newrangx.github.io/hanwha-interview.html |
| AI 협업 현황 | https://newrangx.github.io/ai-collab-dashboard/ |
| 오늘의 인사이트 허브 | https://newrangx.github.io/insight-hub/ |
| 아침 브리핑 대시보드 | https://newrangx.github.io/morning-briefing-dashboard/ |
| 북마크 보드 | https://newrangx.github.io/bookmark-dashboard/ |
| 글반장 소개 홈페이지 (3안 비교) | https://newrangx.github.io/geulbanjang-home/ |
| 100일 실행 루틴 | https://newrangx.github.io/banjang/routine/ |
| 뉴랑 디자인 (공식) | https://newr.kr/ |
| 구글 드라이브 대시보드 | https://newrangx.github.io/projects/drive-hub/ |
| 글반장 문장 큐레이터 | https://newrangx.github.io/quote-curation-board/ |
| 뉴랑 디자인 홈페이지 | https://newrangx.github.io/newr-redesign/ |
| 한사랑 수학 놀이터 | https://newrangx.github.io/math4/ |
| 프롬프트 리버스 스튜디오 | https://newrangx.github.io/prompt-reverse-studio/ |
| 미니 상장 시안 생성기 | https://newrangx.github.io/mini-cert-studio/ |
| 도장 만들기 | https://newrangx.github.io/stamp-studio/ |
| 배지·상장 레퍼런스 갤러리 | https://newrangx.github.io/badge-insight-web/ |
| 블로그 포스팅 프리뷰 | https://newrangx.github.io/blog-preview/ |

사이트를 새로 만들면 상단 **사이트 추가**로 등록하면 됩니다.

## 카드 하단 상태
- 카드 맨 아래 `오늘 09:12 갱신`은 그 사이트 저장소의 **마지막 커밋 시각**입니다. GitHub 공개 API로 받아 이 기기에 6시간 캐시합니다.
- API 한도에 걸리거나 오프라인이면 `assets/hub.js`의 `UPDATED_BAKED`에 적힌 값이 그대로 보입니다. 사이트를 고쳤을 때는 그 표와 `index.html`의 `최종 업데이트` 시각을 함께 맞춰 주세요.
- 저장소가 없는 사이트(`newr.kr`)는 이 기기에서 마지막으로 연 때를 대신 보여 줍니다.

## 우선 처리 · 컨펌·검토 필요 (`data/priority.json`)
- 상단 요약 섹션은 `data/priority.json` 한 장만 읽어 그립니다(허브 코드 수정 없이 파일만 바꾸면 반영).
- 접기/펼치기 상태는 이 브라우저 `localStorage`(`newrang-hub-priority-open`)에 저장합니다. 항목이 0건이거나 파일을 못 읽으면 섹션은 숨습니다.
- 수집은 지과장(메일·캘린더)과 뮤대리(PR·컨펌 대기)가 맡고, 별도 브랜치에서 이 파일만 고쳐 PR로 올리면 허브는 병합만 합니다.
- 형식:

```json
{
  "updated": "2026-12-18T22:36:00+09:00",
  "items": [
    {
      "id": "hanwha-pt-5",
      "kind": "deadline",
      "title": "한화시스템(방산) 면접 PT 5장 제출",
      "note": "PT 5장 PDF · 보안유지서약서 · 영업비밀 체크리스트",
      "due": "2026-12-19",
      "link": "https://newrangx.github.io/job-agent-dashboard/",
      "linkLabel": "취업 에이전트"
    }
  ]
}
```

- `kind`: `deadline`(마감) · `interview`(면접) · `confirm`(컨펌) · `check`(확인) · `review`(검토). `due`는 `YYYY-MM-DD`(없어도 됨), `link`·`linkLabel`·`note`는 선택.
- 정렬은 기한이 가까운 순(기한 없음은 뒤), 같은 날짜면 `deadline → interview → confirm → check → review`. 기한이 오늘이거나 지났으면 빨간 날짜로 표시합니다.
- 각 항목 오른쪽의 **완료** 버튼을 누르면 목록에서 즉시 숨겨집니다. 숨김 상태는 `localStorage`(`newrang-hub-priority-hidden`)에 저장되고 `dsync.js`의 `hub` 앱 `priorityHidden` 키로 폰·PC가 합쳐집니다. 모두 숨기면 빈 상태와 **숨긴 항목 복원** 링크가 나옵니다.

## AI 협업 현황 (하단 노출)
- 카드 그리드 아래에서 `ai-collab-dashboard/data/collabs.json`을 읽어 진행 중·대기·예정 항목과 단계 진행 바를 바로 보여 줍니다.
- 완료 건은 `완료 N건` 접기 요약으로 두고, 상단 오른쪽 **전체 현황 열기 ↗**로 전체 대시보드에 갑니다. 불러오지 못하면 폴백 안내를 보여 줍니다.

## 진행·검토 중인 사이트 URL 모음 (하단)
- AI 협업 현황 아래에 운영 중인 사이트 20곳과 서브 페이지 주소를 21개 그룹으로 모아 둡니다(`hub.js`의 `SITE_URLS`).
- 그룹마다 사이트 이름 + 주소 칩(라벨 + 경로)을 나열하고, 칩을 누르면 바로 열립니다. 모든 칩은 `a[data-track]`으로 클릭 통계에 잡힙니다.
- 주소를 추가·수정할 때는 `hub.js`의 `SITE_URLS` 배열만 고치면 됩니다.

## 카드 안 바로가기 칩 (3안 비교)
- 여러 AI에게 함께 시킨 사이트 카드에는 `최종 · 지과장 안 · 뮤대리 안 · 피클 안 · 3안 비교` 같은 `quick` 칩을 카드 안에 붙입니다(`hub.js`의 `CARD_QUICK`, 사이트 URL 기준).
- 카드 본체를 누르면 대표 사이트가 열리고, 칩을 누르면 해당 버전 페이지로 바로 갑니다. 편집(순서 편집) 중에는 칩이 숨겨집니다.

