"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardList, Menu, Search, X } from "lucide-react";
import { useEnquiryList } from "@/lib/enquiry-list";
import { HP_BANDS } from "@/lib/hp-bands";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { siteConfig, whatsappUrl } from "@/lib/site-config";

export function EnquiryListLink() {
  const { items } = useEnquiryList();
  return (
    <Link
      href="/enquiry-list"
      className="relative inline-flex size-10 items-center justify-center rounded-md hover:bg-grey-50"
      aria-label={`Enquiry list, ${items.length} engine${items.length === 1 ? "" : "s"}`}
    >
      <ClipboardList className="size-5" />
      {items.length > 0 && (
        <span className="absolute right-0.5 top-0.5 flex min-w-5 items-center justify-center rounded-full bg-marine px-1 text-[11px] font-bold leading-5 text-white">
          {items.length}
        </span>
      )}
    </Link>
  );
}

export function HeaderSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)} className="inline-flex size-10 items-center justify-center rounded-md hover:bg-grey-50" aria-label="Search engines" aria-expanded={open}>
        {open ? <X className="size-5" /> : <Search className="size-5" />}
      </button>
      {open && (
        <form
          role="search"
          className="absolute inset-x-0 top-full border-b bg-white p-3 shadow-md"
          onSubmit={(e) => {
            e.preventDefault();
            const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
            setOpen(false);
            router.push(q ? `/outboards?q=${encodeURIComponent(q)}` : "/outboards");
          }}
        >
          <div className="container-site flex gap-2">
            <input
              name="q"
              autoFocus
              placeholder="Search by brand, model code or horsepower…"
              className="h-11 flex-1 rounded-md border px-3 text-base"
              aria-label="Search engines"
            />
            <button className="rounded-md bg-navy px-5 text-sm font-semibold text-white">Search</button>
          </div>
        </form>
      )}
    </>
  );
}

export function MobileMenu({ brands }: { brands: { name: string; slug: string }[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" className="inline-flex size-10 items-center justify-center rounded-md hover:bg-grey-50 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
        <Menu className="size-5" />
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[85vw] max-w-sm overflow-y-auto p-0">
          <SheetTitle className="border-b px-5 py-4">Menu</SheetTitle>
          <nav className="space-y-6 px-5 pb-8" aria-label="Mobile">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Shop by HP</p>
              <div className="grid grid-cols-2 gap-2">
                {HP_BANDS.map((b) => (
                  <Link key={b.slug} href={`/outboards/${b.slug}`} onClick={close} className="rounded-md border px-3 py-2 text-sm font-semibold">
                    {b.label}
                  </Link>
                ))}
              </div>
            </div>
            {brands.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Shop by brand</p>
                <ul className="space-y-1">
                  {brands.map((b) => (
                    <li key={b.slug}>
                      <Link href={`/outboards/${b.slug}`} onClick={close} className="block py-1.5 text-sm">
                        {b.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <ul className="space-y-1 border-t pt-4 text-sm font-semibold">
              {[
                ["/outboards", "All engines"],
                ["/guides", "Guides"],
                ["/about", "About us"],
                ["/contact", "Contact"],
                ["/enquiry-list", "Enquiry list"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} onClick={close} className="block py-2">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="space-y-2">
              <a href={siteConfig.business.phoneHref} className="btn-enquire w-full">
                Call {siteConfig.business.phone}
              </a>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center rounded-md border border-navy px-5 py-3 text-sm font-semibold"
              >
                Message us on WhatsApp
              </a>
            </div>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}
