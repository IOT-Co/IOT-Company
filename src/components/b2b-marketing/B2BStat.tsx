type B2BStatProps = {
  value: string;
  label: string;
  className?: string;
};

export function B2BStat({ value, label, className = "" }: B2BStatProps) {
  return (
    <div className={`text-center ${className}`}>
      <p className="font-[family-name:var(--font-b2b-display)] text-4xl font-bold tracking-tight text-[#0f172a] sm:text-[2.75rem]">
        {value}
      </p>
      <div className="mx-auto mt-3 h-[3px] w-10 rounded-full bg-gradient-to-r from-[#2563eb] to-[#60a5fa]" />
      <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2563eb]/80">
        {label}
      </p>
    </div>
  );
}
