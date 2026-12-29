# 메인 허브

뉴랑이 운영하는 사이트들을 한 화면 카드로 모아 두는 개인 런처입니다.
카드를 누르면 같은 창에서 사이트가 열리고, PC는 뒤로 가기·폰은 오른쪽으로 밀기 한 번이면 이 화면으로 돌아옵니다.

- 주소: https://newrangx.github.io/
- 구성: `index.html` · `assets/hub.css` · `assets/hub.js` · `manifest.json` · `icons/`
- 사이트 추가·수정·숨김·삭제·순서 변경: 상단 **관리** (설정은 브라우저 `localStorage`에 저장, `dsync.js`로 폰·PC 동기화)
- 카드·우선 처리 항목의 **완료·접기 · 숨기기 · 삭제**: 카드 오른쪽 아래 `⋯` 또는 우선 처리 항목의 `⋯` 버튼(2026-12-22 추가)
- 카드 제목 바꾸기: 카드 `⋯` → **이름 변경**(빈 제목 불가 · **기본값으로** 되돌리기 · `localStorage`와 `dsync` `hub/layout`에 함께 저장, 2026-12-24 추가)
- 묶음 카드(`홈페이지` · `Study`): 일반 카드와 같은 크기·높이로 두고, 카드를 누르면 세부 링크 시트(모바일은 아래로 밀어 닫기, ESC·배경 클릭·닫기 버튼)가 열립니다(2026-12-24). 그리드는 `grid-auto-rows:1fr`로 모든 카드 높이를 맞춥니다.
- 설정 백업: 관리 → **내보내기** / **불러오기**
- 폰 홈 화면 추가: 브라우저 메뉴 → 홈 화면에 추가 (manifest 지원)

## 수록 사이트 (2026-12-29 기준 29곳)

| 사이트 | 주소 |
|---|---|
| 매출 현황 (PIN) | https://newrangx.github.io/ops-dashboard/ |
| 뉴랑마켓 인사이트 (12월 세무 체크리스트 바로가기 포함) | https://newrangx.github.io/newrang-market-insight/ · https://newrangx.github.io/tax-checklist-2026/ |
| 한화시스템 면접 대비 | https://newrangx.github.io/hanwha-interview.html |
| AI 협업 현황 | https://newrangx.github.io/ai-collab-dashboard/ |
| 아침 브리핑 대시보드 | https://newrangx.github.io/morning-briefing-dashboard/ |
| 북마크 | https://newrangx.github.io/bookmark-dashboard/ |
| 홈페이지 (묶음 카드) | https://newr.kr/ · https://newrangx.github.io/newr-redesign/ · https://newrangx.github.io/geulbanjang-home/ |
| 100일 실행 루틴 | https://newrangx.github.io/banjang/routine/ |
| 구글 드라이브 대시보드 | https://newrangx.github.io/projects/drive-hub/ |
| SNS 캐러셀 · 릴스 (묶음 카드) | https://newrangx.github.io/pop-origin/#carousel · https://newrangx.github.io/gb-sns-preview/ · https://newrangx.github.io/quote-curation-board/ |
| Study (묶음 카드) | https://newrangx.github.io/photoshop-lab/ · https://newrangx.github.io/illustrator-lab/ · https://newrangx.github.io/procreate-lab/ · https://newrangx.github.io/english-kids/ · https://newrangx.github.io/english-adult/ · https://newrangx.github.io/math4/ |
| 프롬프트 분석 | https://newrangx.github.io/prompt-reverse-studio/ |
| 미니 상장 시안 생성기 | https://newrangx.github.io/mini-cert-studio/ |
| 미니 상장 · 도장 레퍼런스 | https://newrangx.github.io/badge-insight-web/ |
| 블로그 포스팅 (묶음 카드) | https://newrangx.github.io/pop-origin/ · https://newrangx.github.io/blog-preview/ |
| 뉴랑 작업실 | https://newrangx.github.io/note/ |
| 검색 광고 | https://newrangx.github.io/ad-dashboard/ |
| 링크인바이오 | https://newrangx.github.io/link-bio/ |
| 핀 배지 스튜디오 | https://newrangx.github.io/circle-badge-lab/ |
| POP 글씨 메이커 | https://newrangx.github.io/pop-studio/ |
| 한국관광 원형 배지 | https://newrangx.github.io/korea-tour-badges/ |
| 뱃지 72편 검수 보드 | https://newrangx.github.io/badge-72-review/ |
| 초등학교 교표 리디자인 | https://newrangx.github.io/school-emblems/ |
| 글반장 배경 이미지 | https://newrangx.github.io/banjang-bg-lab/ |
| 그림 작가 스터디 | https://newrangx.github.io/illustrators-gallery/ |
| 100대 명산 배지 · 마그넷 | https://newrangx.github.io/mountain-goods/ |
| 빈티지 캘린더 무드보드 | https://newrangx.github.io/vintage-calendar-board/ |
| 둘레길 인증상장 | https://newrangx.github.io/completion-certs/ |
| 글반장 B안 시각 미리보기 | https://newrangx.github.io/banjang-b-preview/ |

