"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { toast } from "sonner";
import type { Brand } from "@prisma/client";
import { deleteBrandAction, saveBrandAction, type FormState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function BrandForm({ brand, productCount = 0 }: { brand?: Brand; productCount?: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveBrandAction, {});
  const [deleting, startDelete] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const err = (k: string) => state.errors?.[k]?.[0];

  useEffect(() => {
    if (state.ok) {
      toast.success(state.message ?? "Saved");
      if (!brand) formRef.current?.reset();
    } else if (state.message) toast.error(state.message);
  }, [state, brand]);

  return (
    <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-2">
      {brand && <input type="hidden" name="id" value={brand.id} />}
      <div className="space-y-1.5">
        <Label>Name</Label>
        <Input name="name" defaultValue={brand?.name} required />
        {err("name") && <p className="text-xs text-destructive">{err("name")}</p>}
      </div>
      <div className="space-y-1.5">
        <Label>URL slug</Label>
        <Input name="slug" defaultValue={brand?.slug} placeholder="generated from name" pattern="[a-z0-9-]*" />
        {err("slug") && <p className="text-xs text-destructive">{err("slug")}</p>}
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label>Intro paragraph</Label>
        <Textarea
          name="intro"
          rows={4}
          defaultValue={brand?.intro ?? ""}
          placeholder="A unique paragraph in your own words about this brand and what you stock. Shown at the top of the brand page."
        />
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label>Logo URL</Label>
        <Input name="logo" defaultValue={brand?.logo ?? ""} placeholder="https://res.cloudinary.com/your-cloud/…" />
        <p className="text-xs text-muted-foreground">Upload the logo to your Cloudinary account and paste its URL. Only use logos you have permission to display.</p>
        {err("logo") && <p className="text-xs text-destructive">{err("logo")}</p>}
      </div>
      <label className="flex items-start gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="isAuthorisedDealer" defaultChecked={brand?.isAuthorisedDealer} className="mt-0.5 size-4 accent-[#FF6B1A]" />
        <span>
          <strong>We are an authorised dealer for this brand.</strong> Tick only when confirmed by the manufacturer or distributor. This shows an
          &quot;Authorised dealer&quot; label on the site.
        </span>
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : brand ? "Save brand" : "Add brand"}
        </Button>
        {brand && (
          <Button
            type="button"
            variant="ghost"
            className="text-destructive"
            disabled={deleting || productCount > 0}
            title={productCount > 0 ? "Move or delete this brand's engines first" : undefined}
            onClick={() => {
              if (!confirm(`Delete ${brand.name}?`)) return;
              startDelete(async () => {
                const r = await deleteBrandAction(brand.id);
                if (r.ok) toast.success(r.message);
                else toast.error(r.message);
              });
            }}
          >
            Delete brand
          </Button>
        )}
      </div>
    </form>
  );
}
