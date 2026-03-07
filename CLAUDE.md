# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **용어 사전**: [docs/glossary.md](docs/glossary.md)에서 프로젝트 용어 확인 (Finder vs Folder 등)
>
> **인수인계**: 작업 현황·남은 일은 GUIDE.md (로컬 전용, gitignore)
>
> **공유 지침**: 여러 AI가 같이 쓰는 지침은 `shared/` (AGENTS.md가 가리킴). 디자인·UI 시안을 만들 때는 `shared/mockup-rules.md`를 읽고 따른다

@GUIDE.md

## Project Overview

**Alice in HelloWorld** is a personal blog (AI, dev, TRPG posts). It ships two UIs over the same MDX content:

- **Blog UI** (`/`, `/category`, `/tag/[...tag]`, `/post/[...id]`) — library "reading room" home, then a 3-column reader (category tree · paper body · table of contents). Design source: `design-proposals/home-seogo-a-1.html` (home), `design-proposals/post-seogo-gemini-3-1.html` (post); styles in `app/(blog)/blog.css`
- **Desktop UI** (`/desktop`) — simulated macOS desktop where apps (Finder/Blogs, Terminal, Settings, …) run as draggable, resizable windows

Stack:
- **Framework:** Next.js 16 (App Router, webpack mode — `next dev --webpack`)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4 + CVA
- **State:** Zustand (with `persist`)
- **Theme:** next-themes
- **Content:** MDX (dual-pipeline architecture — see below)
- **UI:** Framer Motion, Radix UI Popover, sonner (toasts), Fuse.js (search), lucide-react
- **Fonts:** Pretendard Regular subset (local, Desktop UI), Hack (local, `--font-mono`). The Blog UI adds Noto Sans KR (text), Noto Serif KR (headings), IBM Plex Mono (call numbers, labels) and Cormorant Garamond (`next/font/google`) in `components/blog/BlogShell.tsx`

## Development Commands

```bash
pnpm dev                 # Dev server (runs generate:posts first)
pnpm build               # Production build (includes post map generation)
pnpm build:analyze       # Build with bundle analyzer
pnpm start               # Start production server
pnpm lint                # ESLint
pnpm test:e2e            # Playwright smoke tests (e2e/, desktop + Pixel 7 + iPhone 15 WebKit; reuses the dev server; e2e/desktop.spec.ts is the Desktop UI, desktop browser only)
pnpm run generate:posts  # Regenerate post map (after adding/moving/renaming MDX)
```

- pnpm only: `pnpm view` / `pnpm exec` instead of `npm view` / `npx`.
- Don't run `pnpm build` while `pnpm dev` is running (it overwrites `.next`). Check with `pnpm lint`, `pnpm exec tsc --noEmit` (ignore errors under `.next/`), `pnpm test:e2e`, and `curl` the changed pages for 200 — build errors don't show up in lint/tsc.

## Routes

| Route | File | Notes |
|---|---|---|
| `/` | `app/(blog)/page.tsx` | Server Component. Reading-room home: newest post, call-number meters, drawer preview (max 6 posts per drawer, client part in `components/blog/HomeShelf.tsx`) |
| `/category/[[...key]]` | `app/(blog)/category/[[...key]]/page.tsx` | Static (built at deploy). Category list, `/page/N` at the end (10 per page) |
| `/tag/[...tag]` | `app/(blog)/tag/[...tag]/page.tsx` | Static (built at deploy). Posts with that tag (whole tag, case ignored), `/page/N` at the end (10 per page). Tags under a post link here |
| `/search` | `app/(blog)/search/page.tsx` | Server Component. GET form `?q=` (every word must match title, description, tags, category or body text from `lib/post-text.ts`; body-only matches come last; `#tag` matches a tag), `?page=N` (10 per page), noindex. Header "검색" and ⌘K go here |
| `/post/[...id]` | `app/(blog)/post/[...id]/page.tsx` | Static (built at deploy): don't read `searchParams`, cookies or Redis here, it makes every visit run the server. MDX rendered via `lib/post-body.ts`; category strip (`CategoryStrip`, paged in the browser), TOC, ←/→ prev/next |
| `/desktop` | `app/desktop/page.tsx` → `components/desktop/Desktop.tsx` | Server Component, gets posts via `getAllPosts()` |
| `/api/posts` | `app/api/posts/route.ts` | Returns `BlogPost[]` JSON |
| `/api/views/[...id]` | `app/api/views/[...id]/route.ts` | POST: count one view of a post (production only, no crawlers), returns `{ views }` |
| 404 | `app/not-found.tsx` | Wrapped in `BlogShell`. Don't add a root `app/loading.tsx` — it makes `notFound()` answer 200 |
| `/rss.xml` | `app/rss.xml/route.ts` | RSS 2.0, latest 20 posts. Static (built at deploy) |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `app/robots.ts` | Home, categories, posts |
| `/opengraph-image`, `/og/[...id]` | `app/opengraph-image.tsx`, `app/og/[...id]/route.tsx` | Link-preview PNGs (site card; post card). Both use `lib/og.tsx` (Noto Serif KR fetched from Google Fonts per title, at build time). Post cards are a separate route because `/post/[...id]` would swallow an `opengraph-image` suffix |

