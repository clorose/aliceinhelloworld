"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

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
        {copied ? (
          <Check className="w-4 h-4 text-green-400" />
        ) : (
          <Copy className="w-4 h-4" />
        )}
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
    <div className="mr-3 inline-flex min-w-[120px] flex-col rounded-md border border-line bg-paper-raised px-4 py-3">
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