사이트를 새로 만들면 상단 **관리**에서 **사이트 추가**로 등록하면 됩니다.
홈페이지 관련 3곳·학습·전화영어·수학 놀이터 8곳·블로그 3곳·SNS 4곳은 각각 `홈페이지`·`Study`·`블로그 포스팅`·`SNS 캐러셀 · 릴스` 묶음 카드로 들어 있습니다(`assets/hub.js`의 `GROUP_LINKS`). 카드 배지의 `3곳`·`8곳`·`3곳`·`4곳`을 누르지 않고 **카드 자체를 누르면** 세부 링크 시트가 열리고, 각 링크는 기존처럼 `data-track`으로 클릭을 셉니다. `12월 말 세무 체크리스트`는 별도 카드에서 내렸지만 사이트·URL(`tax-checklist-2026/`)은 그대로 두고 `뉴랑마켓 인사이트` 카드의 바로가기 칩(`CARD_QUICK`)으로 엽니다. `취업 에이전트`(`job-agent-dashboard/`)는 2026-12-28 `RETIRED`로 허브 카드에서만 내렸고 사이트·URL·파일은 그대로 보존합니다.

## v65 변경 (2026-12-30)
- **`북마크` 카드 설명 숫자 앞으로**: 모바일 카드(설명 2줄 말줄임)에서도 핵심 수치가 보이게 `고유 207건 · 최근 +9건(스레드 3·텔레그램 4·X 2) · 2026-12-30 수집 · 인스타 @newrangx/@newr318 신규 0 · X @newrangx 미수집`으로 정리. `DESC_UPDATES`에 v64 설명 → 이 설명 체인 추가. `index.html` 최종 업데이트 `2026.12.30 00:55` · `assets/hub.js?v=65` · `assets/hub.css?v=25`.

## v64 변경 (2026-12-30)
- **`북마크` 카드 설명 최신화**: `https://newrangx.github.io/bookmark-dashboard/` — `인스타·스레드·X·텔레그램 저장 글 · 고유 207건 · 최근 +9건(스레드 3·텔레그램 4·X 2) · 2026-12-30 수집 · 인스타 @newrangx/@newr318 신규 0 · X @newrangx 미수집`. `DESC_UPDATES`에 옛 설명(`인스타·스레드·X 저장 글을 위젯 카드로 정리`) → 새 설명 마이그레이션 추가.
- **`UPDATED_BAKED`**: `bookmark-dashboard` `2026-12-30T00:48:15+09:00`(커밋 `a994490` · `sw.js` `bmhub-v14` · `app.js?v=20`). `index.html` 최종 업데이트 `2026.12.30 00:53` · `assets/hub.js?v=64` · `assets/hub.css?v=25`.