Security headers (CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) are set for every path in `next.config.mjs`; a new outside origin (script, iframe, fetch) has to be added to the CSP there.

Deployed on Vercel (project `aliceinhelloworld`, Git-connected: a push to `main` deploys). `vercel.json` pins functions to Tokyo (`hnd1`), next to the Upstash Redis.

Absolute URLs come from `lib/site.ts` (`SITE_URL`): `NEXT_PUBLIC_SITE_URL`, else Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, else `http://localhost:3000`. Drafts are excluded in production because all of these use `getAllPosts()`.

## Critical Architecture: Dual-Pipeline MDX System

This is the most important architectural constraint in the codebase. There are TWO separate pipelines for handling MDX content:

### Pipeline 1: Metadata (Server-Side)
- **File:** `lib/posts.ts`
- **Method:** `fs` + `gray-matter` to read files, `zod` to validate
- **Output:** `BlogPost[]` — metadata only (id, slug, path, frontmatter)
- **Usage:** `app/(blog)/*` pages, `app/desktop/page.tsx`, `app/api/posts/route.ts`
- Blog UI posts are rendered on the server by `lib/post-body.ts` (`await import()` of the `.mdx`), not through `POST_MAP`

### Pipeline 2: Component Rendering (Build-Time)
- **Generator:** `scripts/generate-post-map.ts`
- **Output:** `lib/post-map.ts` (auto-generated, NEVER edit manually; gitignored — `pnpm dev`/`build` regenerate it, run `pnpm run generate:posts` after a fresh clone before `tsc`)
- **Purpose:** Maps post IDs to `next/dynamic` imports (`ssr: false`)
- **Usage:** Client Components (`components/finder/PostReader.tsx` via `POST_MAP[post.id]`)

### Critical Rules
1. **NEVER manually edit `lib/post-map.ts`** — it's auto-generated
2. After adding/moving/renaming MDX files, run `pnpm run generate:posts`
3. Client Components must render MDX through `POST_MAP`, never by importing `.mdx` directly
4. MDX files live in `content/blog/<domain>/<category>/<slug>.mdx`. A domain is any top-level folder (now `ai`, `dev`, `trpg`, `log`) and shows up by itself; `lib/domains.ts` sets order and display names, colour is `--cat-<key>` (see that file)
5. Root `mdx-components.tsx` is required by `@next/mdx`; actual components are in `components/mdx-components.tsx`

## Data Types (`lib/posts.ts`)

```typescript
interface BlogPost {
  id: string                 // 'ai/img/comfyui-nodes-post-1'  (POST_MAP key — never modify)
  slug: string               // 'comfyui-nodes-post-1'
  path: string[]             // ['ai', 'img']
  frontmatter: BlogPostFrontmatter
}

interface TreeNode {
  type: 'folder' | 'file'
  name: string
  fullPath: string           // 'ai/img'
  children?: TreeNode[]      // folders only
  post?: BlogPost            // files only
}
```

Tree is built by `buildPostTree()` in `lib/tree-utils.ts`.

## MDX Frontmatter Schema

```yaml
---
title: "Post Title"
date: "YYYY-MM-DD"
description: "Brief description"
tags: ["tag1", "tag2"]  # Optional
draft: true             # Optional — hidden when NODE_ENV=production (getAllPosts), listed in pnpm dev
series: "경성 크툴루"     # Optional — same name = one series, episodes ordered by date (seriesOf in lib/blog-nav.ts)
---
```

Validated by Zod in `lib/posts.ts` (extra fields allowed). Invalid frontmatter falls back to defaults.

Images: put them in `public/posts/<post id>/` and write `![alt](./file.png "caption")` on a line of its own. `lib/remark-figure.mjs` turns that into `<Figure>` (lazy `<img>` with width/height read from the file, caption, click to view full size). A missing file or empty alt fails the page/build. Plain `<img>`, not `next/image`: Vercel image optimisation is metered.

Every MDX feature (Term, Fold, Alert, Stat, images, code blocks, tables, series) is used in the draft `content/blog/dev/blog/mdx-features.mdx` (+ `mdx-features-2.mdx` for the series). Add new features there; `e2e/blog.spec.ts` tests them.

