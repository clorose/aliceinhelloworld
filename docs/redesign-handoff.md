# 리디자인 인수인계 메모 (2026-12-02 갱신)

새 세션은 이 파일만 읽고 이어간다. 이전 대화는 다시 읽지 않는다.

## 현재 상태
- **C안(매거진형)을 실제 블로그에 적용 완료.** 원본 시안: `design-proposals/final-c-magazine.html`.
  - `/` 매거진 홈, `/category/[[...key]]` 목록(10개씩 `?page=N`), `/post/[...id]` 3단 읽기 화면(카테고리 트리 · 본문 · 목차)
  - 구조와 파일 위치는 `CLAUDE.md`, `docs/architecture.md`, `docs/components.md`에 반영됨
- 브랜치 `redesign`에 커밋됨, **푸시 안 함**. `main`은 그대로.
- 커밋 날짜는 사용자 dotfiles의 `random-commit` 계열 함수(`~/dotfiles/zsh/.aliases/local.zsh`, gitignore됨)로 찍는다. 커밋은 요청이 있을 때만.

## 사용자 요구사항 (계속 유효)
- 블로그는 **가독성**이 가장 중요하다.
- **무한 스크롤 금지**: 페이지 번호 방식.
- 글을 읽는 중에도 목록으로 돌아가지 않고 다른 카테고리, 다른 글, 이전·다음 글로 갈 수 있어야 한다. 카테고리에 글이 100개여도 동작해야 한다.
- 질문으로 결정을 떠넘기지 말 것. 같은 걸 다시 만들지 말 것.
- 넘기기 전에 바뀐 페이지를 `curl`로 요청해 200인지 확인한다(빌드 에러는 lint/tsc로 안 잡힌다). 확인한 범위를 정확히 말한다.
- 사과는 "미안해"로 한다. 자기 설명은 하지 않는다.

## 적용 내용 요약
- 테마: 라이트 / 세피아(기본) / 다크. 세피아 클래스는 `theme-sepia`(`.sepia`는 Tailwind filter 유틸리티와 충돌).
- 본문 글꼴 명조/고딕 전환: `lib/body-font.ts`, `app/layout.tsx`의 `beforeInteractive` 스크립트. 컴포넌트 안 인라인 `<script>`는 React 에러가 난다.
- 글 본문은 서버 렌더링(`lib/post-body.ts`). 목차 id는 `github-slugger`로 rehype-slug와 맞춤.
- 코드 블록: 모든 블록에 헤더 바(제목 또는 언어), 복사 버튼은 바 안.
- 지운 것: 옛 `BlogHome`, `BlogMenuBar`, `CategorySidebar`, `Pagination`, `app/page.tsx`, `app/post/`.

## 확인한 것 / 안 된 것
- 확인함: 360·390·600px 폭(iframe으로 확인)에서 가로 넘침 없음, 사이드바 `<details>` 펼침, 목차 숨김. 좁은 화면 헤더는 검색·글꼴·테마(한 버튼으로 순환)만 남김.
- 확인함: `/desktop` 아이콘·Dock·Finder 목록·글 창.
- 확인 안 됨: 툴팁 호버, 실제 휴대폰 기기.
- 주의: `blog.css`는 레이어 밖 CSS라서 `.blog-*` 클래스와 같은 요소에 붙인 Tailwind `hidden`/`md:hidden`이 먹지 않는다. 감싸는 요소에 붙일 것.

## 커밋 안 된 파일
- `design-proposals/`: 최종 4안과 목록(`index.html`). 사용자 요청으로 보관
- 이 파일
- `.claude/settings.local.json`은 **커밋 금지**
- `app/lab/` 시안 라우트와 데모 글(`content/blog/dev/blog/`)은 2026-12-02에 휴지통으로 옮김

## 미결 항목
- 글 48개 중 39개 Stub에 `draft: true` 붙임. 배포(production)에서는 9개만 보이고, `pnpm dev`에서는 전부 보임.
- `LICENSE`(MIT), `CONTENT-LICENSE`(CC BY-NC-SA 4.0, 글 속 코드 예제는 MIT) 추가함. CC 전문은 링크로 대신함.
- `docs/plan.md`, `docs/refactoring.md`는 지난 작업 기록이라 옛 파일명이 남아 있음(의도적으로 둠).

## 환경 메모
- 사용자가 `pnpm dev`를 3000번으로 켜둠. 그동안 `pnpm build` 금지. 검증은 `pnpm lint`, `pnpm exec tsc --noEmit`(`.next/` 에러 무시), `curl`.
- pnpm만 사용(`npm`, `npx` 금지).
- 셸의 `ls`는 eza 별칭이라 `/bin/ls`, `grep`은 gitignore된 파일을 건너뛰는 래퍼라 필요하면 `command grep`.
