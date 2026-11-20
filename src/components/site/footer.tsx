import Link from "next/link";
import { MessageCircle, Phone, Mail, MapPin } from "lucide-react";
import { siteConfig, addressLines, whatsappUrl } from "@/lib/site-config";
import { HP_BANDS } from "@/lib/hp-bands";
import { Logo } from "./logo";

export function Footer() {
  const b = siteConfig.business;
  return (
    <footer className="mt-24 bg-navy text-white/80">
      <div className="container-site grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo inverted />
          <p className="text-sm leading-relaxed">{siteConfig.tagline}</p>
          <Link href="/contact" className="btn-enquire">
            Send an enquiry
          </Link>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-white">Engines</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/outboards" className="hover:text-white">
                All outboards
              </Link>
            </li>
            {HP_BANDS.map((band) => (
              <li key={band.slug}>
                <Link href={`/outboards/${band.slug}`} className="hover:text-white">
                  {band.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-white">Information</h2>
          <ul className="space-y-2 text-sm">
            {[
              ["/about", "About us"],
              ["/guides", "Buying guides"],
              ["/contact", "Contact and opening hours"],
              ["/policies/warranty", "Warranty"],
              ["/policies/delivery", "Delivery and collection"],
              ["/policies/terms", "Terms of sale"],
              ["/policies/privacy", "Privacy policy"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-white">Contact</h2>
          <address className="space-y-2.5 text-sm not-italic leading-relaxed">
            <p className="font-semibold text-white">{b.legalName}</p>
            <p className="flex gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-marine" />
              <span>
                {addressLines().map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </span>
            </p>
            <p>
              <a href={b.phoneHref} className="inline-flex items-center gap-2 hover:text-white">
                <Phone className="size-4 text-marine" /> {b.phone}
              </a>
            </p>
            <p>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">
                <MessageCircle className="size-4 text-marine" /> WhatsApp us
              </a>
            </p>
            <p>
              <a href={`mailto:${b.email}`} className="inline-flex items-center gap-2 break-all hover:text-white">
                <Mail className="size-4 shrink-0 text-marine" /> {b.email}
              </a>
            </p>
          </address>
        </div>
      </div>
      <div className="border-t border-navy-700">
        <div className="container-site flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {b.legalName}. {b.registrationLabel} {b.registrationNumber}.
          </p>
          <p>Prices and availability are confirmed in your written quote.</p>
        </div>
      </div>
    </footer>
  );
}