## State Management

### Desktop Store (`lib/stores/desktop-store.ts`)
Persisted to LocalStorage key `alice-desktop-storage` (only `windowStates` is persisted).

- **Windows:** `openWindow`, `closeWindow`, `minimizeWindow`, `toggleMaximize`, `bringToFront`, `updateWindowPosition/Size`
- **Restore:** `openWindow()` restores saved position/size; `resetWindowStates()` / `resetAllWindows()` clear them
- **Limits:** Max 5 post windows (ID pattern `post-*`); z-index wraps at 10000
- **Maximize:** Accounts for 32px menu bar and the Dock (when open)
- **Desktop UI:** Mission Control, Show Desktop, Dock open state
- **Toasts:** `showToast()` delegates to sonner

### Settings Store (`lib/stores/settings-store.ts`)
Persisted to LocalStorage key `aliceos-settings`: theme preference, font size, animations, language (`ko`/`en`), default window size, autoSave.

### Theme
`components/providers/ThemeProvider.tsx` wraps `next-themes` (`attribute="class"`, themes `light` / `sepia` / `dark`, default `sepia`; sepia maps to the class `theme-sepia` because `.sepia` is a Tailwind filter utility) and mounts the sonner `<Toaster>`. next-themes owns the `dark` class on `<html>`; the settings store only keeps the preference.

### Styling tokens (`app/globals.css`)
- No `tailwind.config.ts` — Tailwind 4 tokens live in `@theme` in `globals.css`.
- `@custom-variant dark` makes `dark:` follow the `.dark` class (not the OS setting). Don't remove it.
- Blog UI uses semantic colors (`bg-paper`, `text-ink`, `text-ink-muted`, `border-line`, `bg-wash`, `text-link`) defined as CSS variables in `:root` (light), `.theme-sepia` and `.dark` — prefer these over raw `zinc-*`/`dark:` pairs.
- MDX body typography is `.prose-alice` in `globals.css` (no typography plugin); the Blog UI overrides it as `.blog .prose-alice` in `app/(blog)/blog.css`.
- Domain accents in the Blog UI use one variable, `--cat`, set per element with `catStyle(domain)` from `lib/domains.ts` (no per-domain CSS rules).
- Blog UI layout styles are plain CSS classes (`.blog-*`) in `app/(blog)/blog.css`, not Tailwind utilities.
- Hydration-safe client values (mounted, clock, isMac): `hooks/useClientValue.ts`.

## Component Architecture

- `components/blog/` — Blog UI: `BlogShell` (fonts, `blog.css`, header, footer with the RSS link; used by `(blog)/layout` and `not-found`), `BlogHeader` (ledger header: home and whole-archive links, search ⌘K, one theme button cycling light → sepia → dark), `BlogSidebar` (category tree), `PageNav`, `PostTags` (tag links), `HomeShelf` (home drawer, card/ledger toggle, most used tags), `PostToc`, `PostTools` (larger text, copy link), `PostKeys` (←/→), `PostComments` (giscus: GitHub Discussions of this repo, category Announcements, one thread per post path; theme files in `public/giscus/{light,sepia,dark}.css`, served with a CORS header from `next.config.mjs`), `ViewCount`, `ReadingProgress`, `CategoryMark` / `PostListItem` (shared with Finder)
- `lib/views.ts` — post view counts in Upstash Redis (Vercel Storage, `KV_REST_API_URL`/`KV_REST_API_TOKEN`, key `views:<id>`). `components/blog/ViewCount.tsx` posts to `/api/views/[...id]` once per browser session and keeps the total in sessionStorage; only `VERCEL_ENV=production` counts, crawlers and unknown ids are skipped. No variables (local dev) → the 조회 row is hidden
- `lib/blog-nav.ts` — domain → category → post model, `neighbours`, `postHref`, `categoryHref`, `tagHref`, `postsTagged`
- `components/desktop/` — `Desktop`, `Window`, `MenuBar`, `Dock`, `DockIcon`, `MissionControl`, `AppIcon`
- `components/finder/` — `FinderApp`, `PostList`, `PostReader`, `Sidebar`
- `components/settings/` — `SettingsApp` + one file per section (`Appearance`, `Font`, `Animation`, `Language`, `General`, `Reset`)
- `components/{terminal,calendar,bookmarks,resume,quick-search,modals}/` — other apps; modals are used by the Blog UI
- `components/ui/` — Button, Card, Badge, Input, Dropdown, ToggleSwitch, LoadingSpinner, ErrorBoundary, TrafficLightButton

