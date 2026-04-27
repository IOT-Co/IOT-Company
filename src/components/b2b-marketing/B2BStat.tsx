type B2BStatProps = {
  value: string;
  label: string;
  className?: string;
};

export function B2BStat({ value, label, className = "" }: B2BStatProps) {
  return (
    <div className={`text-center ${className}`}>
      <p
        className="font-[family-name:var(--font-b2b-display)] text-3xl font-semibold tracking-tight sm:text-4xl"
        style={{ color: "var(--b2b-teal-dark)" }}
      >
        {value}
      </p>
      <p className="mt-1 text-xs font-medium uppercase tracking-widest text-[#0f6e56]/90">
        {label}
      </p>
    </div>
  );
}
