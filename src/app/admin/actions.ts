"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { Prisma, type EnquiryStatus } from "@prisma/client";
import { signIn, signOut, requireAdmin } from "@/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/format";
import { brandInputSchema, productInputSchema } from "@/lib/validation";
import { ENQUIRY_STATUS_VALUES } from "@/lib/labels";
import { isAllowedImageUrl, signUpload } from "@/lib/cloudinary";
import { storageMode } from "@/lib/image-storage";
import { extractLinks } from "@/lib/csv";
import { csvRowToProductInput } from "@/lib/csv";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
};

/* ---------------- Auth ---------------- */

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ip = await getClientIp();
  const rl = await rateLimit("login", ip, { limit: 10, windowSeconds: 900 });
  if (!rl.ok) return { message: "Too many attempts. Try again in 15 minutes." };
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/admin",
    });
    return { ok: true };
  } catch (err) {
    if (err instanceof AuthError) return { message: "Incorrect email or password." };
    throw err; // NEXT_REDIRECT
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/admin/login" });
}

/* ---------------- Revalidation ---------------- */

async function revalidateProductPages(brandSlug?: string, productSlug?: string) {
  revalidatePath("/");
  revalidatePath("/outboards");
  revalidatePath("/outboards/[brand]", "page");
  if (brandSlug && productSlug) revalidatePath(`/outboards/${brandSlug}/${productSlug}`);
  revalidatePath("/sitemap.xml");
}

/* ---------------- Products ---------------- */

type ImageInput = { url: string; publicId: string | null; sourceUrl: string | null; alt: string | null; width: number | null; height: number | null };

const str = (v: unknown, max = 500) => (typeof v === "string" && v ? v.slice(0, max) : null);
const int = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : null);

function parseImages(raw: FormDataEntryValue | null): ImageInput[] {
  if (!raw || typeof raw !== "string") return [];
  try {
    const arr = JSON.parse(raw) as Record<string, unknown>[];
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((i) => i && typeof i.url === "string" && isAllowedImageUrl(i.url))
      .slice(0, 30)
      .map((i) => ({
        url: i.url as string,
        publicId: str(i.publicId),
        sourceUrl: str(i.sourceUrl, 2000),
        alt: str(i.alt, 200),
        width: int(i.width),
        height: int(i.height),
      }));
  } catch {
    return [];
  }
}

async function uniqueProductSlug(base: string, excludeId?: string) {
  let slug = base || "engine";
  for (let i = 2; i < 100; i++) {
    const existing = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === excludeId) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

export async function saveProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = (formData.get("id") as string) || null;
  const raw = Object.fromEntries(formData.entries());
  const parsed = productInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { message: "Please fix the highlighted fields.", errors: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;
  const brand = await prisma.brand.findUnique({ where: { id: d.brandId } });
  if (!brand) return { message: "Brand not found.", errors: { brandId: ["Choose a brand"] } };
  if (d.previousPrice != null && (d.price == null || d.previousPrice <= d.price)) {
    return {
      message: "A previous price is only shown when it is a genuine, higher earlier selling price.",
      errors: { previousPrice: ["Must be higher than the current price, and only if it was genuinely charged"] },
    };
  }

  const slug = await uniqueProductSlug(d.slug || slugify(`${brand.name} ${d.modelCode}`), id ?? undefined);
  const images = parseImages(formData.get("images"));

  const data = {
    title: d.title,
    slug,
    brandId: d.brandId,
    modelCode: d.modelCode,
    horsepower: d.horsepower,
    stroke: d.stroke as Prisma.ProductCreateInput["stroke"],
    shaftLength: d.shaftLength,
    startType: d.startType,
    steering: d.steering,
    trim: d.trim,
    fuelSystem: d.fuelSystem,
    displacementCc: d.displacementCc,
    weightKg: d.weightKg,
    rotation: d.rotation as Prisma.ProductCreateInput["rotation"],
    condition: d.condition as Prisma.ProductCreateInput["condition"],
    year: d.year,
    hours: d.hours,
    serialNumber: d.serialNumber,
    price: d.price,
    previousPrice: d.previousPrice,
    stockStatus: d.stockStatus as Prisma.ProductCreateInput["stockStatus"],
    leadTime: d.leadTime,
    warrantyText: d.warrantyText,
    description: d.description,
    inTheBox: d.inTheBox,
    specs: d.specs === null ? Prisma.DbNull : (d.specs as Prisma.InputJsonValue),
    seoTitle: d.seoTitle,
    seoDescription: d.seoDescription,
    featured: d.featured,
    published: d.published,
  };

  let saved;
  if (id) {
    const before = await prisma.product.findUnique({ where: { id }, include: { images: true } });
    if (!before) return { message: "Product not found." };
    saved = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });
      return tx.product.update({
        where: { id },
        data: {
          ...data,
          // Editing a sample listing turns it into a real one.
          isSample: before.isSample && d.title.toLowerCase().includes("sample"),
          images: { create: images.map((img, i) => ({ ...img, sortOrder: i })) },
        },
        include: { brand: true },
      });
    });
    // Photos removed from an engine stay in the media library; delete them there if no longer needed.
  } else {
    saved = await prisma.product.create({
      data: { ...data, images: { create: images.map((img, i) => ({ ...img, sortOrder: i })) } },
      include: { brand: true },
    });
  }

  await revalidateProductPages(saved.brand.slug, saved.slug);
  revalidatePath("/admin/products");
  if (!id) redirect(`/admin/products/${saved.id}?created=1`);
  return { ok: true, message: "Saved." };
}

