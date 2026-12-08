import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatHp, formatPrice } from "@/lib/format";
import { CONDITION_LABELS, STOCK_LABELS } from "@/lib/labels";
import { siteConfig } from "@/lib/site-config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/admin/status-badge";
import { EnquiryStatusSelect, EnquiryNotesForm, DeleteEnquiryButton } from "@/components/admin/enquiry-controls";

export const metadata = { title: "Enquiry" };

export default async function EnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = await prisma.enquiry.findUnique({
    where: { id },
    include: {
      product: { include: { brand: true } },
      items: { include: { product: { include: { brand: true } } } },
    },
  });
  if (!e) notFound();

  const engines = [
    ...(e.product ? [e.product] : []),
    ...e.items.map((i) => i.product).filter((p) => p.id !== e.product?.id),
  ];
  const engineLine = engines.length
    ? engines.map((p) => `${p.brand.name} ${p.title} (${p.modelCode})`).join("; ")
    : "your enquiry";

  const subject = `Re: ${engines[0] ? `${engines[0].brand.name} ${engines[0].title}` : "Your enquiry"} – ${siteConfig.name}`;
  const body = [
    `Hi ${e.name.split(" ")[0]},`,
    "",
    `Thanks for your enquiry about ${engineLine}.`,
    "",
    "[Your quote and answers here]",
    "",
    "Kind regards,",
    siteConfig.business.legalName,
    siteConfig.business.email,
    "",
    "----- Original enquiry -----",
    e.message,
  ].join("\n");
  const mailto = `mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="max-w-5xl space-y-5">
      <Link href="/admin/enquiries" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> All enquiries
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{e.name}</h1>
            <StatusBadge status={e.status} />
          </div>
          <p className="text-sm text-muted-foreground">Received {formatDateTime(e.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="enquire">
            <a href={mailto}>
              <Mail /> Reply by email
            </a>
          </Button>
          {e.phone && (
            <Button asChild variant="outline">
              <a href={`tel:${e.phone.replace(/[^0-9+]/g, "")}`}>
                <Phone /> Call
              </a>
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Message</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{e.message}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{engines.length > 1 ? `Engines (${engines.length})` : "Engine"}</CardTitle>
            </CardHeader>
            <CardContent>
              {engines.length === 0 ? (
                <p className="text-sm text-muted-foreground">General enquiry, no specific engine.</p>
              ) : (
                <ul className="divide-y">
                  {engines.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                      <div>
                        <Link href={`/admin/products/${p.id}`} className="font-semibold hover:underline">
                          {p.brand.name} {p.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {p.modelCode} · {formatHp(p.horsepower)} · {CONDITION_LABELS[p.condition]} · {STOCK_LABELS[p.stockStatus]}
                          {p.serialNumber ? ` · S/N ${p.serialNumber}` : ""}
                        </p>
                      </div>
                      <span className="font-semibold">{formatPrice(p.price) ?? "No price set"}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Private notes</CardTitle>
            </CardHeader>
            <CardContent>
              <EnquiryNotesForm id={e.id} notes={e.ownerNotes ?? ""} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <EnquiryStatusSelect id={e.id} status={e.status} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Customer</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2 text-sm">
                <Row label="Email" value={<a className="underline" href={`mailto:${e.email}`}>{e.email}</a>} />
                <Row label="Phone" value={e.phone} />
                <Row label="ZIP code" value={e.postcode} />
                <Row label="Address" value={e.address} />
                <Row label="Prefers" value={e.preferredContact === "PHONE" ? "Phone" : "Email"} />
                <Row label="Boat make" value={e.boatMake} />
                <Row label="Boat length" value={e.boatLength} />
                <Row label="Current engine" value={e.currentEngine} />
                <Row label="Sent from" value={e.source ? <span className="break-all">{e.source}</span> : null} />
              </dl>
            </CardContent>
          </Card>
          <DeleteEnquiryButton id={e.id} />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[110px_1fr] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{value}</dd>
    </div>
  );
}
