import { cn } from "@/lib/utils";

/** Text-and-mark logo. Replace with the owner's real logo file when supplied. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <rect width="40" height="40" rx="8" fill={inverted ? "#FFFFFF" : "#0B1F33"} />
        <path d="M13 9h11a3 3 0 0 1 3 3v6H13V9Z" fill="#FF6B1A" />
        <path d="M17 18h6v11l-3 3-3-3V18Z" fill={inverted ? "#0B1F33" : "#FFFFFF"} />
        <path d="M14 31h12" stroke={inverted ? "#0B1F33" : "#FFFFFF"} strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="leading-none">
        <span className={cn("block font-heading text-[15px] font-extrabold tracking-tight", inverted ? "text-white" : "text-navy")}>
          CLASSIC OUTBOARD
        </span>
        <span className={cn("block text-[11px] font-semibold tracking-[0.22em]", inverted ? "text-marine" : "text-marine")}>
          ENGINES
        </span>
      </span>
    </span>
  );
}
