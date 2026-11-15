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
