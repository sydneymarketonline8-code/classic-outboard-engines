import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Add engine" };

export default async function NewProductPage() {
  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <div className="max-w-4xl space-y-5">
      <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Engines
      </Link>
      <h1 className="text-2xl font-bold">Add engine</h1>
      {brands.length === 0 ? (
        <p className="rounded-lg border bg-white p-6 text-sm">
          Add a brand first on the <Link href="/admin/brands" className="underline">Brands</Link> page.
        </p>
      ) : (
        <ProductForm brands={brands} />
      )}
    </div>
  );
}
