# 고전 해설 서재 1단계 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 서재 화면과 작품 페이지 틀을 갖춘 정적 사이트를 GitHub Pages에 올리고, 검수를 통과한 『죄와 벌』 한 편을 싣는다.

**Architecture:** Astro 정적 사이트. 작품 하나가 `src/content/works/<slug>.yaml` 파일 하나이고, 콘텐츠 컬렉션 스키마(zod)가 빌드 때 형식을 검사한다. 페이지는 서재(`/`)와 작품(`/works/<slug>/`) 두 종류이며, 클라이언트 JS는 생각 고르기 하나뿐이다.

**Tech Stack:** Astro(최신 안정판, 콘텐츠 컬렉션 + `glob` 로더), 순수 CSS, GitHub Actions(`withastro/action`) + GitHub Pages. Node 24.

**Spec:** `docs/superpowers/specs/2026-12-04-classics-design.md`. 겉모습의 기준은 승인된 시안 `.superpowers/brainstorm/1644-1796311317/content/look-v1.html`.

## Global Constraints

- 작업 폴더는 `E:\Claude_Cowork&Code\Apps+\classics`(독립 git 저장소). 경로에 `&`와 `+`가 있으니 셸에서 반드시 따옴표로 감싼다.
- Astro의 설정·API는 기억에 기대지 말고 공식 문서(Context7 또는 docs.astro.build)로 확인한 뒤 쓴다.
- 사이트는 `https://irun20000-eng.github.io/classics/`에 올라간다. `astro.config`에 `site: 'https://irun20000-eng.github.io'`, `base: '/classics'`. **모든 내부 링크와 자산 경로는 `import.meta.env.BASE_URL`을 거친다.**
- 사용자에게 보이는 글은 모두 한국어.
- 공통 색: 잉크 `#1B2230`, 종이 `#EEF0EC`, 밝은 낱장 `#FAFBF8`, 선 `#C3C8C2`, 조용한 글자 `#586070`. 작품의 색은 콘텐츠 파일에서 온다. 형광색 금지.
- 글꼴: 제목·본문 Hahmlet(400/500/700/800), 작은 안내 글 IBM Plex Sans KR(400/500/600). Google Fonts.
- 쓰지 않는 것: 영문 대문자 꼬리표, 가운뎃점으로 이은 메타 정보, 화살표 붙은 링크, 똑같은 둥근 카드 나열.
- Aftermath 브랜드는 워드마크만. 원본 `G:\내 드라이브\Claude_Project\Design.md\Aftermath Word Mark\aftermath-wordmark-primary-ink-transparent@1x.png`를 `src/assets/aftermath-wordmark.png`로 복사한다.
- 누르는 요소는 높이 48px 이상, 키보드 조작 가능, 초점 표시가 보인다. `prefers-reduced-motion`을 지킨다.
- `.superpowers/`, `.playwright-mcp/`, `node_modules/`, `dist/`, `.astro/`는 `.gitignore`에 넣는다.
- 커밋 메시지 끝에는 세션이 지정한 Co-Authored-By / Claude-Session 줄을 붙인다.
- 쓰기와 검수는 서로 다른 에이전트가 한다. 쓴 쪽이 스스로 통과시키지 않는다.

## Review Focus

1. **`base` 경로**: 로컬(`/`)에서는 되는데 Pages(`/classics/`)에서 링크·워드마크·글꼴이 깨진다. → Task 2에서 `npm run build` 뒤 `dist`의 HTML에 `href="/works`나 `src="/_astro`처럼 base 없는 절대 경로가 없는지 grep으로 확인.
2. **선택 구역이 없는 작품**: 인물 무리가 없거나 세 번째 읽기가 없는 작품에서 빈 제목·빈 버튼이 남는다. → Task 2의 fixture 작품 둘 중 하나는 `cast`와 `third`를 뺀다.
3. **작품이 `draft`뿐이거나 한 편뿐인 서재**: 서재가 빈 화면이 되거나 깨진다. → Task 2에서 published 0편일 때 안내 문구가 나오는지 확인.
4. **좁은 화면(360px)**: 긴 물음 제목이나 긴 인물 이름이 화면 밖으로 넘친다. → Task 2에서 360px 폭 스크린샷으로 가로 스크롤이 없는지 확인.
5. **저장소 접근이 막힌 브라우저**: localStorage를 못 쓰는 환경(사생활 보호 모드 등)에서 생각 고르기를 누르면 오류로 버튼이 먹통이 된다. → Task 2에서 저장 실패 시에도 버튼 상태는 바뀌게 try/catch.
6. **지어낸 인용·출처**: 따옴표 안의 문장이나 "누구의 읽기"가 실제와 다르다. → Task 5의 사실 검수가 문장 단위로 대조.

