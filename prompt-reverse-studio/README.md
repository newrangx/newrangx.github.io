# 프롬프트 리버스 스튜디오 (prompt-reverse-studio)

레퍼런스 이미지를 올리면 실제 색상·명도·대비·톤을 분석하고, **피사체를 제외한 순수 스타일 DNA**와 새 주제 스타일 전이 프롬프트를 만들어 주는 단일 페이지 웹앱입니다.

- 라이브: https://newrangx.github.io/prompt-reverse-studio/
- 저장 위치: `newrangx/newrangx.github.io` 저장소의 `prompt-reverse-studio/` (별도 저장소 `newrangx/prompt-reverse-studio` 생성은 GitHub 연결 앱 권한 403으로 거절돼 같은 주소가 되는 사용자 사이트 하위 경로로 배포)
- 배포일: 2026-12-19
- 단일 파일 `index.html` (인라인 CSS·JS, 외부 의존은 Pretendard 웹폰트 CDN 하나)

## 기능

- **업로드**: 드래그&드롭 / 파일 선택 / `Ctrl`+`V` 붙여넣기
- **캔버스 실측 분석**: 대표 색상 5색(헥스 코드), 명도·대비·채도·색온도(0–100), 톤 요약, 명도 분포 히스토그램
- **스타일 DNA 6항목**: 매체·화풍 / 선·질감 / 색감 / 조명 / 구도 / 마감 — 영문·한글 병기
- **기본(규칙 기반) 분석**: API 키 없이 즉시 동작. 화풍 힌트 10종(자동 추정 포함)으로 보정
- **Gemini Vision 정밀 분석**: Google AI Studio에서 받은 본인 키를 브라우저 `localStorage`에 1회 저장해 두면 `gemini-2.5-flash`(없으면 `gemini-2.0-flash`)로 피사체를 배제한 스타일 DNA를 JSON으로 추출
- **결과 2모드**
  1. 레퍼런스 재현 프롬프트
  2. 새 주제 스타일 전이 프롬프트 (+ 네거티브 프롬프트 + 사용 팁)
- **모델별 버전**: Midjourney(`--sref` · `--sw` · `--ar`) / Gemini·Imagen·Flow / Flux
- **영문·한글 토글**, 프롬프트·네거티브·순수 스타일 원클릭 복사, 색상 헥스 클릭 복사
- **내장 프리셋 4종**: 아날로그 35mm 필름 · 매트 디지털 과슈 · 미니멀 잉크·수채 · 로우키 시네마틱 (SVG 예시 이미지 + 스타일 DNA + 추천 새 주제)
- 라이트 기본 + 다크 토글(`localStorage`), Pretendard, 반응형(PC 2단 / 모바일 1단), 모든 버튼·라벨 flex 중앙 정렬

## 사용법

1. 레퍼런스 이미지를 올리거나 예시 프리셋을 선택합니다.
2. (선택) **AI 키 연결** → **[AI 정밀 분석]**
3. **새 주제**를 입력하고 **[② 새 주제 스타일 전이 프롬프트]** → 모델 탭 선택 → **[프롬프트 복사]**
4. Midjourney는 `<REFERENCE_IMAGE_URL>` 자리에 이미지를 올려 받은 링크를 넣고 `--sw`로 스타일 강도를 조절합니다.

## 스타일 DNA 원칙

- 업로드한 이미지의 구체적 피사체(인물·사물·장소)는 프롬프트에 넣지 않습니다.
- AI 정밀 분석은 피사체를 `excluded_subjects`로 분리하고, 새 주제 프롬프트에서 "원본 피사체 제외" 문장으로 명시합니다.
- 원본 재현 모드의 피사체 설명(`subject_summary`)은 재현 프롬프트에서만 사용합니다.

## 개인정보

- API 키는 이 브라우저 `localStorage`(`prs-gemini-key`)에만 저장되며, 사용자 브라우저에서 Google Generative Language API로 직접 전송됩니다. 중간 서버 없음.
- 업로드한 이미지는 브라우저 안에서만 분석되고(AI 분석 시에만 Google API로 전송), 어떤 서버에도 저장되지 않습니다.

## 파일

- `index.html` — 본체 (단일 파일)
- `README.md` — 이 문서
