# Component Guide - Alice in HelloWorld

> **용어 사전**: [glossary.md](./glossary.md)에서 컴포넌트 용어 확인

---

## Desktop Components

### Desktop (`components/desktop/Desktop.tsx`)

메인 데스크톱 컨테이너 (`/desktop` 라우트). 모든 Window, AppIcon, Dock을 관리.

**Props**:
```typescript
interface DesktopProps {
  posts: BlogPost[];
}
```

**Features**:
- Zustand store에서 windows 배열 읽기
- Window 렌더링 (열려 있고 최소화되지 않은 창만, showDesktop/MissionControl 중에는 숨김)
- `createAppRegistry(posts, openReader)`로 앱 레지스트리 생성 → AppIcon/Dock에 사용
- AppIcon 배치 (`DEFAULT_DOCK_ORDER`에서 finder/terminal 제외 + `/`로 가는 "Blog" 링크)
- MenuBar, MissionControl, Dock, QuickSearch 렌더링
- `useGlobalShortcuts`: Cmd/Ctrl+K → QuickSearch, Ctrl+` → MissionControl
- `useHashNavigation`: `#post-<id>` 해시로 포스트 Window 열기

**Example**:
```tsx
// app/desktop/page.tsx
export default async function DesktopPage() {
  const posts = await getAllPosts();
  return <main><Desktop posts={posts} /></main>;
}
```

---

### Window (`components/desktop/Window.tsx`)

드래그/리사이즈 가능한 개별 창.

**Props**:
```typescript
interface WindowProps {
  window: DesktopWindow;  // desktop-store의 창 상태 (id, title, icon, content, position, size ...)
  constraintsRef?: React.RefObject<HTMLDivElement | null>;  // 드래그 범위
}
```

`React.memo`로 감싸서 export.

**Features**:
- framer-motion drag & dragControls (Title Bar에서 드래그 시작)
- Resize handle (bottom-right corner, 최소 400×300)
- Traffic light buttons (close, minimize, maximize)
- z-index auto-increment on focus
- Position/size persistence (desktop-store `windowStates` → LocalStorage)

**Usage** (Window는 직접 렌더링하지 않고 store에 등록):
```typescript
openWindow({
  id: `post-${post.id}`,
  title: post.slug,
  icon: <Bot className="w-8 h-8 text-zinc-500" />,
  content: <PostReader post={post} posts={posts} onTagClick={() => {}} onNavigatePost={openReader} />,
});
```

---

### MenuBar (`components/desktop/MenuBar.tsx`)

화면 최상단 메뉴바 (macOS 스타일, 높이 32px). `/desktop`에서 사용.

**Props**:
```typescript
interface MenuBarProps {
  onTerminalClick?: () => void;
  onSearchClick?: () => void;
  isTerminalOpen?: boolean;
}
```

**Features**:
- 좌측: AliceOS 로고, Mission Control / Dock 토글 / Quick Search / Terminal 버튼
- 우측: Wifi·Battery 아이콘, Clock (마운트 후 렌더링, hydration 대응), Dark mode toggle (`next-themes` `useTheme`), Show Desktop 토글

블로그 페이지(`/`, `/category/...`, `/post/...`)는 별도의 `BlogHeader`를 사용 (아래 Blog Components 참고).

---

### AppIcon (`components/desktop/AppIcon.tsx`)

데스크톱에 배치된 앱 아이콘.

**Props**:
```typescript
interface AppIconProps {
  title: string;
  icon: React.ReactNode;
  onClick: () => void;
}
```

**Features**:
- 클릭(single click)으로 앱 열기
- Hover/tap scale 애니메이션 (framer-motion)
- Desktop에서 2열 grid로 배치

**Example**:
```tsx
<AppIcon
  title={app.title}
  icon={app.icon}
  onClick={() => openWindow({ id: app.id, title: app.title, icon: app.icon, content: app.content })}
/>
```

---

### MissionControl (`components/desktop/MissionControl.tsx`)

