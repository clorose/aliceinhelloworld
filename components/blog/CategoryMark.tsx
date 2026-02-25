import { cn } from "@/lib/design-tokens";

import { domainLabel } from "@/lib/domains";

interface CategoryMarkProps {
  path: string[];
  className?: string;
}

/** Colored dot + "AI / img" — the post's place in the content tree */
export function CategoryMark({ path, className }: CategoryMarkProps) {
  if (path.length === 0) return null;

  return (
    <span className={cn("inline-flex items-center gap-2 text-[13px] text-ink-muted", className)}>
      <span aria-hidden className="size-2 rounded-full" style={{ background: `var(--cat-${path[0].toLowerCase()}, var(--ink-muted))` }} />
      <span>{[domainLabel(path[0]), ...path.slice(1)].join(" / ")}</span>
    </span>
  );
}
