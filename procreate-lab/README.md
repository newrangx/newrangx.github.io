# 프로크리에이트 Study (Procreate Lab)

프로크리에이트(Procreate 5.4)를 **4단계 24레슨 + 4캡스톤**으로 매일 학습하는 PC 우선 사이트.
학습은 PC에서, 실습은 iPad Procreate에서 한다.

- 라이브: https://newrangx.github.io/procreate-lab/
- 정식(피클): `index.html`
- 비교 시안: `muse.html`(뮤대리 시안 발전형 · 남색 #00205B), `gemini.html`(지과장 스타일 대안 · Material 톤)

## 구성
- **4단계 × 6레슨 + 캡스톤 1개**: 초보(225분) → 중급(255분) → 고급(270분) → 프로 실전(255분), 총 24레슨 + 4캡스톤
- **레슨 5탭**: ① 학습(핵심·제스처/버튼·공식 문서) ② 예시(스펙·볼 것 3가지) ③ 실전 과제(단계 체크리스트·제출물·메모·로컬 이미지 미리보기) ④ 응용 미션 ⑤ 추천 유튜브(실제 링크·채널명·fallback 검색 링크)
- **3일 주기 루틴**: D1 학습 → D2 학습 → D3 복습/휴식, `📌 오늘의 이어하기`, 주간 스트립, 스탬프북 28칸, 연속·이월
- **진행·보상**: XP(레슨 4박자 각 10XP, 캡스톤 각 25XP), 레벨 칭호, 배지 10종, 25분 집중 타이머
- **저장·동기화**: `localStorage`(`procreate_lab_state_v1`) + `dsync.js`(Supabase `dashboard_state`, `app='procreate-lab'`, key=`progress`)
- **유튜브 라이브러리**: 단계별 9~10개 (Procreate 공식 Beginners Series, Art with Flo, Bardot Brush, Tatyworks, James Julier, ENSEE, 완두, 두부의 작업실, 소콘소콘, 리니Rini 등) + 공식 Handbook 문서 링크
- **UI 기준**: 라이트 기본 + 다크 토글, Pretendard, 좌측 세로 띠 없음(상단 가로 헤더 + 4단계 탭), 저채도 슬레이트 + 포인트 `#5B5BD6`, 2중 박스 대신 구분선 + 타이틀, 1440px PC 우선(모바일은 깨지지 않을 정도만)

## 파일
- `index.html` · `assets/style.css` · `assets/app.js` · `assets/data.js` · `dsync.js`
- `muse.html` · `gemini.html` — `assets/data.js`를 공유하는 비교 시안(각자 별도 localStorage 키)
- 데이터 출처: `documents/2026-12-21_피클_디자인툴3종_학습사이트_시장조사.md` §4.3 Procreate + Procreate Handbook 확인(2026-12-21)
- 유튜브 링크는 2026-12-21 확인 기준이며, 깨지면 옆의 검색 링크로 대체한다.
