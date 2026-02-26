"use client";

import Link from "next/link";
import { catStyle } from "@/lib/domains";
import { useRef, useState } from "react";
import { cn } from "@/lib/design-tokens";

// Home "reading room" (design-proposals/home-seogo-a-1.html): latest post on the desk, call-number
// summary, and a drawer that previews a few posts of the chosen domain / category; the most used tags sit under the drawer.

export interface ShelfPost {
  id: string;
  href: string;
  title: string;
  desc: string;
  date: string;
  domain: string; // 'ai'
  category: string; // 'ai/img'
  callNo: string; // '001.9-IMG'
}

export interface Drawer {
  key: string; // 'recent' | 'ai' | 'ai/img'
  label: string;
  sub: boolean;
  depth: number;
  count: number;
  title: string;
  href: string;
  linkLabel: string;
  posts: ShelfPost[]; // a few, newest first
}

export interface Meter {
  key: string;
  code: string; // '000 AI'
  count: number;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function HomeShelf({ featured, wing, meters, drawers, total, tags }: { featured: ShelfPost; wing: string; meters: Meter[]; drawers: Drawer[]; total: number; tags: { name: string; count: number; href: string }[] }) {
  const [active, setActive] = useState("recent");
  const [view, setView] = useState<"cards" | "ledger">("cards");
  const workspace = useRef<HTMLElement>(null);
  const drawer = drawers.find((d) => d.key === active) ?? drawers[0];
  // a full drawer (as many posts as the recent one) may stretch to the drawer column; a short one keeps its natural height
  const full = drawer.posts.length >= drawers[0].posts.length ? "" : undefined;

  return (
    <>
      <section className="shelf-desk" aria-label="오늘의 열람대와 청구기호 분류표">
        <Link href={featured.href} className="shelf-featured" style={catStyle(featured.domain)}>
          <div>
            <div className="shelf-featured-head">
              <span><span className="shelf-badge">신규 입수</span> 청구기호 {featured.callNo}</span>
              <span>{featured.date}</span>
            </div>
            <h2>{featured.title}</h2>
            <p>{featured.desc}</p>
          </div>
          <div className="shelf-featured-foot">
            <span className="shelf-mono">서고 위치: {wing} · {featured.category}</span>
            <span className="shelf-read">본문 열람 →</span>
          </div>
        </Link>

        <aside className="shelf-index">
          <div>
            <h2>청구기호 분류표</h2>
            <p>분야를 누르면 아래 서랍에서 최신 기록을 미리 봅니다.</p>
            <div className="shelf-meters">
              {meters.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className="shelf-meter"
                  onClick={() => {
                    setActive(m.key);
                    workspace.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  <span className="shelf-code" style={catStyle(m.key)}>{m.code}</span>
                  <span className="shelf-bar"><span style={{ ...catStyle(m.key), width: `${(m.count / total) * 100}%` }} /></span>
                  <span className="shelf-mono">{m.count}권</span>
                </button>
              ))}
            </div>
          </div>
          <Link href="/category" className="shelf-index-link">
            <span>전체 장서 목록</span>
            <span>/category →</span>
          </Link>
        </aside>
      </section>

      <section ref={workspace} className="shelf-workspace" aria-label="목록 서랍 미리보기">
        <aside className="shelf-drawer">
          <div className="shelf-panel">
            <h3 className="shelf-panel-title">목록 서랍 (미리보기)</h3>
            <ul>
              {drawers.map((d) => (
                <li key={d.key}>
                  <button type="button" aria-pressed={d.key === active} onClick={() => setActive(d.key)} className={cn("shelf-drawer-btn", d.sub && "is-sub")} style={d.sub ? { paddingLeft: 22 + d.depth * 14 } : undefined}>
                    <span className="shelf-drawer-name">{d.label}</span>
                    <span className="shelf-mono">{pad(d.count)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {tags.length > 0 && (
            <div className="shelf-panel">
              <h3 className="shelf-panel-title">자주 쓴 태그</h3>
              <ul className="shelf-tags">
                {tags.map((t) => (
                  <li key={t.name}>
                    <Link href={t.href} className="shelf-tag">#{t.name}<span className="shelf-mono">{t.count}</span></Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        <div className="min-w-0">
          <div className="shelf-controls">
            <h2>{drawer.title}</h2>
            <div className="shelf-toggle" role="group" aria-label="보기 방식">
              <button type="button" aria-pressed={view === "cards"} onClick={() => setView("cards")}>카드</button>
              <button type="button" aria-pressed={view === "ledger"} onClick={() => setView("ledger")}>대장</button>
            </div>
          </div>

          {view === "cards" ? (
            <div className="shelf-cards" data-full={full}>
              {drawer.posts.map((p) => (
                <Link key={p.id} href={p.href} className="shelf-card">
                  <div>
                    <div className="shelf-card-top">
                      <span className="shelf-pill" style={catStyle(p.domain)}>{p.category}</span>
                      <span className="shelf-mono">{p.date}</span>
                    </div>
                    <h3>{p.title}</h3>
                    <p>{p.desc}</p>
                  </div>
                  <div className="shelf-card-foot">
                    <span>청구기호 {p.callNo}</span>
                    <span className="shelf-punch" aria-hidden />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="shelf-ledger" data-full={full}>
              {drawer.posts.map((p) => (
                <Link key={p.id} href={p.href} className="shelf-ledger-row">
                  <span className="shelf-mono">{p.callNo}</span>
                  <span className="shelf-mono">{p.date}</span>
                  <div className="min-w-0">
                    <strong><span className="shelf-pill" style={catStyle(p.domain)}>{p.category}</span>{p.title}</strong>
                    <p>{p.desc}</p>
                  </div>
                  <span className="shelf-read" aria-hidden>→</span>
                </Link>
              ))}
            </div>
          )}

          <div className="shelf-handoff">
            <Link href={drawer.href} className="shelf-handoff-btn">{drawer.linkLabel} 보기 ({drawer.count}권) →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
