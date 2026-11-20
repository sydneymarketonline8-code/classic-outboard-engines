import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { parseFilters, type SearchParams } from "@/lib/filters";
import { findBand, HP_BANDS, bandForHp } from "@/lib/hp-bands";
import { formatHp, slugToHp } from "@/lib/format";
import { getBrandBySlug } from "@/lib/products";
import { EngineListing, listingCanonical, listingRobots } from "@/components/catalogue/engine-listing";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { FaqBlock } from "@/components/site/faq-block";

type Props = { params: Promise<{ brand: string }>; searchParams: Promise<SearchParams> };

/**
 * One dynamic segment serves three kinds of landing page:
 *   /outboards/yamaha          brand
 *   /outboards/15-to-30-hp     horsepower band
 *   /outboards/90-hp           exact horsepower
 */
type Landing =
  | { kind: "band"; slug: string; title: string; intro: string; faqs: { q: string; a: string }[]; base: Prisma.ProductWhereInput; crumb: string }
  | { kind: "hp"; slug: string; hp: number; title: string; intro: string; faqs: { q: string; a: string }[]; base: Prisma.ProductWhereInput; crumb: string }
  | {
      kind: "brand";
      slug: string;
      title: string;
      intro: string;
      faqs: { q: string; a: string }[];
      base: Prisma.ProductWhereInput;
      crumb: string;
      authorised: boolean;
      name: string;
    };

async function resolve(slug: string): Promise<Landing | null> {
  const band = findBand(slug);
  if (band) {
    return {
      kind: "band",
      slug,
      title: `${band.label} outboard motors`,
      intro: band.intro,
      faqs: band.faqs,
      base: { horsepower: { gte: band.min, lte: band.max } },
      crumb: band.label,
    };
  }
  const hp = slugToHp(slug);
  if (hp != null) {
    const parent = bandForHp(hp);
    return {
      kind: "hp",
      slug,
      hp,
      title: `${formatHp(hp)} outboard motors`,
      intro: `Every ${formatHp(hp)} outboard we currently list, across all brands and conditions. ${
        parent ? `${formatHp(hp)} sits in the ${parent.label} class, which suits ${parent.useCases}.` : ""
      } Compare weight, shaft length and start type below, then enquire for a written quote.`,
      faqs: [
        {
          q: `Is ${formatHp(hp)} right for my boat?`,
          a: "Check the maximum horsepower on your boat's capacity plate first. Then consider load, typical speed and whether you need to plane. Tell us your boat make, length and use in an enquiry and we will give honest advice.",
        },
        {
          q: `Which shaft length do I need for a ${formatHp(hp)}?`,
          a: "Measure your transom height from the top of the transom to the bottom of the hull at the centre line. 15 inches suits a short shaft, 20 inches a long shaft and 25 inches an X-long. Our shaft-length guide explains how.",
        },
        ...(parent?.faqs.slice(0, 2) ?? []),
      ],
      base: { horsepower: hp },
      crumb: formatHp(hp),
    };
  }
  const brand = await getBrandBySlug(slug);
  if (!brand) return null;
  return {
    kind: "brand",
    slug,
    name: brand.name,
    authorised: brand.isAuthorisedDealer,
    title: `${brand.name} outboard motors`,
    intro:
      brand.intro ||
      `Browse every ${brand.name} outboard we currently list, from portable engines to high-horsepower models. Filter by horsepower, shaft length and condition, then send an enquiry for a written quote.`,
    faqs: [
      {
        q: `Are you an authorised ${brand.name} dealer?`,
        a: brand.isAuthorisedDealer
          ? `Yes. We are an authorised ${brand.name} dealer, so new engines come with the manufacturer's warranty as described on each listing.`
          : `No. We are not an authorised ${brand.name} dealer. Each listing states exactly who honours the warranty and for how long.`,
      },
      {
        q: `Do you stock ${brand.name} parts and service?`,
        a: "Ask in an enquiry with your engine's model code and serial number and we will tell you what we can supply.",
      },
      {
        q: `Can you get a ${brand.name} engine that is not listed?`,
        a: "Often, yes. Send a general enquiry with the horsepower, shaft length and controls you need and we will check availability and lead time.",
      },
    ],
    base: { brand: { slug } },
    crumb: brand.name,
  };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { brand: slug } = await params;
  const landing = await resolve(slug);
  if (!landing) return { title: "Not found" };
  const filters = parseFilters(await searchParams);
  const path = `/outboards/${slug}`;
  return {
    title: landing.title,
    description: landing.intro.slice(0, 160),
    alternates: { canonical: listingCanonical(path, filters) },
    robots: listingRobots(filters),
    openGraph: { title: landing.title, url: path },
  };
}

export default async function LandingPage({ params, searchParams }: Props) {
  const { brand: slug } = await params;
  const landing = await resolve(slug);
  if (!landing) notFound();
  const filters = parseFilters(await searchParams);
  const path = `/outboards/${slug}`;

  return (
    <div className="container-site py-8">
      <Breadcrumbs items={[{ name: "Outboards", path: "/outboards" }, { name: landing.crumb, path }]} />
      <header className="mb-8 mt-4 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{landing.title}</h1>
          {landing.kind === "brand" && landing.authorised && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800">
              <BadgeCheck className="size-4" /> Authorised {landing.name} dealer
            </p>
          )}
          <p className="mt-3 leading-relaxed text-muted-foreground">{landing.intro}</p>
        </div>
        {landing.kind !== "brand" && (
          <div className="flex flex-wrap gap-2">
            {HP_BANDS.map((b) => (
              <Link
                key={b.slug}
                href={`/outboards/${b.slug}`}
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${b.slug === slug ? "border-navy bg-navy text-white" : "bg-white hover:border-navy"}`}
              >
                {b.shortLabel}
              </Link>
            ))}
          </div>
        )}
      </header>

      <EngineListing basePath={path} base={landing.base} filters={filters} hideBrand={landing.kind === "brand"} hideHp={landing.kind !== "brand"} />

      <FaqBlock faqs={landing.faqs} />

      <section className="mt-12 rounded-2xl bg-navy p-8 text-white sm:p-10">
        <h2 className="text-2xl font-bold">Can&apos;t see the right engine?</h2>
        <p className="mt-2 max-w-2xl text-white/80">Not everything we can supply is listed. Tell us about your boat and we will find a match and quote it in writing.</p>
        <Link href="/contact" className="btn-enquire mt-5">
          Ask us
        </Link>
      </section>
    </div>
  );
}
