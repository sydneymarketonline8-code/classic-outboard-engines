import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POLICIES, getPolicy } from "@/content/policies";
import { formatDate } from "@/lib/format";
import { Breadcrumbs } from "@/components/site/breadcrumbs";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return POLICIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPolicy((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.description, alternates: { canonical: `/policies/${p.slug}` } };
}

export default async function PolicyPage({ params }: Props) {
  const p = getPolicy((await params).slug);
  if (!p) notFound();
  return (
    <div className="container-site py-8">
      <Breadcrumbs items={[{ name: p.title, path: `/policies/${p.slug}` }]} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Policies" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {POLICIES.map((x) => (
              <li key={x.slug}>
                <Link
                  href={`/policies/${x.slug}`}
                  aria-current={x.slug === p.slug ? "page" : undefined}
                  className={`block rounded-md px-3 py-2 text-sm font-medium ${x.slug === p.slug ? "bg-navy text-white" : "hover:bg-grey-50"}`}
                >
                  {x.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="max-w-3xl">
          <h1 className="text-3xl font-extrabold">{p.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Last updated {formatDate(p.updated)}</p>
          <div className="prose prose-slate mt-8 max-w-none prose-headings:font-heading">
            {p.sections.map((s) => (
              <section key={s.heading}>
                <h2>{s.heading}</h2>
                {s.paragraphs?.map((para, i) => <p key={i}>{para}</p>)}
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
        </article>
      </div>
    </div>
  );
}
