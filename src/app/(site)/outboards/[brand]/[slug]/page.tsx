import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ShieldCheck, Package, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getProductBySlug, getRelatedProducts, productPath } from "@/lib/products";
import {
  CONDITION_LABELS,
  ROTATION_LABELS,
  SHAFT_LABELS,
  START_LABELS,
  STEERING_LABELS,
  STROKE_LABELS,
  TRIM_LABELS,
} from "@/lib/labels";
import { formatHp, formatPrice, priceLabel, truncate } from "@/lib/format";
import { JsonLdScript, productJsonLd } from "@/lib/seo";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { Gallery } from "@/components/catalogue/gallery";
import { StockBadge } from "@/components/catalogue/stock-badge";
import { ShaftHelper } from "@/components/catalogue/shaft-helper";
import { ProductCard } from "@/components/catalogue/product-card";
import { ProductEnquiry } from "@/components/enquiry/product-enquiry";

// ISR: pages are cached and regenerated hourly, and immediately when the owner saves the engine in admin.
export const revalidate = 3600;
export const dynamicParams = true;

type Props = { params: Promise<{ brand: string; slug: string }> };

export async function generateStaticParams() {
  try {
    const items = await prisma.product.findMany({
      where: { published: true },
      select: { slug: true, brand: { select: { slug: true } } },
      take: 500,
    });
    return items.map((p) => ({ brand: p.brand.slug, slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, slug } = await params;
  const p = await getProductBySlug(brand, slug);
  if (!p) return { title: "Engine not found" };
  const title = p.seoTitle || `${p.brand.name} ${p.title} ${formatHp(p.horsepower)}${p.condition !== "NEW" ? ` (${CONDITION_LABELS[p.condition]})` : ""}`;
  const description = p.seoDescription || truncate(p.description.replace(/\s+/g, " "), 158);
  const path = productPath(p);
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: p.isSample ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      title,
      description,
      url: path,
      images: p.images[0] ? [{ url: p.images[0].url, width: p.images[0].width ?? undefined, height: p.images[0].height ?? undefined }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { brand, slug } = await params;
  const p = await getProductBySlug(brand, slug);
  if (!p) notFound();
  const related = await getRelatedProducts(p.id, p.brandId, p.horsepower);
  const path = productPath(p);
  const price = formatPrice(p.price);
  const prev = p.previousPrice != null && p.price != null && p.previousPrice > p.price ? formatPrice(p.previousPrice) : null;

  // serialNumber is deliberately never rendered.
  const specs: [string, string | null | undefined][] = [
    ["Brand", p.brand.name],
    ["Model code", p.modelCode],
    ["Horsepower", formatHp(p.horsepower)],
    ["Stroke", STROKE_LABELS[p.stroke]],
    ["Shaft length", p.shaftLength ? SHAFT_LABELS[p.shaftLength] : null],
    ["Start", p.startType ? START_LABELS[p.startType] : null],
    ["Steering", p.steering ? STEERING_LABELS[p.steering] : null],
    ["Trim / tilt", p.trim ? TRIM_LABELS[p.trim] : null],
    ["Rotation", ROTATION_LABELS[p.rotation]],
    ["Fuel system", p.fuelSystem],
    ["Displacement", p.displacementCc ? `${p.displacementCc} cc` : null],
    ["Weight", p.weightKg ? `${p.weightKg} kg` : null],
    ["Condition", CONDITION_LABELS[p.condition]],
    ["Year", p.year ? String(p.year) : null],
    ["Engine hours", p.hours != null && p.condition !== "NEW" ? `${p.hours} hrs` : null],
  ];
  const extraSpecs =
    p.specs && typeof p.specs === "object" && !Array.isArray(p.specs)
      ? Object.entries(p.specs as Record<string, unknown>)
          .filter(([k]) => k !== "note" || !p.isSample)
          .map(([k, v]) => [k, String(v)] as [string, string])
      : [];

  const inTheBox = p.inTheBox?.split(/\r?\n/).map((s) => s.trim()).filter(Boolean) ?? [];
  const paragraphs = p.description.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);

  return (
    <div className="container-site pb-28 pt-8 lg:pb-8">
      <Breadcrumbs
        items={[
          { name: "Outboards", path: "/outboards" },
          { name: p.brand.name, path: `/outboards/${p.brand.slug}` },
          { name: p.title, path },
        ]}
      />

      {p.isSample && (
        <p className="mt-4 rounded-lg border border-marine/40 bg-marine-100 p-3 text-sm">
          <strong>Sample listing.</strong> This placeholder shows the page layout and is not a real engine for sale.
        </p>
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <Gallery images={p.images} title={`${p.brand.name} ${p.title}`} />

        <div className="space-y-6">
          <div>
            <Link href={`/outboards/${p.brand.slug}`} className="text-sm font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground">
              {p.brand.name}
            </Link>
            {p.brand.isAuthorisedDealer && (
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                <BadgeCheck className="size-3.5" /> Authorised dealer
              </span>
            )}
            <h1 className="mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">{p.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Model code {p.modelCode}</p>
          </div>

          <ul className="flex flex-wrap gap-2 text-sm">
            <li className="rounded-md bg-navy px-3 py-1.5 font-bold text-white">{formatHp(p.horsepower)}</li>
            <li className="rounded-md bg-grey-100 px-3 py-1.5 font-semibold">{CONDITION_LABELS[p.condition]}</li>
            {p.year && <li className="rounded-md bg-grey-100 px-3 py-1.5 font-semibold">{p.year}</li>}
            <li className="rounded-md bg-grey-100 px-3 py-1.5 font-semibold">{STROKE_LABELS[p.stroke]}</li>
            {p.shaftLength && <li className="rounded-md bg-grey-100 px-3 py-1.5 font-semibold">{SHAFT_LABELS[p.shaftLength]}</li>}
            {p.hours != null && p.condition !== "NEW" && <li className="rounded-md bg-grey-100 px-3 py-1.5 font-semibold">{p.hours} hrs</li>}
          </ul>

          <div className="rounded-xl border bg-grey-50 p-5" id="enquire">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                {price ? (
                  <p className="font-heading text-3xl font-extrabold">
                    {price}
                    {prev && (
                      <span className="ml-2 text-base font-medium text-muted-foreground line-through" title="Previous selling price">
                        {prev}
                      </span>
                    )}
                  </p>
                ) : (
                  <p className="font-heading text-2xl font-extrabold">Enquire for price</p>
                )}
                <StockBadge status={p.stockStatus} leadTime={p.leadTime} className="mt-1 text-sm" />
              </div>
            </div>
            <ProductEnquiry
              engine={{ id: p.id, title: p.title, brand: p.brand.name, hp: p.horsepower, price: p.price }}
              listItem={{ id: p.id, title: p.title, brand: p.brand.name, hp: p.horsepower, path, image: p.images[0]?.url ?? null }}
              priceLabel={priceLabel(p.price)}
            />
          </div>

          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div className="flex gap-3 rounded-xl border bg-white p-4">
              <ShieldCheck className="size-5 shrink-0 text-marine" />
              <div>
                <dt className="font-semibold">Warranty</dt>
                <dd className="mt-1 whitespace-pre-line text-muted-foreground">
                  {p.warrantyText || "Warranty terms for this engine are confirmed in your written quote."}{" "}
                  <Link href="/policies/warranty" className="underline">
                    Warranty policy
                  </Link>
                </dd>
              </div>
            </div>
            <div className="flex gap-3 rounded-xl border bg-white p-4">
              <Truck className="size-5 shrink-0 text-marine" />
              <div>
                <dt className="font-semibold">Delivery or collection</dt>
                <dd className="mt-1 text-muted-foreground">
                  Quoted to your postcode.{" "}
                  <Link href="/policies/delivery" className="underline">
                    Delivery information
                  </Link>
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_1fr]">
        <section aria-labelledby="specs">
          <h2 id="specs" className="mb-4 text-2xl font-bold">
            Specifications
          </h2>
          <table className="spec-table w-full rounded-xl border bg-white">
            <tbody className="[&_td]:pr-5 [&_th]:pl-5">
              {[...specs, ...extraSpecs]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td>{v}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>

        <div className="space-y-8">
          <section aria-labelledby="about">
            <h2 id="about" className="mb-4 text-2xl font-bold">
              About this engine
            </h2>
            <div className="space-y-4 leading-relaxed text-foreground/85">
              {paragraphs.map((para, i) => (
                <p key={i} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>
          </section>

          {inTheBox.length > 0 && (
            <section aria-labelledby="box">
              <h2 id="box" className="mb-3 flex items-center gap-2 text-xl font-bold">
                <Package className="size-5 text-marine" /> What&apos;s in the box
              </h2>
              <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
                {inTheBox.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="text-marine">✓</span> {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <ShaftHelper current={p.shaftLength} />
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-16">
          <h2 id="related" className="mb-5 text-2xl font-bold">
            Related engines
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <li key={r.id}>
                <ProductCard p={r} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {!p.isSample && <JsonLdScript data={productJsonLd(p, path)} />}
    </div>
  );
}
