/**
 * Seed: creates ONE admin user and 4 clearly-fake SAMPLE products for layout only.
 * Sample products are flagged `isSample: true`, show a "Sample" badge on the site,
 * and are excluded from the sitemap and JSON-LD. Delete them from /admin/products
 * once real stock is loaded.
 *
 * Run: npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_SEED_EMAIL ?? "owner@example.com").toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD ?? "change-me-now";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, name: "Owner", passwordHash },
  });
  console.log(`Admin user ready: ${email} (password from ADMIN_SEED_PASSWORD${process.env.ADMIN_SEED_PASSWORD ? "" : ", default 'change-me-now'"})`);

  // Fake sample brands – replace with the real brands carried via /admin/brands.
  const sampleBrand = await prisma.brand.upsert({
    where: { slug: "sample-brand" },
    update: {},
    create: {
      name: "Sample Brand",
      slug: "sample-brand",
      intro:
        "This is a placeholder brand used to demonstrate the layout. Replace it with the brands you actually carry from the admin area.",
      isAuthorisedDealer: false,
    },
  });
  const demoBrand = await prisma.brand.upsert({
    where: { slug: "demo-marine" },
    update: {},
    create: {
      name: "Demo Marine",
      slug: "demo-marine",
      intro: "Placeholder brand for layout testing only. Not a real manufacturer.",
      isAuthorisedDealer: false,
    },
  });

  const samples = [
    {
      slug: "sample-portable-6",
      brandId: sampleBrand.id,
      modelCode: "SAMPLE-6S",
      title: "Sample Portable 6 (placeholder)",
      horsepower: 6,
      stroke: "FOUR_STROKE" as const,
      shaftLength: "S15" as const,
      startType: "MANUAL" as const,
      steering: "TILLER" as const,
      trim: "MANUAL" as const,
      fuelSystem: "Carburettor, integral tank",
      displacementCc: 139,
      weightKg: 27,
      condition: "NEW" as const,
      year: 2025,
      price: null,
      stockStatus: "AVAILABLE_TO_ORDER" as const,
      leadTime: "Sample lead time",
      warrantyText: "Sample warranty text. Replace with the real warranty: who honours it and for how long.",
      description:
        "SAMPLE PRODUCT – not for sale. This placeholder shows how a small portable engine listing looks. Replace it with your own stock.",
      inTheBox: "Sample contents list",
      featured: true,
    },
    {
      slug: "sample-tiller-25",
      brandId: sampleBrand.id,
      modelCode: "SAMPLE-25T",
      title: "Sample Tiller 25 (placeholder)",
      horsepower: 25,
      stroke: "FOUR_STROKE" as const,
      shaftLength: "L20" as const,
      startType: "ELECTRIC" as const,
      steering: "TILLER" as const,
      trim: "POWER_TRIM_TILT" as const,
      fuelSystem: "EFI",
      displacementCc: 498,
      weightKg: 71,
      condition: "RECONDITIONED" as const,
      year: 2021,
      hours: 120,
      price: 1234,
      stockStatus: "IN_STOCK" as const,
      warrantyText: "Sample workshop warranty text.",
      description:
        "SAMPLE PRODUCT – not for sale. Demonstrates a reconditioned engine listing with a price, hours and in-stock status.",
      featured: true,
    },
    {
      slug: "sample-remote-90",
      brandId: demoBrand.id,
      modelCode: "SAMPLE-90R",
      title: "Sample Remote 90 (placeholder)",
      horsepower: 90,
      stroke: "FOUR_STROKE" as const,
      shaftLength: "L20" as const,
      startType: "ELECTRIC" as const,
      steering: "REMOTE" as const,
      trim: "POWER_TRIM_TILT" as const,
      fuelSystem: "EFI",
      displacementCc: 1832,
      weightKg: 162,
      condition: "USED" as const,
      year: 2019,
      hours: 340,
      price: 5678,
      previousPrice: null,
      stockStatus: "LOW_STOCK" as const,
      warrantyText: "Sample: 3 months workshop warranty on used engines (placeholder text).",
      description:
        "SAMPLE PRODUCT – not for sale. Demonstrates a used mid-range remote-steer engine with low-stock status.",
      featured: true,
    },
    {
      slug: "sample-classic-40",
      brandId: demoBrand.id,
      modelCode: "SAMPLE-40C",
      title: "Sample Classic 40 (placeholder)",
      horsepower: 40,
      stroke: "TWO_STROKE" as const,
      shaftLength: "L20" as const,
      startType: "ELECTRIC" as const,
      steering: "REMOTE" as const,
      trim: "MANUAL" as const,
      fuelSystem: "Carburettor, oil injection",
      displacementCc: 697,
      weightKg: 78,
      condition: "CLASSIC_VINTAGE" as const,
      year: 1998,
      hours: null,
      price: null,
      stockStatus: "OUT_OF_STOCK" as const,
      warrantyText: "Sample: sold as described, no warranty (placeholder text).",
      description:
        "SAMPLE PRODUCT – not for sale. Demonstrates a classic two-stroke listing with 'Enquire for price' and out-of-stock status.",
      featured: false,
    },
  ];

  for (const s of samples) {
    await prisma.product.upsert({
      where: { slug: s.slug },
      update: {},
      create: {
        ...s,
        isSample: true,
        published: true,
        seoTitle: `${s.title} – sample listing`,
        seoDescription: "Sample placeholder listing for layout purposes only.",
        specs: { note: "Sample specs. Real listings can hold any extra key/value specs here." },
      },
    });
  }
  console.log(`Seeded ${samples.length} sample placeholder products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
