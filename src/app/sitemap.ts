import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/site-config";
import { HP_BANDS } from "@/lib/hp-bands";
import { GUIDES } from "@/content/guides";
import { POLICIES } from "@/content/policies";
import { hpToSlug } from "@/lib/format";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/outboards"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.6 },
    { url: absoluteUrl("/about"), changeFrequency: "yearly", priority: 0.4 },
    { url: absoluteUrl("/guides"), changeFrequency: "monthly", priority: 0.6 },
    ...GUIDES.map((g) => ({ url: absoluteUrl(`/guides/${g.slug}`), lastModified: new Date(g.published), priority: 0.6 })),
    ...POLICIES.map((p) => ({ url: absoluteUrl(`/policies/${p.slug}`), lastModified: new Date(p.updated), priority: 0.2 })),
    ...HP_BANDS.map((b) => ({ url: absoluteUrl(`/outboards/${b.slug}`), changeFrequency: "weekly" as const, priority: 0.8 })),
  ];

  try {
    const [products, brands, hps] = await Promise.all([
      prisma.product.findMany({
        where: { published: true, isSample: false },
        select: { slug: true, updatedAt: true, brand: { select: { slug: true } }, images: { select: { url: true }, take: 5 } },
      }),
      prisma.brand.findMany({
        where: { products: { some: { published: true, isSample: false } } },
        select: { slug: true, updatedAt: true },
      }),
      prisma.product.findMany({ where: { published: true, isSample: false }, distinct: ["horsepower"], select: { horsepower: true } }),
    ]);
    return [
      ...staticPages,
      ...brands.map((b) => ({ url: absoluteUrl(`/outboards/${b.slug}`), lastModified: b.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
      ...hps.map((h) => ({ url: absoluteUrl(`/outboards/${hpToSlug(h.horsepower)}`), changeFrequency: "weekly" as const, priority: 0.7 })),
      ...products.map((p) => ({
        url: absoluteUrl(`/outboards/${p.brand.slug}/${p.slug}`),
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.7,
        images: p.images.map((i) => i.url),
      })),
    ];
  } catch {
    return staticPages;
  }
}
