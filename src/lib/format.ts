import { siteConfig } from "./site-config";

export function formatPrice(value: number | null | undefined): string | null {
  if (value == null) return null;
  try {
    return new Intl.NumberFormat(siteConfig.locale, {
      style: "currency",
      currency: siteConfig.currency,
      maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
    }).format(value);
  } catch {
    return `${value}`;
  }
}

export function formatHp(hp: number): string {
  return `${Number.isInteger(hp) ? hp : hp.toFixed(1)} HP`;
}

export function hpToSlug(hp: number): string {
  return `${String(hp).replace(".", "-")}-hp`;
}

export function slugToHp(slug: string): number | null {
  const m = /^(\d+(?:-\d+)?)-hp$/.exec(slug);
  if (!m) return null;
  const n = Number(m[1].replace("-", "."));
  return Number.isFinite(n) ? n : null;
}

export function formatDate(d: Date | string): string {
  return new Intl.DateTimeFormat(siteConfig.locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(d));
}

export function formatDateTime(d: Date | string): string {
  return new Intl.DateTimeFormat(siteConfig.locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(d));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .split("")
    .filter((c) => {
      const cp = c.charCodeAt(0);
      return cp < 0x300 || cp > 0x36f;
    })
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function truncate(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s;
}

/** Shows prices in the owner's currency only when a real number exists. */
export function priceLabel(price: number | null | undefined): string {
  return formatPrice(price) ?? "Enquire for price";
}
