# Alice in HelloWorld

OS 인터페이스를 차용한 개인 블로그 겸 TRPG 툴킷.

## 개요

일반 블로그 화면(`/`)과 macOS 스타일 데스크탑 환경(`/desktop`)을 함께 제공.
데스크탑에서는 블로그, 터미널, 설정 등이 드래그·리사이즈 가능한 창으로 실행됨.

## 주요 기능

### 블로그
- **AI**: LLM, 프롬프트 엔지니어링, 이미지 생성 관련
- **TRPG**: 시나리오, 캐릭터 시트, 룰북 정리
- **Dev**: 프론트엔드 개발, 프레임워크, 코드 패턴

카테고리 사이드바, 포스트 목록/페이지네이션, Quick Search(`⌘K`), `#tag` 필터 검색 지원.

### 데스크탑 (`/desktop`)
- 상단 메뉴바, Dock(magnification), Mission Control
- 드래그/리사이즈 가능한 창, 최소화/최대화/닫기, 창 위치·크기 저장
- 앱: Finder, AI/TRPG/Dev 블로그, Terminal, Settings, Resume, Calendar, Bookmarks
- 단축키: `⌘K` Quick Search, ``Ctrl+` `` Mission Control (블로그 화면에서는 터미널)
- 다크모드 (light / dark / system)

### TRPG 가짜 사이트 (예정)
시대별/테마별 웹사이트를 재현한 인터랙티브 사이트.
90년대 BBS, 2000년대 포털, 탐정사무소 등. 플레이어가 사이트 간 데이터를 공유하며 퍼즐을 풀거나 단서를 수집하는 용도.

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
│   ├── 📘 page.tsx                # / 블로그 홈
│   ├── 📂 desktop/page.tsx        # /desktop 데스크탑 환경
│   ├── 📂 post/[...id]/page.tsx   # /post/* 포스트 리더
│   └── 📂 api/posts/route.ts      # 포스트 메타데이터 API
│
├── 📂 content/blog/               # MDX 콘텐츠: <domain>/<category>/<slug>.mdx
│   ├── 📂 ai/{img,llm}/
│   ├── 📂 dev/{react,svelte}/
│   └── 📂 trpg/{scenarios,tools}/
│
├── 📂 components/
│   ├── 📂 blog/                   # BlogHome, BlogMenuBar, CategorySidebar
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
│   ├── 📄 app-registry.tsx        # 앱/Dock 정의
│   ├── 📄 tree-utils.ts           # 포스트 트리 생성
│   ├── 📂 stores/                 # desktop-store, settings-store (Zustand)
│   ├── 📂 terminal/               # 터미널 명령어
│   └── 📂 utils/
├── 📂 scripts/generate-post-map.ts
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

# MDX 파일 추가/이동/이름 변경 후
pnpm run generate:posts
```

## 라우팅

```
/                 # 블로그 홈
/desktop          # OS 데스크탑
/post/[...id]     # 포스트 (예: /post/ai/llm/agents-tools-post-1)
/api/posts        # 포스트 메타데이터 JSON
```

## 라이선스

- **Code**: MIT (`LICENSE`)
- **Content** (`content/**`): CC BY-NC-SA 4.0 (`CONTENT-LICENSE`)
- Third-party assets (fonts/icons/sounds) follow their own licenses.

## 연락

이슈 또는 PR 환영.
