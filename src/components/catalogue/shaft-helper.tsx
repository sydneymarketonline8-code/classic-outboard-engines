import Link from "next/link";
import type { ShaftLength } from "@prisma/client";
import { SHAFT_INCHES, SHAFT_LABELS } from "@/lib/labels";

/** "How to measure your transom" explainer with a simple diagram. */
export function ShaftHelper({ current }: { current?: ShaftLength | null }) {
  return (
    <details className="group rounded-xl border bg-white p-5">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
        Shaft length: how to measure your transom
        <span className="text-xl text-marine transition group-open:rotate-45" aria-hidden="true">
          +
        </span>
      </summary>
      <div className="mt-4 grid gap-5 sm:grid-cols-[160px_1fr]">
        <svg viewBox="0 0 160 170" className="w-full max-w-[160px]" role="img" aria-label="Diagram: measure from the top of the transom straight down to the bottom of the hull">
          <path d="M20 30 L120 30 L120 140 L20 120 Z" fill="#EEF1F4" stroke="#0B1F33" strokeWidth="2" />
          <line x1="20" y1="150" x2="150" y2="150" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="138" y1="30" x2="138" y2="140" stroke="#FF6B1A" strokeWidth="3" />
          <path d="M132 36 L138 28 L144 36 M132 134 L138 142 L144 134" fill="none" stroke="#FF6B1A" strokeWidth="3" />
          <text x="30" y="22" fontSize="11" fill="#0B1F33" fontWeight="600">
            Transom top
          </text>
          <text x="40" y="165" fontSize="10" fill="#475569">
            Hull bottom (centre)
          </text>
        </svg>
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            Measure straight down the centre of the transom, from the top edge to the bottom of the hull. Do not measure along a sloping
            transom. Then pick the shaft that matches:
          </p>
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th className="py-1 font-medium">Transom height</th>
                <th className="py-1 font-medium">Shaft</th>
              </tr>
            </thead>
            <tbody>
              {(Object.keys(SHAFT_LABELS) as ShaftLength[]).map((s) => (
                <tr key={s} className={s === current ? "font-bold text-marine-600" : ""}>
                  <td className="border-t py-1.5">
                    {SHAFT_INCHES[s] - 1}–{SHAFT_INCHES[s] + 2}&quot; ({Math.round((SHAFT_INCHES[s] - 1) * 2.54)}–{Math.round((SHAFT_INCHES[s] + 2) * 2.54)} cm)
                  </td>
                  <td className="border-t py-1.5">
                    {SHAFT_LABELS[s]}
                    {s === current ? " ← this engine" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-muted-foreground">
            Not sure? Add your measurement to your enquiry and we will confirm it fits.{" "}
            <Link href="/guides/shaft-length-explained" className="font-semibold text-foreground underline">
              Read the full guide
            </Link>
          </p>
        </div>
      </div>
    </details>
  );
}
