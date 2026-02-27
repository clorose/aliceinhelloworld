# Alice in HelloWorld

AI 워크플로우부터 TRPG까지, 그때그때 남긴 기록을 모아 둔 개인 블로그.

## 개요

일반 블로그 화면(`/`)과 macOS 스타일 데스크탑 환경(`/desktop`)을 함께 제공.
데스크탑에서는 블로그, 터미널, 설정 등이 드래그·리사이즈 가능한 창으로 실행됨.

## 주요 기능

### 블로그
- **AI**: LLM, 프롬프트 엔지니어링, 이미지 생성 관련
- **TRPG**: 시나리오, 캐릭터 시트, 룰북 정리
- **Dev**: 프론트엔드 개발, 프레임워크, 코드 패턴

- 매거진형 홈(대표 글 · 최근 글 · 분야별 서가)
- 글 읽기: 왼쪽 카테고리 · 가운데 본문 · 오른쪽 목차 3단, 같은 카테고리 글 목록과 이전/다음 글(`←` `→`)
- 카테고리별 목록과 페이지 번호
- Quick Search(`⌘K`), `#tag` 필터 검색
- 테마 라이트 / 세피아(기본) / 다크, 본문 글꼴 고딕/명조 전환
- RSS 피드(`/rss.xml`), 사이트맵. 배포 주소는 `NEXT_PUBLIC_SITE_URL`로 지정 (Vercel은 자동)

### 데스크탑 (`/desktop`)
- 상단 메뉴바, Dock(magnification), Mission Control
- 드래그/리사이즈 가능한 창, 최소화/최대화/닫기, 창 위치·크기 저장
- 앱: Finder, AI/TRPG/Dev 블로그, Terminal, Settings, Resume, Calendar, Bookmarks
- 단축키: `⌘K` Quick Search, ``Ctrl+` `` Mission Control (블로그 화면에서는 터미널)
- 테마 (light / sepia / dark / system)

## 기술 스택

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4 + CVA
- **UI Primitives**: Radix UI (Popover)
- **State**: Zustand (persist)
- **Theme**: next-themes
- **Animation**: Framer Motion
- **Content**: MDX (`@next/mdx`, rehype-pretty-code/shiki)
- **Search**: Fuse.js
- **Toast**: sonner

## 폴더 구조

<details>
<summary>📁 상세 트리 구조</summary>

```zsh
📦 aliceinhelloworld/
├── 📂 app/
│   ├── 📘 layout.tsx              # 루트 레이아웃 (폰트, ThemeProvider)
│   ├── 📘 not-found.tsx           # 404
│   ├── 📂 (blog)/                 # 블로그 화면 (layout, blog.css)
│   │   ├── 📘 page.tsx            # / 홈
│   │   ├── 📂 category/[[...key]]/ # /category/* 카테고리 목록
│   │   └── 📂 post/[...id]/       # /post/* 글 읽기 (서버 렌더링)
│   ├── 📂 desktop/page.tsx        # /desktop 데스크탑 환경
│   └── 📂 api/posts/route.ts      # 포스트 메타데이터 API
│
├── 📂 content/blog/               # MDX 콘텐츠: <domain>/<category>/<slug>.mdx
│   ├── 📂 ai/{img,llm}/
│   ├── 📂 dev/{react,svelte}/
│   └── 📂 trpg/{scenarios,tools}/
│
├── 📂 components/
│   ├── 📂 blog/                   # BlogShell, BlogHeader, BlogSidebar, PostToc, PageNav 등
│   ├── 📂 desktop/                # Desktop, Window, MenuBar, Dock, MissionControl
│   ├── 📂 finder/                 # FinderApp, PostList, PostReader, Sidebar
│   ├── 📂 settings/               # SettingsApp + 섹션별 *Settings
│   ├── 📂 terminal/ calendar/ bookmarks/ resume/ quick-search/ modals/
│   ├── 📂 providers/              # ThemeProvider (+ Toaster)
│   ├── 📂 ui/                     # Button, Card, Badge, Input, Dropdown 등
│   └── ⚛️ mdx-components.tsx      # MDX 렌더링 컴포넌트
│
├── 📂 hooks/                      # useGlobalShortcuts, usePostSearch, useTreeNavigation 등
├── 📂 lib/
│   ├── 📄 posts.ts                # 메타데이터 파이프라인 (gray-matter + zod)
│   ├── 📄 post-map.ts             # 자동 생성 — 직접 수정 금지
│   ├── 📄 blog-nav.ts             # 분야 → 카테고리 → 글 모델, 이전/다음 글
│   ├── 📄 post-body.ts            # MDX 서버 렌더링 + 목차 추출
│   ├── 📄 app-registry.tsx        # 앱/Dock 정의
│   ├── 📄 tree-utils.ts           # 포스트 트리 생성
│   ├── 📂 stores/                 # desktop-store, settings-store (Zustand)
│   ├── 📂 terminal/               # 터미널 명령어
│   └── 📂 utils/
├── 📂 scripts/generate-post-map.ts
├── 📂 e2e/                        # Playwright 테스트
├── 📂 docs/                       # 설계/계획 문서
└── ⚙️ mdx-components.tsx          # @next/mdx 진입점 (필수)
```

</details>

## 설치 및 실행

```bash
pnpm install       # 의존성 설치
pnpm dev           # 개발 서버 (post map 자동 생성)
pnpm build         # 빌드
pnpm start         # 프로덕션 실행
pnpm test:e2e      # Playwright 점검 (dev 서버 켜둔 채로)

# MDX 파일 추가/이동/이름 변경 후
pnpm run generate:posts
```

## 라우팅

```
/                       # 블로그 홈
/category/[[...key]]    # 카테고리 목록 (예: /category/ai/llm?page=2)
/post/[...id]           # 글 (예: /post/ai/llm/agents-tools-post-1)
/desktop                # OS 데스크탑
/api/posts              # 포스트 메타데이터 JSON
/rss.xml                # RSS 피드 (최근 20개)
/sitemap.xml            # 사이트맵
```

## 라이선스

- **Code**: MIT (`LICENSE`)
- **Content** (`content/**`): CC BY-NC-SA 4.0 (`CONTENT-LICENSE`)
  - 글 속 코드 예제는 MIT로도 쓸 수 있음
- Third-party assets (fonts/icons/sounds) follow their own licenses.

## 연락

이슈 또는 PR 환영.
