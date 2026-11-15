import Link from "next/link";
import Image from "next/image";
import type { Prisma } from "@prisma/client";
import { Plus, Upload, ImageOff } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CONDITION_LABELS, STOCK_LABELS } from "@/lib/labels";
import { formatHp, formatPrice, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { PublishToggle } from "@/components/admin/product-row-actions";

export const metadata = { title: "Engines" };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; brand?: string; sample?: string; status?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim().slice(0, 100);
  const where: Prisma.ProductWhereInput = {
    ...(sp.brand ? { brandId: sp.brand } : {}),
    ...(sp.sample ? { isSample: true } : {}),
    ...(sp.status === "draft" ? { published: false } : sp.status === "live" ? { published: true } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { modelCode: { contains: q, mode: "insensitive" } },
            { serialNumber: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [products, brands] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: 500,
      include: {
        brand: { select: { name: true, slug: true } },
        images: { take: 1, orderBy: { sortOrder: "asc" } },
        _count: { select: { enquiries: true, enquiryItems: true } },
      },
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Engines</h1>
          <p className="text-sm text-muted-foreground">{products.length} engines</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/products/import">
              <Upload /> CSV import
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/admin/products/new">
              <Plus /> Add engine
            </Link>
          </Button>
        </div>
      </div>

      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Title, model code or serial…" className="h-9 w-64 rounded-md border bg-white px-3 text-sm" />
        <select name="brand" defaultValue={sp.brand ?? ""} className="h-9 rounded-md border bg-white px-2 text-sm">
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={sp.status ?? ""} className="h-9 rounded-md border bg-white px-2 text-sm">
          <option value="">Live and drafts</option>
          <option value="live">Live only</option>
          <option value="draft">Drafts only</option>
        </select>
        <Button type="submit" size="sm" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-grey-50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5">Engine</th>
              <th className="px-4 py-2.5">HP</th>
              <th className="px-4 py-2.5">Condition</th>
              <th className="px-4 py-2.5">Stock</th>
              <th className="px-4 py-2.5">Price</th>
              <th className="px-4 py-2.5">Enquiries</th>
              <th className="px-4 py-2.5">Live</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-grey-50">
                <td className="px-4 py-2.5">
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                    <span className="relative size-11 shrink-0 overflow-hidden rounded bg-grey-100">
                      {p.images[0] ? (
                        <Image src={p.images[0].url} alt="" fill sizes="44px" className="object-cover" />
                      ) : (
                        <ImageOff className="m-auto mt-3 size-4 text-grey-400" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold hover:underline">
                        {p.brand.name} {p.title}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {p.modelCode} · updated {formatDate(p.updatedAt)}
                        {p.isSample && <span className="ml-2 rounded bg-marine-100 px-1.5 text-marine-600">SAMPLE</span>}
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-2.5 tabular-nums">{formatHp(p.horsepower)}</td>
                <td className="px-4 py-2.5">{CONDITION_LABELS[p.condition]}</td>
                <td className="px-4 py-2.5">{STOCK_LABELS[p.stockStatus]}</td>
                <td className="px-4 py-2.5 tabular-nums">{formatPrice(p.price) ?? <span className="text-muted-foreground">Enquire</span>}</td>
                <td className="px-4 py-2.5 tabular-nums">{p._count.enquiries + p._count.enquiryItems}</td>
                <td className="px-4 py-2.5">
                  <PublishToggle id={p.id} published={p.published} />
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-muted-foreground">
                  No engines yet. <Link href="/admin/products/new" className="underline">Add one</Link> or{" "}
                  <Link href="/admin/products/import" className="underline">import your stock list</Link>.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
