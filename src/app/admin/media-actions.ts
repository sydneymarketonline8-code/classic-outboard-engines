"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteStoredFile, saveLinkToMedia } from "@/lib/image-storage";
import { isAllowedImageUrl } from "@/lib/cloudinary";

export type MediaItem = {
  id: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  sourceUrl: string | null;
  bytes: number | null;
  createdAt: string;
};

export type LinkResult = { link: string; ok: boolean; reused?: boolean; item?: MediaItem; error?: string };

const toItem = (a: {
  id: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  sourceUrl: string | null;
  bytes: number | null;
  createdAt: Date;
}): MediaItem => ({ ...a, createdAt: a.createdAt.toISOString() });

const MAX_LINKS_PER_CALL = 10;

/** Saves up to 10 image links into the media library. The browser calls this in batches. */
export async function saveLinksToMediaAction(links: string[]): Promise<LinkResult[]> {
  await requireAdmin();
  const list = (Array.isArray(links) ? links : []).map((l) => String(l).trim()).filter(Boolean).slice(0, MAX_LINKS_PER_CALL);
  const results = await Promise.all(
    list.map(async (link): Promise<LinkResult> => {
      try {
        const { asset, reused } = await saveLinkToMedia(link);
        return { link, ok: true, reused, item: toItem(asset) };
      } catch (e) {
        return { link, ok: false, error: (e as Error).message || "Could not save this image" };
      }
    }),
  );
  revalidatePath("/admin/media");
  return results;
}

/** Records files the browser uploaded straight to storage. */
export async function registerUploadedMediaAction(
  items: { url: string; storageKey?: string | null; alt?: string | null; width?: number | null; height?: number | null; bytes?: number | null; contentType?: string | null }[],
): Promise<MediaItem[]> {
  await requireAdmin();
  const saved: MediaItem[] = [];
  for (const it of (items ?? []).slice(0, 50)) {
    if (!it?.url || !isAllowedImageUrl(it.url)) continue;
    const asset = await prisma.mediaAsset.upsert({
      where: { url: it.url },
      update: {},
      create: {
        url: it.url,
        storageKey: it.storageKey ?? null,
        alt: it.alt ?? null,
        width: it.width ?? null,
        height: it.height ?? null,
        bytes: it.bytes ?? null,
        contentType: it.contentType ?? null,
      },
    });
    saved.push(toItem(asset));
  }
  revalidatePath("/admin/media");
  return saved;
}

export async function listMediaAction(opts: { cursor?: string | null; q?: string | null } = {}): Promise<{ items: MediaItem[]; next: string | null }> {
  await requireAdmin();
  const take = 48;
  const q = opts.q?.trim();
  const rows = await prisma.mediaAsset.findMany({
    where: q ? { OR: [{ alt: { contains: q, mode: "insensitive" } }, { sourceUrl: { contains: q, mode: "insensitive" } }] } : undefined,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: take + 1,
    ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
  });
  const items = rows.slice(0, take).map(toItem);
  return { items, next: rows.length > take ? rows[take - 1].id : null };
}

export async function updateMediaAltAction(id: string, alt: string) {
  await requireAdmin();
  await prisma.mediaAsset.update({ where: { id }, data: { alt: alt.slice(0, 200) || null } });
  revalidatePath("/admin/media");
}

/** Deletes a stored image and removes it from any engines that use it. */
export async function deleteMediaAction(id: string): Promise<{ ok: boolean; removedFromEngines: number }> {
  await requireAdmin();
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) return { ok: false, removedFromEngines: 0 };
  const used = await prisma.productImage.findMany({ where: { url: asset.url }, select: { product: { select: { slug: true, brand: { select: { slug: true } } } } } });
  await prisma.$transaction([prisma.productImage.deleteMany({ where: { url: asset.url } }), prisma.mediaAsset.delete({ where: { id } })]);
  await deleteStoredFile(asset.url, asset.storageKey);
  for (const u of used) revalidatePath(`/outboards/${u.product.brand.slug}/${u.product.slug}`);
  revalidatePath("/admin/media");
  revalidatePath("/");
  revalidatePath("/outboards");
  return { ok: true, removedFromEngines: used.length };
}

/** How many engines use each media URL (shown before deleting). */
export async function mediaUsageAction(urls: string[]): Promise<Record<string, number>> {
  await requireAdmin();
  const rows = await prisma.productImage.groupBy({ by: ["url"], where: { url: { in: urls.slice(0, 100) } }, _count: { _all: true } });
  return Object.fromEntries(rows.map((r) => [r.url, r._count._all]));
}

/**
 * Used by the CSV import: saves each link to the media library and adds it to
 * the engine's photos, skipping links the engine already has.
 */
export async function attachLinksToProductAction(
  productId: string,
  links: string[],
): Promise<{ added: number; skipped: number; errors: { link: string; error: string }[] }> {
  await requireAdmin();
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, title: true, slug: true, brand: { select: { name: true, slug: true } }, images: { select: { url: true, sourceUrl: true, sortOrder: true } } },
  });
  if (!product) return { added: 0, skipped: 0, errors: [{ link: "", error: "Engine not found" }] };

  const have = new Set(product.images.flatMap((i) => [i.url, i.sourceUrl].filter(Boolean) as string[]));
  let order = product.images.reduce((m, i) => Math.max(m, i.sortOrder), -1) + 1;
  let added = 0;
  let skipped = 0;
  const errors: { link: string; error: string }[] = [];
  const alt = `${product.brand.name} ${product.title}`;

  for (const link of (links ?? []).slice(0, 20)) {
    if (have.has(link)) {
      skipped++;
      continue;
    }
    try {
      const { asset } = await saveLinkToMedia(link, alt);
      if (have.has(asset.url)) {
        skipped++;
        continue;
      }
      await prisma.productImage.create({
        data: { productId, url: asset.url, sourceUrl: link, alt, width: asset.width, height: asset.height, sortOrder: order++ },
      });
      have.add(asset.url).add(link);
      added++;
    } catch (e) {
      errors.push({ link, error: (e as Error).message || "Could not save this image" });
    }
  }
  if (added) revalidatePath(`/outboards/${product.brand.slug}/${product.slug}`);
  return { added, skipped, errors };
}
