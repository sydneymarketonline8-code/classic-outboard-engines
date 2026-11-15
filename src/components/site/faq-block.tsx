import { JsonLdScript, faqJsonLd } from "@/lib/seo";

/** FAQ list with FAQPage JSON-LD. Uses native <details> so it works without JavaScript. */
export function FaqBlock({ title = "Frequently asked questions", faqs }: { title?: string; faqs: { q: string; a: string }[] }) {
  if (!faqs.length) return null;
  return (
    <section aria-labelledby="faq-title" className="mt-16">
      <h2 id="faq-title" className="mb-5 text-2xl font-bold">
        {title}
      </h2>
      <div className="divide-y rounded-xl border bg-white">
        {faqs.map((f) => (
          <details key={f.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {f.q}
              <span className="text-xl leading-none text-marine transition group-open:rotate-45" aria-hidden="true">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
      <JsonLdScript data={faqJsonLd(faqs)} />
    </section>
  );
}
