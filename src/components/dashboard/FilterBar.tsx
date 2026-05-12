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
      className={`flex flex-wrap gap-1.5 ${className}`}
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
          className={`rounded-lg border px-3 py-1.5 text-[11.5px] font-semibold transition-all duration-150 ${
            value === opt.id
              ? "border-[#2563eb]/40 bg-[#dbeafe] text-[#2563eb] shadow-sm"
              : "border-border bg-surface text-muted-foreground hover:border-border-strong hover:bg-surface-hover hover:text-foreground"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
