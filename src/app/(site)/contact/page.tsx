import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { siteConfig, addressLines, whatsappUrl } from "@/lib/site-config";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";

export const metadata: Metadata = {
  title: "Contact us and general enquiries",
  description: `Ask ${siteConfig.name} about any outboard engine, repower, trade-in or delivery. We reply with honest advice and a written quote.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const b = siteConfig.business;
  return (
    <div className="container-site py-8">
      <Breadcrumbs items={[{ name: "Contact", path: "/contact" }]} />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-2xl border bg-white p-5 sm:p-8">
          <h1 className="text-3xl font-extrabold">Not sure what you need? Ask us.</h1>
          <p className="mt-2 mb-6 text-muted-foreground">
            Tell us about your boat and how you use it. We will recommend the right engine and send a written quote{" "}
            {siteConfig.enquiry.responseTime}.
          </p>
          <EnquiryForm mode="general" />
        </section>

        <aside className="space-y-6">
          <div className="rounded-2xl bg-navy p-6 text-white sm:p-8">
            <h2 className="text-xl font-bold">{b.legalName}</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex gap-3">
                <MapPin className="size-5 shrink-0 text-marine" />
                <div>
                  <dt className="sr-only">Address</dt>
                  <dd>
                    {addressLines().map((l) => (
                      <span key={l} className="block">
                        {l}
                      </span>
                    ))}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Phone className="size-5 shrink-0 text-marine" />
                <div>
                  <dt className="sr-only">Phone</dt>
                  <dd>
                    <a href={b.phoneHref} className="font-semibold hover:underline">
                      {b.phone}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <MessageCircle className="size-5 shrink-0 text-marine" />
                <div>
                  <dt className="sr-only">WhatsApp</dt>
                  <dd>
                    <a href={whatsappUrl("Hi, I have a question about an outboard engine.")} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">
                      WhatsApp {b.phone}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Mail className="size-5 shrink-0 text-marine" />
                <div>
                  <dt className="sr-only">Email</dt>
                  <dd>
                    <a href={`mailto:${b.email}`} className="break-all font-semibold hover:underline">
                      {b.email}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Clock className="size-5 shrink-0 text-marine" />
                <div>
                  <dt className="mb-1 font-semibold">Opening hours</dt>
                  <dd>
                    <table className="text-white/85">
                      <tbody>
                        {b.openingHours.map((o) => (
                          <tr key={o.days}>
                            <td className="pr-4">{o.days}</td>
                            <td>{o.hours}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </dd>
                </div>
              </div>
            </dl>
            <p className="mt-6 border-t border-navy-700 pt-4 text-xs text-white/60">
              {b.registrationLabel} {b.registrationNumber}
            </p>
          </div>
          {b.mapsUrl && (
            <a href={b.mapsUrl} target="_blank" rel="noopener noreferrer" className="block rounded-xl border bg-white p-4 text-sm font-semibold underline">
              Florence, Alabama on Google Maps
            </a>
          )}
        </aside>
      </div>
    </div>
  );
}
