import "server-only";
import { lookup } from "dns/promises";
import { isIP } from "net";
import { put, del } from "@vercel/blob";
import { v2 as cloudinary } from "cloudinary";
import { imageSize } from "image-size";
import { prisma } from "./prisma";
import { slugify } from "./format";
import { normalizeProductPhoto } from "./photo-normalize";

/**
 * Image storage for engine photos and the media library.
 * Uses Vercel Blob when BLOB_READ_WRITE_TOKEN is set, otherwise Cloudinary.
 * Images from links are downloaded once and re-hosted here, never hotlinked.
 */
export type StorageMode = "blob" | "cloudinary" | null;

export function storageMode(): StorageMode {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (process.env.CLOUDINARY_URL) return "cloudinary";
  return null;
}

const MAX_BYTES = 15 * 1024 * 1024;
const TIMEOUT_MS = 20_000;

const TYPES: { type: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { type: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/png", ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: "image/gif", ext: "gif", test: (b) => b.subarray(0, 4).toString("ascii") === "GIF8" },
  { type: "image/webp", ext: "webp", test: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP" },
  { type: "image/avif", ext: "avif", test: (b) => b.subarray(4, 12).toString("ascii").startsWith("ftypavi") },
];

/** Identifies the real image type from its bytes. SVG and anything else is rejected. */
function sniff(buf: Buffer) {
  return TYPES.find((t) => t.test(buf)) ?? null;
}

function isPrivateIp(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v === "::1" || v === "::") return true;
    if (v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true;
    const mapped = v.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    return mapped ? isPrivateIp(mapped[1]) : false;
  }
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    a >= 224
  );
}

/** Blocks links to internal networks so the server can't be used to probe them. */
async function assertPublicUrl(raw: string): Promise<URL> {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    throw new Error("Not a valid link");
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("Link must start with http:// or https://");
  if (u.username || u.password) throw new Error("Links with passwords are not allowed");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("Internal addresses are not allowed");
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (!addrs.length) throw new Error("Could not find that website");
  if (addrs.some((a) => isPrivateIp(a.address))) throw new Error("Internal addresses are not allowed");
  return u;
}

/** Downloads an image from a public link, following up to 3 redirects. */
export async function downloadImage(link: string): Promise<{ buffer: Buffer; type: string; ext: string; finalUrl: string }> {
  let url = await assertPublicUrl(link);
  for (let hop = 0; hop < 4; hop++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    let res: Response;
    try {
      res = await fetch(url, {
        redirect: "manual",
        signal: ctrl.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; ClassicOutboardEnginesMedia/1.0)",
          Accept: "image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8",
        },
      });
    } catch (e) {
      clearTimeout(timer);
      throw new Error((e as Error).name === "AbortError" ? "The website took too long to respond" : "Could not reach that website");
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      clearTimeout(timer);
      url = await assertPublicUrl(new URL(res.headers.get("location")!, url).toString());
      continue;
    }
    try {
      if (res.status === 403 || res.status === 401) throw new Error(`The website refused the download (${res.status}). Save the photo and upload it instead.`);
      if (res.status === 404) throw new Error("Image not found at that link (404)");
      if (!res.ok) throw new Error(`The website returned an error (${res.status})`);
      const declared = Number(res.headers.get("content-length") || 0);
      if (declared > MAX_BYTES) throw new Error("Image is larger than 15 MB");
      const chunks: Uint8Array[] = [];
      let total = 0;
      const reader = res.body?.getReader();
      if (!reader) throw new Error("Empty response");
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > MAX_BYTES) {
          await reader.cancel();
          throw new Error("Image is larger than 15 MB");
        }
        chunks.push(value);
      }
      const buffer = Buffer.concat(chunks);
      const kind = sniff(buffer);
      if (!kind) {
        const ct = res.headers.get("content-type") ?? "";
        throw new Error(ct.includes("html") ? "That link is a web page, not an image. Right-click the photo and copy the image address." : "That link is not a JPG, PNG, WebP, AVIF or GIF image");
      }
      return { buffer, type: kind.type, ext: kind.ext, finalUrl: url.toString() };
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error("Too many redirects");
}

function dimensions(buffer: Buffer): { width: number | null; height: number | null } {
  try {
    const d = imageSize(buffer);
    return { width: d.width ?? null, height: d.height ?? null };
  } catch {
    return { width: null, height: null };
  }
}

/** Stores image bytes in our own storage and returns its public URL. */
export async function storeImage(buffer: Buffer, type: string, ext: string, nameHint: string): Promise<{ url: string; storageKey: string }> {
  const mode = storageMode();
  const base = slugify(nameHint).slice(0, 60) || "image";
  if (mode === "blob") {
    const blob = await put(`media/${base}.${ext}`, buffer, { access: "public", contentType: type, addRandomSuffix: true });
    return { url: blob.url, storageKey: blob.pathname };
  }
  if (mode === "cloudinary") {
    cloudinary.config({ secure: true });
    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: "classic-outboard-engines/media", resource_type: "image" }, (err, r) => (err || !r ? reject(err ?? new Error("Upload failed")) : resolve(r)))
        .end(buffer);
    });
    return { url: result.secure_url, storageKey: result.public_id };
  }
  throw new Error("Image storage is not set up. Add BLOB_READ_WRITE_TOKEN or CLOUDINARY_URL.");
}

function nameFromLink(link: string): string {
  try {
    const last = new URL(link).pathname.split("/").filter(Boolean).pop() ?? "";
    return decodeURIComponent(last).replace(/\.[a-z0-9]{2,5}$/i, "");
  } catch {
    return "image";
  }
}

/**
 * Saves an image link into the media library. If the same link was saved
 * before, the existing copy is returned instead of downloading it again.
 */
export async function saveLinkToMedia(link: string, alt?: string | null) {
  const clean = link.trim();
  const existing = await prisma.mediaAsset.findUnique({ where: { sourceUrl: clean } });
  if (existing) return { asset: existing, reused: true };
  const img = await downloadImage(clean);
  // White-background supplier photos are trimmed and centred so engines sit consistently in every frame.
  const norm = await normalizeProductPhoto(img.buffer).catch(() => null);
  const buffer = norm?.buffer ?? img.buffer;
  const type = norm ? "image/webp" : img.type;
  const stored = await storeImage(buffer, type, norm ? "webp" : img.ext, alt || nameFromLink(img.finalUrl));
  const { width, height } = norm ? { width: norm.width, height: norm.height } : dimensions(img.buffer);
  try {
    const asset = await prisma.mediaAsset.create({
      data: { url: stored.url, storageKey: stored.storageKey, sourceUrl: clean, alt: alt || null, width, height, bytes: buffer.length, contentType: type },
    });
    return { asset, reused: false };
  } catch {
    // Saved at the same moment by another request: keep theirs, remove our duplicate file.
    await deleteStoredFile(stored.url, stored.storageKey);
    const asset = await prisma.mediaAsset.findUniqueOrThrow({ where: { sourceUrl: clean } });
    return { asset, reused: true };
  }
}

export async function deleteStoredFile(url: string, storageKey?: string | null) {
  try {
    if (url.includes(".blob.vercel-storage.com")) {
      if (process.env.BLOB_READ_WRITE_TOKEN) await del(url);
    } else if (url.includes("res.cloudinary.com") && storageKey && process.env.CLOUDINARY_URL) {
      cloudinary.config({ secure: true });
      await cloudinary.uploader.destroy(storageKey);
    }
  } catch (err) {
    console.error("Failed to delete stored image", err);
  }
}