export async function togglePublishAction(id: string, published: boolean) {
  await requireAdmin();
  const p = await prisma.product.update({ where: { id }, data: { published }, include: { brand: true } });
  await revalidateProductPages(p.brand.slug, p.slug);
  revalidatePath("/admin/products");
}

export async function deleteProductAction(id: string) {
  await requireAdmin();
  const p = await prisma.product.findUnique({ where: { id }, include: { images: true, brand: true } });
  if (!p) return;
  await prisma.product.delete({ where: { id } });
  await revalidateProductPages(p.brand.slug, p.slug);
  revalidatePath("/admin/products");
  redirect("/admin/products?deleted=1");
}

/** Tells the browser how to upload photos: straight to Vercel Blob, or signed Cloudinary upload. */
export async function getUploadConfigAction() {
  await requireAdmin();
  const mode = storageMode();
  if (mode === "blob") return { ok: true as const, mode: "blob" as const };
  if (mode === "cloudinary") {
    try {
      return { ok: true as const, mode: "cloudinary" as const, ...signUpload() };
    } catch (err) {
      return { ok: false as const, message: (err as Error).message };
    }
  }
  return { ok: false as const, message: "Image storage is not set up. Add BLOB_READ_WRITE_TOKEN or CLOUDINARY_URL to the environment." };
}

/* ---------------- CSV import ---------------- */
// The browser parses the CSV and sends rows in small batches, so large stock
// lists never hit upload size limits or function timeouts.

export type ImportBatchResult = {
  created: number;
  updated: number;
  rowErrors: { row: number; error: string }[];
  /** Photo links found in the images column, attached after the rows are saved. */
  imageJobs: { row: number; productId: string; links: string[] }[];
};

const MAX_BATCH = 50;

