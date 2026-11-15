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
  country: "[COUNTRY]",
  currency: process.env.NEXT_PUBLIC_CURRENCY ?? "USD",
  business: {
    legalName: "[BUSINESS NAME]",
    registrationLabel: "Business registration no.",
    registrationNumber: "[BUSINESS REGISTRATION NUMBER]",
    addressLine1: "[BUSINESS ADDRESS]",
    addressLine2: "",
    city: "[CITY]",
    region: "[STATE / REGION]",
    postcode: "[POSTCODE]",
    phone: "[PHONE]",
    /** tel: link. Use international format, e.g. tel:+61212345678 */
    phoneHref: "tel:+0000000000",
    email: "[EMAIL]",
    openingHours: [
      { days: "Monday – Friday", hours: "[OPENING HOURS]" },
      { days: "Saturday", hours: "[OPENING HOURS]" },
      { days: "Sunday", hours: "Closed" },
    ],
    /** schema.org openingHoursSpecification. Fill in once hours are known. */
    openingHoursSpecification: [] as { dayOfWeek: string[]; opens: string; closes: string }[],
    mapsUrl: "",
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