## v63 변경 (2026-12-29)
- **`뉴랑 작업실` 카드 신규**: `https://newrangx.github.io/note/` · 설명 `디자인 · 제작 노트 · 기록 (10편) · Pages CMS` · `블로그 포스팅` 바로 아래에 배치 · 아이콘·톤(`sage`)·`REPO_OF`(`newrangx/note`)·`UPDATED_BAKED` 등록. 기존 저장본에도 `DEFAULT_SITES` 순서의 자리(앞선 기본 사이트 바로 뒤)에 끼워 넣도록 `load()` 마이그레이션을 바꿈.
- **`blog-preview` 아코디언 개편**: `https://newrangx.github.io/blog-preview/`를 발행 관리 보드로 바꿈 — 상단 `미등록 (작성·발행 대기)` / 하단 `등록 완료 (n건)` 접힌 아코디언, 월별 헤더(`2026년 12월 · n건`), 카드 클릭 펼침(제목·상태 배지·날짜·요약 → 요약·원고 정보·미리보기 링크·본문/제목/태그 복사), 카드마다 `등록 완료` 토글(즉시 이동 + `실행 취소` 토스트, `localStorage` `blogpreview-posted-v1` + DSync `blogPreview`/`posted`), 기존 탭 미리보기·나란히 비교 페이지는 `blog-preview/preview.html`로 그대로 보존(카드의 `전체 미리보기 열기` → `preview.html#slug`).
- **`UPDATED_BAKED`**: `note` `2026-12-29T20:18:44+09:00`(커밋 `0213067`) · `blog-preview` `2026-12-29T22:21:00+09:00`(이번 커밋 시각). `index.html` 최종 업데이트 `2026.12.29 22:21` · `assets/hub.js?v=63` · `assets/hub.css?v=25`.

## v62 변경 (2026-12-29)
- **`뱃지 72편 검수 보드` 카드 신규**: `https://newrangx.github.io/badge-72-review/` · 설명 `72편 · 오타 5건 · bgts 79장 교체 · 완료 숨김` · `한국관광 원형 배지` 바로 아래에 배치 · 아이콘·톤(`amber`)·`REPO_OF`·`UPDATED_BAKED` 등록.
- **`badge-72-review` 보드 포스팅 완료 구분**: 카드 하단·상세 모달에 `포스팅 완료` 토글 추가(OK/수정/보류·메모와 별도 `localStorage` 키 `badge72_posted_v1`). 완료 체크 시 메인(미완료 작업 목록)과 오타 섹션에서 즉시 숨기고 하단 `포스팅 완료 (n건)` 접힌 아코디언으로 이동(펼쳐서 확인·해제 복구). 헤더 `미완료 n · 포스팅 완료 n`, 포스팅 필터 `미완료만(기본)/포스팅 완료/전체`, 요약 복사에 포스팅 완료 목록 포함.
- **`#69` 문구 정정**: `안성 농막골 빙어축제` → `안성 동막골 빙어축제` (이미지 `b69_01.jpg` 육안 재확인).
- **`UPDATED_BAKED`**: `badge-72-review` `2026-12-29T21:20:00+09:00`(이번 커밋 시각). `index.html` 최종 업데이트 `2026.12.29 21:20` · `assets/hub.js?v=62` · `assets/hub.css?v=25`.

## v61 변경 (2026-12-29)
- **`POP 글씨 기원` 업로드용 안전 버전**: `pop-origin/safe.html` 신규 — PD/CC 실사 15장(미국 의회도서관 7 + Wikimedia PD 도판 2 + Wikimedia CC 6) + AI 연출 6장 = 21장, 저작권 위험 21장 0장. 간결·이미지 우선 블로그 원고 + 캐러셀 안전 교체본 8장(`carousel_safe/`) + 출처·체크리스트. `index.html` 상단에 ‘✅ 업로드용 안전 버전’ 버튼 추가(기존 파일 덮어쓰기 없음).
- **`블로그 포스팅` 묶음 카드**: 설명 `POP 글씨 기원 · 해외사례 + 업로드용 안전 버전(PD/CC 15 + AI 연출 6 · 간결 블로그·캐러셀 8장) + 글반장 운세·타로 · 수학 놀이터 블로그 원고` (`DESC_UPDATES` 포함). `GROUP_LINKS.bloggroup`에 `업로드용 안전 버전 (PD/CC 15 + AI 연출 6)`(`pop-origin/safe.html`), `GROUP_LINKS.snsgroup`에 `캐러셀 안전 교체본 8장`(`pop-origin/safe.html#carousel`) 추가. `CARD_QUICK`에도 통합 보드·안전 버전·안전 캐러셀 칩 등록.
- **`빈티지 캘린더 무드보드` 설명 최신화**: `35건 · 추가 이미지 67장 · 쇼핑몰 22건 · 무채색·3분류 개편` (`DESC_UPDATES` 포함 · `vintage-calendar-board` 커밋 `6a8b936`).
- **`초등학교 교표 리디자인`**: 설명 끝의 `· 2곳 비교` 잔여 문구 삭제(`서울·경기 75곳 · 흰색 배경 · 핵심 정보·홍보 포인트 강조 · 전교생 2026 배지 · 폐교 위험 19곳 제외`) — 실제로 제거된 기능. `DESC_UPDATES` 포함.
- **`UPDATED_BAKED`**: `pop-origin` `2026-12-29T14:00:00+09:00`(이번 커밋 시각) · `vintage-calendar-board` `2026-12-29T13:13:52+09:00`(커밋 `6a8b936`) · `school-emblems` `2026-12-29T13:04:41+09:00`(커밋 `883e97c`). `index.html` 최종 업데이트 `2026.12.29 14:00` · `assets/hub.js?v=61` · `assets/hub.css?v=25`.

