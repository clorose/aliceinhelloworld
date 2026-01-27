"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/post-body";

/** Right-column "On this page": highlights the section currently being read */
export function PostToc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter((el): el is HTMLElement => !!el);
    const update = () => {
      let current = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top < 120) current = el.id;
      // At the bottom of the page, headings near the end can never reach the 120px line;
      // pick the last one that is on screen instead.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) for (const el of els) if (el.getBoundingClientRect().top < window.innerHeight) current = el.id;
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [headings]);

  if (headings.length === 0) return null;
  return (
    <nav aria-label="이 글의 목차">
      <p className="blog-kicker mb-3">On this page</p>
      {headings.map((h) => (
        <a key={h.id} href={`#${h.id}`} aria-current={active === h.id ? "location" : undefined} className={h.depth === 3 ? "is-sub" : undefined}>
          {h.text}
        </a>
      ))}
    </nav>
  );
}
