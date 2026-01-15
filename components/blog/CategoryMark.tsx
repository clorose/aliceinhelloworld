import { cn } from "@/lib/design-tokens";

const DOT_CLASS: Record<string, string> = {
  ai: "bg-cat-ai",
  dev: "bg-cat-dev",
  trpg: "bg-cat-trpg",
};

const LABEL: Record<string, string> = {
  ai: "AI",
  dev: "Dev",
  trpg: "TRPG",
};

/** Display name for a top-level domain ('ai' → 'AI'); other segments pass through */
export function domainLabel(segment: string): string {
  return LABEL[segment.toLowerCase()] ?? segment;
}

interface CategoryMarkProps {
  path: string[];
  className?: string;
}

/** Colored dot + "AI / img" — the post's place in the content tree */
export function CategoryMark({ path, className }: CategoryMarkProps) {
  if (path.length === 0) return null;
  const domain = path[0].toLowerCase();

  return (
    <span className={cn("inline-flex items-center gap-2 text-[13px] text-ink-muted", className)}>
      <span aria-hidden className={cn("size-2 rounded-full", DOT_CLASS[domain] ?? "bg-ink-muted")} />
      <span>{[domainLabel(path[0]), ...path.slice(1)].join(" / ")}</span>
    </span>
  );
}

/** Dot color class for a top-level domain, for sidebars */
export function domainDotClass(segment: string): string {
  return DOT_CLASS[segment.toLowerCase()] ?? "bg-ink-muted";
}
