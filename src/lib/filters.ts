import type { Prisma, Condition, ShaftLength, StartType, Steering, Stroke } from "@prisma/client";
import {
  CONDITION_VALUES,
  SHAFT_VALUES,
  START_VALUES,
  STEERING_VALUES,
  STROKE_VALUES,
} from "./labels";

export type SortKey = "newest" | "price-asc" | "price-desc" | "hp-asc" | "hp-desc";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "hp-asc", label: "Horsepower: low to high" },
  { value: "hp-desc", label: "Horsepower: high to low" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

export type SearchParams = Record<string, string | string[] | undefined>;

export type Filters = {
  brand: string[];
  hpMin?: number;
  hpMax?: number;
  shaft: ShaftLength[];
  stroke: Stroke[];
  start: StartType[];
  steering: Steering[];
  condition: Condition[];
  priceMin?: number;
  priceMax?: number;
  sort: SortKey;
  page: number;
  q?: string;
};

export const PAGE_SIZE = 24;

function list(v: string | string[] | undefined): string[] {
  if (!v) return [];
  const arr = Array.isArray(v) ? v : v.split(",");
  return arr.map((s) => s.trim()).filter(Boolean);
}

function num(v: string | string[] | undefined): number | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  if (s == null || s === "") return undefined;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

function pick<T extends string>(values: string[], allowed: readonly T[]): T[] {
  return values.filter((v): v is T => (allowed as readonly string[]).includes(v));
}

export function parseFilters(sp: SearchParams): Filters {
  const sortRaw = (Array.isArray(sp.sort) ? sp.sort[0] : sp.sort) as SortKey | undefined;
  const sort = SORT_OPTIONS.some((o) => o.value === sortRaw) ? (sortRaw as SortKey) : "newest";
  const page = Math.max(1, Math.floor(num(sp.page) ?? 1));
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim().slice(0, 100) || undefined;
  return {
    brand: list(sp.brand).map((b) => b.toLowerCase()),
    hpMin: num(sp.hpMin),
    hpMax: num(sp.hpMax),
    shaft: pick(list(sp.shaft), SHAFT_VALUES),
    stroke: pick(list(sp.stroke), STROKE_VALUES),
    start: pick(list(sp.start), START_VALUES),
    steering: pick(list(sp.steering), STEERING_VALUES),
    condition: pick(list(sp.condition), CONDITION_VALUES),
    priceMin: num(sp.priceMin),
    priceMax: num(sp.priceMax),
    sort,
    page,
    q,
  };
}

export function hasActiveFilters(f: Filters): boolean {
  return (
    f.brand.length > 0 ||
    f.hpMin != null ||
    f.hpMax != null ||
    f.shaft.length > 0 ||
    f.stroke.length > 0 ||
    f.start.length > 0 ||
    f.steering.length > 0 ||
    f.condition.length > 0 ||
    f.priceMin != null ||
    f.priceMax != null ||
    !!f.q
  );
}

/** Serialises filters back to a query string (omits defaults). */
export function filtersToQuery(f: Partial<Filters>): string {
  const p = new URLSearchParams();
  if (f.brand?.length) p.set("brand", f.brand.join(","));
  if (f.hpMin != null) p.set("hpMin", String(f.hpMin));
  if (f.hpMax != null) p.set("hpMax", String(f.hpMax));
  if (f.shaft?.length) p.set("shaft", f.shaft.join(","));
  if (f.stroke?.length) p.set("stroke", f.stroke.join(","));
  if (f.start?.length) p.set("start", f.start.join(","));
  if (f.steering?.length) p.set("steering", f.steering.join(","));
  if (f.condition?.length) p.set("condition", f.condition.join(","));
  if (f.priceMin != null) p.set("priceMin", String(f.priceMin));
  if (f.priceMax != null) p.set("priceMax", String(f.priceMax));
  if (f.sort && f.sort !== "newest") p.set("sort", f.sort);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  if (f.q) p.set("q", f.q);
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function buildWhere(f: Filters, base: Prisma.ProductWhereInput = {}): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [{ published: true }, base];
  if (f.brand.length) and.push({ brand: { slug: { in: f.brand } } });
  if (f.hpMin != null || f.hpMax != null) {
    and.push({ horsepower: { gte: f.hpMin ?? undefined, lte: f.hpMax ?? undefined } });
  }
  if (f.shaft.length) and.push({ shaftLength: { in: f.shaft } });
  if (f.stroke.length) and.push({ stroke: { in: f.stroke } });
  if (f.start.length) and.push({ startType: { in: f.start } });
  if (f.steering.length) and.push({ steering: { in: f.steering } });
  if (f.condition.length) and.push({ condition: { in: f.condition } });
  if (f.priceMin != null || f.priceMax != null) {
    and.push({ price: { gte: f.priceMin ?? undefined, lte: f.priceMax ?? undefined } });
  }
  if (f.q) {
    and.push({
      OR: [
        { title: { contains: f.q, mode: "insensitive" } },
        { modelCode: { contains: f.q, mode: "insensitive" } },
        { brand: { name: { contains: f.q, mode: "insensitive" } } },
        { description: { contains: f.q, mode: "insensitive" } },
      ],
    });
  }
  return { AND: and };
}

export function buildOrderBy(sort: SortKey): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price-asc":
      return [{ price: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }];
    case "price-desc":
      return [{ price: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }];
    case "hp-asc":
      return [{ horsepower: "asc" }, { createdAt: "desc" }];
    case "hp-desc":
      return [{ horsepower: "desc" }, { createdAt: "desc" }];
    default:
      return [{ featured: "desc" }, { createdAt: "desc" }];
  }
}
