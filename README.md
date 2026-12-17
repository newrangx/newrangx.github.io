# 뉴랑 메인 허브

뉴랑이 운영하는 사이트들을 한 화면 카드로 모아 두는 개인 런처입니다.
카드를 누르면 같은 창에서 사이트가 열리고, PC는 뒤로 가기·폰은 오른쪽으로 밀기 한 번이면 이 화면으로 돌아옵니다.

- 주소: https://newrangx.github.io/
- 구성: `index.html` · `assets/hub.css` · `assets/hub.js` · `manifest.json` · `icons/`
- 사이트 추가·수정·숨김·순서 변경: 상단 **관리** (설정은 브라우저 `localStorage`에 저장)
- 설정 백업: 관리 → **내보내기** / **불러오기**
- 폰 홈 화면 추가: 브라우저 메뉴 → 홈 화면에 추가 (manifest 지원)

## 수록 사이트

| 사이트 | 주소 |
|---|---|
| 업무 대시보드 (PIN) | https://newrangx.github.io/ops-dashboard/ |
| 오늘의 인사이트 허브 | https://newrangx.github.io/insight-hub/ |
| 북마크 보드 | https://newrangx.github.io/bookmark-dashboard/ |
| AI 협업 현황 (3안 비교) | https://newrangx.github.io/ai-collab-dashboard/ |
| 글반장 문장 아카이브 | https://newrangx.github.io/banjang/ |
| 100일 실행 루틴 | https://newrangx.github.io/banjang/routine/ |
| 뉴랑 디자인 | https://newr.kr/ |

사이트를 새로 만들면 상단 **사이트 추가**로 등록하면 됩니다.

## 카드 하단 상태
- 카드 맨 아래 `오늘 09:12 갱신`은 그 사이트 저장소의 **마지막 커밋 시각**입니다. GitHub 공개 API로 받아 이 기기에 6시간 캐시합니다.
- API 한도에 걸리거나 오프라인이면 `assets/hub.js`의 `UPDATED_BAKED`에 적힌 값이 그대로 보입니다. 사이트를 고쳤을 때는 그 표와 `index.html`의 `최종 업데이트` 시각을 함께 맞춰 주세요.
- 저장소가 없는 사이트(`newr.kr`)는 이 기기에서 마지막으로 연 때를 대신 보여 줍니다.
