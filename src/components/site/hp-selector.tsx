"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

type Option = { value: string; label: string; count: number };

/** Hero "Shop by horsepower" quick selector. Only offers ranges and conditions that have stock. */
export function HpSelector({ bands, conditions }: { bands: Option[]; conditions: Option[] }) {
  const router = useRouter();
  const available = bands.filter((b) => b.count > 0);
  const [band, setBand] = useState(available[0]?.value ?? "");
  const [condition, setCondition] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(band ? `/outboards/${band}${condition ? `?condition=${condition}` : ""}` : `/outboards${condition ? `?condition=${condition}` : ""}`);
      }}
      className="rounded-2xl bg-white p-4 text-navy shadow-2xl sm:p-5"
    >
      <p className="mb-3 text-sm font-bold">Shop by horsepower</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Horsepower range</span>
          <select value={band} onChange={(e) => setBand(e.target.value)} className="h-12 w-full rounded-md border bg-white px-3 text-base font-semibold">
            <option value="">Any horsepower</option>
            {available.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label} ({b.count})
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="sr-only">Condition</span>
          <select value={condition} onChange={(e) => setCondition(e.target.value)} className="h-12 w-full rounded-md border bg-white px-3 text-base font-semibold">
            <option value="">Any condition</option>
            {conditions
              .filter((c) => c.count > 0)
              .map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
          </select>
        </label>
        <button type="submit" className="btn-enquire h-12 px-6 text-base sm:col-span-2">
          Show engines <ArrowRight className="size-4" />
        </button>
      </div>
    </form>
  );
}
