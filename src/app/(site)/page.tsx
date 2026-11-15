import Link from "next/link";
import { ArrowRight, BadgeCheck, ClipboardCheck, FileText, ShieldCheck, Truck } from "lucide-react";
import { getBrands, getFeaturedProducts } from "@/lib/products";
import { HP_BANDS } from "@/lib/hp-bands";
import { GUIDES } from "@/content/guides";
import { siteConfig } from "@/lib/site-config";
import { ProductCard } from "@/components/catalogue/product-card";
import { HpSelector } from "@/components/site/hp-selector";

// ISR: rebuilt hourly and whenever the owner saves an engine.
export const revalidate = 3600;

export default async function HomePage() {
  const [brands, featured] = await Promise.all([getBrands(true).catch(() => []), getFeaturedProducts(8).catch(() => [])]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "repeating-linear-gradient(135deg, #fff 0 1px, transparent 1px 28px)",
          }}
        />
        <div aria-hidden="true" className="absolute -right-40 -top-40 size-[520px] rounded-full bg-marine/20 blur-3xl" />
        <div className="container-site relative grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-28">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-marine">
              New · Used · Reconditioned · Classic
            </p>
            <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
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
          </div>
          <HpSelector />
        </div>
      </section>

      {/* Shop by brand */}
      {brands.length > 0 && (
        <section className="border-b bg-white">
          <div className="container-site py-10">
            <div className="mb-5 flex items-end justify-between">
              <h2 className="text-2xl font-bold">Shop by brand</h2>
              <Link href="/outboards" className="text-sm font-semibold text-marine-600 hover:underline">
                All engines →
              </Link>
            </div>
            <ul className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
              {brands.map((b) => (
                <li key={b.slug} className="shrink-0">
                  <Link
                    href={`/outboards/${b.slug}`}
                    className="flex h-20 min-w-44 flex-col justify-center rounded-xl border bg-grey-50 px-5 transition hover:border-navy hover:bg-white"
                  >
                    <span className="font-heading text-lg font-bold">{b.name}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {b._count.products} engine{b._count.products === 1 ? "" : "s"}
                      {b.isAuthorisedDealer && (
                        <>
                          {" · "}
                          <BadgeCheck className="size-3.5 text-emerald-600" /> Authorised
                        </>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Shop by HP */}
      <section className="container-site py-16">
        <h2 className="text-2xl font-bold sm:text-3xl">Shop by horsepower</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">Start with the range your boat is rated for.</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {HP_BANDS.map((b) => (
            <li key={b.slug}>
              <Link href={`/outboards/${b.slug}`} className="group flex h-full flex-col rounded-xl border bg-white p-5 transition hover:-translate-y-0.5 hover:border-navy hover:shadow-lg">
                <span className="font-heading text-2xl font-extrabold">{b.shortLabel}</span>
                <span className="text-xs font-bold uppercase tracking-wider text-marine-600">HP</span>
                <span className="mt-3 flex-1 text-sm text-muted-foreground">{b.useCases}</span>
                <span className="mt-4 text-sm font-semibold group-hover:underline">View engines →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="bg-grey-50 py-16">
          <div className="container-site">
            <div className="mb-8 flex items-end justify-between">
              <h2 className="text-2xl font-bold sm:text-3xl">Featured engines</h2>
              <Link href="/outboards" className="text-sm font-semibold text-marine-600 hover:underline">
                See all →
              </Link>
            </div>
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

      {/* Why choose us: only statements the site itself guarantees */}
      <section className="container-site py-16">
        <h2 className="text-2xl font-bold sm:text-3xl">How we sell engines</h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
            {
              icon: ShieldCheck,
              t: "Clear warranty terms",
              d: "Each listing states who honours the warranty and for how long.",
            },
            {
              icon: Truck,
              t: "Delivery or collection",
              d: "Quoted to your postcode before you commit.",
            },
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
      <section className="bg-grey-50 py-16">
        <div className="container-site">
          <div className="mb-8 flex items-end justify-between">
            <h2 className="text-2xl font-bold sm:text-3xl">Buying guides</h2>
            <Link href="/guides" className="text-sm font-semibold text-marine-600 hover:underline">
              All guides →
            </Link>
          </div>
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
      <section className="container-site py-16">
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
