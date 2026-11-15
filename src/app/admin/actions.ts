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
import { deleteImage, isAllowedImageUrl, signUpload } from "@/lib/cloudinary";
import { parseCsv, csvRowToProductInput } from "@/lib/csv";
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

type ImageInput = { url: string; publicId?: string | null; alt?: string | null; width?: number | null; height?: number | null };

function parseImages(raw: FormDataEntryValue | null): ImageInput[] {
  if (!raw || typeof raw !== "string") return [];
  try {
    const arr = JSON.parse(raw) as ImageInput[];
    return arr.filter((i) => i && typeof i.url === "string" && isAllowedImageUrl(i.url)).slice(0, 30);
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
    const keepUrls = new Set(images.map((i) => i.url));
    const removed = before.images.filter((i) => !keepUrls.has(i.url));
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
    await Promise.all(removed.filter((r) => r.publicId).map((r) => deleteImage(r.publicId!)));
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
  await Promise.all(p.images.filter((i) => i.publicId).map((i) => deleteImage(i.publicId!)));
  await revalidateProductPages(p.brand.slug, p.slug);
  revalidatePath("/admin/products");
  redirect("/admin/products?deleted=1");
}

export async function getUploadSignatureAction() {
  await requireAdmin();
  try {
    return { ok: true as const, ...signUpload() };
  } catch (err) {
    return { ok: false as const, message: (err as Error).message };
  }
}

/* ---------------- CSV import ---------------- */

export type ImportResult = FormState & { created?: number; updated?: number; rowErrors?: { row: number; error: string }[] };

export async function importCsvAction(_prev: ImportResult, formData: FormData): Promise<ImportResult> {
  await requireAdmin();
  const file = formData.get("file");
  const publish = formData.get("publish") === "on";
  if (!(file instanceof File) || file.size === 0) return { message: "Choose a CSV file." };
  if (file.size > 2_000_000) return { message: "CSV is larger than 2 MB. Split it into smaller files." };

  const rows = parseCsv(await file.text());
  if (rows.length < 2) return { message: "The CSV has no data rows." };
  const [header, ...dataRows] = rows;
  const brands = await prisma.brand.findMany();
  const brandBySlug = new Map(brands.map((b) => [b.slug, b]));

  let created = 0;
  let updated = 0;
  const rowErrors: { row: number; error: string }[] = [];

  for (let i = 0; i < dataRows.length; i++) {
    const rowNum = i + 2;
    const record = Object.fromEntries(header.map((h, idx) => [h.trim(), (dataRows[i][idx] ?? "").trim()]));
    if (Object.values(record).every((v) => !v)) continue;

    const brandName = record.brand || "";
    const brandSlug = slugify(brandName);
    if (!brandSlug) {
      rowErrors.push({ row: rowNum, error: "Missing brand" });
      continue;
    }
    let brand = brandBySlug.get(brandSlug);
    if (!brand) {
      brand = await prisma.brand.create({ data: { name: brandName, slug: brandSlug } });
      brandBySlug.set(brandSlug, brand);
    }

    const input = csvRowToProductInput(record, brand.id, publish);
    const parsed = productInputSchema.safeParse(input);
    if (!parsed.success) {
      const first = Object.entries(parsed.error.flatten().fieldErrors)[0];
      rowErrors.push({ row: rowNum, error: first ? `${first[0]}: ${first[1]?.[0]}` : "Invalid row" });
      continue;
    }
    const d = parsed.data;
    const slug = d.slug || slugify(`${brand.name} ${d.modelCode}${d.year ? ` ${d.year}` : ""}`);
    const payload = {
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
    };
    try {
      const existing = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
      if (existing) {
        await prisma.product.update({ where: { id: existing.id }, data: payload });
        updated++;
      } else {
        await prisma.product.create({ data: { ...payload, slug } });
        created++;
      }
    } catch (err) {
      rowErrors.push({ row: rowNum, error: (err as Error).message.slice(0, 160) });
    }
  }

  await revalidateProductPages();
  revalidatePath("/admin/products");
  return {
    ok: rowErrors.length === 0,
    created,
    updated,
    rowErrors: rowErrors.slice(0, 50),
    message: `Imported ${created} new and updated ${updated} existing engines${rowErrors.length ? `, ${rowErrors.length} rows skipped` : ""}.`,
  };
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
