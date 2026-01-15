"use client";

import { useArrowNavigation } from "@/hooks/useArrowNavigation";

/** ← older post, → newer post (same category) */
export function PostKeys({ prev, next }: { prev: string | null; next: string | null }) {
  useArrowNavigation(prev, next);
  return null;
}
