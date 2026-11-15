import type { EnquiryStatus } from "@prisma/client";
import { ENQUIRY_STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const STYLES: Record<EnquiryStatus, string> = {
  NEW: "bg-marine text-white",
  REPLIED: "bg-sky-100 text-sky-800",
  QUOTED: "bg-violet-100 text-violet-800",
  WON: "bg-emerald-100 text-emerald-800",
  LOST: "bg-grey-200 text-grey-600",
  SPAM: "bg-red-100 text-red-700",
};

export function StatusBadge({ status, className }: { status: EnquiryStatus; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold", STYLES[status], className)}>
      {ENQUIRY_STATUS_LABELS[status]}
    </span>
  );
}
