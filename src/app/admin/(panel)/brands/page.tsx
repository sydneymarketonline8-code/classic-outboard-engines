import { prisma } from "@/lib/prisma";
import { BrandForm } from "@/components/admin/brand-form";

export const metadata = { title: "Brands" };

export default async function BrandsPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Brands</h1>
        <p className="text-sm text-muted-foreground">
          Each brand gets its own landing page at /outboards/brand-slug. Only tick &quot;authorised dealer&quot; once the manufacturer has
          confirmed it in writing.
        </p>
      </div>
      <div className="rounded-xl border bg-white p-5">
        <h2 className="mb-4 font-semibold">Add a brand</h2>
        <BrandForm />
      </div>
      <div className="space-y-4">
        {brands.map((b) => (
          <details key={b.id} className="rounded-xl border bg-white p-5">
            <summary className="flex cursor-pointer items-center justify-between gap-3">
              <span className="font-semibold">{b.name}</span>
              <span className="text-xs text-muted-foreground">
                /outboards/{b.slug} · {b._count.products} engines
                {b.isAuthorisedDealer && <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-800">Authorised dealer</span>}
              </span>
            </summary>
            <div className="mt-4">
              <BrandForm brand={b} productCount={b._count.products} />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
