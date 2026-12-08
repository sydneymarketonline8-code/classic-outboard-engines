import { z } from "zod";
import {
  CONDITION_VALUES,
  ROTATION_VALUES,
  SHAFT_VALUES,
  START_VALUES,
  STEERING_VALUES,
  STOCK_VALUES,
  STROKE_VALUES,
  TRIM_VALUES,
} from "./labels";

const optStr = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const optNum = z
  .union([z.string(), z.number()])
  .optional()
  .transform((v, ctx) => {
    if (v === undefined || v === "" || v === null) return null;
    if (typeof v === "number") return v;
    // "$1,234.00" -> 1234. Text with no digits ("Enquire", "POA", "-") means "not set", never 0.
    const cleaned = String(v).replace(/[^0-9.]/g, "");
    if (!/[0-9]/.test(cleaned)) return null;
    const n = Number(cleaned);
    if (!Number.isFinite(n) || n < 0) {
      ctx.addIssue({ code: "custom", message: "Must be a positive number" });
      return z.NEVER;
    }
    return n;
  });

const optInt = optNum.transform((n) => (n == null ? null : Math.round(n)));

const optEnum = <T extends string>(values: readonly T[]) =>
  z
    .union([z.enum(values as [T, ...T[]]), z.literal("")])
    .optional()
    .transform((v) => (v ? (v as T) : null));

const bool = z
  .union([z.boolean(), z.string()])
  .optional()
  .transform((v) => v === true || v === "true" || v === "on" || v === "1" || v === "yes");

export const productInputSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  slug: z
    .string()
    .trim()
    .max(90)
    .regex(/^[a-z0-9-]*$/, "Use lowercase letters, numbers and dashes only")
    .optional()
    .transform((v) => v || ""),
  brandId: z.string().min(1, "Choose a brand"),
  modelCode: z.string().trim().min(1, "Model code is required").max(80),
  horsepower: z.preprocess(
    (v) => (typeof v === "string" ? Number(v.replace(/[^0-9.]/g, "") || NaN) : v),
    z.number({ message: "Horsepower is required, e.g. 9.9" }).positive("Horsepower must be above 0").max(1000),
  ),
  stroke: z.enum(STROKE_VALUES as [string, ...string[]]),
  shaftLength: optEnum(SHAFT_VALUES),
  startType: optEnum(START_VALUES),
  steering: optEnum(STEERING_VALUES),
  trim: optEnum(TRIM_VALUES),
  fuelSystem: optStr(120),
  displacementCc: optInt,
  weightKg: optNum,
  rotation: z
    .enum(ROTATION_VALUES as [string, ...string[]])
    .optional()
    .transform((v) => v ?? "STANDARD"),
  condition: z.enum(CONDITION_VALUES as [string, ...string[]]),
  year: optInt.refine((y) => y == null || (y >= 1900 && y <= 2100), "Enter a 4-digit year"),
  hours: optInt,
  serialNumber: optStr(80),
  price: optNum,
  previousPrice: optNum,
  stockStatus: z.enum(STOCK_VALUES as [string, ...string[]]),
  leadTime: optStr(120),
  warrantyText: optStr(2000),
  description: z.string().trim().min(10, "Write a short description").max(20000),
  inTheBox: optStr(2000),
  specs: z
    .string()
    .optional()
    .transform((v, ctx) => {
      if (!v || !v.trim()) return null;
      try {
        const parsed = JSON.parse(v);
        if (typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
        return parsed as Record<string, unknown>;
      } catch {
        ctx.addIssue({ code: "custom", message: 'Specs must be a JSON object, e.g. {"Gear ratio": "2.08:1"}' });
        return z.NEVER;
      }
    }),
  seoTitle: optStr(70),
  seoDescription: optStr(170),
  featured: bool,
  published: bool,
});

export type ProductInput = z.infer<typeof productInputSchema>;

export const brandInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-z0-9-]*$/, "Use lowercase letters, numbers and dashes only")
    .optional()
    .transform((v) => v || ""),
  intro: optStr(4000),
  logo: optStr(500),
  isAuthorisedDealer: bool,
});

export const enquiryInputSchema = z.object({
  productIds: z
    .string()
    .optional()
    .transform((v) =>
      (v ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter((s) => /^[a-z0-9]{10,40}$/i.test(s))
        .slice(0, 20),
    ),
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(200),
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((v) => v || null)
    .refine((v) => !v || /^[0-9+()\-.\s]{6,40}$/.test(v), "Please enter a valid phone number"),
  postcode: optStr(20),
  address: optStr(300),
  boatMake: optStr(120),
  boatLength: optStr(40),
  currentEngine: optStr(160),
  message: z.string().trim().min(5, "Please add a short message").max(5000),
  preferredContact: z.enum(["EMAIL", "PHONE"]).default("EMAIL"),
  source: optStr(500),
  /** Honeypot – real users never fill this. */
  hp_field: z.string().max(0).optional(),
  "cf-turnstile-response": z.string().optional(),
});

export type EnquiryInput = z.infer<typeof enquiryInputSchema>;
