import Link from "next/link";
import type { EnquiryStatus, Prisma } from "@prisma/client";
import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ENQUIRY_STATUS_LABELS, ENQUIRY_STATUS_VALUES } from "@/lib/labels";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Enquiries" };

const PAGE = 50;

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const status = ENQUIRY_STATUS_VALUES.includes(sp.status as EnquiryStatus) ? (sp.status as EnquiryStatus) : undefined;
  const q = sp.q?.trim().slice(0, 100);
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.EnquiryWhereInput = {
    ...(status ? { status } : { status: { not: "SPAM" } }),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
            { message: { contains: q, mode: "insensitive" } },
            { product: { title: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [items, total, counts] = await Promise.all([
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE,
      take: PAGE,
      include: {
        product: { select: { title: true, modelCode: true, brand: { select: { name: true } } } },
        _count: { select: { items: true } },
      },
    }),
    prisma.enquiry.count({ where }),
    prisma.enquiry.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const countMap = new Map(counts.map((c) => [c.status, c._count._all]));
  const exportQs = new URLSearchParams({ ...(status ? { status } : {}), ...(q ? { q } : {}) }).toString();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Enquiries</h1>
          <p className="text-sm text-muted-foreground">{total} shown{status ? "" : " (spam hidden)"}</p>
        </div>
        <Button asChild variant="outline" size="sm">
          <a href={`/admin/enquiries/export${exportQs ? `?${exportQs}` : ""}`}>
            <Download /> Export CSV
          </a>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <FilterChip href="/admin/enquiries" active={!status} label="All (not spam)" />
        {ENQUIRY_STATUS_VALUES.map((s) => (
          <FilterChip
            key={s}
            href={`/admin/enquiries?status=${s}`}
            active={status === s}
            label={`${ENQUIRY_STATUS_LABELS[s]} ${countMap.get(s) ?? 0}`}
          />
        ))}
      </div>

      <form className="flex max-w-md gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input
          name="q"
          defaultValue={q}
          placeholder="Search name, email, phone, message…"
          className="h-9 flex-1 rounded-md border bg-white px-3 text-sm"
        />
        <Button type="submit" size="sm" variant="secondary">
          Search
        </Button>
      </form>

      <div className="overflow-hidden rounded-lg border bg-white">
        {items.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No enquiries match.</p>
        ) : (
          <ul className="divide-y">
            {items.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/admin/enquiries/${e.id}`}
                  className={cn("grid gap-1 px-4 py-3 hover:bg-grey-50 sm:grid-cols-[90px_1fr_1.3fr_150px] sm:items-center sm:gap-4", e.status === "NEW" && "bg-marine-100/40")}
                >
                  <StatusBadge status={e.status} />
                  <div className="min-w-0">
                    <p className={cn("truncate text-sm", e.status === "NEW" && "font-semibold")}>{e.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{e.email}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm">
                      {e.product
                        ? `${e.product.brand.name} ${e.product.title}`
                        : e._count.items
                          ? `Enquiry list: ${e._count.items} engines`
                          : "General enquiry"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{e.message}</p>
                  </div>
                  <p className="text-xs text-muted-foreground sm:text-right">{formatDateTime(e.createdAt)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {total > PAGE && (
        <div className="flex gap-2">
          {page > 1 && (
            <Button asChild variant="outline" size="sm">
              <Link href={`?${new URLSearchParams({ ...(status ? { status } : {}), ...(q ? { q } : {}), page: String(page - 1) })}`}>Previous</Link>
            </Button>
          )}
          {page * PAGE < total && (
            <Button asChild variant="outline" size="sm">
              <Link href={`?${new URLSearchParams({ ...(status ? { status } : {}), ...(q ? { q } : {}), page: String(page + 1) })}`}>Next</Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function FilterChip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-medium",
        active ? "border-navy bg-navy text-white" : "bg-white hover:border-navy",
      )}
    >
      {label}
    </Link>
  );
}
