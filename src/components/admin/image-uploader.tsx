"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Images, Link2, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { MediaItem } from "@/app/admin/media-actions";
import { parseLinks, saveLinksInBatches, uploadFiles } from "@/lib/upload-client";
import { Button } from "@/components/ui/button";
import { MediaPicker } from "./media-picker";

export type UploadedImage = {
  url: string;
  publicId?: string | null;
  sourceUrl?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
};

const fromMedia = (m: MediaItem, alt: string): UploadedImage => ({
  url: m.url,
  sourceUrl: m.sourceUrl,
  alt: m.alt || alt,
  width: m.width,
  height: m.height,
});

/**
 * Engine photos: upload files, paste image links (copied into our storage), or
 * pick from the media library. Saved with the engine via a hidden `images` field.
 */
export function ImageUploader({ initial, defaultAlt }: { initial: UploadedImage[]; defaultAlt: string }) {
  const [images, setImages] = useState<UploadedImage[]>(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [showLinks, setShowLinks] = useState(false);
  const [linkText, setLinkText] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const add = (more: UploadedImage[]) =>
    setImages((prev) => {
      const have = new Set(prev.map((p) => p.url));
      return [...prev, ...more.filter((m) => !have.has(m.url))];
    });

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy("Uploading…");
    try {
      const { items, errors } = await uploadFiles(Array.from(files), (d, t) => setBusy(`Uploading ${d} of ${t}…`));
      add(items.map((m) => fromMedia(m, defaultAlt)));
      errors.forEach((e) => toast.error(e));
      if (items.length) toast.success(`${items.length} photo${items.length > 1 ? "s" : ""} added. Remember to save.`);
    } finally {
      setBusy(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function onLinks() {
    const links = parseLinks(linkText);
    if (!links.length) {
      toast.error("Paste at least one link starting with http:// or https://");
      return;
    }
    setBusy(`Saving 0 of ${links.length}…`);
    const ok: UploadedImage[] = [];
    const failed: string[] = [];
    const results = await saveLinksInBatches(links, (r, d, t) => {
      setBusy(`Saving ${d} of ${t}…`);
      if (!r.ok) failed.push(`${r.link}\n  ${r.error}`);
    });
    // Keep the order the links were pasted in.
    for (const link of links) {
      const r = results.find((x) => x.link === link);
      if (r?.ok && r.item) ok.push({ ...fromMedia(r.item, defaultAlt), sourceUrl: link });
    }
    add(ok);
    setBusy(null);
    if (ok.length) toast.success(`${ok.length} photo${ok.length > 1 ? "s" : ""} added. Remember to save.`);
    if (failed.length) {
      toast.error(`${failed.length} link${failed.length > 1 ? "s" : ""} could not be saved`, { description: failed.slice(0, 3).join("\n"), duration: 12000 });
      setLinkText(failed.map((f) => f.split("\n")[0]).join("\n"));
    } else {
      setLinkText("");
      setShowLinks(false);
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
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" disabled={!!busy} onClick={() => inputRef.current?.click()}>
          <Upload /> Upload photos
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={!!busy} onClick={() => setShowLinks((s) => !s)}>
          <Link2 /> Add from links
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={!!busy} onClick={() => setPickerOpen(true)}>
          <Images /> Media library
        </Button>
        {busy && (
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> {busy}
          </span>
        )}
      </div>

      {showLinks && (
        <div className="space-y-2 rounded-lg border bg-grey-50 p-3">
          <textarea
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
            rows={4}
            placeholder={"Paste image links, one per line\nhttps://…/engine-front.jpg\nhttps://…/engine-side.jpg"}
            className="w-full rounded-md border bg-white p-2 font-mono text-xs"
          />
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" variant="enquire" disabled={!!busy} onClick={onLinks}>
              Save {parseLinks(linkText).length || ""} link{parseLinks(linkText).length === 1 ? "" : "s"} to photos
            </Button>
            <p className="text-xs text-muted-foreground">Each image is copied into your media library. Only use photos you own or have permission to use.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((img, i) => (
          <div key={img.url} className="group relative overflow-hidden rounded-lg border bg-white">
            <div className="photo-frame relative aspect-[4/3]">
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
                aria-label="Remove photo from this engine"
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        ))}
        {images.length === 0 && (
          <p className="col-span-full rounded-lg border-2 border-dashed p-6 text-center text-sm text-muted-foreground">No photos yet.</p>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
      <p className="text-xs text-muted-foreground">
        The first photo is the main image. Removing a photo here keeps it in the media library. A light grey background works best.
      </p>
      <MediaPicker open={pickerOpen} onOpenChange={setPickerOpen} exclude={images.map((i) => i.url)} onPick={(items) => add(items.map((m) => fromMedia(m, defaultAlt)))} />
    </div>
  );
}
