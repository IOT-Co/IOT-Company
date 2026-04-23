"use client";

import React from "react";

// ---------------------------------------------------------------------------
// Inline parser: **bold** and _italic_
// ---------------------------------------------------------------------------

function parseInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|_[^_\s][^_]*[^_\s]_|_[^_\s]_)/);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={i} className="font-semibold text-foreground">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("_") && part.endsWith("_") && part.length > 2) {
          return (
            <em key={i} className="italic text-muted-foreground">
              {part.slice(1, -1)}
            </em>
          );
        }
        return part || null;
      })}
    </>
  );
}

// ---------------------------------------------------------------------------
// Block detection helpers
// ---------------------------------------------------------------------------

function isSectionHeader(line: string): boolean {
  const t = line.trim();
  if (t.length < 3 || t.length > 60) return false;
  // e.g. "PROJECT UNDERSTANDING:", "COST ESTIMATE", "RISK ANALYSIS:"
  return /^[A-Z][A-Z\s&\-()]+:?\s*$/.test(t);
}

// ---------------------------------------------------------------------------
// Block types
// ---------------------------------------------------------------------------

type Block =
  | { type: "header"; text: string }
  | { type: "paragraph"; lines: string[] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] };

function parseBlocks(text: string): Block[] {
  const lines = text.split("\n");
  const blocks: Block[] = [];

  let paraLines: string[] = [];
  let ulItems: string[] = [];
  let olItems: string[] = [];

  function flush() {
    if (paraLines.length) {
      blocks.push({ type: "paragraph", lines: [...paraLines] });
      paraLines = [];
    }
    if (ulItems.length) {
      blocks.push({ type: "ul", items: [...ulItems] });
      ulItems = [];
    }
    if (olItems.length) {
      blocks.push({ type: "ol", items: [...olItems] });
      olItems = [];
    }
  }

  function flushExcept(keep: "para" | "ul" | "ol") {
    if (keep !== "para" && paraLines.length) {
      blocks.push({ type: "paragraph", lines: [...paraLines] });
      paraLines = [];
    }
    if (keep !== "ul" && ulItems.length) {
      blocks.push({ type: "ul", items: [...ulItems] });
      ulItems = [];
    }
    if (keep !== "ol" && olItems.length) {
      blocks.push({ type: "ol", items: [...olItems] });
      olItems = [];
    }
  }

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === "") {
      flush();
      continue;
    }

    if (isSectionHeader(trimmed)) {
      flush();
      blocks.push({ type: "header", text: trimmed.replace(/:$/, "") });
      continue;
    }

    const ulMatch = trimmed.match(/^[-*•]\s+(.+)/);
    if (ulMatch) {
      flushExcept("ul");
      ulItems.push(ulMatch[1]);
      continue;
    }

    const olMatch = trimmed.match(/^(\d+)[.)]\s+(.+)/);
    if (olMatch) {
      flushExcept("ol");
      olItems.push(olMatch[2]);
      continue;
    }

    // Regular paragraph text
    flushExcept("para");
    paraLines.push(trimmed);
  }

  flush();
  return blocks;
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------

export function MarkdownText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const blocks = parseBlocks(text);

  return (
    <div className={`space-y-2 ${className}`}>
      {blocks.map((block, i) => {
        if (block.type === "header") {
          return (
            <p
              key={i}
              className="pt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-accent/80"
            >
              {block.text}
            </p>
          );
        }

        if (block.type === "paragraph") {
          return (
            <p key={i} className="text-sm leading-relaxed text-muted">
              {block.lines.map((line, j) => (
                <React.Fragment key={j}>
                  {j > 0 && " "}
                  {parseInline(line)}
                </React.Fragment>
              ))}
            </p>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={i} className="space-y-1.5">
              {block.items.map((item, j) => (
                <li key={j} className="flex items-start gap-2 text-sm leading-relaxed text-muted">
                  <span className="mt-[0.4rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent/50" />
                  <span>{parseInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={i} className="space-y-1.5">
              {block.items.map((item, j) => (
                <li key={j} className="flex items-start gap-2 text-sm leading-relaxed text-muted">
                  <span className="mt-0.5 w-5 shrink-0 text-[10px] font-bold tabular-nums text-accent/70">
                    {j + 1}.
                  </span>
                  <span>{parseInline(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        return null;
      })}
    </div>
  );
}