## v60 변경 (2026-12-29)
- **`그림 작가 스터디`**: `165인 · 441장 (전원 확보) · 4분류·랜덤·기사형 프로필` 최신화(`DESC_UPDATES` 포함).
- **`초등학교 교표 리디자인`**: `서울·경기 75곳 · 흰색 배경 · 핵심 정보·홍보 포인트 강조 · 전교생 2026 배지 · 폐교 위험 19곳 제외 · 2곳 비교`.
- **`Study` 묶음 카드**: `실습 랩 v2(초급·중급·실무 시크릿 팁 · Before/After·블렌딩·마스크·패스파인더·ColorDrop) · 수학 놀이터 체험판 · 전화영어`. `GROUP_LINKS.study`에 `수학 놀이터 체험판`(`math4/demo.html`)·`따라 만들기 캐러셀 8장`(`math4/carousel.html`) 추가(8곳).
- **`핀 배지 스튜디오`**: 상단 접기(기본 숨김)·시안 갤러리 바로 노출 · 원형 배지 6주제 78종 · 정원(1:1·960px) · PSD/SVG/PNG · 핀터레스트 3보드 스타일 축 · AI 개선 요청서.
- **`한국관광 원형 배지`**: 핀터레스트 3보드 + 그림 작가 스터디 화풍 축 6종(찜하기 4인·관심 없음 16건 반영) · 프롬프트 5종 · AI 개선 요청서 5탭/JSON.
- **`검색 광고`**: 네이버 검색광고 API 실연동 · 카드 간격 정리.
- **`UPDATED_BAKED`**: `photoshop-lab`·`illustrator-lab`·`procreate-lab`·`circle-badge-lab`·`korea-tour-badges`·`ad-dashboard`·`math4`·`school-emblems`·`illustrators-gallery` `2026-12-29T13:38:00+09:00`. `index.html` 최종 업데이트 `2026.12.29 13:38` · `assets/hub.js?v=60` · `assets/hub.css?v=25`.

## v59 변경 (2026-12-29)
- **`일러스트레이터 화풍 갤러리` → `그림 작가 스터디`**: 카드 이름·설명 갱신(`165인 · 420장 · 4분류·랜덤·기사형 프로필`, URL 동일). `RENAMED`·`DESC_UPDATES`에 옛 이름·옛 설명 마이그레이션 추가.
- **`빈티지 캘린더 무드보드` 설명 최신화**: `75건 · 해외 베스트셀러 17건(Amazon US/JP·라쿠텐·Etsy) · 판매처·평점·리뷰·순위 · 2개 비교` (`vintage-calendar-board` 커밋 `291c1e0`).
- **`매출 현황` 카드 설명 최신화**: `v7.4 · 총액·부가세10%·3.3% 분리 · 구글 시트 동기화 · 100일 실행` (`DESC_UPDATES` 포함 · `ops-dashboard` 커밋 `148f987`).
- **`UPDATED_BAKED`**: `ops-dashboard` `2026-12-29T11:56:22+09:00`(커밋 `148f987`) · `illustrators-gallery` `2026-12-29T12:03:05+09:00`(커밋 `04eff5e`) · `vintage-calendar-board` `2026-12-29T00:56:29+09:00`(커밋 `291c1e0`). `index.html` 최종 업데이트 `2026.12.29 12:03` · `assets/hub.js?v=59` · `assets/hub.css?v=25`.
- **`repo/` 하위 사이트 모달·팝업 ESC·바깥 클릭 닫기 전수 점검**: `math4` 본체·`math4/muse` 결과 모달, `link-bio` 편집 패널, `newr-redesign` 모바일 메뉴에 닫기 보강. 나머지 사이트는 기존 동작 확인(자세한 표는 작업 보고 참조).

