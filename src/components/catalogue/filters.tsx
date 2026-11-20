"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { HP_BANDS } from "@/lib/hp-bands";
import { CONDITION_LABELS, SHAFT_LABELS, START_LABELS, STEERING_LABELS, STROKE_LABELS } from "@/lib/labels";
import { SORT_OPTIONS } from "@/lib/filters";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type Facets = {
  brands: { name: string; slug: string; _count: { products: number } }[];
  priceMin: number;
  priceMax: number;
};

type Counts = Record<"condition" | "stroke" | "shaft" | "start" | "steering" | "bands", Record<string, number>>;

type Props = { facets: Facets; counts?: Counts; hideBrand?: boolean; hideHp?: boolean };

const GROUPS: { key: Exclude<keyof Counts, "bands">; title: string; labels: Record<string, string> }[] = [
  { key: "condition", title: "Condition", labels: CONDITION_LABELS },
  { key: "stroke", title: "Stroke", labels: STROKE_LABELS },
  { key: "shaft", title: "Shaft length", labels: SHAFT_LABELS },
  { key: "start", title: "Start type", labels: START_LABELS },
  { key: "steering", title: "Steering", labels: STEERING_LABELS },
];

function useFilterNav() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();

  const getList = (key: string) => (sp.get(key) ?? "").split(",").filter(Boolean);

  const push = (mutate: (p: URLSearchParams) => void) => {
    const p = new URLSearchParams(sp.toString());
    mutate(p);
    p.delete("page");
    const qs = p.toString();
    start(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  const toggle = (key: string, value: string) =>
    push((p) => {
      const cur = new Set((p.get(key) ?? "").split(",").filter(Boolean));
      if (cur.has(value)) cur.delete(value);
      else cur.add(value);
      if (cur.size) p.set(key, [...cur].join(","));
      else p.delete(key);
    });

  const setRange = (minKey: string, maxKey: string, min?: number | null, max?: number | null) =>
    push((p) => {
      if (min != null) p.set(minKey, String(min));
      else p.delete(minKey);
      if (max != null) p.set(maxKey, String(max));
      else p.delete(maxKey);
    });

  return { sp, getList, toggle, setRange, push, pending, pathname, router };
}

function FilterPanel({ facets, counts, hideBrand, hideHp }: Props) {
  const { sp, getList, toggle, setRange, push } = useFilterNav();
  const hpMin = sp.get("hpMin");
  const hpMax = sp.get("hpMax");
  const [pMin, setPMin] = useState(sp.get("priceMin") ?? "");
  const [pMax, setPMax] = useState(sp.get("priceMax") ?? "");

  const activeCount = [...sp.keys()].filter((k) => !["sort", "page", "q"].includes(k)).length;

  return (
    <div className="space-y-6">
      {activeCount > 0 && (
        <button
          type="button"
          onClick={() => push((p) => [...p.keys()].filter((k) => k !== "sort" && k !== "q").forEach((k) => p.delete(k)))}
          className="inline-flex items-center gap-1 text-sm font-semibold text-marine-600 hover:underline"
        >
          <X className="size-4" /> Clear all filters
        </button>
      )}

      {!hideBrand && facets.brands.length > 0 && (
        <Group title="Brand">
          {facets.brands.map((b) => (
            <Check key={b.slug} checked={getList("brand").includes(b.slug)} onChange={() => toggle("brand", b.slug)} label={b.name} count={b._count.products} />
          ))}
        </Group>
      )}

      {!hideHp && (
        <Group title="Horsepower">
          {HP_BANDS.map((band) => {
            const active = hpMin === String(band.min) && hpMax === String(band.max);
            const n = counts?.bands[band.slug];
            if (counts && !n && !active) return null;
            return (
              <Check
                key={band.slug}
                checked={active}
                onChange={() => (active ? setRange("hpMin", "hpMax", null, null) : setRange("hpMin", "hpMax", band.min, band.max))}
                label={band.label}
                count={n}
                radio
              />
            );
          })}
        </Group>
      )}

      {GROUPS.map((g) => {
        const selected = getList(g.key);
        // Hide options with no stock, and groups where there is nothing to choose between.
        const options = Object.entries(g.labels).filter(([v]) => !counts || (counts[g.key][v] ?? 0) > 0 || selected.includes(v));
        if (options.length === 0 || (counts && options.length === 1 && selected.length === 0)) return null;
        return (
          <Group key={g.key} title={g.title}>
            {options.map(([v, l]) => (
              <Check key={v} checked={selected.includes(v)} onChange={() => toggle(g.key, v)} label={l} count={counts?.[g.key][v]} />
            ))}
          </Group>
        );
      })}

      {facets.priceMax > 0 && (
        <Group title="Price">
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setRange("priceMin", "priceMax", pMin ? Number(pMin) : null, pMax ? Number(pMax) : null);
            }}
          >
            <input value={pMin} onChange={(e) => setPMin(e.target.value)} type="number" min={0} placeholder="Min" aria-label="Minimum price" className="h-9 w-full rounded-md border px-2 text-sm" />
            <span className="text-muted-foreground">–</span>
            <input value={pMax} onChange={(e) => setPMax(e.target.value)} type="number" min={0} placeholder="Max" aria-label="Maximum price" className="h-9 w-full rounded-md border px-2 text-sm" />
            <button className="h-9 rounded-md bg-navy px-3 text-sm font-semibold text-white">Go</button>
          </form>
          <p className="mt-1.5 text-xs text-muted-foreground">Engines without a listed price are hidden when a price filter is set.</p>
        </Group>
      )}
    </div>
  );
}

export function Filters(props: Props) {
  const [open, setOpen] = useState(false);
  const { sp } = useFilterNav();
  const activeCount = [...sp.keys()].filter((k) => !["sort", "page", "q"].includes(k)).length;
  return (
    <>
      <aside className="hidden lg:block" aria-label="Filters">
        <FilterPanel {...props} />
      </aside>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-md border bg-white px-4 py-2 text-sm font-semibold lg:hidden"
      >
        <SlidersHorizontal className="size-4" /> Filters{activeCount ? ` (${activeCount})` : ""}
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto p-5">
          <SheetTitle className="mb-2">Filter engines</SheetTitle>
          <FilterPanel {...props} />
          <button type="button" onClick={() => setOpen(false)} className="btn-enquire mt-6 w-full">
            Show results
          </button>
        </SheetContent>
      </Sheet>
    </>
  );
}

export function SortSelect() {
  const { sp, push, pending } = useFilterNav();
  return (
    <label className={cn("flex items-center gap-2 text-sm", pending && "opacity-60")}>
      <span className="hidden text-muted-foreground sm:inline">Sort</span>
      <select
        value={sp.get("sort") ?? "newest"}
        onChange={(e) =>
          push((p) => {
            if (e.target.value === "newest") p.delete("sort");
            else p.set("sort", e.target.value);
          })
        }
        className="h-9 rounded-md border bg-white px-2 text-sm font-medium"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">{title}</legend>
      <div className="space-y-1">{children}</div>
    </fieldset>
  );
}

function Check({ checked, onChange, label, count, radio }: { checked: boolean; onChange: () => void; label: string; count?: number; radio?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded px-1 py-1 text-sm hover:bg-grey-50">
      <input type="checkbox" checked={checked} onChange={onChange} className={cn("size-4 accent-[#0B1F33]", radio && "rounded-full")} />
      <span className="flex-1">{label}</span>
      {count != null && <span className="text-xs text-muted-foreground">{count}</span>}
    </label>
  );
}
