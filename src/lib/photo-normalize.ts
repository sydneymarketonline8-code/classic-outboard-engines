import sharp from "sharp";

/**
 * Makes supplier product photos sit consistently in the site's frames.
 *
 * Supplier photos usually show the engine on white, but with very different
 * amounts of empty margin, so some engines look tiny. For photos whose corners
 * are white (or transparent), this trims the empty margin and centres the
 * engine on a 4:3 white canvas with even padding. Photos with a real
 * background (workshop, boat, water) are returned unchanged (null).
 */
export const NORMALIZED_RATIO = 4 / 3;
const FILL = 0.86; // the engine fills 86% of the canvas in its limiting direction
const MAX_WIDTH = 1800;

export async function normalizeProductPhoto(input: Buffer): Promise<{ buffer: Buffer; width: number; height: number } | null> {
  const img = sharp(input, { failOn: "none" }).rotate();
  const meta = await img.metadata();
  if (!meta.width || !meta.height || meta.width < 80 || meta.height < 80) return null;

  // Flatten transparency onto white, then check the four corners are near-white.
  const flat = await img.flatten({ background: "#ffffff" }).removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
  const { data, info } = flat;
  const px = (x: number, y: number) => {
    const i = (y * info.width + x) * info.channels;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const inset = Math.max(1, Math.round(Math.min(info.width, info.height) * 0.01));
  const corners = [px(inset, inset), px(info.width - 1 - inset, inset), px(inset, info.height - 1 - inset), px(info.width - 1 - inset, info.height - 1 - inset)];
  if (!corners.every((c) => c.every((v) => v >= 235))) return null;

  const trimmed = await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
    .trim({ background: "#ffffff", threshold: 22 })
    .toBuffer({ resolveWithObject: true });
  const tw = trimmed.info.width;
  const th = trimmed.info.height;
  if (tw < 20 || th < 20) return null;

  let canvasH = Math.max(th, tw / NORMALIZED_RATIO) / FILL;
  let canvasW = canvasH * NORMALIZED_RATIO;
  let scale = 1;
  if (canvasW > MAX_WIDTH) {
    scale = MAX_WIDTH / canvasW;
    canvasW = MAX_WIDTH;
    canvasH = MAX_WIDTH / NORMALIZED_RATIO;
  }
  const W = Math.round(canvasW);
  const H = Math.round(canvasH);
  const contentW = Math.max(1, Math.round(tw * scale));
  const contentH = Math.max(1, Math.round(th * scale));

  const content = await sharp(trimmed.data, { raw: { width: tw, height: th, channels: trimmed.info.channels } })
    .resize(contentW, contentH)
    .png()
    .toBuffer();
  const buffer = await sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } })
    .composite([{ input: content, left: Math.round((W - contentW) / 2), top: Math.round((H - contentH) / 2) }])
    .webp({ quality: 88 })
    .toBuffer();
  return { buffer, width: W, height: H };
}
