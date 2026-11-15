/** Minimal RFC 4180 CSV parser (quoted fields, escaped quotes, CRLF). */
export function parseCsv(text: string): string[][] {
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
    else if (c === ",") {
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
];

const norm = (v: string) => v.trim().toLowerCase().replace(/[^a-z0-9]/g, "");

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
    title: r.title || r.modelCode,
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
