import type { StockStatus } from "@prisma/client";
import { STOCK_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const DOT: Record<StockStatus, string> = {
  IN_STOCK: "bg-emerald-500",
  LOW_STOCK: "bg-amber-500",
  OUT_OF_STOCK: "bg-grey-400",
  AVAILABLE_TO_ORDER: "bg-sky-500",
};

/** Shows the owner's real stock status. Never invents urgency. */
export function StockBadge({ status, leadTime, className }: { status: StockStatus; leadTime?: string | null; className?: string }) {
  return (
    <p className={cn("inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground", className)}>
      <span className={cn("size-2 rounded-full", DOT[status])} aria-hidden="true" />
      {STOCK_LABELS[status]}
      {status === "AVAILABLE_TO_ORDER" && leadTime ? ` · ${leadTime}` : ""}
    </p>
  );
}
