import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { buildOrderBy, buildWhere, PAGE_SIZE, type Filters } from "./filters";

export const productCardSelect = {
  id: true,
  slug: true,
  title: true,
  modelCode: true,
  horsepower: true,
  stroke: true,
  shaftLength: true,
  startType: true,
  steering: true,
  condition: true,
  year: true,
  hours: true,
  price: true,
  previousPrice: true,
  stockStatus: true,
  leadTime: true,
  featured: true,
  isSample: true,
  weightKg: true,
  brand: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" as const }, take: 1, select: { url: true, alt: true, width: true, height: true } },
} satisfies Prisma.ProductSelect;

export type ProductCard = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

export async function getProducts(filters: Filters, base: Prisma.ProductWhereInput = {}) {
  const where = buildWhere(filters, base);
  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: buildOrderBy(filters.sort),
      skip: (filters.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: productCardSelect,
    }),
    prisma.product.count({ where }),
  ]);
  return { items, total, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getFacets(base: Prisma.ProductWhereInput = {}) {
  const where: Prisma.ProductWhereInput = { AND: [{ published: true }, base] };
  const [brands, priceAgg, hpAgg] = await Promise.all([
    prisma.brand.findMany({
      where: { products: { some: where } },
      orderBy: { name: "asc" },
      select: { name: true, slug: true, _count: { select: { products: { where } } } },
    }),
    prisma.product.aggregate({ where, _min: { price: true }, _max: { price: true } }),
    prisma.product.aggregate({ where, _min: { horsepower: true }, _max: { horsepower: true } }),
  ]);
  return {
    brands,
    priceMin: priceAgg._min.price ?? 0,
    priceMax: priceAgg._max.price ?? 0,
    hpMin: hpAgg._min.horsepower ?? 0,
    hpMax: hpAgg._max.horsepower ?? 0,
  };
}

export async function getProductBySlug(brandSlug: string, slug: string) {
  return prisma.product.findFirst({
    where: { slug, published: true, brand: { slug: brandSlug } },
    include: {
      brand: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function getRelatedProducts(productId: string, brandId: string, horsepower: number) {
  const items = await prisma.product.findMany({
    where: {
      published: true,
      id: { not: productId },
      OR: [{ brandId }, { horsepower: { gte: horsepower * 0.6, lte: horsepower * 1.5 } }],
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 4,
    select: productCardSelect,
  });
  return items;
}

export async function getFeaturedProducts(take = 8) {
  return prisma.product.findMany({
    where: { published: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take,
    select: productCardSelect,
  });
}

export async function getBrands(withProductsOnly = false) {
  return prisma.brand.findMany({
    where: withProductsOnly ? { products: { some: { published: true } } } : undefined,
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      logo: true,
      intro: true,
      isAuthorisedDealer: true,
      _count: { select: { products: { where: { published: true } } } },
    },
  });
}

export async function getBrandBySlug(slug: string) {
  return prisma.brand.findUnique({ where: { slug } });
}

export async function getDistinctHorsepowers() {
  const rows = await prisma.product.findMany({
    where: { published: true },
    distinct: ["horsepower"],
    select: { horsepower: true },
    orderBy: { horsepower: "asc" },
  });
  return rows.map((r) => r.horsepower);
}

export async function getProductsByIds(ids: string[]) {
  if (!ids.length) return [];
  return prisma.product.findMany({ where: { id: { in: ids }, published: true }, select: productCardSelect });
}

export function productPath(p: { slug: string; brand: { slug: string } }) {
  return `/outboards/${p.brand.slug}/${p.slug}`;
}

/* ---------------- Category counts (homepage + filters) ---------------- */

export type CategoryCounts = {
  condition: Record<string, number>;
  stroke: Record<string, number>;
  shaft: Record<string, number>;
  start: Record<string, number>;
  steering: Record<string, number>;
  bands: Record<string, number>;
};

/** How many published engines fall in each category value (within an optional base filter). */
export async function getCategoryCounts(base: Prisma.ProductWhereInput = {}): Promise<CategoryCounts> {
  const where: Prisma.ProductWhereInput = { AND: [{ published: true }, base] };
  const [condition, stroke, shaft, start, steering, hps] = await Promise.all([
    prisma.product.groupBy({ by: ["condition"], where, _count: { _all: true } }),
    prisma.product.groupBy({ by: ["stroke"], where, _count: { _all: true } }),
    prisma.product.groupBy({ by: ["shaftLength"], where, _count: { _all: true } }),
    prisma.product.groupBy({ by: ["startType"], where, _count: { _all: true } }),
    prisma.product.groupBy({ by: ["steering"], where, _count: { _all: true } }),
    prisma.product.groupBy({ by: ["horsepower"], where, _count: { _all: true } }),
  ]);
  const toMap = <K extends string>(rows: { _count: { _all: number } }[], key: K) =>
    Object.fromEntries(
      rows.filter((r) => (r as Record<string, unknown>)[key] != null).map((r) => [String((r as Record<string, unknown>)[key]), r._count._all]),
    );
  const { HP_BANDS } = await import("./hp-bands");
  const bands = Object.fromEntries(
    HP_BANDS.map((b) => [b.slug, hps.filter((h) => h.horsepower >= b.min && h.horsepower <= b.max).reduce((n, h) => n + h._count._all, 0)]),
  );
  return {
    condition: toMap(condition, "condition"),
    stroke: toMap(stroke, "stroke"),
    shaft: toMap(shaft, "shaftLength"),
    start: toMap(start, "startType"),
    steering: toMap(steering, "steering"),
    bands,
  };
}

const coverSelect = {
  title: true,
  brand: { select: { name: true } },
  images: { orderBy: { sortOrder: "asc" as const }, take: 1, select: { url: true, alt: true } },
} satisfies Prisma.ProductSelect;

/** A representative photo for a category: a featured or mid-range engine that has a photo. */
async function coverImage(where: Prisma.ProductWhereInput) {
  const p = await prisma.product.findFirst({
    where: { AND: [{ published: true, images: { some: {} } }, where] },
    orderBy: [{ featured: "desc" }, { horsepower: "desc" }, { createdAt: "desc" }],
    select: coverSelect,
  });
  return p?.images[0] ? { url: p.images[0].url, alt: p.images[0].alt || `${p.brand.name} ${p.title}` } : null;
}

export async function getHomeCategories() {
  const { HP_BANDS } = await import("./hp-bands");
  const [brands, counts] = await Promise.all([getBrands(true), getCategoryCounts()]);
  const [brandCovers, bandCovers] = await Promise.all([
    Promise.all(brands.map((b) => coverImage({ brandId: b.id }))),
    Promise.all(HP_BANDS.map((b) => coverImage({ horsepower: { gte: b.min, lte: b.max } }))),
  ]);
  return {
    brands: brands.map((b, i) => ({ ...b, cover: brandCovers[i] })),
    bands: HP_BANDS.map((b, i) => ({ ...b, count: counts.bands[b.slug] ?? 0, cover: bandCovers[i] })),
    counts,
  };
}

/**
 * Featured engines: owner-picked ones first, then a spread across brands and
 * horsepower so the homepage doesn't show eight near-identical engines.
 */
export async function getFeaturedSpread(take = 8) {
  const picked = await prisma.product.findMany({
    where: { published: true, featured: true },
    orderBy: { updatedAt: "desc" },
    take,
    select: { id: true },
  });
  const ids = picked.map((p) => p.id);
  if (ids.length < take) {
    const pool = await prisma.product.findMany({
      where: { published: true, isSample: false, images: { some: {} }, id: { notIn: ids } },
      select: { id: true, brandId: true, horsepower: true },
      orderBy: { horsepower: "asc" },
    });
    const byBrand = new Map<string, { id: string; horsepower: number }[]>();
    for (const p of pool) byBrand.set(p.brandId, [...(byBrand.get(p.brandId) ?? []), p]);
    // Evenly spaced picks across each brand's horsepower range, biggest brands first.
    const need = take - ids.length;
    const lists = [...byBrand.values()].sort((a, b) => b.length - a.length);
    const perBrand = lists.map((l) => {
      const n = Math.min(l.length, Math.ceil(need / Math.max(1, lists.length)) + 1);
      return Array.from({ length: n }, (_, i) => l[Math.round(((i + 0.5) * l.length) / n - 0.5)]);
    });
    for (let round = 0; ids.length < take && perBrand.some((l) => l.length > round); round++) {
      for (const l of perBrand) if (l[round] && ids.length < take && !ids.includes(l[round].id)) ids.push(l[round].id);
    }
  }
  if (!ids.length) return [];
  const rows = await prisma.product.findMany({ where: { id: { in: ids } }, select: productCardSelect });
  return ids.map((id) => rows.find((r) => r.id === id)).filter((r): r is ProductCard => !!r);
}
