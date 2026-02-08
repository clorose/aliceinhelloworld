# Architecture - Alice in HelloWorld

## Project Structure

```
app/                      # Next.js App Router
├── layout.tsx           # Root layout (fonts, metadata, ThemeProvider)
├── not-found.tsx        # 404 (BlogShell + DRINK ME). No root loading.tsx: it made notFound() answer 200
├── sitemap.ts, robots.ts, rss.xml/route.ts # SEO / feed (absolute URLs from lib/site.ts)
├── opengraph-image.tsx, og/[...id]/route.tsx # Link-preview cards (site / post), drawn by lib/og.tsx
├── (blog)/              # Blog UI (layout → BlogShell)
│   ├── page.tsx         # `/` - Magazine home (featured, latest, domain shelves)
│   ├── category/[[...key]]/page.tsx # `/category/<key>?page=N` - Category list
│   └── post/[...id]/page.tsx        # `/post/<id>` - Server-rendered post reader
├── desktop/
│   ├── page.tsx         # `/desktop` - Desktop environment (renders Desktop)
│   └── loading.tsx
└── api/posts/route.ts   # GET /api/posts → BlogPost[] (JSON)

components/
├── blog/                # Blog (non-desktop) pages
│   ├── BlogShell.tsx    # Fonts, Pretendard Variable, blog.css, header — shared by (blog)/layout and not-found
│   ├── BlogHeader.tsx   # Top bar: brand, search (⌘K), body-font button (shows 고딕/명조), theme
│   ├── BlogSidebar.tsx  # Category tree
│   ├── PageNav.tsx      # Page numbers
│   ├── PostToc.tsx      # Table of contents (scroll-spy)
│   ├── PostKeys.tsx     # ←/→ prev/next post
│   ├── ReadingProgress.tsx
│   └── CategoryMark.tsx, PostListItem.tsx # Shared with Finder
├── desktop/             # Desktop environment
│   ├── Desktop.tsx      # Main desktop container
│   ├── Window.tsx       # Draggable/resizable windows
│   ├── MenuBar.tsx      # Top menu bar
│   ├── AppIcon.tsx      # Desktop app icons
│   ├── Dock.tsx         # Bottom Dock (magnification)
│   ├── DockIcon.tsx     # Individual Dock icon
│   └── MissionControl.tsx # Window overview (Ctrl+`)
├── finder/              # Finder (blog explorer)
│   ├── FinderApp.tsx    # Main Finder container
│   ├── PostList.tsx     # File/folder tree view
│   ├── PostReader.tsx   # MDX post viewer
│   └── Sidebar.tsx      # Folder navigation
├── settings/            # Settings app (SettingsApp + *Settings sections)
├── terminal/TerminalApp.tsx
├── calendar/CalendarApp.tsx
├── bookmarks/BookmarksApp.tsx
├── resume/ResumeApp.tsx # "About" app
├── quick-search/QuickSearch.tsx # Cmd/Ctrl+K search palette (Fuse.js)
├── modals/              # TerminalModal, CalendarModal (blog pages)
├── providers/
│   └── ThemeProvider.tsx # next-themes provider + sonner Toaster
├── ui/                  # Reusable UI components
│   ├── Badge.tsx        # Tag/status badge
│   ├── Button.tsx       # Button with variants
│   ├── Card.tsx         # Card layouts
│   ├── Dropdown.tsx     # Select dropdown (Radix Popover)
│   ├── ErrorBoundary.tsx
│   ├── Input.tsx
│   ├── LoadingSpinner.tsx
│   ├── ToggleSwitch.tsx # macOS-style switch
│   └── TrafficLightButton.tsx # macOS window controls
└── mdx-components.tsx   # MDX custom components

content/blog/            # MDX blog posts
└── <domain>/<category>/<slug>.mdx   # e.g. ai/img/comfyui-nodes-post-1.mdx

hooks/
├── useCopyToClipboard.ts # Clipboard copy + `copied` state
├── useGlobalShortcuts.ts # Cmd/Ctrl+K, Ctrl+`, Escape
├── useHashNavigation.ts  # `#post-<id>` hash → open post
├── usePostSearch.ts      # Search term parsing (#tag syntax)
└── useTreeNavigation.ts  # Tree keyboard navigation

lib/
├── posts.ts             # Post utilities (getAllPosts) + BlogPost/TreeNode types
├── tree-utils.ts        # Tree building (buildPostTree)
├── post-map.ts          # Auto-generated MDX imports
├── app-registry.tsx     # App definitions (AppId, createAppRegistry, DEFAULT_DOCK_ORDER)
├── design-tokens.ts     # Design system utilities (cn, dock tokens, ...)
├── terminal/
│   ├── commands.ts      # Command registry (registerCommand, executeCommand)
│   ├── types.ts
│   └── commands/        # basic.ts, blog.ts, system.ts
├── utils/
│   ├── highlight.tsx    # Search match highlighting
│   └── magnification.ts # Dock magnification math
└── stores/
    ├── desktop-store.ts  # Desktop/window Zustand store
    └── settings-store.ts # User preferences Zustand store

scripts/
└── generate-post-map.ts # Post map generator script

