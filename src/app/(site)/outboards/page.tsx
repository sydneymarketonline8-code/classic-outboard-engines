import type { Metadata } from "next";
import Link from "next/link";
import { parseFilters, type SearchParams } from "@/lib/filters";
import { HP_BANDS } from "@/lib/hp-bands";
import { EngineListing, listingCanonical, listingRobots } from "@/components/catalogue/engine-listing";
import { Breadcrumbs } from "@/components/site/breadcrumbs";

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const filters = parseFilters(await searchParams);
  return {
    title: "Outboard motors for sale: new, used and reconditioned",
    description:
      "Browse outboard engines by brand, horsepower, shaft length and condition. Every engine is sold by enquiry with a written quote.",
    alternates: { canonical: listingCanonical("/outboards", filters) },
    robots: listingRobots(filters),
  };
}

export default async function OutboardsPage({ searchParams }: Props) {
  const filters = parseFilters(await searchParams);
  return (
    <div className="container-site py-8">
      <Breadcrumbs items={[{ name: "Outboards", path: "/outboards" }]} />
      <header className="mb-8 mt-4 max-w-3xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Outboard motors</h1>
        <p className="mt-3 text-muted-foreground">
          New, used, reconditioned and classic outboards. Filter by what your boat needs, then send an enquiry for a written quote.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {HP_BANDS.map((b) => (
            <Link key={b.slug} href={`/outboards/${b.slug}`} className="rounded-full border bg-white px-3 py-1.5 text-sm font-semibold hover:border-navy">
              {b.label}
            </Link>
          ))}
        </div>
      </header>
      <EngineListing basePath="/outboards" filters={filters} />
    </div>
  );
}
