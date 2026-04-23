"use client";

type FilterOption<T extends string> = { id: T; label: string };

type FilterBarProps<T extends string> = {
  options: readonly FilterOption<T>[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
};

export function FilterBar<T extends string>({
  options,
  value,
  onChange,
  className = "",
}: FilterBarProps<T>) {
  return (
    <div
      className={`flex flex-wrap gap-2 ${className}`}
      role="tablist"
      aria-label="Filters"
    >
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          role="tab"
          aria-selected={value === opt.id}
          onClick={() => onChange(opt.id)}
          className={`rounded-sm border px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors ${
            value === opt.id
              ? "border-accent/50 bg-accent/15 text-foreground"
              : "border-border text-muted hover:border-border-strong hover:text-foreground"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
