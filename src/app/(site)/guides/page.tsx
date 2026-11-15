import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/content/guides";
import { formatDate } from "@/lib/format";
import { Breadcrumbs } from "@/components/site/breadcrumbs";

export const metadata: Metadata = {
  title: "Outboard buying and ownership guides",
  description: "Plain-English guides to choosing horsepower, shaft length, 2-stroke vs 4-stroke, break-in and servicing.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <div className="container-site py-8">
      <Breadcrumbs items={[{ name: "Guides", path: "/guides" }]} />
      <header className="mb-10 mt-4 max-w-2xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Guides</h1>
        <p className="mt-2 text-muted-foreground">Straight answers to the questions we are asked most.</p>
      </header>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}`} className="group flex h-full flex-col rounded-xl border bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-wide text-marine-600">{g.readingMinutes} min read</p>
              <h2 className="mt-2 text-lg font-bold leading-snug group-hover:underline">{g.title}</h2>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{g.description}</p>
              <p className="mt-4 text-xs text-muted-foreground">{formatDate(g.published)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
