"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { HP_BANDS } from "@/lib/hp-bands";
import { CONDITION_LABELS } from "@/lib/labels";

/** Hero "Shop by horsepower" quick selector. */
export function HpSelector() {
  const router = useRouter();
  const [band, setBand] = useState(HP_BANDS[1].slug);
  const [condition, setCondition] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/outboards/${band}${condition ? `?condition=${condition}` : ""}`);
      }}
      className="rounded-2xl bg-white p-4 text-navy shadow-2xl sm:p-5"
    >
      <p className="mb-3 text-sm font-bold">Shop by horsepower</p>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label className="block">
          <span className="sr-only">Horsepower range</span>
          <select value={band} onChange={(e) => setBand(e.target.value)} className="h-12 w-full rounded-md border bg-white px-3 text-base font-semibold">
            {HP_BANDS.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="sr-only">Condition</span>
          <select value={condition} onChange={(e) => setCondition(e.target.value)} className="h-12 w-full rounded-md border bg-white px-3 text-base font-semibold">
            <option value="">Any condition</option>
            {Object.entries(CONDITION_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn-enquire h-12 px-6 text-base">
          Show engines <ArrowRight className="size-4" />
        </button>
      </div>
    </form>
  );
}
