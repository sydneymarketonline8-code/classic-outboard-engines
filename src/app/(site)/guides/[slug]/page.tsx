import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, getGuide } from "@/content/guides";
import { formatDate } from "@/lib/format";
import { siteConfig, absoluteUrl } from "@/lib/site-config";
import { JsonLdScript } from "@/lib/seo";
import { Breadcrumbs } from "@/components/site/breadcrumbs";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGuide((await params).slug);
  if (!g) return {};
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", title: g.title, description: g.description, publishedTime: g.published },
  };
}

export default async function GuidePage({ params }: Props) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const path = `/guides/${g.slug}`;

  return (
    <div className="container-site py-8">
      <Breadcrumbs items={[{ name: "Guides", path: "/guides" }, { name: g.title, path }]} />
      <article className="mx-auto mt-8 max-w-3xl">
        <header className="mb-8">
          <p className="text-sm text-muted-foreground">
            {formatDate(g.published)} · {g.readingMinutes} min read
          </p>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">{g.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{g.description}</p>
        </header>
        <div className="prose prose-slate max-w-none prose-headings:font-heading prose-a:text-marine-600">
          {g.sections.map((s, i) => (
            <section key={i}>
              {s.heading && <h2>{s.heading}</h2>}
              {s.paragraphs?.map((p, j) => <p key={j}>{p}</p>)}
              {s.list && (
                <ul>
                  {s.list.map((li) => (
                    <li key={li}>{li}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <aside className="mt-10 rounded-2xl bg-navy p-6 text-white sm:p-8">
          <h2 className="text-xl font-bold">Still not sure? Ask us.</h2>
          <p className="mt-1 text-white/80">Tell us about your boat and we will recommend the right engine.</p>
          <Link href="/contact" className="btn-enquire mt-4">
            Send an enquiry
          </Link>
        </aside>

        {g.related && g.related.length > 0 && (
          <nav aria-label="Related guides" className="mt-10">
            <h2 className="mb-3 font-bold">Related guides</h2>
            <ul className="space-y-2">
              {g.related.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="font-semibold text-marine-600 hover:underline">
                    {r.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </article>
      <JsonLdScript
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: g.title,
          description: g.description,
          datePublished: g.published,
          mainEntityOfPage: absoluteUrl(path),
          author: { "@type": "Organization", name: siteConfig.name },
          publisher: { "@type": "Organization", name: siteConfig.name, logo: { "@type": "ImageObject", url: absoluteUrl("/logo.svg") } },
        }}
      />
    </div>
  );
}