---

### Task 1: 저장소 뼈대와 콘텐츠 스키마

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`
- Create: `src/content.config.ts`
- Create: `src/content/works/_fixture-full.yaml`, `src/content/works/_fixture-min.yaml`
- Create: `src/assets/aftermath-wordmark.png`(복사)
- Create: `src/pages/index.astro`(임시 한 줄짜리)

**Interfaces:**
- Produces: 컬렉션 이름 `works`. 항목의 `id`는 파일 이름(확장자 제외)이며 URL의 slug다. 스키마:

```ts
{
  title: string, originalTitle?: string, author: string, year: number, country: string,
  kind: 'novel' | 'play' | 'poem' | 'essay' | 'film',
  gist: string,                                   // 첫 화면의 한두 문장
  color: { field: string, text: string, reason: string }, // 면 색, 종이 위 글자용 색(둘 다 #RRGGBB), 색의 이유
  status: 'draft' | 'published',
  addedOn: date,                                  // 서재 정렬용
  cast?: { heading: string, lede?: string, groups: { name: string, people: { name: string, note: string }[] }[] },
  plot: { stage: string, text: string }[],        // 1개 이상
  questions: {                                    // 3~8개
    id: string,                                   // 영문 소문자·숫자·하이픈, 작품 안에서 유일
    ask: string, pairing: string, setup: string,
    scenes: { name: string, where: string, text: string }[],   // 1~4개
    views: [View, View],                          // 정확히 2개
    third?: { title: string, body: string, choice: string }    // choice = 버튼 글
  }[],
  context: { heading: string, body: string }[],   // 시대와 작가
  takeaways: { title: string, body: string }[],
  sources: { label: string, note?: string }[]     // published면 1개 이상
}
// View = { name: string, whose: string, body: string, weakness: string }
```

- 긴 글 필드(`setup`, `body`, `text`, `reason`)는 일반 문자열이며 빈 줄로 문단을 나눈다. HTML·Markdown 문법은 쓰지 않는다.
- 파일 이름이 `_`로 시작하는 항목은 fixture다. 사이트에는 `import.meta.env.DEV`일 때만 나온다.

- [ ] **Step 1:** Astro 공식 문서에서 현재 버전의 프로젝트 생성법, 콘텐츠 컬렉션(`content.config.ts`, `glob` 로더, YAML 데이터 항목), GitHub Pages 배포 안내를 확인한다.
- [ ] **Step 2:** `git init -b main` 후 Astro 최소 프로젝트를 만든다(템플릿의 예시 페이지·스타일은 지운다). `astro.config.mjs`에 `site`, `base`를 Global Constraints대로 넣는다.
- [ ] **Step 3:** `src/content.config.ts`에 위 스키마를 쓴다. 추가 검사: `color.field`/`color.text`는 `/^#[0-9A-Fa-f]{6}$/`, `questions[].id`는 `/^[a-z0-9-]+$/`이고 중복 없음, `status === 'published'`이면 `sources.length >= 1`.
- [ ] **Step 4:** fixture 둘을 만든다. `_fixture-full.yaml`은 모든 선택 필드를 채우고 물음 3개, `_fixture-min.yaml`은 `cast`와 `third` 없이 물음 3개. 내용은 가짜임이 분명한 한국어("가짜 작품 하나")로.
- [ ] **Step 5:** 스키마가 실제로 막는지 확인한다. fixture의 `views`를 1개로 줄이고 `npm run build` → 실패하고 오류에 파일과 필드가 나와야 한다. 되돌리고 `npm run build` → 성공.
- [ ] **Step 6:** 워드마크를 복사하고 커밋: `chore: Astro 뼈대와 작품 스키마`.

