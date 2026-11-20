/**
 * Writes product descriptions (and SEO descriptions) for engines whose
 * description is still the one-line stub from the CSV import.
 *
 * Only facts already in the listing are used: brand, horsepower, stroke, model
 * code, shaft/start/steering/displacement when known, and features named in
 * the title (jet drive, high thrust, digital controls...). Nothing is invented.
 * Owner-written descriptions (anything that isn't a stub) are never touched.
 *
 * Old text is saved to scripts/output/descriptions-backup.json.
 *
 *   npx tsx scripts/write-descriptions.ts --dry-run   # print samples only
 *   npx tsx scripts/write-descriptions.ts
 */
import { mkdirSync, writeFileSync } from "fs";
import { PrismaClient, type Product, type Brand } from "@prisma/client";
import { bandForHp } from "../src/lib/hp-bands";
import { SHAFT_LABELS, SHAFT_INCHES, CONDITION_LABELS } from "../src/lib/labels";

const DRY = process.argv.includes("--dry-run");
const p = new PrismaClient();

const STUB = /^[\w .&'-]+ [\d.]+ HP (?:2|4)-stroke outboard motor, model [\w.\-/]+\.?$/i;

/** Deterministic pick so each engine always gets the same wording, but neighbours differ. */
function pick<T>(seed: string, options: T[]): T {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return options[h % options.length];
}

const hpText = (hp: number) => `${Number.isInteger(hp) ? hp : hp.toFixed(1)} HP`;

function features(title: string) {
  const t = title.toLowerCase();
  return {
    jet: /\bjet\b/.test(t),
    highThrust: /high ?thrust|power ?thrust|command ?thrust|big ?foot/.test(t),
    sailPro: /sail ?pro/.test(t),
    sho: /\bsho\b/.test(t),
    efi: /\befi\b/.test(t),
    digital: /\b(dbw|dec|ist|digital|drive[- ]by[- ]wire)\b/.test(t),
    portable: /portable/.test(t),
    scratch: /scratch|dent/.test(t),
  };
}

type Row = Product & { brand: Brand };

function write(e: Row): { description: string; seo: string } {
  const brand = e.brand.name;
  const hp = hpText(e.horsepower);
  const seed = e.slug;
  const f = features(e.title);
  const band = bandForHp(e.horsepower);
  const four = e.stroke === "FOUR_STROKE";
  const two = e.stroke === "TWO_STROKE";
  const cond = CONDITION_LABELS[e.condition].toLowerCase();

  // 1. What it is and who it suits.
  const typeWord = four ? "four-stroke" : two ? "two-stroke" : "electric";
  const intro = pick(seed, [
    `The ${brand} ${e.modelCode} is a ${cond} ${hp} ${typeWord} outboard${f.jet ? " with a jet drive" : ""}.`,
    `This ${cond} ${brand} ${hp} ${typeWord} outboard is model ${e.modelCode}${f.jet ? ", a jet-drive version" : ""}.`,
    `${brand}'s ${e.modelCode} is a ${hp} ${typeWord} outboard${f.jet ? " fitted with a jet drive" : ""}, supplied ${cond}.`,
  ]);
  const suits = band
    ? pick(seed + "s", [
        `At ${hp} it is a good match for ${band.useCases}`,
        `Engines of this size are a popular choice for ${band.useCases}`,
        `It suits ${band.useCases}`,
      ])
    : "";
  const p1 = [intro, ensureStop(suits)].filter(Boolean).join(" ");

  // 2. Features we actually know.
  const facts: string[] = [];
  if (f.jet)
    facts.push(
      "A jet outboard uses an enclosed pump instead of an exposed propeller, so it can run in very shallow and rocky water where a prop would strike bottom. Jet drives deliver less thrust than a propeller engine of the same rated power, which is why they are usually chosen a size up.",
    );
  if (f.sailPro)
    facts.push("The Sail Pro version is set up for sailboats and other displacement hulls, where steady low-speed thrust matters more than top speed.");
  else if (f.highThrust)
    facts.push(
      "It is a high-thrust model: a lower gear ratio and a larger propeller help it push heavy boats, pontoons and sailboats, trading some top speed for pulling power.",
    );
  if (f.sho) facts.push("SHO (Super High Output) is Yamaha's performance-tuned line, built for quicker acceleration and higher top speed.");
  if (f.digital)
    facts.push("It uses digital (drive-by-wire) throttle and shift, so it needs matching digital controls at the helm rather than mechanical cables.");
  if (f.efi) facts.push("Electronic fuel injection gives easy starting and smooth running across the rev range.");
  if (f.portable) facts.push("It is a portable engine, light enough to carry to the boat and mount by hand.");
  if (e.shaftLength)
    facts.push(
      `It has a ${SHAFT_LABELS[e.shaftLength]} shaft, which suits a transom height of about ${SHAFT_INCHES[e.shaftLength]} inches.`.replace('" short shaft', '" (short) shaft').replace('" long shaft', '" (long) shaft'),
    );
  if (e.startType) facts.push(e.startType === "ELECTRIC" ? "Starting is electric, from a battery." : "Starting is by manual pull cord, so there is no battery to go flat.");
  if (e.steering)
    facts.push(e.steering === "TILLER" ? "It is tiller steered, keeping the boat simple and open." : "It is set up for remote steering from a console.");
  if (e.displacementCc) facts.push(`Engine displacement is ${e.displacementCc} cc.`);
  if (four && !f.jet)
    facts.push(
      pick(seed + "4", [
        "As a four-stroke it runs on regular gasoline with no oil mixing, and is quieter and more economical than an older two-stroke.",
        "Being a four-stroke, it needs no oil mixed into the fuel and runs quietly and economically.",
        "Four-stroke design means no oil mixing, lower fuel use and a quieter ride than an older two-stroke.",
      ]),
    );
  if (two) facts.push("Two-strokes are light and simple. Check local rules first, as some lakes and waterways restrict two-stroke engines.");
  const p2 = facts.join(" ");

  // 3. Fit and quote.
  const unknown: string[] = [];
  if (!e.shaftLength) unknown.push("shaft length");
  if (!e.startType) unknown.push("start type");
  if (!e.steering) unknown.push("steering set-up");
  const confirm = unknown.length ? ` The exact ${listJoin(unknown)} of this unit ${unknown.length > 1 ? "are" : "is"} confirmed in your quote.` : "";
  const p3 =
    pick(seed + "q", [
      `Before you buy, check the maximum horsepower on your boat's capacity plate and measure your transom height. Send us your boat's make, length and current engine and we will confirm fit and quote any controls, rigging or propeller you need.`,
      `To make sure it suits your boat, tell us the boat's make and length, the horsepower on its capacity plate and your transom height. We will check the fit and include anything else you need, such as controls, rigging or a propeller, in a written quote.`,
      `Every boat is different, so send us your boat's make, length, rated horsepower and transom height. We will confirm this engine fits and quote the full job, including controls, rigging and propeller if needed.`,
    ]) + confirm;

  const p4 = f.scratch
    ? "This engine is sold as a scratch-and-dent unit, meaning it has cosmetic marks from handling or transport. Ask us for photos and details of the marks before you decide."
    : "";

  const description = [p1, p2, p3, p4].filter(Boolean).join("\n\n");

  const seoBits = [
    `${cap(cond)} ${brand} ${hp} ${typeWord} outboard (${e.modelCode})`,
    f.jet ? "jet drive" : f.highThrust || f.sailPro ? "high thrust" : e.shaftLength ? `${SHAFT_INCHES[e.shaftLength]}" shaft` : "",
    f.scratch ? "scratch and dent" : "",
  ].filter(Boolean);
  let seo = `${seoBits.join(", ")}. Free written quote from Classic Outboard Engines, Florence, Alabama.`;
  if (seo.length > 160) seo = `${seoBits.join(", ")}. Free written quote from Classic Outboard Engines.`;
  return { description, seo: seo.slice(0, 165) };
}

export function lowerFirst(s: string) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function ensureStop(s: string) {
  return s && !/[.!?]$/.test(s.trim()) ? `${s.trim()}.` : s;
}
function listJoin(a: string[]) {
  return a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
}

async function main() {
  const rows = await p.product.findMany({ include: { brand: true }, orderBy: { horsepower: "asc" } });
  const targets = rows.filter((r) => STUB.test(r.description.trim()));
  console.log(`${rows.length} engines, ${targets.length} have stub descriptions${DRY ? " (dry run)" : ""}`);

  if (DRY) {
    const samples = [0.0, 0.2, 0.45, 0.7, 0.95].map((q) => targets[Math.floor(q * (targets.length - 1))]);
    const special = ["jet", "high thrust", "sail pro", "scratch", "dbw"].map((k) => targets.find((t) => t.title.toLowerCase().includes(k))).filter(Boolean) as Row[];
    for (const t of [...samples, ...special]) {
      const out = write(t);
      console.log(`\n=== ${t.title} (${t.modelCode}) ===\n${out.description}\n-- SEO (${out.seo.length}): ${out.seo}`);
    }
    return;
  }

  mkdirSync("scripts/output", { recursive: true });
  writeFileSync(
    "scripts/output/descriptions-backup.json",
    JSON.stringify(targets.map((t) => ({ id: t.id, slug: t.slug, description: t.description, seoDescription: t.seoDescription })), null, 1),
  );
  let n = 0;
  for (const t of targets) {
    const out = write(t);
    await p.product.update({
      where: { id: t.id },
      data: { description: out.description, ...(t.seoDescription ? {} : { seoDescription: out.seo }) },
    });
    if (++n % 50 === 0) console.log(`  ${n}/${targets.length}`);
  }
  console.log(`Done. ${n} descriptions written. Backup: scripts/output/descriptions-backup.json`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => p.$disconnect());