## v58 변경 (2026-12-29)
- **`초등 교표 복원 갤러리` → `초등학교 교표 리디자인`**: 카드 이름·설명을 `school-emblems` 커밋 `b3a676f` 기준으로 갱신(`서울·경기 75곳 실제 교표(75/75 확보 · 저화질 64곳) · 전교생 2026 배지 · 폐교 위험 19곳 제외 · 2곳 비교 · 복원 큐`). `RENAMED`·`DESC_UPDATES`에 옛 이름·옛 설명 마이그레이션 추가.
- **`school-emblems` 개편**: 서울·경기 75곳(서울 42 · 경기 33)으로 확장 — 기존 34곳 유지 + 신규 41곳(학교상징 페이지 원본·포스터 크롭 실측). 학교알리미 2026 공시 전교생 수 배지(100명+ `안정`), 폐교·통폐합 위험 19곳 제외 접이식 표 추가. 제외 0곳(기존 34곳·신규 41곳 모두 기준 통과).
- **`UPDATED_BAKED` `schoolemblems`**: `2026-12-29T00:50:27+09:00`(커밋 `b3a676f` 시각). `index.html` 최종 업데이트 `2026.12.29 00:50` · `assets/hub.js?v=58` · `assets/hub.css?v=25`.

## v57 변경 (2026-12-28)
- **신규 독립 리포 3곳 등록** → 기본 27곳: `초등 교표 복원 갤러리`(`school-emblems` · 서울·경기 오래된 초등학교 34곳 실사 34/34 · 실측 저화질 31곳 · 2곳 비교 · 복원 큐) · `일러스트레이터 화풍 갤러리`(`illustrators-gallery` · 71인 · 대표작 143장 · 꼭 알아야 할 작가 21인 · 2인 비교 · 그림 보드 취향 축) · `빈티지 캘린더 무드보드`(`vintage-calendar-board` · 51건 실사 51/51 · 가격·형태 필터 · 2개 비교 · 2027 개편 후보).
- **`100대 명산 배지 · 마그넷` 카드 최신화**: 이름 `정상석·등산 굿즈 조사` → `100대 명산 배지 · 마그넷`(`DEFAULT_SITES`·`RENAMED`), 설명을 커밋 `c58d77e` 기준(`디자인 3안 2개 나란히 비교 · 형태 3종(44/58/정사각/직사각, 75mm 중단) · 시장 레퍼런스 25종 비교 · 파일럿 10산 · 100대 명산 체크리스트`)으로 갱신(`DESC_UPDATES`에 옛 설명 마이그레이션 추가).
- **`ICONS`·`ICON_TONE`·`REPO_OF`·`UPDATED_BAKED` 4곳 동기화**: 신규 3곳은 독립 저장소(`newrangx/school-emblems` · `newrangx/illustrators-gallery` · `newrangx/vintage-calendar-board`) 마지막 커밋 시각(23:35:34 · 23:27:56 · 23:27:18 KST), `mountain-goods`는 `c58d77e` 시각(23:29:50 KST). `index.html` 최종 업데이트 `2026.12.28 23:39` · `assets/hub.js?v=57` · `assets/hub.css?v=25`.
- v56 기능 전부 유지: `취업 에이전트` `RETIRED` · `AI 협업 현황` 접힘 · `숨김 처리` 2단 아코디언 · 모든 `<dialog>` ESC·바깥 클릭 닫기 · `블로그 포스팅`·`SNS 캐러셀 · 릴스` 묶음 카드 · `math4`→`Study` · `taxcheck`→`뉴랑마켓 인사이트` · `POP 글씨 메이커`.

