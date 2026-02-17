"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/post-body";

/** Section numbers as the body prints them: h2 → 01, 02 …; h3 under the second h2 → 2.1, 2.2 … */
function numbered(headings: Heading[]) {
  let h2 = 0, h3 = 0;
  return headings.map((h) => {
    if (h.depth === 2) { h2 += 1; h3 = 0; return { ...h, num: String(h2).padStart(2, "0") }; }
    h3 += 1;
    return { ...h, num: `${Math.max(h2, 1)}.${h3}` };
  });
}

/** Right column "문서 목차": highlights the section being read (a heading counts once it passes 35% of the screen) */
export function PostToc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter((el): el is HTMLElement => !!el);
    const update = () => {
      let current = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = el.id;
      // At the bottom of the page the last headings can never reach that line; take the last one on screen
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
    <nav aria-label="이 글의 목차" className="blog-toc">
      <p className="blog-rail-title"><span>문서 목차</span><span>INDEX</span></p>
      {numbered(headings).map((h) => (
        <a key={h.id} href={`#${h.id}`} aria-current={active === h.id ? "location" : undefined} className={h.depth === 3 ? "is-sub" : undefined}>
          <span>{h.depth === 3 && "↳ "}{h.text}</span>
          <span className="blog-toc-num">{h.num}</span>
        </a>
      ))}
    </nav>
  );
}

/** How far down the page the reader is, as "64%" */
export function ReadPercent() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.round(Math.min(1, window.scrollY / max) * 100) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return <>{pct}%</>;
}
