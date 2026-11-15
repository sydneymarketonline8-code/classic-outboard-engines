"use client";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/** Fires the GA4 recommended `generate_lead` event. No-op without GA configured. */
export function trackLead(params: { enquiryType: "engine" | "list" | "general"; engines?: string[]; value?: number }) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", "generate_lead", {
    lead_source: "website_enquiry",
    enquiry_type: params.enquiryType,
    items: params.engines?.map((name) => ({ item_name: name })),
    ...(params.value ? { value: params.value, currency: process.env.NEXT_PUBLIC_CURRENCY ?? "USD" } : {}),
  });
}
