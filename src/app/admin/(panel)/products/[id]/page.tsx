import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { DeleteProductButton } from "@/components/admin/product-row-actions";

export const metadata = { title: "Edit engine" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, brands] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: "asc" } }, brand: { select: { slug: true } } },
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return (
    <div className="max-w-4xl space-y-5">
      <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Engines
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{product.title}</h1>
        <div className="flex items-center gap-2">
          {product.published && (
            <Link
              href={`/outboards/${product.brand.slug}/${product.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1 text-sm underline"
            >
              View on site <ExternalLink className="size-3.5" />
            </Link>
          )}
          <DeleteProductButton id={product.id} />
        </div>
      </div>
      {product.isSample && (
        <p className="rounded-lg border border-marine/40 bg-marine-100 p-3 text-sm">
          This is a sample placeholder listing. Delete it, or replace every field with a real engine.
        </p>
      )}
      <ProductForm product={product} brands={brands} />
    </div>
  );
}
