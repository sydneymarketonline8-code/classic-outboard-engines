import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { siteConfig, whatsappUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Thanks, we have your enquiry",
  robots: { index: false, follow: false },
};

export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const reference = ref && /^[a-z0-9]{10,40}$/i.test(ref) ? ref : null;
  const b = siteConfig.business;
  return (
    <div className="container-site max-w-3xl py-16">
      <div className="rounded-2xl border bg-white p-6 text-center sm:p-10">
        <CheckCircle2 className="mx-auto size-14 text-emerald-500" />
        <h1 className="mt-4 text-3xl font-extrabold">Thanks, we have your enquiry</h1>
        <p className="mt-3 text-muted-foreground">
          We aim to reply <strong className="text-foreground">{siteConfig.enquiry.responseTime}</strong>.
          {reference && (
            <>
              {" "}
              Your reference is <span className="font-mono text-foreground">{reference}</span>.
            </>
          )}
        </p>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold">What happens next</h2>
        <ol className="space-y-4">
          {[
            ["Check your inbox", "We have emailed you a copy of your enquiry. If it is not there, check your spam folder."],
            [
              "We prepare your quote",
              "We check the engine, stock and lead time, and work out anything your boat needs such as controls, rigging or a propeller.",
            ],
            ["You get a written quote", `We send it from ${b.email}. It lists the price, warranty, delivery or collection, and how long the quote is valid.`],
            ["You decide", "There is no obligation. Reply with any questions, or tell us when you are ready to go ahead."],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-4 rounded-xl border bg-white p-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">{i + 1}</span>
              <div>
                <p className="font-semibold">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/outboards" className="rounded-md border border-navy px-4 py-2.5 text-sm font-semibold">
          Keep browsing
        </Link>
        <Link href="/guides" className="rounded-md border border-navy px-4 py-2.5 text-sm font-semibold">
          Read our buying guides
        </Link>
        <a href={b.phoneHref} className="btn-enquire">
          Need it sooner? Call {b.phone}
        </a>
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="rounded-md border border-navy px-4 py-2.5 text-sm font-semibold">
          WhatsApp us
        </a>
      </div>
    </div>
  );
}
