/** Neutral line drawing used when an engine has no photos yet. */
export function EnginePlaceholder({ label = "Photo coming soon" }: { label?: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-grey-400">
      <svg viewBox="0 0 80 120" className="h-3/5 w-auto" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M20 8h34a10 10 0 0 1 10 10v26H20V8Z" />
        <path d="M20 44h44l-6 10H26l-6-10Z" />
        <path d="M34 54h14v40H34z" />
        <path d="M30 94h22l-4 10H34l-4-10Z" />
        <path d="M41 104v8M28 110h26" />
        <path d="M10 28h10M10 22v12" />
      </svg>
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}