## v56 변경 (2026-12-28)
- **`취업 에이전트` 카드 `RETIRED`(숨김)**: `RETIRED` 목록 추가 + `DEFAULT_SITES`에서 제거 → 기본 24곳. `job-agent-dashboard` 파일·URL은 그대로 보존.
- **`AI 협업 현황` 접기(기본 접힘)**: 제목 줄(아이콘 · `AI 협업 현황` · 진행/대기 카운트 · 요약 · 화살표)만 한 줄로 보이고, 클릭하면 펼쳐진다. 펼침/접힘은 `localStorage hub-ai-collab-open`에 저장, `전체 현황 열기 ↗` 링크는 그대로.
- **`완료·보관함` → `숨김 처리` 2단 아코디언**: 바깥 `숨김 처리` 섹션(기본 접힘 · `newrang-hub-archive-open` 저장) 안에 **숨긴 사이트(`hidden`) + 접은 사이트(`folded`)**가 각각 `<details>` 아코디언(접힘 = 배지+사이트명 한 줄, 펼침 = 설명·URL·`사이트 열기`·`표시`/`되돌리기`)으로 들어간다. **우선 처리 항목은 보관함에서 완전히 제외**. 되돌리기는 푸터 `숨김·삭제 관리`와 상태를 함께 맞춘다.
- **카드 설명·`UPDATED_BAKED` 최신화**: `핀 배지 스튜디오`(핀터레스트 3보드 스타일 축·프롬프트·AI 개선 요청서) · `한국관광 원형 배지`(3보드 스타일 축·프롬프트 5종·AI 개선 요청서) · `글반장 배경 이미지`(v10 · AI 팀 진행 보드·메모 정리 · 10년 원본 톤 신규 생성·3인 고도화).
- **모든 `<dialog>`(관리·항목 관리·그룹 시트·이름 변경·숨김·삭제 관리·클릭 통계)에 `Esc` + 바깥(백드롭) 클릭 닫기** 적용. `assets/hub.js?v=56` · `assets/hub.css?v=25`.

## 카드 이름 변경 · 묶음 카드 시트 (2026-12-24)
- 모든 사이트 카드(일반·묶음 카드 모두)의 `⋯` → **이름 변경**으로 제목을 직접 바꿉니다. 저장하면 `localStorage`(`newrang-hub-v1`)와 `dsync` `hub/layout`에 즉시 반영되어 새로고침·다른 기기에서도 유지됩니다.
- 빈 제목은 저장되지 않고, **기본값으로**를 누르면 `DEFAULT_SITES`의 원래 이름으로 돌아갑니다(사용자 추가 카드는 처음 이름).
- 기본 제목 변경은 `DEFAULT_SITES`와 `RENAMED`(마이그레이션)에 함께 넣습니다: `북마크 보드` → `북마크`(2026-12-24) · `전국 완주·인증 상장·뱃지 사례` → `둘레길 인증상장`(2026-12-28).

