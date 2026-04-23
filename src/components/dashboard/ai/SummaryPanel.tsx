"use client";

export function SummaryPanel({
  title,
  text,
  footer,
}: {
  title: string;
  text: string;
  footer?: string;
}) {
  return (
    <div className="tg-card p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </p>
      <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-muted">
        {text}
      </pre>
      {footer ? (
        <p className="mt-3 text-[10px] text-muted-foreground">{footer}</p>
      ) : null}
    </div>
  );
}
