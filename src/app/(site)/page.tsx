import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ClipboardCheck, FileText, ShieldCheck, Truck } from "lucide-react";
import { getFeaturedSpread, getHomeCategories } from "@/lib/products";
import { CONDITION_LABELS, SHAFT_LABELS, STROKE_LABELS } from "@/lib/labels";
import { GUIDES } from "@/content/guides";
import { siteConfig } from "@/lib/site-config";
import { ProductCard } from "@/components/catalogue/product-card";
import { EnginePlaceholder } from "@/components/catalogue/engine-placeholder";
import { HpSelector } from "@/components/site/hp-selector";
import heroImage from "@/assets/hero-classic-outboards.jpg";

// ISR: rebuilt hourly and whenever the owner saves an engine.
export const revalidate = 3600;

export default async function HomePage() {
  const [home, featured] = await Promise.all([getHomeCategories().catch(() => null), getFeaturedSpread(8).catch(() => [])]);
  const brands = home?.brands ?? [];
  const bands = home?.bands ?? [];
  const c = home?.counts;

  const group = (title: string, param: string, labels: Record<string, string>, counts: Record<string, number> | undefined) => ({
    title,
    items: Object.entries(labels)
      .filter(([v]) => (counts?.[v] ?? 0) > 0)
      .map(([v, label]) => ({ label, count: counts?.[v] ?? 0, href: `/outboards?${param}=${v}` })),
  });
  // Every category with stock. Empty categories are hidden so no link leads to an empty page.
  const groups = [
    group("Engine type", "stroke", STROKE_LABELS, c?.stroke),
    group("Steering", "steering", { TILLER: "Tiller steer", REMOTE: "Remote steer" }, c?.steering),
    group("Starting", "start", { MANUAL: "Pull start", ELECTRIC: "Electric start" }, c?.start),
    group("Shaft length", "shaft", SHAFT_LABELS, c?.shaft),
    group("Condition", "condition", CONDITION_LABELS, c?.condition),
  ].filter((g) => g.items.length > 0);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "repeating-linear-gradient(135deg, #fff 0 1px, transparent 1px 28px)" }}
        />
        <div aria-hidden="true" className="absolute -right-40 -top-40 size-[520px] rounded-full bg-marine/20 blur-3xl" />
        <div className="container-site relative grid gap-8 py-12 sm:py-16 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-12 lg:py-20">
          <div className="lg:row-span-2">
            <p className="mb-4 inline-flex rounded-full border border-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-marine">
              New · Used · Reconditioned · Classic
            </p>
            <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl xl:text-6xl">
              The right outboard,
              <br />
              quoted honestly.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Browse outboard engines by brand and horsepower, then send an enquiry. We reply with straight advice and a written quote. No
              cart, no pressure.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/outboards" className="btn-enquire px-6 py-3.5 text-base">
                Browse engines <ArrowRight className="size-4" />
              </Link>
              <Link href="/contact" className="inline-flex items-center rounded-md border border-white/30 px-6 py-3.5 text-base font-semibold hover:bg-white/10">
                Ask us what you need
              </Link>
            </div>
            <div className="mt-8 hidden lg:block">
              <HpSelector
                bands={bands.map((b) => ({ value: b.slug, label: b.label, count: b.count }))}
                conditions={Object.entries(CONDITION_LABELS).map(([value, label]) => ({ value, label, count: c?.condition[value] ?? 0 }))}
              />
            </div>
          </div>
          <figure className="relative lg:row-span-2">
            <div aria-hidden="true" className="absolute -inset-3 rounded-[1.75rem] bg-gradient-to-br from-marine/40 via-transparent to-white/10 blur-2xl" />
            <Image
              src={heroImage}
              alt="Classic outboard motors: a red and chrome vintage outboard on a wooden boat at sunset, a restored blue and cream outboard in a workshop, and a classic runabout underway on a lake"
              priority
              placeholder="blur"
              sizes="(min-width:1280px) 660px, (min-width:1024px) 52vw, 100vw"
              className="relative h-auto w-full rounded-2xl shadow-2xl ring-1 ring-white/15"
            />
          </figure>
          <div className="lg:hidden">
            <HpSelector
              bands={bands.map((b) => ({ value: b.slug, label: b.label, count: b.count }))}
              conditions={Object.entries(CONDITION_LABELS).map(([value, label]) => ({ value, label, count: c?.condition[value] ?? 0 }))}
            />
          </div>
        </div>
      </section>

      {/* Shop by brand */}
      {brands.length > 0 && (
        <section className="container-site py-14" aria-labelledby="brands-title">
          <SectionHead id="brands-title" title="Shop by brand" href="/outboards" link="All engines" />
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {brands.map((b) => (
              <li key={b.slug}>
                <CategoryCard
                  href={`/outboards/${b.slug}`}
                  title={b.name}
                  count={b._count.products}
                  cover={b.cover}
                  badge={b.isAuthorisedDealer ? "Authorised dealer" : undefined}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Shop by HP */}
      <section className="bg-grey-50 py-14" aria-labelledby="hp-title">
        <div className="container-site">
          <SectionHead id="hp-title" title="Shop by horsepower" sub="Start with the range your boat is rated for." />
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {bands.map((b) => (
              <li key={b.slug}>
                <CategoryCard href={`/outboards/${b.slug}`} title={b.label} count={b.count} cover={b.cover} sub={b.useCases} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Other categories */}
      {groups.length > 0 && (
        <section className="container-site py-14" aria-labelledby="cat-title">
          <SectionHead id="cat-title" title="Browse by category" sub="Narrow it down by how your boat is set up." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((g) => (
              <div key={g.title} className="rounded-xl border bg-white p-5">
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">{g.title}</h3>
                <ul className="flex flex-wrap gap-2">
                  {g.items.map((it) => (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        className="inline-flex items-center gap-2 rounded-full border bg-white px-3.5 py-2 text-sm font-semibold transition hover:border-navy hover:bg-navy hover:text-white"
                      >
                        {it.label}
                        <span className="rounded-full bg-grey-100 px-2 text-xs font-medium text-grey-600">{it.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.length > 0 && (
        <section className="bg-grey-50 py-14" aria-labelledby="featured-title">
          <div className="container-site">
            <SectionHead id="featured-title" title="Featured engines" href="/outboards" link="See all" />
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p) => (
                <li key={p.id}>
                  <ProductCard p={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* How we sell: only statements the site itself guarantees */}
      <section className="container-site py-14">
        <h2 className="text-2xl font-bold sm:text-3xl">How we sell engines</h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: FileText,
              t: "Written quotes",
              d: `Every sale starts with an enquiry. We reply ${siteConfig.enquiry.responseTime} with a written quote you can compare.`,
            },
            {
              icon: ClipboardCheck,
              t: "Honest stock status",
              d: "In stock, low stock, out of stock or available to order with the real lead time. No countdown timers.",
            },
            { icon: ShieldCheck, t: "Clear warranty terms", d: "Each listing states who honours the warranty and for how long." },
            { icon: Truck, t: "Delivery or collection", d: "Quoted to your ZIP code before you commit." },
          ].map((f) => (
            <li key={f.t} className="rounded-xl border bg-white p-6">
              <f.icon className="size-7 text-marine" />
              <h3 className="mt-4 text-lg font-bold">{f.t}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.d}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Guides */}
      <section className="bg-grey-50 py-14">
        <div className="container-site">
          <SectionHead id="guides-title" title="Buying guides" href="/guides" link="All guides" />
          <ul className="grid gap-5 md:grid-cols-3">
            {GUIDES.slice(0, 3).map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="group block h-full rounded-xl border bg-white p-6 hover:shadow-lg">
                  <p className="text-xs font-semibold uppercase tracking-wide text-marine-600">{g.readingMinutes} min read</p>
                  <h3 className="mt-2 text-lg font-bold leading-snug group-hover:underline">{g.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{g.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Ask us CTA */}
      <section className="container-site py-14">
        <div className="grid gap-6 rounded-3xl bg-navy p-8 text-white sm:p-12 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <h2 className="text-3xl font-extrabold">Not sure what you need? Ask us.</h2>
            <p className="mt-2 max-w-2xl text-white/80">
              Tell us your boat, its rated horsepower and how you use it. We will recommend the right engine and quote it in writing.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn-enquire px-6 py-3.5 text-base">
              Send an enquiry
            </Link>
            <a href={siteConfig.business.phoneHref} className="inline-flex items-center rounded-md border border-white/30 px-6 py-3.5 font-semibold hover:bg-white/10">
              Call {siteConfig.business.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({ id, title, sub, href, link }: { id: string; title: string; sub?: string; href?: string; link?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 id={id} className="text-2xl font-bold sm:text-3xl">
          {title}
        </h2>
        {sub && <p className="mt-1 text-muted-foreground">{sub}</p>}
      </div>
      {href && link && (
        <Link href={href} className="text-sm font-semibold text-marine-600 hover:underline">
          {link} →
        </Link>
      )}
    </div>
  );
}

/** Photo card for a brand or horsepower range. */
function CategoryCard({
  href,
  title,
  count,
  cover,
  sub,
  badge,
}: {
  href: string;
  title: string;
  count: number;
  cover: { url: string; alt: string } | null;
  sub?: string;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-white transition hover:-translate-y-0.5 hover:border-navy hover:shadow-lg"
    >
      <div className="photo-frame relative aspect-square">
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt}
            fill
            sizes="(min-width:1024px) 230px, (min-width:640px) 33vw, 50vw"
            className="object-contain p-4 transition duration-300 group-hover:scale-[1.05]"
          />
        ) : (
          <EnginePlaceholder label="" />
        )}
        {badge && <span className="absolute left-2 top-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">{badge}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <span className="font-heading text-lg font-bold leading-tight">{title}</span>
        <span className="mt-0.5 text-sm text-muted-foreground">
          {count} engine{count === 1 ? "" : "s"}
        </span>
        {sub && <span className="mt-2 line-clamp-2 hidden text-xs text-muted-foreground first-letter:uppercase sm:block">{sub}</span>}
        <span className="mt-auto pt-3 text-sm font-semibold text-marine-600 group-hover:underline">View engines →</span>
      </div>
    </Link>
  );
}
