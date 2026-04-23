type Product3DFallbackProps = {
  title?: string;
};

export function Product3DFallback({ title }: Product3DFallbackProps) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center p-8"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:40px_40px]" />
      <span className="relative text-center text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
        3D preview
        {title ? (
          <span className="mt-2 block font-display text-lg font-semibold tracking-tight text-foreground/90">
            {title}
          </span>
        ) : null}
      </span>
    </div>
  );
}