docs/                    # Documentation
├── glossary.md          # Project terminology
├── plan.md              # Development plan
├── roadmap.md           # Long-term roadmap
├── architecture.md      # This file
└── components.md        # Component guide

public/fonts/            # Local fonts (Pretendard Regular subset, Hack)
```

---

## MDX Dual-Pipeline Architecture

### Problem
Next.js MDX has two render contexts:
1. **Server Components** (can import MDX directly)
2. **Client Components** (cannot use dynamic imports)

### Solution: Dual Pipeline

#### Pipeline 1: Metadata Extraction (Server)
- `lib/posts.ts` uses `gray-matter` to parse frontmatter
- Returns `BlogPost[]` with metadata only
- Used for: List views, search, filtering
- Also served as JSON by `app/api/posts/route.ts` (used by the client-side `/post/[...id]` page)

#### Pipeline 2: Component Rendering (Client)
- `scripts/generate-post-map.ts` generates dynamic import map
- `lib/post-map.ts` exports `POST_MAP` with lazy-loaded MDX (`next/dynamic`, `ssr: false`)
- Used for: Rendering full post content in `<PostReader>`

### Critical Rules
1. After adding/moving/renaming MDX files, run `pnpm run generate:posts`
2. Server Components can import MDX directly
3. Client Components must use `POST_MAP`
4. MDX files live in `content/blog/<domain>/<category>/<slug>.mdx`

---

## MDX Frontmatter Schema

Every MDX file requires:

```yaml
---
title: "Post Title"
date: "YYYY-MM-DD"
description: "Brief summary"
tags: ["tag1", "tag2"]  # optional
---
```

Validated by Zod schema in `lib/posts.ts`.

---

## State Management Architecture

### Global State (Zustand)

**Store:** `lib/stores/desktop-store.ts`

```typescript
interface DesktopState {
  // Window management
  windows: DesktopWindow[]
  activeWindowId: WindowId | null
  nextZIndex: number                      // 100 → wraps at 10000

  // Persisted window states (position, size, min/max)
  windowStates: Record<WindowId, WindowState>

  // UI state
  missionControlOpen: boolean
  showDesktop: boolean
  dockOpen: boolean

  // Toast notifications (sonner `toast.info` / `toast.error`)
  showToast: (message, type?: "error" | "info") => void

  // Actions
  openWindow: (window) => void
  closeWindow: (id) => void               // saves state to windowStates
  minimizeWindow: (id) => void
  toggleMaximize: (id) => void            // fills screen minus 32px MenuBar (and 80px Dock if open)
  bringToFront: (id) => void
  updateWindowSize: (id, size) => void
  updateWindowPosition: (id, position) => void
  toggleMissionControl: () => void
  setMissionControl: (isOpen) => void
  toggleShowDesktop: () => void
  resetWindowStates: () => void           // clear saved states
  resetAllWindows: () => void             // close all windows + clear states
  toggleDock: () => void
  setDock: (isOpen) => void
}
```

**Persistence**: `persist` middleware, LocalStorage key `alice-desktop-storage`. `partialize` keeps only `windowStates` (`windows` holds React nodes and is not persisted).

**Store:** `lib/stores/settings-store.ts`

```typescript
interface SettingsState {
  theme: "light" | "dark" | "system"      // preference only; DOM handled by next-themes
  fontSize: number                        // → --font-size-base
  animationsEnabled: boolean              // → --motion-reduce
  language: "ko" | "en"
  windowDefaultWidth: number
  windowDefaultHeight: number
  autoSave: boolean
  // setters + resetAllSettings()
}
```

**Persistence**: LocalStorage key `aliceos-settings`.

### Theme (next-themes)

- `components/providers/ThemeProvider.tsx` wraps the app with `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`) and also mounts the sonner `<Toaster>`
- Components use `useTheme()` (`theme`, `resolvedTheme`, `setTheme`), e.g. the MenuBar theme toggle
- `<html>` has `suppressHydrationWarning`

### Local State (React useState)

**FinderApp state:**
- `currentPath`: Current folder path
- `selectedPostId`: Selected post for highlighting
- `tagFilter`: Active tag filter (tag mode)
- `searchTerm`: Search query (persisted across folder navigation)
- `isSidebarOpen`: Mobile sidebar toggle

**PostList state:**
- `expandedFolders`: Tree expansion state
- `selectedNodePath`: Keyboard focus tracking

---

## Tree Structure System

### Types

```typescript
interface TreeNode {
  type: 'folder' | 'file'
  name: string
  fullPath: string          // 'ai/img'
  children?: TreeNode[]      // Only for folders
  post?: BlogPost            // Only for files
}

