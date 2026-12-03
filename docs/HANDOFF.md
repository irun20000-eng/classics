# 이어서 작업하기

마지막 갱신: 2026-12-04 (1일차 종료 시점)

## 이 프로젝트가 무엇인지

고전·명작을 읽지 않고도 이야기할 수 있게, 작품마다 물음과 맞서는 견해로 풀어 주는 개인용 정적 사이트. 첫 작품은 『죄와 벌』.

- 설계: `docs/superpowers/specs/2026-12-04-classics-design.md` (사용자 승인 완료)
- 구현 계획: `docs/superpowers/plans/2026-12-04-classics-phase1.md` (Task 1~5)
- 승인된 화면 시안: `.superpowers/brainstorm/1644-1796311317/content/look-v1.html` (git에는 없음, 이 PC에만 있음)
- 진행 장부: `.superpowers/sdd/2026-12-04-classics-phase1/progress.md` (git에는 없음)

## 사용자가 정한 것

- 내용은 엄선해서 미리 쓰고 검증한 뒤 싣는다(즉석 AI 생성 아님).
- 작품 페이지는 "물음이 중심" + 작은 인물 무리. 결말까지 다 푼다.
- 생각 고르기를 넣는다. Aftermath 브랜드는 워드마크만 쓴다.
- 저장소는 공개, GitHub Pages로 배포한다. 저장소 이름은 일단 `classics`.
- 자동 루틴은 형식이 굳은 뒤 2단계. 루틴은 PR까지만 올린다.

## 어디까지 했나

| Task | 내용 | 상태 |
|---|---|---|
| 1 | Astro 뼈대와 작품 스키마 | **완료**, 독립 검토 통과 (커밋 `74c84cf`) |
| 2 | 서재 화면과 작품 페이지 | 구현 에이전트가 작업 중이던 상태에서 세션 종료 |
| 3 | 글쓰기·검수 기준 문서 | 작성 에이전트가 작업 중이던 상태에서 세션 종료 |
| 4 | GitHub 저장소와 배포 | 시작 전 |
| 5 | 『죄와 벌』 한 편 | Step 1(조사)만 에이전트가 진행 중이던 상태 |

Task 2·3과 조사는 **끝났는지 확인되지 않았다.** 아래 순서로 확인한다.

## 내일 시작할 때

1. 이 폴더에서 `git status --short --branch`와 `git log --oneline`을 본다.
2. 세 작업이 어디까지 갔는지 확인한다.
   - Task 2: `feat: 서재 화면과 작품 페이지` 커밋과 `.superpowers/sdd/2026-12-04-classics-phase1/task-2-report.md`가 있는가.
   - Task 3: `docs: 글쓰기 안내와 검수 기준` 커밋과 `task-3-report.md`가 있는가. 파일: `CLAUDE.md`, `README.md`, `LESSONS.md`, `docs/writing-guide.md`, `docs/review-checklist.md`, `docs/queue.md`.
   - 조사: `docs/research/crime-and-punishment.md`가 있고 8개 구역(구성과 사건 … 출처 목록)이 다 채워졌는가. 이 파일은 조사 에이전트가 커밋하지 않으므로 직접 커밋한다.
3. 커밋과 보고서가 다 있는 작업은 독립 검토를 돌린다(쓴 쪽이 스스로 통과시키지 않는다). 중간에 끊긴 작업은 커밋되지 않은 변경을 살펴본 뒤, 쓸 만하면 이어서 마무리하고 아니면 `task-N-brief.md`로 다시 맡긴다.
4. 그다음 계획 순서대로: Task 4(저장소 생성과 배포) → Task 5.

## 사용자에게 물어야 하는 것

- **Task 5 Step 2**: 조사가 끝나면 『죄와 벌』의 최종 물음 목록(6개 안팎)과 물음마다 맞서는 두 견해를 한 줄씩 보여 주고 확인받은 뒤 본문을 쓴다. 시안의 다섯째 물음(스비드리가일로프)은 두 견해의 짝을 새로 짜야 한다.
- 앱 이름은 아직 정하지 않았다.

## 알아 둘 것

- 폴더 경로에 `&`가 있어서 npm의 `astro` 실행 파일이 깨진다. 그래서 `package.json`의 스크립트가 `node ./node_modules/astro/bin/astro.mjs`를 직접 부른다. 고치지 말 것. `npm run dev`, `npm run build`는 정상 동작한다.
- Astro는 7이다. `z`는 `astro/zod`에서 가져온다.
- YAML의 긴 글은 반드시 블록 스칼라(`|`)로 쓴다. 따옴표 없는 글에 `: `가 있으면 파싱이 실패한다.
- 파일 이름이 `_`로 시작하는 작품은 시험용이며 개발 모드에서만 보여야 한다.
- 공개 저장소이므로 개인 정보, 비밀값, `.omc/`, `.superpowers/`는 올리지 않는다(`.gitignore`에 있음).
- 시안의 『죄와 벌』 글은 검증 전이다. 조사 노트와 대조해 다시 쓴다.
- 아직 원격 저장소가 없다. push는 Task 4에서 처음 한다.