### Task 2: 서재 화면과 작품 페이지

**Files:**
- Create: `src/layouts/Base.astro`, `src/styles/global.css`
- Create: `src/pages/index.astro`(교체), `src/pages/works/[slug].astro`
- Create: `src/components/` 아래 `TopBar.astro`, `WorkHero.astro`, `Cast.astro`, `Plot.astro`, `AskIndex.astro`, `Ask.astro`, `Stance.astro`, `Prose.astro`
- Create: `src/lib/works.ts`

**Interfaces:**
- Consumes: Task 1의 `works` 컬렉션과 스키마.
- Produces:
  - `src/lib/works.ts`: `getVisibleWorks(): Promise<CollectionEntry<'works'>[]>` — `published`만, 단 DEV에서는 `_fixture-*`와 `draft`도 포함. `addedOn` 최신순.
  - `Prose.astro`: props `{ text: string }`, 빈 줄 기준으로 `<p>`를 만든다.
  - 생각 고르기의 저장 키: `classics:stance:<slug>:<questionId>`, 값은 `'view-0' | 'view-1' | 'third'`.

**작품 페이지의 구역 순서와 마크업은 시안 `look-v1.html`을 그대로 옮긴다**(클래스 이름과 CSS 포함, 색은 CSS 변수로). 시안과 달라지는 점만 적는다.

- 위쪽 띠: 왼편에 워드마크 이미지(`alt="Aftermath 서재로"`, 높이 약 18px, 서재 링크), 오른편에 "물음 N개 보기". 페이지 맨 아래에도 워드마크.
- `--wall`, `--wall-deep`은 작품의 `color.field`, `color.text`를 `<body style>`로 주입한다.
- 물음 본문은 물음 수만큼 반복한다. 배경은 낱장색과 종이색을 번갈아 쓴다.
- 생각 고르기 버튼 글: 두 견해의 `name`과 `third.choice`(있을 때만). 고르면 그 아래에 "기록했습니다. 생각이 바뀌면 언제든 다시 고르세요."가 `aria-live="polite"`로 나온다. 페이지를 다시 열면 고른 상태가 복원된다.
- 다음 버튼: 다음 물음의 `ask`가 큰 글, 작은 글은 "다음 물음 읽기". 마지막 물음에서는 큰 글 "시대와 작가", 작은 글 "이런 물음이 나온 배경 읽기".
- 물음 목록에서 `aria-current` 강조는 쓰지 않는다(시안의 첫 줄 강조는 예시였다).
- 물음 본문 뒤에 구역 셋: "이런 물음이 나온 시대와 작가"(`context`), "얻어갈 것"(`takeaways`), "이 페이지가 기댄 자료"(`sources`). 시안의 `.wrap > section` + `h2` 양식을 따르고, `takeaways`는 제목 + 문단의 단순한 목록.
- 시안 끝의 "시안 메모" 띠는 옮기지 않는다.

**서재 화면**(`/`): 큰 제목 "서재"와 한 줄 설명("읽지 않고도 이야기할 수 있게, 고전을 물음으로 풉니다."), 그 아래 작품 목록. 작품 한 줄은 그 작품의 `color.field`로 채운 가로 띠이고 제목(Hahmlet 800, 큰 글자), 작가와 연도, `gist`, "물음 N개"가 들어간다. 띠 전체가 링크다. 작품이 없으면 "아직 꽂힌 책이 없습니다."를 보여 준다.