### App Registry (`lib/app-registry.tsx`)
`createAppRegistry(posts, openReader)` returns `{ apps, order }`: every desktop app (`finder`, one `<domain>-blog` per top-level content folder, `terminal`, `settings`, `resume`, `calendar`, `bookmarks`) and the Dock/desktop order. Domain apps are `FinderApp` instances scoped with `rootPath`/`initialPath`, made from the posts (a new domain gets an app by itself; known ones have a title and icon in `DOMAIN_TITLE`/`DOMAIN_ICON`). A tag in a post window opens one `finder-tag` window (`FinderApp initialTag`, folders expanded). Add new apps here.

### Terminal (`lib/terminal/`)
Commands split by area in `lib/terminal/commands/{basic,blog,system}.ts`.

### Hooks (`hooks/`)
- `useGlobalShortcuts` — `⌘/Ctrl+K` Quick Search on `/desktop`, the search page on Blog UI pages; ``Ctrl+` `` toggles Mission Control on `/desktop` and the Terminal modal on Blog UI pages; `Esc` closes the terminal
- `usePostSearch` — `#tag` parsing and post matching
- `useTreeNavigation` — Finder keyboard navigation (↑↓ move, → expand, ← collapse, Enter open)
- `useHashNavigation` — open a post from the URL hash on `/desktop`
- `useCopyToClipboard`

### Finder Search
- Searches slug, title, description, tags
- `#tag` syntax for tag filtering (e.g. `#ComfyUI`, `nodes #Chain-of-Thought`)
- Matched text highlighted (`lib/utils/highlight.tsx`); folders with results auto-expand
- Selection: `selectedPostId` (selected post), `selectedNodePath` (keyboard focus)

See [architecture.md](docs/architecture.md) and [components.md](docs/components.md) for details.

## Common Patterns

### Opening a Post Window (Desktop)
```typescript
const openReader = useCallback((post: BlogPost) => {
  openWindow({
    id: `post-${post.id}`,
    title: post.slug,
    icon: <Bot className="w-8 h-8 text-zinc-500" />,
    content: (
      <PostReader post={post} posts={posts} onTagClick={openTag} onNavigatePost={openReader} />
    ),
  });
}, [openWindow, posts]);
```
See `components/desktop/Desktop.tsx` for the full version.

### Click/Double-Click Distinction
`PostList.tsx` delays single-click selection by 200ms via `clickTimeoutRef` and cancels it in `onDoubleClick`, so a double-click opens without also selecting. Keep this when editing list items.

## Common Issues & Solutions

### Issue 1: Post Not Appearing After Creation
**Solution:** Run `pnpm run generate:posts`

### Issue 2: Files Opening Twice
**Cause:** `post.id` was modified in `postsWithRelativePaths`, breaking POST_MAP lookup
**Solution:** Keep original `post.id` unchanged, only modify `path` for tree display

### Issue 3: Duplicate Focus Highlights
**Cause:** `isSelected` used both `selectedNodePath` and `selectedPostId`
**Solution:** Use only `selectedNodePath`, sync via useEffect

### Issue 4: Focus Hijacking on Rerender
**Cause:** useEffect depended on `flatList`, any tree change triggered sync
**Solution:** Use `prevSelectedPostIdRef` to only sync when `selectedPostId` actually changes

```typescript
const prevSelectedPostIdRef = useRef<string | null>(null);

useEffect(() => {
  if (selectedPostId && selectedPostId !== prevSelectedPostIdRef.current) {
    prevSelectedPostIdRef.current = selectedPostId;
    const fileNode = flatList.find(
      ({ node }) => node.type === 'file' && node.post?.id === selectedPostId
    );
    if (fileNode) {
      setSelectedNodePath(fileNode.node.fullPath);
    }
  }
}, [selectedPostId]); // Only depend on selectedPostId, NOT flatList
```

### Issue 5: Hydration Errors
**Cause:** Server/Client boundary mistakes, or rendering time/LocalStorage-dependent values on the server.
**Solution:** Render MDX in Client Components only through `POST_MAP`; defer client-only values (clock, persisted state) until after mount.

## Additional Documentation

`docs/` is local only (gitignored), not in the public repo.

- **[glossary.md](docs/glossary.md)** — Project terminology (Finder vs Folder, Window vs Dialog)
- **[architecture.md](docs/architecture.md)** — Detailed architecture deep dive
- **[components.md](docs/components.md)** — Component API reference
- **[plan.md](docs/plan.md)** — Development plan & backlog
- **[roadmap.md](docs/roadmap.md)** — Long-term roadmap
- **[commit.md](docs/commit.md)** — Commit plan approval and message format. Read before any commit
