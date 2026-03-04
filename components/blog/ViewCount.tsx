"use client";

import { useEffect, useState } from "react";

/** Post views: counts this visit once per browser session and shows the total; later visits in the session reuse that number */
export function ViewCount({ id }: { id: string }) {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    const key = `views:${id}`;
    let live = true;
    const load = async () => {
      try {
        const saved = sessionStorage.getItem(key);
        if (saved) return Number(saved);
      } catch {}
      const res = await fetch(`/api/views/${id}`, { method: "POST" });
      const total = res.ok ? (await res.json()).views : null;
      if (typeof total !== "number") return null;
      try {
        sessionStorage.setItem(key, String(total));
      } catch {}
      return total;
    };
    load().then((n) => live && setViews(n)).catch(() => {});
    return () => {
      live = false;
    };
  }, [id]);

  return <>조회 {views === null ? "–" : views.toLocaleString("ko-KR")}</>;
}
