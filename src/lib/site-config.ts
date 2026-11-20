/**
 * Business details. Everything in square brackets must be replaced with the
 * owner's real details before launch. Values are shown in the footer, contact
 * page, policies and JSON-LD.
 */
export const siteConfig = {
  name: "Classic Outboard Engines",
  shortName: "Classic Outboards",
  tagline: "Outboard motors, sold on honest advice and written quotes.",
  description:
    "Browse new, used, reconditioned and classic outboard engines by brand and horsepower. Every sale starts with an enquiry and a written quote.",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NEXT_PUBLIC_VERCEL_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  country: "United States",
  countryCode: "US",
  currency: process.env.NEXT_PUBLIC_CURRENCY ?? "USD",
  locale: "en-US",
  business: {
    /** OWNER: if the business is registered under a different legal name (e.g. an LLC), put it here. */
    legalName: "Classic Outboard Engines",
    registrationLabel: "Business registration no.",
    registrationNumber: "[BUSINESS REGISTRATION NUMBER]",
    /** Street address not published yet. Fill in to show it in the footer, contact page and search results. */
    addressLine1: "",
    addressLine2: "",
    city: "Florence",
    region: "Alabama",
    regionCode: "AL",
    postcode: "",
    phone: "+1 (256) 365-7197",
    phoneHref: "tel:+12563657197",
    /** WhatsApp click-to-chat (same number). */
    whatsappNumber: "12563657197",
    email: "info@classicoutboardengines.com",
    openingHours: [
      { days: "Monday – Friday", hours: "[OPENING HOURS]" },
      { days: "Saturday", hours: "[OPENING HOURS]" },
      { days: "Sunday", hours: "Closed" },
    ],
    /** schema.org openingHoursSpecification. Fill in once hours are known. */
    openingHoursSpecification: [] as { dayOfWeek: string[]; opens: string; closes: string }[],
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Florence%2C+Alabama",
  },
  enquiry: {
    /** Shown to customers on the success page and in the acknowledgement email. */
    responseTime: "[RESPONSE TIME, e.g. within one business day]",
  },
  /** Google Business Profile or Trustpilot URL. Leave empty until real reviews exist. */
  reviewsUrl: "",
} as const;

/** True when a config value is still a [PLACEHOLDER]. */
export function isPlaceholder(value: string | undefined | null): boolean {
  return !value || /^\[.*\]$/.test(value.trim());
}

export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Address lines for display, skipping anything not filled in yet. */
export function addressLines(): string[] {
  const b = siteConfig.business;
  const street = [b.addressLine1, b.addressLine2].filter((v) => v && !isPlaceholder(v)).join(", ");
  const town = [b.city, [b.region, b.postcode].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return [street, town, siteConfig.country].filter(Boolean);
}

/** WhatsApp click-to-chat link, optionally with a pre-filled message. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${siteConfig.business.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
