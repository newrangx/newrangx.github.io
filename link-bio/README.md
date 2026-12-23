# 링크인바이오 (뉴랑 링크)

인스타그램·스레드·X·페이스북 프로필 URL 한 칸에 걸어 쓰는 뉴랑 링크 모음 페이지.
같은 링크를 세 가지 스타일로 비교하고, 고른 안을 기본 프로필로 설정한다.

- 주소: https://newrangx.github.io/link-bio/
- 3안 비교: https://newrangx.github.io/link-bio/compare.html
- 스타일 주소: `?v=a` 미니멀 리스트형(기본) · `?v=b` 벤토 그리드형 · `?v=c` 에디토리얼 카드형
- 편집 모드: `?edit=1` 또는 페이지 맨 아래 흐린 연필 아이콘 (공개 화면에는 편집 바 없음)
- 구성: `index.html` · `compare.html` · `og.html`(공유 이미지 원본) · `og.png`(1200×630) · `dsync.js` · `icon.svg` · `manifest.json`

## 3안

| 안 | 스타일 | 벤치마킹 | 첫 화면 |
|---|---|---|---|
| A | 미니멀 리스트형 | Linktree · 리틀리 정석 | 프로필 → 대표 CTA 1개(뉴랑마켓) → 구분선 목록 → 하단 SNS 아이콘 |
| B | 벤토 그리드형 | Bento.me 감성 | 비대칭 타일 2열(뉴랑마켓 2칸 → 글반장·뉴랑 디자인 → 문의 → 운세·홈페이지) + SNS 타일 |
| C | 에디토리얼 카드형 | 인포크링크 + 스튜디오 톤 | 브랜드 소개 → 큰 카드 2개 → 2버튼(뉴랑 디자인·문의) → 접이식 세부 링크 |

세 안 모두 모바일 390px 첫 화면(높이 700px 기준) 안에 주요 4버튼(뉴랑마켓·글반장·뉴랑 디자인·문의)이 스크롤 없이 보인다.

## 링크 (기본값)

| 순서 | 이름 | 주소 |
|---|---|---|
| 1 | 뉴랑마켓 스마트스토어 | https://smartstore.naver.com/badgeters |
| 2 | 글반장 문장 수집 | https://newrangx.github.io/banjang/ |
| 3 | 뉴랑 디자인 | https://newr.kr/ |
| 4 | 문의하기 | mailto:hi@newr.kr |
| 5 | 오늘의 운세 × 문장 | https://newrangx.github.io/banjang/ |
| 6 | 뉴랑 디자인 홈페이지 | https://newrangx.github.io/newr-redesign/ |

SNS: 인스타그램 `@newrangx` · 스레드 `@newrangx` · X `@snvh318` · 텔레그램 `@banjang9` (핸들이 바뀌면 `compare.html` 또는 편집 모드가 아닌 소스의 `DEFAULT_STATE.sns`를 고친다).

## 동작

- **OG/공유 미리보기**: `og:title`·`og:description`·`og:type`·`og:url`·`og:image`(1200×630 `og.png`) + `twitter:card=summary_large_image`. `og.html`을 1200×630으로 캡처하면 `og.png`가 다시 만들어진다.
- **프로필 URL 복사**: 지금 보고 있는 안의 주소(A는 기본 주소, B·C는 `?v=b`·`?v=c`)를 클립보드에 복사. 클립보드가 막히면 안내 문구를 띄운다.
- **조회·클릭 집계**: `localStorage` `linkbio-clicks-v1`에 이벤트(`v` 조회, `c` 클릭+링크 id)를 쌓고, `dsync.js` `app='link-bio'` key `clicks`로 합집합 병합(이벤트 id 기준, 최근 600개). 편집 모드에서 링크별 클릭 수와 초기화 버튼을 본다.
- **편집 모드**: 스타일(A/B/C) · 프로필(이름·핸들·한 줄 소개) · 링크(추가·수정·숨김·순서·삭제) · 집계 초기화 · 기본값 되돌리기. 저장은 `localStorage` `linkbio-v1` + `dsync.js` key `layout`.
- **테마**: 라이트 기본, 우측 상단 달·해 아이콘으로 다크 전환(`localStorage` `linkbio-theme`).
- **비공개 메모**: 인앱 브라우저(인스타·스레드·카톡)는 `localStorage`가 앱 세션마다 비워질 수 있어 집계는 추세 확인용이다.

## 시장 조사 출처 (2026-12-24)

linx.ly/blog/linktree-pricing · entry.fyi/guides/link-in-bio-tools-compared · kasbu.bio/blog/bento-alternatives-2026 · sublyna.com/blog/bento-me-alternatives · start.litt.ly/plan · litt.ly/guide · start.litt.ly/feature/analytics · inpock.co.kr/plan · blog.inpock.co.kr/inpokplan · abz.gitbook.io/inpocklink · milink.co.kr · commentlink.co/blog/link-in-bio-layout · unil.ink/blog/link-in-bio-layout-ideas · mydropai.com/post/how-to-create-high-converting-link-in-bio-page
