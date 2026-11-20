import type { Brand, Product, ProductImage } from "@prisma/client";
import { siteConfig, absoluteUrl, isPlaceholder } from "./site-config";
import { CONDITION_SCHEMA, STOCK_SCHEMA } from "./labels";

type JsonLd = Record<string, unknown>;

export function JsonLdScript({ data }: { data: JsonLd | JsonLd[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON-LD is static data we build ourselves; escape "<" to stay safe inside <script>.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function organizationJsonLd(): JsonLd {
  const b = siteConfig.business;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    legalName: isPlaceholder(b.legalName) ? undefined : b.legalName,
    url: siteConfig.url,
    logo: absoluteUrl("/logo-512.png"),
    email: isPlaceholder(b.email) ? undefined : b.email,
    telephone: isPlaceholder(b.phone) ? undefined : b.phone,
  };
}

export function localBusinessJsonLd(): JsonLd {
  const b = siteConfig.business;
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": absoluteUrl("/#business"),
    name: siteConfig.name,
    legalName: isPlaceholder(b.legalName) ? undefined : b.legalName,
    url: siteConfig.url,
    image: absoluteUrl("/opengraph-image"),
    telephone: isPlaceholder(b.phone) ? undefined : b.phone,
    email: isPlaceholder(b.email) ? undefined : b.email,
    address: isPlaceholder(b.city)
      ? undefined
      : {
          "@type": "PostalAddress",
          streetAddress: [b.addressLine1, b.addressLine2].filter((v) => v && !isPlaceholder(v)).join(", ") || undefined,
          addressLocality: b.city,
          addressRegion: b.regionCode,
          postalCode: b.postcode || undefined,
          addressCountry: siteConfig.countryCode,
        },
    areaServed: { "@type": "Country", name: siteConfig.country },
    contactPoint: [
      { "@type": "ContactPoint", telephone: "+1-256-365-7197", contactType: "sales", areaServed: "US", availableLanguage: "English" },
    ],
    openingHoursSpecification: b.openingHoursSpecification.length
      ? b.openingHoursSpecification.map((o) => ({ "@type": "OpeningHoursSpecification", ...o }))
      : undefined,
    priceRange: "$$",
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function productJsonLd(
  p: Product & { brand: Brand; images: ProductImage[] },
  path: string,
): JsonLd {
  const ld: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.brand.name} ${p.title}`,
    description: p.seoDescription || p.description.slice(0, 300),
    sku: p.modelCode,
    mpn: p.modelCode,
    brand: { "@type": "Brand", name: p.brand.name },
    image: p.images.map((i) => i.url),
    itemCondition: CONDITION_SCHEMA[p.condition],
    url: absoluteUrl(path),
    additionalProperty: [
      { "@type": "PropertyValue", name: "Horsepower", value: p.horsepower },
      p.year ? { "@type": "PropertyValue", name: "Year", value: p.year } : null,
    ].filter(Boolean),
  };
  // Only include offers when a real price is set – never invent one.
  if (p.price != null) {
    ld.offers = {
      "@type": "Offer",
      price: p.price,
      priceCurrency: siteConfig.currency,
      availability: STOCK_SCHEMA[p.stockStatus],
      itemCondition: CONDITION_SCHEMA[p.condition],
      url: absoluteUrl(path),
      seller: { "@type": "Organization", name: siteConfig.name },
    };
  }
  return ld;
}
