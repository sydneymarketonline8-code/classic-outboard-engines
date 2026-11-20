import { prisma } from "@/lib/prisma";
import { storageMode } from "@/lib/image-storage";
import { MediaLibrary } from "@/components/admin/media-library";

export const metadata = { title: "Media" };

// Bulk link saving runs as Server Actions on this route.
export const maxDuration = 60;

export default async function MediaPage() {
  const [total, recent] = await Promise.all([
    prisma.mediaAsset.count(),
    prisma.mediaAsset.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 48 }),
  ]);
  const usage = await prisma.productImage.groupBy({
    by: ["url"],
    where: { url: { in: recent.map((r) => r.url) } },
    _count: { _all: true },
  });
  const mode = storageMode();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Media library</h1>
        <p className="text-sm text-muted-foreground">
          {total} image{total === 1 ? "" : "s"} stored on your site. Paste image links to save copies in bulk, or upload files. Then add them to engines from each engine&apos;s Photos section.
        </p>
      </div>
      {!mode && (
        <p className="rounded-lg border border-marine/40 bg-marine-100 p-4 text-sm">
          Image storage is not set up yet. Add <code>BLOB_READ_WRITE_TOKEN</code> (Vercel Blob) or <code>CLOUDINARY_URL</code> to the environment.
        </p>
      )}
      <MediaLibrary
        initialItems={recent.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() }))}
        initialUsage={Object.fromEntries(usage.map((u) => [u.url, u._count._all]))}
        hasMore={total > recent.length}
      />
    </div>
  );
}
