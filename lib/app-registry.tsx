import React, { Suspense, lazy } from "react";
import { Bot, Dice5, Code2, NotebookPen, BookOpen, Folder, Terminal, Settings, User, Calendar, Bookmark } from "lucide-react";
import { BlogPost } from "./posts";
import { compareDomains, domainLabel } from "./domains";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

// Lazy load heavy components
const FinderApp = lazy(() => import("@/components/finder/FinderApp").then(m => ({ default: m.FinderApp })));
const TerminalApp = lazy(() => import("@/components/terminal/TerminalApp").then(m => ({ default: m.TerminalApp })));
const SettingsApp = lazy(() => import("@/components/settings/SettingsApp").then(m => ({ default: m.SettingsApp })));
const ResumeApp = lazy(() => import("@/components/resume/ResumeApp").then(m => ({ default: m.ResumeApp })));
const CalendarApp = lazy(() => import("@/components/calendar/CalendarApp").then(m => ({ default: m.CalendarApp })));
const BookmarksApp = lazy(() => import("@/components/bookmarks/BookmarksApp").then(m => ({ default: m.BookmarksApp })));

// Loading fallback for lazy loaded components
function AppLoading() {
  return (
    <div className="flex items-center justify-center h-full">
      <LoadingSpinner size="lg" />
    </div>
  );
}

export interface DockApp {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  isPinned: boolean;
  category?: string;
}

export interface AppRegistry {
  apps: Record<string, DockApp>; // ids: finder, <domain>-blog, terminal, settings, resume, calendar, bookmarks
  order: string[]; // Dock and desktop icon order
}

// Titles and icons of the known domains; any other domain is named by domainLabel with a book icon
const DOMAIN_TITLE: Record<string, string> = { ai: "AI Research", dev: "Dev Log", trpg: "TRPG Scenarios" };
const DOMAIN_ICON: Record<string, React.ReactNode> = {
  ai: <Bot className="w-8 h-8 text-purple-600" />,
  dev: <Code2 className="w-8 h-8 text-blue-600" />,
  trpg: <Dice5 className="w-8 h-8 text-red-600" />,
  log: <NotebookPen className="w-8 h-8 text-amber-700" />,
};

const domainsOf = (posts: BlogPost[]) => [...new Set(posts.map((p) => p.path[0]).filter(Boolean))].sort(compareDomains);

/**
 * App Registry Factory
 * Creates app definitions with dynamic content based on posts
 * Components are lazy loaded for better initial bundle size
 */
export function createAppRegistry(
  posts: BlogPost[],
  onOpenPost: (post: BlogPost) => void
): AppRegistry {
  // One app per domain (top-level folder of content/blog/), so a new domain gets an app by itself
  const domainApps = Object.fromEntries(
    domainsOf(posts).map((d) => {
      const id = `${d}-blog`;
      return [
        id,
        {
          id,
          title: DOMAIN_TITLE[d] ?? domainLabel(d),
          icon: DOMAIN_ICON[d] ?? <BookOpen className="w-8 h-8 text-zinc-600" />,
          content: (
            <Suspense fallback={<AppLoading />}>
              <FinderApp posts={posts} initialPath={[d]} rootPath={[d]} onOpenPost={onOpenPost} />
            </Suspense>
          ),
          isPinned: true,
          category: "blog",
        },
      ];
    }),
  );

  const apps: Record<string, DockApp> = {
    finder: {
      id: "finder",
      title: "Finder",
      icon: <Folder className="w-8 h-8 text-blue-500" />,
      content: (
        <Suspense fallback={<AppLoading />}>
          <FinderApp
            posts={posts}
            initialPath={[]}
            rootPath={[]}
            onOpenPost={onOpenPost}
          />
        </Suspense>
      ),
      isPinned: true,
      category: "system",
    },
    ...domainApps,
    terminal: {
      id: "terminal",
      title: "Terminal",
      icon: <Terminal className="w-8 h-8 text-green-500" />,
      content: (
        <Suspense fallback={<AppLoading />}>
          <TerminalApp posts={posts} />
        </Suspense>
      ),
      isPinned: true,
      category: "system",
    },
    settings: {
      id: "settings",
      title: "Settings",
      icon: <Settings className="w-8 h-8 text-gray-600" />,
      content: (
        <Suspense fallback={<AppLoading />}>
          <SettingsApp />
        </Suspense>
      ),
      isPinned: true,
      category: "system",
    },
    resume: {
      id: "resume",
      title: "About",
      icon: <User className="w-8 h-8 text-indigo-600" />,
      content: (
        <Suspense fallback={<AppLoading />}>
          <ResumeApp />
        </Suspense>
      ),
      isPinned: true,
      category: "info",
    },
    calendar: {
      id: "calendar",
      title: "Calendar",
      icon: <Calendar className="w-8 h-8 text-orange-600" />,
      content: (
        <Suspense fallback={<AppLoading />}>
          <CalendarApp posts={posts} onOpenPost={onOpenPost} />
        </Suspense>
      ),
      isPinned: true,
      category: "productivity",
    },
    bookmarks: {
      id: "bookmarks",
      title: "Bookmarks",
      icon: <Bookmark className="w-8 h-8 text-yellow-600" />,
      content: (
        <Suspense fallback={<AppLoading />}>
          <BookmarksApp posts={posts} onOpenPost={onOpenPost} />
        </Suspense>
      ),
      isPinned: true,
      category: "productivity",
    },
  };

  // Finder, the domain apps in domain order, then the rest
  const order = ["finder", ...Object.keys(domainApps), "calendar", "bookmarks", "resume", "settings"];
  return { apps, order };
}
