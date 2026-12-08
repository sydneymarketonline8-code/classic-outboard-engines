"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { enquiryInputSchema } from "@/lib/validation";
import { verifyTurnstile } from "@/lib/turnstile";
import { rateLimit, getClientIp, hashIp } from "@/lib/rate-limit";
import { sendCustomerAcknowledgement, sendOwnerNotification } from "@/lib/email";
import { productPath } from "@/lib/products";

export type EnquiryState = {
  ok?: boolean;
  enquiryId?: string;
  message?: string;
  errors?: Record<string, string[] | undefined>;
};

export async function submitEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const raw = Object.fromEntries(formData.entries());

  // Honeypot: pretend success so bots learn nothing.
  if (typeof raw.hp_field === "string" && raw.hp_field.length > 0) {
    console.warn("[enquiry] honeypot filled, enquiry discarded");
    return { ok: true, enquiryId: "received" };
  }

  const parsed = enquiryInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { message: "Please check the highlighted fields.", errors: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;

  if (d.preferredContact === "PHONE" && !d.phone) {
    return { message: "Please add a phone number so we can call you.", errors: { phone: ["Required when you prefer a phone call"] } };
  }

  const ip = await getClientIp();
  const rl = await rateLimit("enquiry", ip, { limit: 5, windowSeconds: 600 });
  if (!rl.ok) {
    return { message: "You have sent several enquiries in a short time. Please wait 10 minutes, or call us." };
  }

  const human = await verifyTurnstile(d["cf-turnstile-response"], ip);
  if (!human) {
    return { message: "We could not confirm you are human. Please complete the check and try again." };
  }

  const products = d.productIds.length
    ? await prisma.product.findMany({
        where: { id: { in: d.productIds }, published: true },
        select: { id: true, title: true, modelCode: true, horsepower: true, slug: true, brand: { select: { name: true, slug: true } } },
      })
    : [];

  const h = await headers();
  let enquiry;
  try {
    enquiry = await prisma.enquiry.create({
      data: {
        productId: products.length === 1 ? products[0].id : null,
        items: products.length > 1 ? { create: products.map((p) => ({ productId: p.id })) } : undefined,
        name: d.name,
        email: d.email.toLowerCase(),
        phone: d.phone,
        postcode: d.postcode,
        address: d.address,
        boatMake: d.boatMake,
        boatLength: d.boatLength,
        currentEngine: d.currentEngine,
        message: d.message,
        preferredContact: d.preferredContact,
        source: d.source,
        ipHash: hashIp(ip),
        userAgent: h.get("user-agent")?.slice(0, 300) ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to save enquiry", err);
    return { message: "Sorry, something went wrong saving your enquiry. Your details are still in the form, so please try again or call us." };
  }

  const emailData = {
    id: enquiry.id,
    name: d.name,
    email: d.email,
    phone: d.phone,
    postcode: d.postcode,
    address: d.address,
    boatMake: d.boatMake,
    boatLength: d.boatLength,
    currentEngine: d.currentEngine,
    message: d.message,
    preferredContact: d.preferredContact,
    source: d.source,
    engines: products.map((p) => ({
      title: p.title,
      brand: p.brand.name,
      modelCode: p.modelCode,
      horsepower: p.horsepower,
      path: productPath(p),
    })),
  };

  // The enquiry is already saved, so an email failure must not lose it or show an error.
  const results = await Promise.allSettled([sendOwnerNotification(emailData), sendCustomerAcknowledgement(emailData)]);
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(i === 0 ? "Owner notification failed" : "Customer acknowledgement failed", r.reason);
  });

  return { ok: true, enquiryId: enquiry.id };
}
