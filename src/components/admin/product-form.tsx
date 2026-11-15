"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import type { Product, ProductImage } from "@prisma/client";
import { saveProductAction, type FormState } from "@/app/admin/actions";
import {
  CONDITION_LABELS,
  ROTATION_LABELS,
  SHAFT_LABELS,
  START_LABELS,
  STEERING_LABELS,
  STOCK_LABELS,
  STROKE_LABELS,
  TRIM_LABELS,
} from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploader } from "./image-uploader";
import { cn } from "@/lib/utils";

type Props = {
  product?: (Product & { images: ProductImage[] }) | null;
  brands: { id: string; name: string }[];
};

export function ProductForm({ product, brands }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProductAction, {});
  const err = (k: string) => state.errors?.[k]?.[0];

  useEffect(() => {
    if (state.ok) toast.success(state.message ?? "Saved");
    else if (state.message) toast.error(state.message);
  }, [state]);

  const p = product;
  const specsDefault = p?.specs ? JSON.stringify(p.specs, null, 2) : "";

  return (
    <form action={action} className="space-y-8 pb-24">
      {p && <input type="hidden" name="id" value={p.id} />}

      <Section title="Basics">
        <Field label="Brand" name="brandId" error={err("brandId")} required>
          <NativeSelect name="brandId" defaultValue={p?.brandId ?? ""} required>
            <option value="" disabled>
              Choose a brand
            </option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Title" name="title" error={err("title")} required hint="e.g. F90 Four-Stroke EFI">
          <Input name="title" defaultValue={p?.title} required />
        </Field>
        <Field label="Model code" name="modelCode" error={err("modelCode")} required hint="Used as SKU and MPN in search results">
          <Input name="modelCode" defaultValue={p?.modelCode} required />
        </Field>
        <Field label="URL slug" name="slug" error={err("slug")} hint="Leave blank to generate from brand and model code">
          <Input name="slug" defaultValue={p?.slug} pattern="[a-z0-9-]*" />
        </Field>
        <Field label="Horsepower" name="horsepower" error={err("horsepower")} required>
          <Input name="horsepower" type="number" step="0.1" min="0" defaultValue={p?.horsepower} required />
        </Field>
        <Field label="Condition" name="condition" error={err("condition")} required>
          <EnumSelect name="condition" labels={CONDITION_LABELS} defaultValue={p?.condition ?? "NEW"} />
        </Field>
        <Field label="Year" name="year" error={err("year")}>
          <Input name="year" type="number" min="1900" max="2100" defaultValue={p?.year ?? ""} />
        </Field>
        <Field label="Engine hours" name="hours" error={err("hours")} hint="Used engines only">
          <Input name="hours" type="number" min="0" defaultValue={p?.hours ?? ""} />
        </Field>
        <Field label="Serial number" name="serialNumber" error={err("serialNumber")} hint="Internal only. Never shown on the website.">
          <Input name="serialNumber" defaultValue={p?.serialNumber ?? ""} />
        </Field>
      </Section>

      <Section title="Specifications">
        <Field label="Stroke" name="stroke" error={err("stroke")} required>
          <EnumSelect name="stroke" labels={STROKE_LABELS} defaultValue={p?.stroke ?? "FOUR_STROKE"} />
        </Field>
        <Field label="Shaft length" name="shaftLength" error={err("shaftLength")}>
          <EnumSelect name="shaftLength" labels={SHAFT_LABELS} defaultValue={p?.shaftLength ?? ""} allowEmpty />
        </Field>
        <Field label="Start type" name="startType" error={err("startType")}>
          <EnumSelect name="startType" labels={START_LABELS} defaultValue={p?.startType ?? ""} allowEmpty />
        </Field>
        <Field label="Steering" name="steering" error={err("steering")}>
          <EnumSelect name="steering" labels={STEERING_LABELS} defaultValue={p?.steering ?? ""} allowEmpty />
        </Field>
        <Field label="Trim / tilt" name="trim" error={err("trim")}>
          <EnumSelect name="trim" labels={TRIM_LABELS} defaultValue={p?.trim ?? ""} allowEmpty />
        </Field>
        <Field label="Rotation" name="rotation" error={err("rotation")}>
          <EnumSelect name="rotation" labels={ROTATION_LABELS} defaultValue={p?.rotation ?? "STANDARD"} />
        </Field>
        <Field label="Fuel system" name="fuelSystem" error={err("fuelSystem")} hint="e.g. EFI, carburettor, DFI">
          <Input name="fuelSystem" defaultValue={p?.fuelSystem ?? ""} />
        </Field>
        <Field label="Displacement (cc)" name="displacementCc" error={err("displacementCc")}>
          <Input name="displacementCc" type="number" min="0" defaultValue={p?.displacementCc ?? ""} />
        </Field>
        <Field label="Weight (kg)" name="weightKg" error={err("weightKg")}>
          <Input name="weightKg" type="number" step="0.1" min="0" defaultValue={p?.weightKg ?? ""} />
        </Field>
        <Field
          label="Extra specs (JSON)"
          name="specs"
          error={err("specs")}
          wide
          hint='Optional key/value pairs shown in the spec table, e.g. {"Gear ratio": "2.08:1", "Alternator": "35 A"}'
        >
          <Textarea name="specs" rows={4} className="font-mono text-xs" defaultValue={specsDefault} />
        </Field>
      </Section>

      <Section title="Price and stock">
        <Field label="Price" name="price" error={err("price")} hint='Leave blank to show "Enquire for price"'>
          <Input name="price" type="number" step="0.01" min="0" defaultValue={p?.price ?? ""} />
        </Field>
        <Field
          label="Previous price"
          name="previousPrice"
          error={err("previousPrice")}
          hint="Only if this engine was genuinely sold at this higher price. Shown struck through."
        >
          <Input name="previousPrice" type="number" step="0.01" min="0" defaultValue={p?.previousPrice ?? ""} />
        </Field>
        <Field label="Stock status" name="stockStatus" error={err("stockStatus")} required>
          <EnumSelect name="stockStatus" labels={STOCK_LABELS} defaultValue={p?.stockStatus ?? "AVAILABLE_TO_ORDER"} />
        </Field>
        <Field label="Lead time" name="leadTime" error={err("leadTime")} hint='Shown with "Available to order", e.g. 2–3 weeks'>
          <Input name="leadTime" defaultValue={p?.leadTime ?? ""} />
        </Field>
        <Field label="Warranty" name="warrantyText" error={err("warrantyText")} wide hint="Who honours the warranty and for how long">
          <Textarea name="warrantyText" rows={3} defaultValue={p?.warrantyText ?? ""} />
        </Field>
      </Section>

      <Section title="Description">
        <Field label="Description" name="description" error={err("description")} required wide hint="Your own words. Blank lines start new paragraphs.">
          <Textarea name="description" rows={8} defaultValue={p?.description ?? ""} required />
        </Field>
        <Field label="What's in the box" name="inTheBox" error={err("inTheBox")} wide hint="One item per line">
          <Textarea name="inTheBox" rows={4} defaultValue={p?.inTheBox ?? ""} />
        </Field>
      </Section>

      <Section title="Photos">
        <div className="sm:col-span-2">
          <ImageUploader initial={p?.images ?? []} defaultAlt={p?.title ?? ""} />
        </div>
      </Section>

      <Section title="Search engines">
        <Field label="SEO title" name="seoTitle" error={err("seoTitle")} hint="Up to 70 characters. Defaults to brand + title.">
          <Input name="seoTitle" maxLength={70} defaultValue={p?.seoTitle ?? ""} />
        </Field>
        <Field label="SEO description" name="seoDescription" error={err("seoDescription")} hint="Up to 170 characters">
          <Textarea name="seoDescription" maxLength={170} rows={2} defaultValue={p?.seoDescription ?? ""} />
        </Field>
      </Section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-white/95 backdrop-blur lg:left-[240px]">
        <div className="flex flex-wrap items-center gap-4 px-4 py-3 sm:px-6 lg:px-10">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" defaultChecked={p?.published ?? false} className="size-4 accent-[#FF6B1A]" />
            Published on website
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" defaultChecked={p?.featured ?? false} className="size-4 accent-[#FF6B1A]" />
            Featured on home page
          </label>
          <Button type="submit" variant="enquire" className="ml-auto" disabled={pending}>
            {pending ? "Saving…" : p ? "Save changes" : "Create engine"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-xl border bg-white p-5 sm:p-6">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Field({
  label,
  name,
  error,
  hint,
  required,
  wide,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", wide && "sm:col-span-2")}>
      <Label htmlFor={name}>
        {label}
        {required && <span className="text-marine">*</span>}
      </Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function NativeSelect(props: React.ComponentProps<"select">) {
  return <select {...props} id={props.name} className="h-9 w-full rounded-md border bg-white px-2 text-sm shadow-xs" />;
}

function EnumSelect({
  name,
  labels,
  defaultValue,
  allowEmpty,
}: {
  name: string;
  labels: Record<string, string>;
  defaultValue: string;
  allowEmpty?: boolean;
}) {
  return (
    <NativeSelect name={name} defaultValue={defaultValue}>
      {allowEmpty && <option value="">Not specified</option>}
      {Object.entries(labels).map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </NativeSelect>
  );
}
