const authRingTransition =
  "rounded-sm border border-border bg-background text-sm text-foreground transition-[border-color,box-shadow] duration-200 focus:border-accent/50 focus:outline-none focus:ring-2 focus:ring-accent/35 focus:ring-offset-0 focus-visible:border-accent/50";

/** Core input surface (no vertical margin — spacing comes from label gap). */
export const authControlClass = `w-full ${authRingTransition}`;

/** Standard single-line fields with top margin after label. */
export const authFieldClass = `${authControlClass} mt-2 px-4 py-3`;

/** Denser fields (e.g. compact sign-up). */
export const authFieldDenseClass = `${authControlClass} mt-1.5 px-3 py-2.5`;

export const authLabelClass =
  "block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground";

export const authLabelDenseClass =
  "block text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground";