- [ ] **Step 1:** `global.css`에 시안의 CSS를 옮기고 `Base.astro`(글꼴 링크, `lang="ko"`, viewport, `<title>`)를 만든다.
- [ ] **Step 2:** `works.ts`와 컴포넌트들을 만들고 `[slug].astro`에서 조립한다(`getStaticPaths`는 `getVisibleWorks()` 사용).
- [ ] **Step 3:** `Stance.astro`에 인라인 스크립트로 고르기·저장·복원을 구현한다. localStorage 접근은 try/catch로 감싸고, 실패해도 버튼의 `aria-pressed`는 바뀐다.
- [ ] **Step 4:** 서재 화면을 만든다.
- [ ] **Step 5:** `npm run dev`로 띄우고 브라우저 도구로 확인한다: (a) 1280px과 360px에서 `_fixture-full`, `_fixture-min`, 서재 화면 전체 스크린샷, 가로 스크롤 없음. (b) `_fixture-min`에 빈 인물 구역·빈 세 번째 버튼이 없음. (c) 생각 고르기를 누르고 새로 고침해도 유지됨. (d) Tab만으로 줄거리 펼치기, 고르기, 다음 버튼에 닿고 초점이 보임. (e) 시안과 나란히 놓고 첫 화면·두 견해·고르기의 모습이 같음.
- [ ] **Step 6:** `npm run build` 후 `dist`에서 base 없는 절대 경로를 찾는다: `grep -rEn '(href|src)="/(?!classics/)' dist --include=*.html`(PCRE가 안 되면 동등한 방법) → 결과 없음. 빌드 결과에 fixture 페이지가 없고(`dist/works/_fixture-full` 부재) 서재에 "아직 꽂힌 책이 없습니다."가 나오는지 확인.
- [ ] **Step 7:** 커밋: `feat: 서재 화면과 작품 페이지`.

### Task 3: 글쓰기·검수 기준 문서

**Files:**
- Create: `CLAUDE.md`, `docs/writing-guide.md`, `docs/review-checklist.md`, `LESSONS.md`, `docs/queue.md`, `README.md`

**Interfaces:**
- Consumes: Task 1의 스키마(필드 이름을 그대로 쓴다).
- Produces: Task 5가 따르는 기준. `review-checklist.md`의 항목에는 번호(`F1`…, `B1`…, `R1`…)를 붙여 검수 보고가 번호로 가리킬 수 있게 한다.

- [ ] **Step 1:** `docs/writing-guide.md`. 스펙 1·6·7·8절을 바탕으로: 읽는 이(작품을 안 읽은 사람), 구역별로 무엇을 쓰고 얼마나 쓰는지(필드 이름과 함께), 물음을 고르는 법(줄거리를 아는 것만으로 답이 안 나오고, 실제로 견해가 갈리는 것), 견해를 고르는 법(실제로 존재하는 읽기, 양쪽 다 가장 강한 형태로), 인용 규칙(풀어 쓴 요지가 기본, 직접 인용은 짧게 부·장 표기, 특정 번역본 문장 금지), 출처 기준(스펙 11절), 말투(읽는 이에게 말하듯 쉬운 말, 본문은 "~습니다/~어요", 견해 본문은 "~다"), 색 고르는 법(작품 안에서 길어 온 색, 이유를 적는다, 형광색 금지, `color.text`는 종이색 `#EEF0EC` 위에서 대비 4.5:1 이상, 잉크색 `#1B2230`은 `color.field` 위에서 4.5:1 이상).
- [ ] **Step 2:** `docs/review-checklist.md`. 세 묶음: 사실(F: 줄거리 사건·순서, 인용, "누구의 읽기" 출처, 연도·인명·생애), 균형(B: 두 견해의 강도, 양쪽 약점, 허수아비 없음), 읽힘(R: 안 읽은 사람이 스펙 1절의 네 가지를 말할 수 있는가, 모르는 낱말이 설명 없이 나오지 않는가, 결말을 숨기지 않았는가). 통과 기준: F 전부 통과, B·R에 막음 없음.
- [ ] **Step 3:** `LESSONS.md`(양식: 날짜, 결함, 원인, 고친 방법, 예방 규칙. 맨 위에 "예방 규칙 모음" 구역), `docs/queue.md`(대기 목록 양식과 "다음 작품을 쓰는 순서": 스펙 8절의 6단계), `CLAUDE.md`(이 저장소가 무엇인지 세 줄, 명령어, 작품 추가 절차 요약과 위 문서 링크, "쓴 쪽이 스스로 통과시키지 않는다", 가지에서 쓰고 PR로 올린다), `README.md`(사이트 주소와 한 문단 소개).
- [ ] **Step 4:** 커밋: `docs: 글쓰기 안내와 검수 기준`.

