"use client";

import { upload } from "@vercel/blob/client";
import { getUploadConfigAction } from "@/app/admin/actions";
import { registerUploadedMediaAction, saveLinksToMediaAction, type LinkResult, type MediaItem } from "@/app/admin/media-actions";

const MAX_FILE = 15 * 1024 * 1024;

function readSize(file: File): Promise<{ width: number | null; height: number | null }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth || null, height: img.naturalHeight || null });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ width: null, height: null });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

/** Uploads image files from the owner's device and adds them to the media library. */
export async function uploadFiles(
  files: File[],
  onProgress?: (done: number, total: number) => void,
): Promise<{ items: MediaItem[]; errors: string[] }> {
  const errors: string[] = [];
  const list = files.filter((f) => {
    if (!f.type.startsWith("image/") || f.type === "image/svg+xml") {
      errors.push(`${f.name}: not a JPG, PNG, WebP, AVIF or GIF image`);
      return false;
    }
    if (f.size > MAX_FILE) {
      errors.push(`${f.name}: larger than 15 MB`);
      return false;
    }
    return true;
  });
  if (!list.length) return { items: [], errors };

  const cfg = await getUploadConfigAction();
  if (!cfg.ok) return { items: [], errors: [cfg.message] };

  const uploaded: Parameters<typeof registerUploadedMediaAction>[0] = [];
  let done = 0;
  for (const file of list) {
    try {
      const { width, height } = await readSize(file);
      const alt = file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ");
      if (cfg.mode === "blob") {
        const blob = await upload(`media/${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`, file, {
          access: "public",
          handleUploadUrl: "/api/admin/media/upload",
          contentType: file.type,
        });
        uploaded.push({ url: blob.url, storageKey: blob.pathname, alt, width, height, bytes: file.size, contentType: file.type });
      } else {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("api_key", cfg.apiKey);
        fd.append("timestamp", String(cfg.timestamp));
        fd.append("signature", cfg.signature);
        fd.append("folder", cfg.folder);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`, { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error?.message ?? "Upload failed");
        uploaded.push({ url: json.secure_url, storageKey: json.public_id, alt, width: json.width, height: json.height, bytes: json.bytes, contentType: file.type });
      }
    } catch (e) {
      errors.push(`${file.name}: ${(e as Error).message || "upload failed"}`);
    }
    onProgress?.(++done, list.length);
  }
  const items = uploaded.length ? await registerUploadedMediaAction(uploaded) : [];
  return { items, errors };
}

/** Splits pasted text into unique http(s) links. */
export function parseLinks(text: string): string[] {
  const found = text.split(/[\s|;]+|,(?=\s*https?:\/\/)/).map((s) => s.trim().replace(/^["'<(]+|[">)]+$/g, "")).filter((s) => /^https?:\/\/\S+$/i.test(s));
  return [...new Set(found)];
}

/** Saves many links to the media library, 10 per request with 2 requests in flight. */
export async function saveLinksInBatches(links: string[], onResult: (r: LinkResult, done: number, total: number) => void): Promise<LinkResult[]> {
  const batches: string[][] = [];
  for (let i = 0; i < links.length; i += 10) batches.push(links.slice(i, i + 10));
  const all: LinkResult[] = [];
  let next = 0;
  const worker = async () => {
    while (next < batches.length) {
      const batch = batches[next++];
      let results: LinkResult[];
      try {
        results = await saveLinksToMediaAction(batch);
      } catch (e) {
        results = batch.map((link) => ({ link, ok: false, error: (e as Error).message || "The server did not respond" }));
      }
      for (const r of results) {
        all.push(r);
        onResult(r, all.length, links.length);
      }
    }
  };
  await Promise.all([worker(), worker()]);
  return all;
}
