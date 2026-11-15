import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ENQUIRY_STATUS_LABELS, ENQUIRY_STATUS_VALUES } from "@/lib/labels";
import { formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/admin/status-badge";

export const metadata = { title: "Dashboard" };

function startOfWeek(d: Date) {
  const x = new Date(d);
  const day = (x.getUTCDay() + 6) % 7; // Monday = 0
  x.setUTCHours(0, 0, 0, 0);
  x.setUTCDate(x.getUTCDate() - day);
  return x;
}

export default async function DashboardPage() {
  const WEEKS = 12;
  const since = startOfWeek(new Date(Date.now() - (WEEKS - 1) * 7 * 864e5));

  const [recent, byStatus, totalProducts, publishedProducts, sampleCount, latest, topRaw, topItemsRaw] = await Promise.all([
    prisma.enquiry.findMany({ where: { createdAt: { gte: since }, status: { not: "SPAM" } }, select: { createdAt: true } }),
    prisma.enquiry.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.product.count(),
    prisma.product.count({ where: { published: true } }),
    prisma.product.count({ where: { isSample: true } }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { product: { select: { title: true, brand: { select: { name: true } } } }, _count: { select: { items: true } } },
    }),
    prisma.enquiry.groupBy({
      by: ["productId"],
      where: { productId: { not: null }, status: { not: "SPAM" } },
      _count: { _all: true },
      orderBy: { _count: { productId: "desc" } },
      take: 10,
    }),
    prisma.enquiryItem.groupBy({
      by: ["productId"],
      where: { enquiry: { status: { not: "SPAM" } } },
      _count: { _all: true },
      orderBy: { _count: { productId: "desc" } },
      take: 10,
    }),
  ]);

  // Weekly buckets
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const start = new Date(since.getTime() + i * 7 * 864e5);
    return { start, count: 0 };
  });
  for (const e of recent) {
    const idx = Math.floor((e.createdAt.getTime() - since.getTime()) / (7 * 864e5));
    if (weeks[idx]) weeks[idx].count++;
  }
  const maxWeek = Math.max(1, ...weeks.map((w) => w.count));

  // Top engines: combine single-product enquiries and enquiry-list items (de-duplicated per enquiry is not needed here).
  const counts = new Map<string, number>();
  for (const r of topRaw) if (r.productId) counts.set(r.productId, (counts.get(r.productId) ?? 0) + r._count._all);
  for (const r of topItemsRaw) counts.set(r.productId, (counts.get(r.productId) ?? 0) + r._count._all);
  const topIds = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const topProducts = await prisma.product.findMany({
    where: { id: { in: topIds.map(([id]) => id) } },
    select: { id: true, title: true, brand: { select: { name: true } } },
  });
  const top = topIds.map(([id, n]) => ({ n, p: topProducts.find((p) => p.id === id) })).filter((t) => t.p);

  const statusMap = new Map(byStatus.map((s) => [s.status, s._count._all]));
  const totalEnquiries = [...statusMap.values()].reduce((a, b) => a + b, 0);
  const genuine = totalEnquiries - (statusMap.get("SPAM") ?? 0);
  const won = statusMap.get("WON") ?? 0;
  const lost = statusMap.get("LOST") ?? 0;
  const conversion = won + lost > 0 ? Math.round((won / (won + lost)) * 100) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Enquiries and stock at a glance.</p>
      </div>

      {sampleCount > 0 && (
        <div className="rounded-lg border border-marine/40 bg-marine-100 p-4 text-sm">
          <strong>{sampleCount} sample placeholder engines</strong> are live on the site for layout only.{" "}
          <Link href="/admin/products?sample=1" className="font-semibold underline">
            Review and delete them
          </Link>{" "}
          once your real stock is loaded.
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="New enquiries" value={statusMap.get("NEW") ?? 0} href="/admin/enquiries?status=NEW" />
        <Stat label="Genuine enquiries (all time)" value={genuine} href="/admin/enquiries" />
        <Stat label="Won ÷ (won + lost)" value={conversion == null ? "–" : `${conversion}%`} />
        <Stat label="Published engines" value={`${publishedProducts} / ${totalProducts}`} href="/admin/products" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Enquiries per week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-end gap-1.5" role="img" aria-label="Bar chart of enquiries per week for the last 12 weeks">
              {weeks.map((w) => (
                <div key={w.start.toISOString()} className="group flex flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-[11px] font-semibold text-muted-foreground">{w.count || ""}</span>
                  <div
                    className="w-full rounded-t bg-navy transition group-hover:bg-marine"
                    style={{ height: `${Math.max(2, (w.count / maxWeek) * 150)}px` }}
                    title={`Week of ${formatDate(w.start)}: ${w.count}`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
              <span>{formatDate(weeks[0].start)}</span>
              <span>This week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Enquiries by status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {ENQUIRY_STATUS_VALUES.map((s) => {
              const n = statusMap.get(s) ?? 0;
              const pct = totalEnquiries ? (n / totalEnquiries) * 100 : 0;
              return (
                <Link key={s} href={`/admin/enquiries?status=${s}`} className="block">
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{ENQUIRY_STATUS_LABELS[s]}</span>
                    <span className="font-semibold tabular-nums">{n}</span>
                  </div>
                  <div className="h-2 rounded-full bg-grey-100">
                    <div className="h-2 rounded-full bg-navy" style={{ width: `${pct}%` }} />
                  </div>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Most enquired engines</CardTitle>
          </CardHeader>
          <CardContent>
            {top.length === 0 ? (
              <p className="text-sm text-muted-foreground">No engine enquiries yet.</p>
            ) : (
              <ol className="space-y-2 text-sm">
                {top.map((t, i) => (
                  <li key={t.p!.id} className="flex items-center gap-3">
                    <span className="w-5 text-muted-foreground tabular-nums">{i + 1}.</span>
                    <Link href={`/admin/products/${t.p!.id}`} className="flex-1 truncate hover:underline">
                      {t.p!.brand.name} {t.p!.title}
                    </Link>
                    <span className="font-semibold tabular-nums">{t.n}</span>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Latest enquiries</CardTitle>
          </CardHeader>
          <CardContent>
            {latest.length === 0 ? (
              <p className="text-sm text-muted-foreground">No enquiries yet.</p>
            ) : (
              <ul className="divide-y text-sm">
                {latest.map((e) => (
                  <li key={e.id}>
                    <Link href={`/admin/enquiries/${e.id}`} className="flex items-center gap-3 py-2 hover:bg-grey-50">
                      <StatusBadge status={e.status} />
                      <span className="flex-1 truncate">
                        <strong>{e.name}</strong>{" "}
                        <span className="text-muted-foreground">
                          {e.product
                            ? `${e.product.brand.name} ${e.product.title}`
                            : e._count.items
                              ? `${e._count.items} engines`
                              : "General enquiry"}
                        </span>
                      </span>
                      <span className="text-xs text-muted-foreground">{formatDate(e.createdAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number | string; href?: string }) {
  const inner = (
    <Card className="h-full gap-1 py-4">
      <CardContent className="px-4">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
