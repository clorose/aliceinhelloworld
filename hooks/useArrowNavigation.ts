"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * ← / → navigate to `prevHref` / `nextHref`.
 * Ignored while typing in a field or when a modifier key is held.
 */
export function useArrowNavigation(prevHref: string | null, nextHref: string | null) {
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      const href = e.key === "ArrowLeft" ? prevHref : e.key === "ArrowRight" ? nextHref : null;
      if (href) router.push(href);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prevHref, nextHref, router]);
}
