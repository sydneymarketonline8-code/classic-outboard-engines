import "server-only";
import { v2 as cloudinary } from "cloudinary";

/** Cloudinary is configured from CLOUDINARY_URL (cloudinary://key:secret@cloud). */
export function isCloudinaryConfigured(): boolean {
  return !!process.env.CLOUDINARY_URL;
}

export function getCloudName(): string | undefined {
  if (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) return process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const url = process.env.CLOUDINARY_URL;
  const m = url ? /@([^/?]+)/.exec(url) : null;
  return m?.[1];
}

/**
 * Returns the parameters for a signed direct-to-Cloudinary browser upload.
 * Signing server-side keeps the API secret off the client and lets the browser
 * upload large photos without passing through Vercel's request body limit.
 */
export function signUpload(folder = "classic-outboard-engines/products") {
  if (!isCloudinaryConfigured()) throw new Error("CLOUDINARY_URL is not configured");
  cloudinary.config({ secure: true });
  const timestamp = Math.round(Date.now() / 1000);
  const params = { timestamp, folder };
  const signature = cloudinary.utils.api_sign_request(params, cloudinary.config().api_secret as string);
  return {
    signature,
    timestamp,
    folder,
    apiKey: cloudinary.config().api_key as string,
    cloudName: cloudinary.config().cloud_name as string,
  };
}

export async function deleteImage(publicId: string) {
  if (!isCloudinaryConfigured()) return;
  cloudinary.config({ secure: true });
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("Cloudinary delete failed", err);
  }
}

/** Only allow image URLs from our own Cloudinary account (never hotlink other sites). */
export function isAllowedImageUrl(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    if (u.hostname === "res.cloudinary.com") {
      const cloud = getCloudName();
      return cloud ? u.pathname.startsWith(`/${cloud}/`) : true;
    }
    return u.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}
