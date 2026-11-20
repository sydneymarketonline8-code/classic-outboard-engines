/**
 * One-off: trims the white margin from existing white-background product photos
 * and centres each engine on a 4:3 canvas, so all engines sit consistently.
 * New photos saved from links are normalised automatically.
 *
 * Originals are NOT deleted. Every change is logged to scripts/output/normalize-log.jsonl
 * (old URL -> new URL) so it can be reversed.
 *
 * Usage (needs DATABASE_URL and BLOB_READ_WRITE_TOKEN):
 *   npx tsx scripts/normalize-photos.ts --dry-run
 *   npx tsx scripts/normalize-photos.ts
 */
import { appendFileSync, mkdirSync } from "fs";
import { PrismaClient } from "@prisma/client";
import { put } from "@vercel/blob";
import { normalizeProductPhoto } from "../src/lib/photo-normalize";

const DRY = process.argv.includes("--dry-run");
const CONCURRENCY = 4;
const PREFIX = "media/n/";
const p = new PrismaClient();
const LOG = "scripts/output/normalize-log.jsonl";

async function main() {
  if (!DRY && !process.env.BLOB_READ_WRITE_TOKEN) throw new Error("BLOB_READ_WRITE_TOKEN is not set");
  mkdirSync("scripts/output", { recursive: true });
  const assets = await p.mediaAsset.findMany({
    where: { NOT: { storageKey: { startsWith: PREFIX } } },
    orderBy: { createdAt: "asc" },
  });
  console.log(`${assets.length} photos to check${DRY ? " (dry run, nothing will be changed)" : ""}`);

  let done = 0, changed = 0, unchanged = 0, failed = 0;
  let next = 0;
  const worker = async () => {
    while (next < assets.length) {
      const a = assets[next++];
      try {
        const res = await fetch(a.url);
        if (!res.ok) throw new Error(`download ${res.status}`);
        const out = await normalizeProductPhoto(Buffer.from(await res.arrayBuffer()));
        if (!out) {
          unchanged++;
        } else if (!DRY) {
          const base = (a.storageKey ?? "photo").split("/").pop()!.replace(/\.[a-z0-9]+$/i, "").replace(/-[A-Za-z0-9]{30}$/, "");
          const blob = await put(`${PREFIX}${base}.webp`, out.buffer, { access: "public", contentType: "image/webp", addRandomSuffix: true });
          await p.$transaction([
            p.mediaAsset.update({
              where: { id: a.id },
              data: { url: blob.url, storageKey: blob.pathname, width: out.width, height: out.height, bytes: out.buffer.length, contentType: "image/webp" },
            }),
            p.productImage.updateMany({ where: { url: a.url }, data: { url: blob.url, width: out.width, height: out.height } }),
          ]);
          appendFileSync(LOG, JSON.stringify({ id: a.id, oldUrl: a.url, oldKey: a.storageKey, newUrl: blob.url, at: new Date().toISOString() }) + "\n");
          changed++;
        } else {
          changed++;
        }
      } catch (e) {
        failed++;
        console.log(`  failed ${a.id}: ${(e as Error).message}`);
      }
      if (++done % 50 === 0 || done === assets.length) console.log(`  ${done}/${assets.length} checked: ${changed} normalised, ${unchanged} left as is, ${failed} failed`);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  console.log(`Done. ${changed} ${DRY ? "would be " : ""}normalised, ${unchanged} left as is (non-white background), ${failed} failed.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => p.$disconnect());