interface BlogPost {
  id: string                 // 'ai/img/comfyui-nodes-post-1'
  slug: string               // 'comfyui-nodes-post-1'
  path: string[]             // ['ai', 'img']
  frontmatter: BlogPostFrontmatter
  readingTime: string        // e.g. '5 min read' (reading-time)
}
```

Both types are defined in `lib/posts.ts`.

### Tree Building (`lib/tree-utils.ts`)

```typescript
buildPostTree(posts: BlogPost[]): TreeNode[]
```

1. Creates folder nodes for each path segment
2. Creates file nodes for each post
3. Sorts: folders first, then alphabetically
4. Returns hierarchical tree structure

---

## Window System

### Window Lifecycle

1. **Creation**: `openWindow()` in desktop-store
   - Check if window exists (by id)
   - If exists: update props, un-minimize, bring to front
   - If new: create with `zIndex = nextZIndex++` (wraps back to 100 at 10000)
   - Restores saved position/size from `windowStates`, otherwise random position within safe bounds (MenuBar/Dock margins)
   - Limit: 5 post windows max (`post-*` IDs) → sonner error toast

2. **Management**:
   - Drag: framer-motion `drag` + `dragControls`
   - Resize: pointer events on bottom-right handle (min 400×300)
   - Z-index: Auto-increment on focus
   - Position/size/min/max changes are written to `windowStates` (persisted)

3. **Cleanup**: `closeWindow(id)` saves state to `windowStates`, then removes from store

### Window Props

```typescript
interface DesktopWindow {
  id: WindowId                    // Unique identifier
  title: string                   // Title bar text
  icon: React.ReactNode           // Icon in title bar
  content: React.ReactNode        // Window content
  isOpen: boolean
  isMinimized: boolean
  isMaximized: boolean
  zIndex: number
  position?: { x: number; y: number }
  size?: { width: number; height: number }
  preMaximizedPosition?: { x: number; y: number }
  preMaximizedSize?: { width: number; height: number }
}
```

---

## Keyboard Navigation System

### Finder PostList Navigation

**Keys:**
- `↑/↓`: Navigate files and folders
- `→`: Expand folder
- `←`: Collapse folder
- `Enter`: Open file (double-click) / Toggle folder
- `Space`: Select file / Toggle folder

Implemented in `hooks/useTreeNavigation.ts` (listens on the focused PostList container).

**Focus Management:**
- `selectedNodePath`: Tracks keyboard focus
- Synced with `selectedPostId` when file is clicked
- Auto-scroll to keep focused item visible

---

## Routing & Navigation

**Routes:**
- `/` → `app/(blog)/page.tsx` (Server): magazine home (featured, latest 4, domain shelves)
- `/category/[[...key]]` → `app/(blog)/category/[[...key]]/page.tsx` (Server): category list, `?page=N` (10 per page)
- `/desktop` → `app/desktop/page.tsx` (Server) → `<Desktop posts>`: macOS-style desktop
- `/post/[...id]` → `app/(blog)/post/[...id]/page.tsx` (Server): MDX rendered via `lib/post-body.ts`; category strip (`?list=N`), TOC, prev/next links (`←`/`→`). Moving between posts is normal link navigation
- `/api/posts` → `app/api/posts/route.ts`: `getAllPosts()` as JSON

**Inside `/desktop`:**
- Navigation happens via `openWindow()` in Zustand store (no router navigation)
- Desktop persists, windows open/close dynamically
- `#post-<id>` URL hash opens a post window (`useHashNavigation`)

### App Registry (`lib/app-registry.tsx`)

- `AppId`: `finder` | `ai-blog` | `trpg-blog` | `dev-blog` | `terminal` | `settings` | `resume` | `calendar` | `bookmarks`
- `createAppRegistry(posts, onOpenPost)` → `Record<AppId, DockApp>` (app components lazy-loaded with `React.lazy` + `Suspense`)
- `DEFAULT_DOCK_ORDER`: Dock icon order (Finder first; `terminal` is not in the Dock, it opens from the MenuBar)
- Desktop icons = `DEFAULT_DOCK_ORDER` minus `finder` / `terminal`, plus a "Blog" link to `/`

### Global Shortcuts (`hooks/useGlobalShortcuts.ts`)

- `Cmd/Ctrl+K`: Quick Search
- `` Ctrl+` ``: Mission Control on `/desktop`, Terminal modal on blog pages (`/`, `/post/...`)
- `Escape`: Close terminal modal

---

## Critical Design Decisions

### 1. Why No Router Navigation Inside the Desktop?
- Desktop metaphor requires persistent UI
- Window state (position, size) must survive navigation
- Simpler state management with client-side only
- (Blog pages `/`, `/post/...` use normal routes for shareable URLs)

### 2. Why Dual MDX Pipeline?
- Server Components for metadata extraction (SEO, fast lists)
- Client Components for interactive rendering (windows)
- Best of both worlds

### 3. Why Zustand over Context?
- Simpler API
- No provider hell
- Better DevTools
- Atomic updates

### 4. Why Framer Motion over dnd-kit?
- Window dragging needs physics/momentum
- Framer Motion better for desktop metaphor
- Dock magnification also uses Framer Motion `MotionValue` (no re-render on mouse move)

---

## Performance Considerations

- MDX files lazy-loaded via `dynamic()` import (`ssr: false`)
- App components lazy-loaded via `React.lazy` in the app registry
- Window components memoized with `React.memo`
- PostList uses `useMemo` for tree building
- Dock magnification driven by `MotionValue`/`useTransform` (`lib/utils/magnification.ts`)
