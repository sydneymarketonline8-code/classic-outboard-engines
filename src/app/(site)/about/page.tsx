import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { Breadcrumbs } from "@/components/site/breadcrumbs";

export const metadata: Metadata = {
  title: "About us",
  description: `The people behind ${siteConfig.name}.`,
  alternates: { canonical: "/about" },
};

/**
 * OWNER: replace every [PLACEHOLDER] with your real story, real names and real
 * photos of your premises (upload them to Cloudinary and use next/image).
 * Do not use stock photos of people presented as staff.
 */
export default function AboutPage() {
  const b = siteConfig.business;
  return (
    <div className="container-site py-8">
      <Breadcrumbs items={[{ name: "About", path: "/about" }]} />
      <div className="mx-auto mt-8 max-w-3xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">About {siteConfig.name}</h1>
        <div className="prose prose-slate mt-6 max-w-none">
          <p>
            <strong>[YOUR STORY]</strong> How the business started, how long you have been working on outboards, and what you specialise in
            (for example classic two-strokes, repowers or particular brands).
          </p>
          <p>
            <strong>[HOW YOU WORK]</strong> Why every sale starts with an enquiry: you want to understand the boat before recommending an
            engine, and you put every quote in writing.
          </p>
          <h2>The team</h2>
          <p>
            <strong>[NAMES AND ROLES]</strong> Introduce the real people customers will deal with, with real photos.
          </p>
          <h2>Our premises</h2>
          <p>
            <strong>[PREMISES]</strong> Describe the workshop or showroom at {b.addressLine1}, {b.city}, and add real photos.
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3" aria-label="Photo placeholders">
          {["Workshop photo", "Showroom photo", "Team photo"].map((t) => (
            <div key={t} className="flex aspect-[4/3] items-center justify-center rounded-xl border-2 border-dashed bg-grey-50 text-sm text-muted-foreground">
              [{t}]
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-2xl bg-navy p-6 text-white sm:p-8">
          <h2 className="text-xl font-bold">Come and see us, or send an enquiry</h2>
          <p className="mt-1 text-white/80">
            {b.addressLine1}, {b.city} · {b.phone}
          </p>
          <Link href="/contact" className="btn-enquire mt-4">
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
