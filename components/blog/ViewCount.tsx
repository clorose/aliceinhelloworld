"use client";

import { useEffect, useState } from "react";

/** Post views: the server's count, then counts this visit once per browser session and shows the new total */
export function ViewCount({ id, initial }: { id: string; initial: number }) {
  const [views, setViews] = useState(initial);

  useEffect(() => {
    const seen = `viewed:${id}`;
    try {
      if (sessionStorage.getItem(seen)) return;
      sessionStorage.setItem(seen, "1");
    } catch {}
    fetch(`/api/views/${id}`, { method: "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => typeof d?.views === "number" && setViews(d.views))
      .catch(() => {});
  }, [id]);

  return <>조회 {views.toLocaleString("ko-KR")}</>;
}
