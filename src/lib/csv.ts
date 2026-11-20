/** Guesses the separator from the header line: comma, semicolon (European Excel) or tab. */
export function detectDelimiter(text: string): string {
  const firstLine = text.replace(/^﻿/, "").split(/\r?\n/, 1)[0] ?? "";
  const counts = [",", ";", "\t"].map((d) => [d, firstLine.split(d).length - 1] as const);
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ",";
}

/** Minimal RFC 4180 CSV parser (quoted fields, escaped quotes, CRLF). */
export function parseCsv(text: string, delimiter = detectDelimiter(text)): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
      continue;
    }
    if (c === '"') inQuotes = true;
    else if (c === delimiter) {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function toCsv(rows: (string | number | null | undefined)[][]): string {
  return rows
    .map((r) =>
      r
        .map((v) => {
          const s = v == null ? "" : String(v);
          // Neutralise spreadsheet formula injection.
          const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
          return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
        })
        .join(","),
    )
    .join("\r\n");
}

/** Template header for the owner's stock list import. */
export const CSV_TEMPLATE_HEADER = [
  "brand",
  "modelCode",
  "title",
  "horsepower",
  "stroke",
  "shaftLength",
  "startType",
  "steering",
  "trim",
  "fuelSystem",
  "displacementCc",
  "weightKg",
  "rotation",
  "condition",
  "year",
  "hours",
  "serialNumber",
  "price",
  "stockStatus",
  "leadTime",
  "warrantyText",
  "description",
  "inTheBox",
  "seoTitle",
  "seoDescription",
  "slug",
  "images",
];

const norm = (v: string) => v.trim().toLowerCase().replace(/[^a-z0-9]/g, "");

/** Accepts common header spellings from owners' own spreadsheets. */
const HEADER_ALIASES: Record<string, string[]> = {
  brand: ["brand", "make", "manufacturer"],
  modelCode: ["modelcode", "model", "modelno", "modelnumber", "sku", "mpn", "partnumber", "code"],
  title: ["title", "name", "productname", "product"],
  horsepower: ["horsepower", "hp", "power", "kw"],
  stroke: ["stroke", "type", "enginetype"],
  shaftLength: ["shaftlength", "shaft", "shaftlen", "leg"],
  startType: ["starttype", "start", "starting"],
  steering: ["steering", "control", "controls"],
  trim: ["trim", "tilt", "trimtilt"],
  fuelSystem: ["fuelsystem", "fuel", "induction"],
  displacementCc: ["displacementcc", "displacement", "cc"],
  weightKg: ["weightkg", "weight", "dryweight"],
  rotation: ["rotation"],
  condition: ["condition", "state"],
  year: ["year", "modelyear"],
  hours: ["hours", "enginehours", "hrs"],
  serialNumber: ["serialnumber", "serial", "serialno", "sn"],
  price: ["price", "saleprice", "sellprice", "retailprice", "priceinc"],
  stockStatus: ["stockstatus", "stock", "availability", "status"],
  leadTime: ["leadtime", "lead"],
  warrantyText: ["warrantytext", "warranty"],
  description: ["description", "desc", "details", "notes", "body"],
  inTheBox: ["inthebox", "includes", "included", "whatsinthebox"],
  seoTitle: ["seotitle", "metatitle"],
  seoDescription: ["seodescription", "metadescription"],
  slug: ["slug", "handle"],
  images: ["images", "image", "imageurl", "imageurls", "imagelinks", "photos", "photo", "photourls", "pictures", "imagesrc"],
};

const ALIAS_LOOKUP = new Map<string, string>(
  Object.entries(HEADER_ALIASES).flatMap(([field, aliases]) => aliases.map((a) => [a, field] as const)),
);

/** Maps a raw header row to our field names. Unknown columns are returned as null and ignored. */
export function mapHeaders(header: string[]): (string | null)[] {
  const seen = new Set<string>();
  return header.map((h) => {
    const field = ALIAS_LOOKUP.get(norm(h)) ?? null;
    if (!field || seen.has(field)) return null;
    seen.add(field);
    return field;
  });
}

/** Turns parsed CSV rows into records keyed by field name, skipping blank rows. Row numbers match the spreadsheet. */
export function csvToRecords(rows: string[][]): { header: (string | null)[]; records: { row: number; data: Record<string, string> }[] } {
  const [rawHeader = [], ...dataRows] = rows;
  const header = mapHeaders(rawHeader);
  const records: { row: number; data: Record<string, string> }[] = [];
  dataRows.forEach((cells, i) => {
    const data: Record<string, string> = {};
    header.forEach((field, idx) => {
      if (field) data[field] = (cells[idx] ?? "").trim();
    });
    if (Object.values(data).some((v) => v)) records.push({ row: i + 2, data });
  });
  return { header, records };
}

const MAPS: Record<string, Record<string, string>> = {
  stroke: { "2": "TWO_STROKE", "2stroke": "TWO_STROKE", twostroke: "TWO_STROKE", "4": "FOUR_STROKE", "4stroke": "FOUR_STROKE", fourstroke: "FOUR_STROKE", electric: "ELECTRIC" },
  shaftLength: { "15": "S15", short: "S15", s: "S15", s15: "S15", "20": "L20", long: "L20", l: "L20", l20: "L20", "25": "XL25", xlong: "XL25", xl: "XL25", xl25: "XL25", "30": "XXL30", xxlong: "XXL30", xxl: "XXL30", xxl30: "XXL30", "35": "XXXL35", xxxl35: "XXXL35" },
  startType: { manual: "MANUAL", pull: "MANUAL", electric: "ELECTRIC", e: "ELECTRIC" },
  steering: { tiller: "TILLER", remote: "REMOTE" },
  trim: { manual: "MANUAL", manualtilt: "MANUAL", power: "POWER_TRIM_TILT", powertrimtilt: "POWER_TRIM_TILT", ptt: "POWER_TRIM_TILT", powertrimandtilt: "POWER_TRIM_TILT" },
  rotation: { standard: "STANDARD", std: "STANDARD", counter: "COUNTER", ct: "COUNTER", counterrotation: "COUNTER" },
  condition: { new: "NEW", used: "USED", reconditioned: "RECONDITIONED", recon: "RECONDITIONED", classic: "CLASSIC_VINTAGE", vintage: "CLASSIC_VINTAGE", classicvintage: "CLASSIC_VINTAGE" },
  stockStatus: { instock: "IN_STOCK", lowstock: "LOW_STOCK", low: "LOW_STOCK", outofstock: "OUT_OF_STOCK", out: "OUT_OF_STOCK", availabletoorder: "AVAILABLE_TO_ORDER", order: "AVAILABLE_TO_ORDER", toorder: "AVAILABLE_TO_ORDER" },
};

function mapEnum(field: string, value: string | undefined): string {
  if (!value) return "";
  const upper = value.trim().toUpperCase();
  const map = MAPS[field];
  if (Object.values(map).includes(upper)) return upper;
  return map[norm(value)] ?? upper;
}

export function csvRowToProductInput(r: Record<string, string>, brandId: string, publish: boolean) {
  const stockStatus = mapEnum("stockStatus", r.stockStatus);
  return {
    brandId,
    modelCode: r.modelCode,
    title: r.title || [r.modelCode, r.horsepower ? `${r.horsepower.replace(/\s*hp$/i, "")} HP` : ""].filter(Boolean).join(" "),
    horsepower: r.horsepower,
    stroke: mapEnum("stroke", r.stroke),
    shaftLength: mapEnum("shaftLength", r.shaftLength),
    startType: mapEnum("startType", r.startType),
    steering: mapEnum("steering", r.steering),
    trim: mapEnum("trim", r.trim),
    fuelSystem: r.fuelSystem,
    displacementCc: r.displacementCc,
    weightKg: r.weightKg,
    rotation: mapEnum("rotation", r.rotation) || undefined,
    condition: mapEnum("condition", r.condition),
    year: r.year,
    hours: r.hours,
    serialNumber: r.serialNumber,
    price: r.price,
    // Never default to "in stock": an empty value means "available to order".
    stockStatus: stockStatus || "AVAILABLE_TO_ORDER",
    leadTime: r.leadTime,
    warrantyText: r.warrantyText,
    description: r.description,
    inTheBox: r.inTheBox,
    seoTitle: r.seoTitle,
    seoDescription: r.seoDescription,
    slug: r.slug,
    published: publish ? "true" : "false",
  };
}

/** Pulls every http(s) link out of a CSV cell. Links may be separated by spaces, new lines, | or ; or commas. */
export function extractLinks(cell: string | undefined | null): string[] {
  if (!cell) return [];
  const found = cell.split(/[\s|;]+|,(?=\s*https?:\/\/)/).map((s) => s.trim()).filter((s) => /^https?:\/\//i.test(s));
  return [...new Set(found)].slice(0, 20);
}