### Task 4: GitHub 저장소와 배포

**Files:**
- Create: `.github/workflows/deploy.yml`

**Interfaces:**
- Produces: 공개 저장소 `irun20000-eng/classics`, 사이트 `https://irun20000-eng.github.io/classics/`. `main`에 push하면 빌드·배포. PR에서는 빌드만 돌아 스키마를 검사한다.

- [ ] **Step 1:** Astro 공식 GitHub Pages 안내대로 `deploy.yml`을 쓴다(`withastro/action` + `actions/deploy-pages`, 현재 권장 버전). `pull_request`에서는 build job만 돌게 한다.
- [ ] **Step 2:** push 전에 저장소에 올라갈 파일을 훑어 개인 정보·비밀값·`.superpowers/`가 없는지 확인한다(`git ls-files`).
- [ ] **Step 3:** `gh repo create classics --public --source . --push`. Pages 소스를 GitHub Actions로 설정한다(`gh api repos/irun20000-eng/classics/pages -X POST -f build_type=workflow`, 이미 있으면 PUT).
- [ ] **Step 4:** `gh run watch`로 배포 성공을 확인하고, 사이트 주소를 열어 서재 화면(빈 서재 문구)과 워드마크·글꼴이 뜨는지 본다.

### Task 5: 『죄와 벌』 한 편

**Files:**
- Create: `src/content/works/crime-and-punishment.yaml`
- Create: `docs/research/crime-and-punishment.md`(조사 노트와 출처)
- Modify: `LESSONS.md`

**Interfaces:**
- Consumes: Task 1의 스키마, Task 3의 문서. 색은 시안대로 `field: '#C8A22C'`, `text: '#7B6110'`.

- [ ] **Step 1 (조사, 독립 에이전트):** `LESSONS.md`의 예방 규칙을 읽는다. 원작의 구성(6부 + 에필로그의 주요 사건과 부·장 위치), 주요 비평과 맞서는 읽기들(누가 어디서 폈는지), 작가의 생애와 1860년대 러시아의 배경을 조사해 `docs/research/crime-and-punishment.md`에 출처와 함께 적는다. 시안의 내용(피사레프의 읽기, 편집자에게 보낸 편지, 장면 위치, 소설 속 누런색)도 맞는지 확인한다.
- [ ] **Step 2 (물음 목록):** 조사를 바탕으로 물음 6개 안팎과 각 물음의 맞서는 두 견해를 한 줄씩 정한다. 시안의 여섯이 출발점이고, 다섯째 물음은 두 견해의 짝을 새로 짠다. **목록을 사용자에게 보여 주고 확인받은 뒤 다음 단계로 간다.**
- [ ] **Step 3 (초안):** `docs/writing-guide.md`대로 `status: draft`로 전체를 쓴다. `npm run build` 통과.
- [ ] **Step 4 (검수, 쓴 쪽과 다른 에이전트 둘):** 사실 검수자는 조사 노트와 원문에 대조해 F 항목을 문장 단위로 본다. 균형·읽힘 검수자는 작품을 안 읽은 사람의 눈으로 B·R 항목을 본다. 둘 다 체크리스트 번호로 막음/권장을 보고한다.
- [ ] **Step 5 (고치기):** 막음을 모두 고치고, 결함마다 `LESSONS.md`에 {결함, 원인, 고친 방법, 예방 규칙}을 적는다. 막음이 있었다면 Step 4를 다시 돌린다. 통과할 때까지 되풀이.
- [ ] **Step 6 (게재):** `status: published`, 가지에서 PR을 올려 빌드 통과 후 합친다. 배포된 페이지를 1280px과 360px에서 열어 끝까지 확인한다.
- [ ] **Step 7:** 사용자에게 사이트 주소와 함께 보고한다: 실린 것, 검수에서 고친 것, 확인하지 못한 것.
