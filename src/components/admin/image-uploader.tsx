"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { getUploadSignatureAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export type UploadedImage = {
  url: string;
  publicId?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
};

/**
 * Uploads the owner's photos straight to Cloudinary with a server-signed
 * request. Stores the resulting URLs in a hidden `images` field (JSON).
 */
export function ImageUploader({ initial, defaultAlt }: { initial: UploadedImage[]; defaultAlt: string }) {
  const [images, setImages] = useState<UploadedImage[]>(initial);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const sig = await getUploadSignatureAction();
      if (!sig.ok) {
        toast.error(`Image upload is not configured: ${sig.message}. Add CLOUDINARY_URL to the environment.`);
        return;
      }
      const uploaded: UploadedImage[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        if (file.size > 15 * 1024 * 1024) {
          toast.error(`${file.name} is over 15 MB`);
          continue;
        }
        const fd = new FormData();
        fd.append("file", file);
        fd.append("api_key", sig.apiKey);
        fd.append("timestamp", String(sig.timestamp));
        fd.append("signature", sig.signature);
        fd.append("folder", sig.folder);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) {
          toast.error(json?.error?.message ?? `Upload failed for ${file.name}`);
          continue;
        }
        uploaded.push({ url: json.secure_url, publicId: json.public_id, width: json.width, height: json.height, alt: defaultAlt });
      }
      setImages((prev) => [...prev, ...uploaded]);
      if (uploaded.length) toast.success(`${uploaded.length} photo${uploaded.length > 1 ? "s" : ""} uploaded. Remember to save.`);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function move(i: number, dir: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((img, i) => (
          <div key={img.url} className="group relative overflow-hidden rounded-lg border bg-grey-50">
            <div className="relative aspect-[4/3]">
              <Image src={img.url} alt={img.alt ?? ""} fill sizes="200px" className="object-contain" />
            </div>
            {i === 0 && <span className="absolute left-2 top-2 rounded bg-navy px-1.5 py-0.5 text-[10px] font-semibold text-white">MAIN</span>}
            <div className="flex items-center justify-between gap-1 border-t bg-white p-1">
              <Button type="button" size="icon" variant="ghost" className="size-7" onClick={() => move(i, -1)} aria-label="Move left">
                <ArrowLeft />
              </Button>
              <input
                className="h-7 min-w-0 flex-1 rounded border px-1.5 text-xs"
                placeholder="Alt text"
                value={img.alt ?? ""}
                onChange={(e) => setImages((prev) => prev.map((p, k) => (k === i ? { ...p, alt: e.target.value } : p)))}
              />
              <Button type="button" size="icon" variant="ghost" className="size-7" onClick={() => move(i, 1)} aria-label="Move right">
                <ArrowRight />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-7 text-destructive"
                onClick={() => setImages((prev) => prev.filter((_, k) => k !== i))}
                aria-label="Remove photo"
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-sm text-muted-foreground hover:border-navy hover:text-navy"
        >
          {busy ? <Loader2 className="size-5 animate-spin" /> : <Upload className="size-5" />}
          {busy ? "Uploading…" : "Upload photos"}
        </button>
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
      <p className="text-xs text-muted-foreground">
        Use your own photos only. A light grey background works best. The first photo is the main image.
      </p>
    </div>
  );
}
