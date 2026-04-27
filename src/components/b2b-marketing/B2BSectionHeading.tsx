type B2BSectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
  /** Use on dark green hero bands */
  tone?: "default" | "onDark";
  align?: "start" | "center";
};

export function B2BSectionHeading({
  eyebrow,
  title,
  description,
  className = "",
  tone = "default",
  align = "start",
}: B2BSectionHeadingProps) {
  const isDark = tone === "onDark";
  const alignCls = align === "center" ? "text-center mx-auto" : "";
  const descMax = align === "center" ? "max-w-2xl mx-auto" : "max-w-2xl";

  return (
    <div className={`${alignCls} ${className}`.trim()}>
      <p
        className={`text-xs font-semibold uppercase tracking-[0.2em] ${
          isDark ? "text-[#5dcaa5]" : "text-[#0f6e56]"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`mt-2 font-[family-name:var(--font-b2b-display)] text-2xl font-semibold tracking-tight sm:text-3xl ${
          isDark ? "text-white" : "text-[#04342c]"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-3 ${descMax} text-sm leading-relaxed sm:text-base ${
            isDark ? "text-white/72" : "text-[#04342c]/75"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