모든 열린 Window 썸네일 뷰 (Ctrl+` 또는 MenuBar 버튼으로 토글).

**Props**: 없음 (desktop-store의 `missionControlOpen`, `windows` 사용)

**Features**:
- Window 카드 그리드 (타이틀 + 아이콘)
- 클릭으로 Window 활성화 (`bringToFront`) 후 닫힘
- 배경 클릭 또는 X 버튼으로 닫기
- 열린 창이 없으면 "No open windows" 표시

---

### Dock (`components/desktop/Dock.tsx`)

화면 하단 Dock (macOS 스타일 magnification).

**Props**:
```typescript
interface DockProps {
  appRegistry: Record<AppId, DockApp>;
}
```

**Features**:
- `DEFAULT_DOCK_ORDER` 순서로 앱 아이콘 표시
- 아이콘 클릭: 미실행 → 열기 / 최소화 → 복원 / 활성 → 최소화 / 비활성 → 앞으로
- 실행 중 표시 점 (최소화 시 주황색)
- `dockOpen` (desktop-store)으로 표시/숨김, spring 애니메이션
- 마우스 X 좌표를 `MotionValue`로 추적 (re-render 없음)

---

### DockIcon (`components/desktop/DockIcon.tsx`)

Dock 개별 아이콘 (`forwardRef`).

**Props**:
```typescript
interface DockIconProps {
  app?: DockApp;
  window?: DesktopWindow;
  isMinimized?: boolean;
  isRunning?: boolean;
  mouseX: MotionValue<number | null>;
  iconCenterX?: number;   // 미리 측정한 아이콘 중심 X
  onClick?: () => void;
  onMount?: (element: HTMLButtonElement) => void;
  onUnmount?: () => void;
}
```

**Features**:
- `useTransform` + `calculateMagnification()` (`lib/utils/magnification.ts`, quadratic falloff, `dock` 토큰의 maxScale/effectRadius)로 확대
- Hover tooltip

---

## Finder Components

### FinderApp (`components/finder/FinderApp.tsx`)

파일 탐색기 메인 컨테이너.

**Props**:
```typescript
interface FinderAppProps {
  posts: BlogPost[];
  initialPath?: string[];      // 초기 폴더 경로
  rootPath?: string[];          // 표시할 루트 경로 (필터링)
  onOpenPost: (post: BlogPost) => void;
}
```

**Features**:
- Toolbar (모바일 Sidebar 토글, 뒤로/앞으로 버튼(현재 disabled placeholder), 경로 breadcrumb, tag filter 표시)
- Sidebar (폴더 네비게이션)
- PostList (파일/폴더 트리)
- 포스트 열기는 `onOpenPost`로 위임 (Desktop이 PostReader Window를 엶)
- 트리 표시용으로 `path`에서 rootPath를 제거하되 `post.id`는 그대로 유지 (POST_MAP 조회용)

**rootPath 동작**:
```typescript
// lib/app-registry.tsx ("ai-blog" 앱)
<FinderApp
  posts={posts}
  initialPath={["ai"]}
  rootPath={["ai"]}  // "ai" 폴더 아래만 표시
  onOpenPost={onOpenPost}
/>
```

---

### PostList (`components/finder/PostList.tsx`)

파일/폴더 트리 목록 (Table 레이아웃).

**Props**:
```typescript
interface PostListProps {
  posts: BlogPost[];
  onSelect: (post: BlogPost) => void;    // 클릭 (파란색 하이라이트)
  onOpen: (post: BlogPost) => void;      // 더블클릭 (Window 열기)
  selectedPostId: string | null;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  currentPath: string[];
  rootPath: string[];
}
```

**Features**:
- 폴더/파일 트리 렌더링 (`buildPostTree`)
- 검색 필터 (slug, title, description, tags) + `#tag` 문법 (`usePostSearch`)
- 매칭 텍스트 하이라이트 (`lib/utils/highlight.tsx`), 검색 결과가 있는 폴더 자동 펼침
- 키보드 네비게이션 (`useTreeNavigation`: ↑↓ 이동, → 펼치기, ← 접기, Enter 열기)
- 폴더 펼침/접기 상태 관리
- Click/double-click 구분 (200ms timeout)

**State**:
- `expandedFolders: Set<string>` - 펼쳐진 폴더 경로
- `selectedNodePath: string | null` - 키보드 포커스 (파일 + 폴더)

**Keyboard Navigation**:
- `ArrowUp/Down`: 항목 이동
- `ArrowRight`: 폴더 펼치기
- `ArrowLeft`: 폴더 접기
- `Enter`: 파일 열기 / 폴더 토글
- `Space`: 파일 선택 / 폴더 토글

---

### PostReader (`components/finder/PostReader.tsx`)

개별 포스트 뷰어 (MDX 렌더링).

**Props**:
```typescript
interface PostReaderProps {
  post: BlogPost;
  posts: BlogPost[];                          // 관련 글 / 이전·다음 글 계산용
  onTagClick: (tag: string) => void;
  onNavigatePost?: (post: BlogPost) => void;  // 관련 글·이전/다음 클릭 시
}
```

Desktop Window와 `/post/[...id]` 페이지 양쪽에서 사용.

**Features**:
- Header: title, date, readingTime
- MDX content lazy-loading (POST_MAP 사용)
- 하단 해시태그 (클릭 → `onTagClick`)
- 공유 버튼: 링크 복사 (`useCopyToClipboard`), 새 창에서 열기 (`/post/<id>`)
- 관련 글 (태그 공유, 최대 3개)
- 같은 카테고리(동일 `path`) 내 이전/다음 글 네비게이션
- 링크는 `/post/<id>` href를 갖되, 일반 클릭은 `onNavigatePost`로 처리 (Cmd/Ctrl+클릭은 새 탭)

**MDX Loading**:
```typescript
const MDXContent = POST_MAP[post.id];  // next/dynamic, ssr: false

{MDXContent ? <MDXContent /> : <div>Content not found for id: {post.id}</div>}
```

---

### Sidebar (`components/finder/Sidebar.tsx`)

Finder 좌측 폴더 네비게이션.

**Props**:
```typescript
interface SidebarProps {
  posts: BlogPost[];               // 폴더 트리를 posts에서 계산
  currentPath: string[];
  onNavigate: (path: string[]) => void;
  selectedPath: string[];
  rootPath?: string[];
}
```

**Features**:
- 폴더 트리 (자체 펼침/접기 상태)
- 폴더 클릭 → currentPath 변경
- 현재 폴더 하이라이트 (`aria-current`)
- "All posts" 항목

---

## Blog Components

블로그 뷰(`/`, `/category/[[...key]]`, `/post/[...id]`)에서 사용하는 컴포넌트. Desktop과 달리 Window 없이 일반 페이지로 렌더링. 페이지는 모두 Server Component이고, 레이아웃(`app/(blog)/layout.tsx`)과 404(`app/not-found.tsx`)는 `BlogShell`(글꼴, `blog.css`, `BlogHeader`)로 감싼다. 스타일은 `app/(blog)/blog.css`의 `.blog-*` 클래스.

데이터 모델은 `lib/blog-nav.ts`:
- `buildNav(posts)` — 분야 → 카테고리 → 글 트리 (`NavDomain[]`)
- `postsUnder(posts, key)`, `sortByDate(posts)` — 카테고리 아래 글, 최신순
- `neighbours(posts, id)` — 같은 카테고리 안의 이전·다음 글
- `postHref(id)`, `categoryHref(key?, page)` — 링크 생성

글 본문은 `lib/post-body.ts`의 `loadPostBody(id)` → `{ Body, headings }` (서버에서 `.mdx` import, 목차용 id는 `github-slugger`로 rehype-slug와 맞춤).

### BlogHeader (`components/blog/BlogHeader.tsx`)

Client Component. 상단 바: 로고, 검색 버튼(⌘K, 열 때 `/api/posts`를 불러옴), 본문 글꼴 버튼(버튼 하나, 지금 글꼴 "고딕"/"명조"를 표시하고 누르면 전환. 글자는 `html[data-body]`를 CSS로 읽음, `lib/body-font.ts`), 테마(라이트/세피아/다크). QuickSearch, TerminalModal을 띄우고 `useGlobalShortcuts`로 단축키를 건다.

### BlogSidebar (`components/blog/BlogSidebar.tsx`)

**Props**: `{ nav: NavDomain[]; activeKey: string }` — 메뉴(홈, 데스크톱 화면)와 카테고리 트리. `activeKey`(예: `ai/llm`)에 해당하는 항목을 표시. 860px 아래에서는 페이지가 `<details>`로 접어서 보여준다.

### PageNav (`components/blog/PageNav.tsx`)

**Props**: `{ page: number; pages: number; href: (n: number) => string; label?: string }` — 앞뒤를 줄인 페이지 번호 링크. 카테고리 목록(`?page=N`)과 글 화면 상단 목록(`?list=N`)에서 사용.

### PostToc (`components/blog/PostToc.tsx`)

**Props**: `{ headings: Heading[] }` — 오른쪽 목차. 스크롤 위치에 맞춰 현재 항목에 `aria-current`. 1120px 아래에서 숨김.

### PostKeys (`components/blog/PostKeys.tsx`)

**Props**: `{ prev: string | null; next: string | null }` — `←`/`→` 키로 이전·다음 글 이동 (`useArrowNavigation`).

### ReadingProgress (`components/blog/ReadingProgress.tsx`)

글 화면 상단의 읽기 진행 막대.

### CategoryMark / PostListItem

`CategoryMark.tsx`(`domainLabel`, `domainDotClass`, `<CategoryMark>`)와 `PostListItem.tsx`(`readingLabel`, `<PostListItem>`)는 Finder의 `PostReader`도 사용한다.

### Post Page (`app/(blog)/post/[...id]/page.tsx`)

Server Component. 위에서부터 같은 카테고리 글 목록(접이식, 5개씩, `?list=N`), 본문, 태그, 이전·다음 글. 왼쪽 `BlogSidebar`, 오른쪽 `PostToc`. 글 이동은 일반 링크 이동이다.

---

## Shared Components

### QuickSearch (`components/quick-search/QuickSearch.tsx`)

Cmd/Ctrl+K 검색 팔레트. Desktop과 블로그 페이지 양쪽에서 사용.

**Props**:
```typescript
interface QuickSearchProps {
  isOpen: boolean;
  onClose: () => void;
  posts: BlogPost[];
  onOpenPost: (post: BlogPost) => void;
}
```

**Features**:
- Fuse.js fuzzy search (최대 10개), `#tag`로 시작하면 태그 검색, 빈 입력 시 최근 8개
- ↑↓ 이동, Enter 열기, Esc 닫기

### Modals (`components/modals/`)

블로그 페이지에서 앱을 모달로 띄우는 래퍼.
- `TerminalModal`: `{ isOpen, onClose, posts }` → TerminalApp
- `CalendarModal`: `{ isOpen, onClose, posts, onOpenPost }` → CalendarApp

---

## App Components

`lib/app-registry.tsx`의 `createAppRegistry()`가 각 앱을 `React.lazy` + `Suspense`로 감싸 `DockApp`(`id`, `title`, `icon`, `content`, `isPinned`, `category`)으로 등록.

| AppId | Title | Component |
|-------|-------|-----------|
| `finder` | Finder | `FinderApp` (rootPath 없음) |
| `ai-blog` / `trpg-blog` / `dev-blog` | AI Research / TRPG Scenarios / Dev Log | `FinderApp` (rootPath `ai` / `trpg` / `dev`) |
| `terminal` | Terminal | `TerminalApp` (`posts?`) |
| `settings` | Settings | `SettingsApp` |
| `resume` | About | `ResumeApp` |
| `calendar` | Calendar | `CalendarApp` (`posts`, `onOpenPost`) |
| `bookmarks` | Bookmarks | `BookmarksApp` (`posts`, `onOpenPost`) |

### SettingsApp (`components/settings/`)

`SettingsApp.tsx`가 카테고리 사이드바(General, Appearance, Fonts, Animations, Language, Reset)를 렌더링하고, 각 섹션은 `GeneralSettings`, `AppearanceSettings`, `FontSettings`, `AnimationSettings`, `LanguageSettings`, `ResetSettings`로 분리. 값은 `settings-store`, 테마 적용은 `next-themes`의 `setTheme`. 공용 타입/번역 헬퍼는 `types.ts` (`SettingsSectionProps`, `t`).

### TerminalApp (`components/terminal/TerminalApp.tsx`)

명령어는 `lib/terminal/commands.ts`의 `registerCommand()` 레지스트리에 등록:
- `commands/basic.ts`: `help`, `about`, `clear`, `echo`, `date`
- `commands/blog.ts`: `ls`, `search`, `cat`, `tags`
- `commands/system.ts`: `theme <light|dark>` (`terminal-theme-change` 이벤트 dispatch)

---

## UI Components

### Button (`components/ui/Button.tsx`)

범용 버튼 컴포넌트 (CVA 기반).

**Variants**:
- `default`: accent 배경 (기본값)
- `secondary`: surface 배경
- `ghost`: 투명 배경
- `outline`: 테두리만
- `destructive`: 빨간색 배경
- `link`: 링크 스타일 (underline on hover)

**Sizes**: `sm`, `md` (기본값), `lg`, `icon`

**Example**:
```tsx
<Button variant="default" size="md" onClick={handleClick}>
  Click me
</Button>
```

---

### Card (`components/ui/Card.tsx`)

카드 레이아웃 컴포넌트.

**Variants**: `default`, `elevated`, `interactive` / **Padding**: `none`, `sm`, `md` (기본값), `lg`

**Sub-components**:
- `<Card>`: 메인 컨테이너
- `<CardHeader>`: 헤더 영역
- `<CardTitle>`: 제목
- `<CardDescription>`: 설명
- `<CardContent>`: 본문
- `<CardFooter>`: 푸터

**Example**:
```tsx
<Card>
  <CardHeader>
    <CardTitle>Post Title</CardTitle>
    <CardDescription>Brief summary</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Main content here</p>
  </CardContent>
</Card>
```

---

### TrafficLightButton (`components/ui/TrafficLightButton.tsx`)

macOS 스타일 창 컨트롤 버튼.

**Props**:
```typescript
interface TrafficLightButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "close" | "minimize" | "maximize";  // 기본값 "close"
  showIcon?: boolean;                           // 기본값 true
}
```

**Colors** (Tailwind):
- `close`: `bg-red-500`
- `minimize`: `bg-yellow-500`
- `maximize`: `bg-green-500`

**Hover**: 아이콘 표시 (× / − / □)

---

### LoadingSpinner (`components/ui/LoadingSpinner.tsx`)

로딩 스피너 컴포넌트.

macOS 스타일 12-bar 스피너.

**Props**: `size?: "sm" | "md" | "lg"` (기본값 `md`), `message?: string`

**Example**:
```tsx
<LoadingSpinner size="md" />
```

---

### ErrorBoundary (`components/ui/ErrorBoundary.tsx`)

에러 경계 컴포넌트 (React Error Boundary).

**Props**: `children`, `fallback?: React.ReactNode` (지정 시 기본 UI 대신 표시)

**Features**:
- 에러 캐치 및 fallback UI 표시
- 에러 로그 출력 (`componentDidCatch`), 개발 모드에서는 에러 메시지 표시
- "Try Again"(상태 리셋) / "Reload Page" 버튼

**Usage**:
```tsx
<ErrorBoundary>
  <SuspenseComponent />
</ErrorBoundary>
```

---

### Badge (`components/ui/Badge.tsx`)

태그/상태 표시용 배지 (CVA).

**Variants**: `primary` (기본값), `success`, `warning`, `error`, `neutral`

---

### Input (`components/ui/Input.tsx`)

텍스트 입력 (CVA, `forwardRef`).

**Variants**: `default`, `error`, `success` / **Sizes**: `sm`, `md` (기본값), `lg`

---

### Dropdown (`components/ui/Dropdown.tsx`)

Radix `Popover` 기반 선택 드롭다운.

**Props**:
```typescript
interface DropdownProps {
  options: { value: string; label: string; disabled?: boolean }[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  variant?: "default" | "ghost";
  size?: "sm" | "md" | "lg";
}
```

---

### ToggleSwitch (`components/ui/ToggleSwitch.tsx`)

macOS 스타일 토글 스위치.

**Props**:
```typescript
interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
  "aria-label"?: string;
}
```

> `components/ui/index.ts`는 Button, Card, TrafficLightButton, ErrorBoundary, LoadingSpinner, ToggleSwitch만 re-export. Badge, Input, Dropdown은 개별 파일에서 import.

---

## MDX Components (`components/mdx-components.tsx`)

MDX 파일에서 사용 가능한 커스텀 컴포넌트 (`MDXComponents`). 루트의 `mdx-components.tsx`(`useMDXComponents`)가 이를 등록.

**Overridden Elements**:
- `<h1>`, `<h2>`, `<h3>`: 헤딩 스타일
- `<p>`: 단락
- `<pre>`: 코드 블록 + 복사(Copy) 버튼

**Custom Components**:
- `<Alert title? type?="info" | "warning" | "error">`: 알림 박스
- `<Stat value label />`: 수치 강조 표시

**Example Usage in MDX**:
```mdx
---
title: "My Post"
---

## Introduction

This is a **bold** text with [link](https://example.com).

```typescript
const foo = "bar";
```

> This is a quote.
```

---

## Accessibility

### Keyboard Navigation
- PostList: ↑↓←→ navigation
- QuickSearch: ↑↓ / Enter / Esc
- Global: Cmd/Ctrl+K (Quick Search), Ctrl+` (Mission Control / Terminal)

### ARIA Attributes
- `role="grid"` on PostList table
- `aria-selected` on selected rows
- `aria-label` on buttons and inputs

### Focus Management
- Visible focus indicators (blue outline)
- Focus trap in modals (future)
- Skip to content link (future)
