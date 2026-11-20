import { cn } from "@/lib/utils";

/**
 * Classic Outboard Engines mark: a classic tiller outboard riding the
 * waterline inside a navy roundel with a marine-orange ring.
 */
export function LogoMark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("shrink-0", className)} aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill={onDark ? "#163454" : "#0B1F33"} />
      <circle cx="32" cy="32" r="28" fill="none" stroke="#FF6B1A" strokeWidth="1.6" />
      <path
        d="M8.5 44.2c3.3 0 3.3-2.5 6.6-2.5s3.3 2.5 6.6 2.5 3.3-2.5 6.6-2.5 3.3 2.5 6.6 2.5 3.3-2.5 6.6-2.5 3.3 2.5 6.6 2.5 3.3-2.5 6.6-2.5"
        fill="none"
        stroke="#FF6B1A"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M13 49.4c3.2 0 3.2-2.1 6.4-2.1s3.2 2.1 6.4 2.1 3.2-2.1 6.4-2.1 3.2 2.1 6.4 2.1 3.2-2.1 6.4-2.1 3.2 2.1 6.4 2.1"
        fill="none"
        stroke="#5E87AD"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <g fill="#FFFFFF">
        <path d="M23.6 25.4v-6.9c0-4.1 3.3-7.4 7.4-7.4h4c4.1 0 7.4 3.3 7.4 7.4v6.9z" />
        <rect x="22.4" y="24.4" width="21.2" height="4.4" rx="1.4" />
        <path d="M24.4 21.4 15.2 20a1.9 1.9 0 0 0-.6 3.8l9.8 1z" />
        <rect x="11.4" y="19.4" width="5.6" height="4.2" rx="2.1" transform="rotate(8 14.2 21.5)" />
        <path d="M29.2 28.8h7.6l-.9 12.6h-5.8z" />
        <rect x="24.6" y="40.9" width="16.8" height="2.5" rx="1.25" />
        <path d="M29.6 43.4h6.8v3.6c0 1.8-1.4 3.2-3.2 3.2h-.4c-1.8 0-3.2-1.4-3.2-3.2z" />
        <path d="M31.7 50.2h2.6l-.6 4.4h-1.4z" />
      </g>
      <rect x="24.8" y="21.2" width="16.4" height="1.8" rx=".9" fill="#FF6B1A" />
      <g fill="#FF6B1A">
        <path d="M38.2 46.6c1.6-.4 2.6-2.4 2.4-4.6-.1-.9-1.2-1.1-1.6-.3-.7 1.4-1.2 3.1-.8 4.9z" />
        <path d="M38.2 46.6c1.6.4 2.6 2.4 2.4 4.6-.1.9-1.2 1.1-1.6.3-.7-1.4-1.2-3.1-.8-4.9z" />
        <circle cx="37.6" cy="46.6" r="1.25" />
      </g>
    </svg>
  );
}

/** Full lockup: mark + wordmark. `inverted` for dark backgrounds. */
export function Logo({ className, inverted = false, compact = false }: { className?: string; inverted?: boolean; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark onDark={inverted} className={compact ? "size-9" : "size-10 sm:size-11"} />
      <span className="flex flex-col leading-none">
        <span className={cn("font-heading text-[15px] font-extrabold tracking-[-0.01em] sm:text-[17px]", inverted ? "text-white" : "text-navy")}>
          CLASSIC OUTBOARD
        </span>
        <span className="mt-1 flex items-center gap-1.5">
          <span className="h-[2px] w-3 rounded-full bg-marine sm:w-4" aria-hidden="true" />
          <span className="text-[10px] font-bold tracking-[0.42em] text-marine sm:text-[11px]">ENGINES</span>
          <span className="h-[2px] w-3 rounded-full bg-marine sm:w-4" aria-hidden="true" />
        </span>
      </span>
    </span>
  );
}
