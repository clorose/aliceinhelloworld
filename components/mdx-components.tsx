"use client";

import React, { useRef, useState } from "react";

// Code block with copy button
export function Pre({ children, ...props }: React.HTMLProps<HTMLPreElement>) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    // Extract text content from children
    const codeElement = React.Children.toArray(children).find(
      (child) => React.isValidElement(child) && child.type === "code"
    );

    if (React.isValidElement(codeElement)) {
      const props = codeElement.props as { children?: React.ReactNode };
      const textContent = getTextContent(props.children);
      navigator.clipboard.writeText(textContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Recursively extract text content
  const getTextContent = (node: React.ReactNode): string => {
    if (typeof node === "string") return node;
    if (typeof node === "number") return String(node);
    if (Array.isArray(node)) return node.map(getTextContent).join("");
    if (React.isValidElement(node)) {
      const props = node.props as { children?: React.ReactNode };
      return getTextContent(props.children);
    }
    return "";
  };

  return (
    <div className="group relative">
      <pre
        className="overflow-x-auto rounded-lg p-4"
        {...props}
      >
        {children}
      </pre>
      <button
        onClick={handleCopy}
        className="absolute top-2 right-2 rounded-md bg-white/10 p-2 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white/20 focus-visible:opacity-100"
        aria-label={copied ? "복사됨" : "코드 복사"}
      >
        {copied ? "복사됨" : "복사"}
      </button>
    </div>
  );
}

// Headings, paragraphs, lists are styled by .prose-alice (globals.css).
// Named exports (not one object): a "use client" object can't be spread on the server.

const ALERT_BORDER = {
  info: "border-cat-dev",
  warning: "border-amber-500",
  error: "border-cat-trpg",
} as const;

export function Alert({
  title,
  children,
  type = "info",
}: {
  title?: string;
  children: React.ReactNode;
  type?: keyof typeof ALERT_BORDER;
}) {
  return (
    <div role="note" className={`rounded-r-md border-l-4 bg-wash px-5 py-4 ${ALERT_BORDER[type]}`}>
      {title && <p className="font-semibold text-ink">{title}</p>}
      <div className="text-[15px] text-ink">{children}</div>
    </div>
  );
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="stat mr-3 inline-flex min-w-[120px] flex-col rounded-md border border-line bg-paper-raised px-4 py-3">
      <span className="text-2xl font-bold text-ink tabular-nums">{value}</span>
      <span className="text-[13px] text-ink-muted">{label}</span>
    </div>
  );
}

/** Inline term with a hover / focus explanation: <Term tip="...">keep-all</Term> */
export function Term({ children, tip, title }: { children: React.ReactNode; tip: string; title?: string }) {
  return (
    <span className="term-tip" tabIndex={0}>
      {children}
      <span className="term-popover" role="tooltip">
        <strong>{title ?? children}</strong>
        {tip}
      </span>
    </span>
  );
}

/** Collapsible aside for background, logs, long tables: <Fold title="...">...</Fold> */
export function Fold({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="fold-box" open={open}>
      <summary>
        <span>{title}</span>
        <span className="fold-chevron" aria-hidden>▾</span>
      </summary>
      <div className="fold-content">{children}</div>
    </details>
  );
}

/** Post image (made by lib/remark-figure.mjs from ![alt](./a.png "caption")): lazy, sized, opens full size on click */
export function Figure({ src, alt, width, height, caption }: { src: string; alt: string; width?: number; height?: number; caption?: string }) {
  const zoom = useRef<HTMLDialogElement>(null);
  return (
    <figure className="post-figure">
      <button type="button" className="post-figure-open" onClick={() => zoom.current?.showModal()} aria-label={`${alt} (크게 보기)`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- plain img: next/image would use Vercel's paid image optimisation */}
        <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
      </button>
      {caption && <figcaption>{caption}</figcaption>}
      <dialog ref={zoom} className="post-figure-zoom" aria-label={alt} onClick={() => zoom.current?.close()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" />
        <button type="button" className="post-figure-close" aria-label="닫기">✕</button>
      </dialog>
    </figure>
  );
}
