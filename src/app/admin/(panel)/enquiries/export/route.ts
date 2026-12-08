import type { EnquiryStatus } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { toCsv } from "@/lib/csv";
import { ENQUIRY_STATUS_VALUES } from "@/lib/labels";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return new Response("Unauthorised", { status: 401 });

  const url = new URL(req.url);
  const status = url.searchParams.get("status") as EnquiryStatus | null;
  const q = url.searchParams.get("q")?.trim();

  const rows = await prisma.enquiry.findMany({
    where: {
      ...(status && ENQUIRY_STATUS_VALUES.includes(status) ? { status } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" as const } },
              { email: { contains: q, mode: "insensitive" as const } },
              { message: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      product: { select: { title: true, modelCode: true, brand: { select: { name: true } } } },
      items: { include: { product: { select: { title: true, modelCode: true, brand: { select: { name: true } } } } } },
    },
  });

  const header = [
    "id",
    "createdAt",
    "status",
    "name",
    "email",
    "phone",
    "postcode",
    "address",
    "preferredContact",
    "engines",
    "boatMake",
    "boatLength",
    "currentEngine",
    "message",
    "ownerNotes",
    "source",
  ];
  const data = rows.map((e) => {
    const engines = [
      ...(e.product ? [e.product] : []),
      ...e.items.map((i) => i.product),
    ].map((p) => `${p.brand.name} ${p.title} (${p.modelCode})`);
    return [
      e.id,
      e.createdAt.toISOString(),
      e.status,
      e.name,
      e.email,
      e.phone,
      e.postcode,
      e.address,
      e.preferredContact,
      [...new Set(engines)].join("; "),
      e.boatMake,
      e.boatLength,
      e.currentEngine,
      e.message,
      e.ownerNotes,
      e.source,
    ];
  });

  const csv = toCsv([header, ...data]);
  const date = new Date().toISOString().slice(0, 10);
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="enquiries-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