## v55 변경 (2026-12-28)
- **한사랑 수학 놀이터(`math4`) → Study 묶음 카드 안으로 이동**: `MERGED_INTO` `study.from`에 `math4` 추가, `GROUP_LINKS.study`에 6번째 링크로 추가, 독립 카드 제거, `Study` 설명에 `수학 놀이터` 포함.
- **12월 말 세무 체크리스트(`taxcheck`) → 뉴랑마켓 인사이트 안으로 통합**: `RETIRED` 처리(별도 카드 내림 · `tax-checklist-2026/` 파일과 기존 URL은 그대로 보존), `CARD_QUICK`에 `인사이트` · `12월 세무 체크리스트` 바로가기 칩 추가, `DESC_UPDATES` 갱신.
- **이름 변경 `POP 글씨 스튜디오` → `POP 글씨 메이커`**: `RENAMED` 추가(저장본 옛 이름 자동 변경), `DEFAULT_SITES` `name`·설명 갱신.
- **묶음 카드 2개 신설**: `블로그 포스팅`(`bloggroup`: POP 글씨 기원 · 해외사례 / 글반장 운세·타로 · 수학 놀이터) · `SNS 캐러셀 · 릴스`(`snsgroup`: POP 글씨 기원 캐러셀 8장 3인 = `pop-origin/#carousel` / 글반장 SNS 카드뉴스 A·B안·3인 / 글반장 SNS 인기글 큐레이터). `MERGED_INTO`로 기존 독립 `blogpreview`·`gbsnspreview`·`quotecurator` 카드 자동 통합, `ICONS`·`ICON_TONE`·`REPO_OF`·`UPDATED_BAKED` 동기화.
- `UPDATED_BAKED`에 이번에 고친 `banjang-bg-lab`·`pop-studio`·`korea-tour-badges`·`pop-origin` 최신 시각 반영, `assets/hub.js?v=55`.

## 숨김 처리 · 완료·접기 · 숨기기 · 삭제 (2026-12-22 · 2026-12-28 개편)
- 일반 사이트 카드와 상단 우선 처리 항목 모두에서 `⋯` 버튼을 누르면 **항목 관리** 창이 열립니다.
- **완료·접기**: 기본 화면에서 빼고 사이트 그리드 아래의 접이식 **「숨김 처리 (N)」** 섹션 (바깥 접기 → 안쪽 사이트 아코디언)으로 모읍니다. **우선 처리 항목은 이 보관함에 넣지 않습니다.**
- **숨기기**: 화면에서 감춥니다. 푸터 **「숨김·삭제 관리 (N)」**이나 관리 창의 **숨긴·삭제 항목 관리**에서 **표시**로 되돌립니다.
- **삭제하기**: 확인 단계를 거쳐 목록에서 지웁니다. 기본 내장 카드는 `removed` 목록으로, 사용자가 추가한 카드는 `removedCustom` 목록으로 남아 **숨김·삭제 관리 → 삭제한 사이트**에서 **되돌리기**가 됩니다(기본 카드는 원래 순서 자리로 복귀).
- 상태 저장: 사이트의 `folded`·`hidden`·`removed`·`removedCustom`은 `layout` 문서에 들어가 `dsync` `hub` 앱으로 동기화됩니다. 우선 처리 항목은 `priorityHidden`(완료)·`priorityMuted`(숨김)·`priorityRemoved`(삭제) 세 플래그 맵으로 같은 시각 `t`를 찍어 마지막 조작이 이기게 했습니다(기존 `priorityHidden` 데이터와 호환).
- 보관함 펼침 상태는 `newrang-hub-archive-open`에, 우선 처리 접힘은 기존 `newrang-hub-priority-open`에 이 기기 별로 저장됩니다.