export async function importRowsAction(
  records: { row: number; data: Record<string, string> }[],
  publish: boolean,
): Promise<ImportBatchResult> {
  await requireAdmin();
  const batch = Array.isArray(records) ? records.slice(0, MAX_BATCH) : [];
  const brands = await prisma.brand.findMany();
  const brandBySlug = new Map(brands.map((b) => [b.slug, b]));

  let created = 0;
  let updated = 0;
  const rowErrors: { row: number; error: string }[] = [];

  // Validate every row first, then look up existing slugs in one query.
  const ready: { row: number; slug: string; links: string[]; payload: Prisma.ProductUncheckedCreateInput }[] = [];
  const imageJobs: { row: number; productId: string; links: string[] }[] = [];
  for (const { row, data } of batch) {
    const record = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [k, String(v ?? "").slice(0, 20000)]));
    const brandName = (record.brand || "").trim();
    const brandSlug = slugify(brandName);
    if (!brandSlug) {
      rowErrors.push({ row, error: "brand: missing (add a Brand or Make column)" });
      continue;
    }
    if (!record.modelCode) {
      rowErrors.push({ row, error: "modelCode: missing (add a Model code, Model or SKU column)" });
      continue;
    }
    let brand = brandBySlug.get(brandSlug);
    if (!brand) {
      try {
        brand = await prisma.brand.upsert({ where: { slug: brandSlug }, update: {}, create: { name: brandName, slug: brandSlug } });
      } catch {
        brand = (await prisma.brand.findFirst({ where: { OR: [{ slug: brandSlug }, { name: brandName }] } })) ?? undefined;
      }
      if (!brand) {
        rowErrors.push({ row, error: `brand: could not create "${brandName}"` });
        continue;
      }
      brandBySlug.set(brandSlug, brand);
    }

    const parsed = productInputSchema.safeParse(csvRowToProductInput(record, brand.id, publish));
    if (!parsed.success) {
      const [field, msgs] = Object.entries(parsed.error.flatten().fieldErrors)[0] ?? [];
      rowErrors.push({ row, error: field ? `${field}: ${msgs?.[0]}` : "Invalid row" });
      continue;
    }
    const d = parsed.data;
    ready.push({
      row,
      links: extractLinks(record.images),
      slug: d.slug || slugify(`${brand.name} ${d.modelCode}${d.year ? ` ${d.year}` : ""}`),
      payload: {
        slug: "",
        title: d.title,
        brandId: brand.id,
        modelCode: d.modelCode,
        horsepower: d.horsepower,
        stroke: d.stroke as Prisma.ProductCreateInput["stroke"],
        shaftLength: d.shaftLength,
        startType: d.startType,
        steering: d.steering,
        trim: d.trim,
        fuelSystem: d.fuelSystem,
        displacementCc: d.displacementCc,
        weightKg: d.weightKg,
        rotation: d.rotation as Prisma.ProductCreateInput["rotation"],
        condition: d.condition as Prisma.ProductCreateInput["condition"],
        year: d.year,
        hours: d.hours,
        serialNumber: d.serialNumber,
        price: d.price,
        stockStatus: d.stockStatus as Prisma.ProductCreateInput["stockStatus"],
        leadTime: d.leadTime,
        warrantyText: d.warrantyText,
        description: d.description,
        inTheBox: d.inTheBox,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        published: d.published,
      },
    });
  }

  const existing = await prisma.product.findMany({
    where: { slug: { in: ready.map((r) => r.slug) } },
    select: { id: true, slug: true },
  });
  const idBySlug = new Map(existing.map((e) => [e.slug, e.id]));

  for (const r of ready) {
    try {
      const id = idBySlug.get(r.slug);
      const { slug: _ignored, ...data } = r.payload;
      void _ignored;
      let productId = id;
      if (id) {
        await prisma.product.update({ where: { id }, data });
        updated++;
      } else {
        const p = await prisma.product.create({ data: { ...data, slug: r.slug } });
        idBySlug.set(r.slug, p.id); // a later duplicate row in the same file updates instead of failing
        productId = p.id;
        created++;
      }
      if (productId && r.links.length) imageJobs.push({ row: r.row, productId, links: r.links });
    } catch (err) {
      rowErrors.push({ row: r.row, error: (err as Error).message.split("\n").pop()!.slice(0, 160) });
    }
  }

  return { created, updated, rowErrors, imageJobs };
}

/** Called once after all batches so public pages and the sitemap show the new stock. */
export async function finishImportAction() {
  await requireAdmin();
  await revalidateProductPages();
  revalidatePath("/admin/products");
}

/* ---------------- Brands ---------------- */

export async function saveBrandAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = (formData.get("id") as string) || null;
  const parsed = brandInputSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { message: "Please fix the highlighted fields.", errors: parsed.error.flatten().fieldErrors };
  const d = parsed.data;
  if (d.logo && !isAllowedImageUrl(d.logo)) {
    return { message: "Logo must be uploaded to your own image storage.", errors: { logo: ["Upload the logo instead of linking another website"] } };
  }
  const slug = d.slug || slugify(d.name);
  try {
    if (id) {
      await prisma.brand.update({ where: { id }, data: { ...d, slug } });
    } else {
      await prisma.brand.create({ data: { ...d, slug } });
    }
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { message: "A brand with that name or slug already exists.", errors: { name: ["Already exists"] } };
    }
    throw err;
  }
  revalidatePath("/admin/brands");
  revalidatePath(`/outboards/${slug}`);
  await revalidateProductPages();
  return { ok: true, message: "Brand saved." };
}

export async function deleteBrandAction(id: string) {
  await requireAdmin();
  const count = await prisma.product.count({ where: { brandId: id } });
  if (count > 0) return { ok: false, message: `This brand still has ${count} engines. Move or delete them first.` };
  await prisma.brand.delete({ where: { id } });
  revalidatePath("/admin/brands");
  await revalidateProductPages();
  return { ok: true, message: "Brand deleted." };
}

/* ---------------- Enquiries ---------------- */

export async function updateEnquiryStatusAction(id: string, status: EnquiryStatus) {
  await requireAdmin();
  if (!ENQUIRY_STATUS_VALUES.includes(status)) throw new Error("Invalid status");
  await prisma.enquiry.update({ where: { id }, data: { status } });
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${id}`);
  revalidatePath("/admin");
}

export async function saveEnquiryNotesAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const notes = String(formData.get("ownerNotes") ?? "").slice(0, 10000);
  await prisma.enquiry.update({ where: { id }, data: { ownerNotes: notes || null } });
  revalidatePath(`/admin/enquiries/${id}`);
  return { ok: true, message: "Notes saved." };
}

export async function deleteEnquiryAction(id: string) {
  await requireAdmin();
  await prisma.enquiry.delete({ where: { id } });
  revalidatePath("/admin/enquiries");
  redirect("/admin/enquiries");
}
