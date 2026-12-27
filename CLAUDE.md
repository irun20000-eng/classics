# CLAUDE.md

고전·명작을 읽지 않은 사람이 그 작품을 이야기할 수 있게 해 주는 한국어 정적 사이트입니다.
작품 한 편이 한 페이지이고, 줄거리보다 해설(`commentary`)과, 그 작품이 던지는 물음에 대한 맞서는 두 견해와 그 밖의 가능한 답(`answers`)이 본문입니다.
Astro로 빌드해 GitHub Pages(https://irun20000-eng.github.io/classics/)에 올립니다. 설계: `docs/superpowers/specs/2026-12-04-classics-design.md`.

## 명령어

- `npm run dev`: 개발 서버. `_`로 시작하는 견본 작품과 `draft` 작품도 보인다.
- `npm run build`: 빌드. 모든 작품 파일을 스키마(`src/content.config.ts`)로 검사하고, 형식이 틀린 파일이 하나라도 있으면 실패한다.
- `package.json`의 스크립트가 `astro` 대신 `node ./node_modules/astro/bin/astro.mjs`를 부르는 것은 일부러다. 폴더 경로의 `&`가 npm의 `.cmd` 실행 파일을 깨뜨린다. 고치지 않는다.

## 작품 추가

먼저 읽는다: `LESSONS.md`(예방 규칙) → `docs/writing-guide.md`(쓰는 법) → `docs/review-checklist.md`(검수 기준). 대기 목록과 작업 순서는 `docs/queue.md`.

1. 조사 노트 `docs/research/<slug>.md`를 출처와 함께 먼저 쓴다.
2. `src/content/works/<slug>.yaml`을 `status: draft`로 쓴다. 파일 이름 = 작품 id = 주소(영문 소문자와 하이픈).
3. 서로 다른 독립 에이전트 둘이 검수한다: 사실(F), 균형·읽힘(B, R). **쓴 쪽이 스스로 통과시키지 않는다.**
4. 막음을 고치고 `LESSONS.md`에 기록한다. 통과할 때까지 되풀이한 뒤 `published`.
5. 가지(`work/<slug>`)에서 쓰고 PR로 올린다. 빌드가 통과해야 합친다. `main`에 합치면 자동 배포된다.

조사와 사실 검수에서 웹 페이지를 읽을 때: 이 PC에서는 ego-browser를 쓰고(라이브러리 문서는 Context7), 클라우드 루틴에서는 내장 웹 검색·읽기를 쓴다. Firecrawl은 크레딧 한도가 있어 다른 길이 막혔을 때만 쓴다.

## 공개 저장소

이 저장소는 공개다. 개인 정보, 비밀값(토큰·키), 저작권이 살아 있는 번역본의 긴 대목은 커밋하지 않는다.
