import Link from "next/link";
import { ChevronDown, MessageCircle, Phone } from "lucide-react";
import { getBrands } from "@/lib/products";
import { HP_BANDS } from "@/lib/hp-bands";
import { siteConfig, whatsappUrl } from "@/lib/site-config";
import { Logo } from "./logo";
import { HeaderSearch, EnquiryListLink, MobileMenu } from "./header-client";

export async function Header() {
  const brands = await getBrands(true).catch(() => []);
  const b = siteConfig.business;

  return (
    <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="hidden bg-navy text-xs text-white/85 md:block">
        <div className="container-site flex h-8 items-center justify-between">
          <p>Florence, Alabama · Every sale starts with an enquiry and a written quote.</p>
          <div className="flex items-center gap-5">
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-marine">
              <MessageCircle className="size-3.5" /> WhatsApp
            </a>
            <a href={b.phoneHref} className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-marine">
              <Phone className="size-3.5" /> {b.phone}
            </a>
          </div>
        </div>
      </div>
      <div className="container-site flex h-16 items-center gap-4">
        <MobileMenu brands={brands.map((x) => ({ name: x.name, slug: x.slug }))} />
        <Link href="/" aria-label={`${siteConfig.name} home`} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 lg:flex">
          <div className="group relative">
            <Link href="/outboards" className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-semibold hover:bg-grey-50">
              Shop by Brand <ChevronDown className="size-4 transition group-hover:rotate-180" />
            </Link>
            <div className="invisible absolute left-0 top-full w-[560px] translate-y-1 rounded-xl border bg-white p-5 opacity-0 shadow-xl transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              {brands.length === 0 ? (
                <p className="text-sm text-muted-foreground">Brands will appear here once engines are listed.</p>
              ) : (
                <ul className="grid grid-cols-2 gap-1">
                  {brands.map((br) => (
                    <li key={br.slug}>
                      <Link href={`/outboards/${br.slug}`} className="flex items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-grey-50">
                        <span className="font-medium">{br.name}</span>
                        <span className="text-xs text-muted-foreground">{br._count.products}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link href="/outboards" className="mt-3 block border-t pt-3 text-sm font-semibold text-marine-600 hover:underline">
                View all engines →
              </Link>
            </div>
          </div>
          <div className="group relative">
            <button className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-semibold hover:bg-grey-50">
              Shop by HP <ChevronDown className="size-4 transition group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full w-64 translate-y-1 rounded-xl border bg-white p-2 opacity-0 shadow-xl transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              {HP_BANDS.map((band) => (
                <Link key={band.slug} href={`/outboards/${band.slug}`} className="block rounded-md px-3 py-2 text-sm hover:bg-grey-50">
                  <span className="font-semibold">{band.label}</span>
                  <span className="block truncate text-xs text-muted-foreground first-letter:uppercase">{band.useCases}</span>
                </Link>
              ))}
            </div>
          </div>
          <Link href="/guides" className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-grey-50">
            Guides
          </Link>
          <Link href="/contact" className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-grey-50">
            Contact
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <HeaderSearch />
          <a href={b.phoneHref} className="inline-flex size-10 items-center justify-center rounded-md hover:bg-grey-50 md:hidden" aria-label={`Call us on ${b.phone}`}>
            <Phone className="size-5" />
          </a>
          <EnquiryListLink />
          <Link href="/contact" className="btn-enquire hidden py-2.5 xl:inline-flex">
            Ask us
          </Link>
        </div>
      </div>
    </header>
  );
}