## 카드 하단 상태
- 카드 맨 아래 `오늘 09:12 갱신`은 그 사이트 저장소의 **마지막 커밋 시각**입니다. GitHub 공개 API로 받아 이 기기에 6시간 캐시합니다.
- API 한도에 걸리거나 오프라인이면 `assets/hub.js`의 `UPDATED_BAKED`에 적힌 값이 그대로 보입니다. 사이트를 고쳤을 때는 그 표와 `index.html`의 `최종 업데이트` 시각을 함께 맞춰 주세요.
- 저장소가 없는 사이트(`newr.kr`)는 이 기기에서 마지막으로 연 때를 대신 보여 줍니다.
- v52(2026-12-26~27): `12월 말 세무 체크리스트`·`POP 글씨 스튜디오`·`글반장 SNS 카드뉴스` 카드 추가(27곳) · `글반장 배경 이미지` 설명을 v5 기준(`누적 92장 · 핀터레스트형 접기 · 정렬 9종 · 제미나이/뮤즈/피클 배지 · 확인 완료 교차 필터`)으로 갱신 · `오늘의 인사이트`는 RETIRED 유지 · `UPDATED_BAKED`에 최근 반영 사이트(`banjang-bg-lab`·`tax-checklist-2026`·`pop-studio`·`gb-sns-preview`·`ai-collab-dashboard`·`newrang-market-insight`) 커밋 시각 반영. `korea-tour-badges`는 아직 origin/main에 없어 다음 허브 갱신 대상.
- v53(2026-12-27): `한국관광 원형 배지` 카드 추가(28곳) · 밤사이 갱신본 설명 최신화 — `글반장 배경 이미지`(v5 상단 안내/필터 접기), `POP 글씨 스튜디오`(v2 3D 스타일 DNA·실시간 Canvas·BYOK·실측 24건), `12월 말 세무 체크리스트`(4그룹 17항목·12/31~1/25), `글반장 SNS 카드뉴스`(PNG 10장·대본·비교표), `AI 협업 현황`(자동화 설계 22건 통합 탭), `뉴랑마켓 인사이트`(4일치·리포트 6건) · `UPDATED_BAKED`에 `korea-tour-badges`·`gb-sns-preview` 최신 커밋 시각 반영 · v42~46 옛 저장본의 `핀 배지 스튜디오` 옛 설명을 현재 설명으로 마이그레이션 · `오늘의 인사이트`는 RETIRED 유지.
- v54(2026-12-28): 전체 최신화 — 6개 개편(글반장 배경 이미지 v8 140장 · POP 글씨 스튜디오 v3.1 해외 14건 실사 43장 · 글반장 SNS 카드뉴스 3인 통합 보드 · 한국관광 원형 배지 사유 12개 · 검색 광고 네이버 API 실연동 · 취업 에이전트 12-27 활성 77건)과 completion-certs `둘레길 인증상장` 이미지 우선 보드를 `DEFAULT_SITES`·`DESC_UPDATES`·`RENAMED`에 반영 · 활성 카드 28곳 `UPDATED_BAKED`를 각 저장소 마지막 커밋 시각으로 일괄 갱신(`banjang-b-preview` 누락분 추가) · `오늘의 인사이트`는 RETIRED 유지 · `assets/hub.js?v=54`.
- v54 이전 저장본(예: `hub/layout`)의 옛 이름·설명은 `RENAMED`·`DESC_UPDATES`로 불러올 때 바꿔, 기기 동기화본에도 따로 손대지 않고 반영됩니다.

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
- 각 항목 오른쪽의 **완료** 버튼을 누르면 완료·보관함으로 옮겨집니다. `⋯` 버튼에서는 완료·접기·숨기기·삭제를 고를 수 있습니다. 상태는 `localStorage`(`newrang-hub-priority-hidden`·`-muted`·`-removed`)에 저장되고 `dsync.js`의 `hub` 앱 `priorityHidden`·`priorityMuted`·`priorityRemoved` 키로 폰·PC가 합쳐집니다. 모두 처리하면 빈 상태 안내가 나오고, 되돌리기는 보관함이나 숨김·삭제 관리에서 합니다.

## AI 협업 현황 (하단 노출 · 기본 접힘)
- 카드 그리드 아래에서 `ai-collab-dashboard/data/collabs.json`을 읽어 진행 중·대기·예정 항목과 단계 진행 바를 바로 보여 줍니다.
- **기본은 접힘** — 제목 줄에 진행/대기 카운트와 요약만 보이고, 제목 줄을 누르면 펼쳐집니다(`localStorage hub-ai-collab-open`, `1`이면 펼침).
- 완료 건은 `완료 N건` 접기 요약으로 두고, 상단 오른쪽 **전체 현황 열기 ↗**로 전체 대시보드에 갑니다. 불러오지 못하면 폴백 안내를 보여 줍니다.

## 카드 안 바로가기 칩 (3안 비교)
- 여러 AI에게 함께 시킨 사이트 카드에는 `최종 · 지과장 안 · 뮤대리 안 · 피클 안 · 3안 비교` 같은 `quick` 칩을 카드 안에 붙입니다(`hub.js`의 `CARD_QUICK`, 사이트 URL 기준).
- 카드 본체를 누르면 대표 사이트가 열리고, 칩을 누르면 해당 버전 페이지로 바로 갑니다. 편집(순서 편집) 중에는 칩이 숨겨집니다.

