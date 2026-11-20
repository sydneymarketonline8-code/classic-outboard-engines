import Link from "next/link";
import { Suspense } from "react";
import type { Prisma } from "@prisma/client";
import { getCategoryCounts, getFacets, getProducts } from "@/lib/products";
import { filtersToQuery, hasActiveFilters, type Filters as FilterState } from "@/lib/filters";
import { ProductCard } from "./product-card";
import { Filters, SortSelect } from "./filters";

type Props = {
  basePath: string;
  base?: Prisma.ProductWhereInput;
  filters: FilterState;
  hideBrand?: boolean;
  hideHp?: boolean;
};

export async function EngineListing({ basePath, base = {}, filters, hideBrand, hideHp }: Props) {
  const [{ items, total, pageCount }, facets, counts] = await Promise.all([getProducts(filters, base), getFacets(base), getCategoryCounts(base)]);

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <Suspense>
        <Filters facets={facets} counts={counts} hideBrand={hideBrand} hideHp={hideHp} />
      </Suspense>
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            <strong className="text-foreground">{total}</strong> engine{total === 1 ? "" : "s"}
            {filters.q && (
              <>
                {" "}
                matching &quot;{filters.q}&quot;{" "}
                <Link href={`${basePath}${filtersToQuery({ ...filters, q: undefined, page: 1 })}`} className="underline">
                  clear search
                </Link>
              </>
            )}
          </p>
          <Suspense>
            <SortSelect />
          </Suspense>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border bg-white p-10 text-center">
            <h2 className="text-lg font-bold">{hasActiveFilters(filters) ? "No engines match those filters" : "No engines listed here yet"}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Our stock changes often and not everything is listed. Tell us what you need and we will check availability and lead times for you.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {hasActiveFilters(filters) && (
                <Link href={basePath} className="rounded-md border px-4 py-2.5 text-sm font-semibold">
                  Clear filters
                </Link>
              )}
              <Link href="/contact" className="btn-enquire">
                Ask us to find one
              </Link>
            </div>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((p, i) => (
              <li key={p.id}>
                <ProductCard p={p} priority={i < 3} />
              </li>
            ))}
          </ul>
        )}

        {pageCount > 1 && (
          <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={`${basePath}${filtersToQuery({ ...filters, page: n })}`}
                aria-current={n === filters.page ? "page" : undefined}
                className={`inline-flex size-10 items-center justify-center rounded-md border text-sm font-semibold ${n === filters.page ? "border-navy bg-navy text-white" : "bg-white hover:border-navy"}`}
              >
                {n}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

/** Canonical for a filtered listing: normalised query (stable order, no sort). */
export function listingCanonical(basePath: string, filters: FilterState) {
  return `${basePath}${filtersToQuery({ ...filters, sort: "newest", q: undefined })}`;
}

/** Index only simple filter combinations to avoid crawl traps. */
export function listingRobots(filters: FilterState) {
  const dims =
    (filters.brand.length ? 1 : 0) +
    (filters.hpMin != null || filters.hpMax != null ? 1 : 0) +
    (filters.shaft.length ? 1 : 0) +
    (filters.stroke.length ? 1 : 0) +
    (filters.start.length ? 1 : 0) +
    (filters.steering.length ? 1 : 0) +
    (filters.condition.length ? 1 : 0) +
    (filters.priceMin != null || filters.priceMax != null ? 1 : 0);
  const multiValue = [filters.brand, filters.shaft, filters.stroke, filters.start, filters.steering, filters.condition].some((l) => l.length > 1);
  const index = dims <= 1 && !multiValue && !filters.q && filters.priceMin == null && filters.priceMax == null;
  return { index, follow: true };
}
