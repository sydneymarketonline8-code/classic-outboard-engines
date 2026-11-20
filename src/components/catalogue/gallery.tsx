"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { EnginePlaceholder } from "./engine-placeholder";
import { cn } from "@/lib/utils";

type Img = { url: string; alt: string | null; width: number | null; height: number | null };

/** Product gallery: thumbnails, hover zoom on desktop and a full-screen zoom dialog. */
export function Gallery({ images, title }: { images: Img[]; title: string }) {
  const [active, setActive] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [origin, setOrigin] = useState<string | null>(null);

  if (!images.length) {
    return (
      <div className="photo-frame aspect-[4/3] rounded-2xl">
        <EnginePlaceholder />
      </div>
    );
  }
  const img = images[active];
  const go = (d: number) => setActive((a) => (a + d + images.length) % images.length);

  return (
    <div className="space-y-3">
      <div
        className="photo-frame group relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-2xl"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
        onMouseLeave={() => setOrigin(null)}
        onClick={() => setZoomOpen(true)}
      >
        <Image
          src={img.url}
          alt={img.alt || title}
          fill
          priority={active === 0}
          sizes="(min-width:1024px) 640px, 100vw"
          className={cn("object-contain p-4 transition-transform duration-200 sm:p-6", origin && "md:scale-[1.8]")}
          style={origin ? { transformOrigin: origin } : undefined}
        />
        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold shadow">
          <ZoomIn className="size-3.5" /> Zoom
        </span>
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/95 p-2 shadow md:hidden"
              aria-label="Previous photo"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/95 p-2 shadow md:hidden"
              aria-label="Next photo"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-2 sm:grid-cols-6">
          {images.map((im, i) => (
            <li key={im.url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active}
                className={cn("photo-frame relative block aspect-square w-full overflow-hidden rounded-lg border-2", i === active ? "border-marine" : "border-transparent hover:border-grey-200")}
              >
                <Image src={im.url} alt="" fill sizes="96px" loading="lazy" className="object-contain p-1" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="h-[92dvh] max-w-[96vw] p-0 sm:max-w-[96vw]">
          <DialogTitle className="sr-only">{title} photo {active + 1}</DialogTitle>
          <div className="photo-frame relative h-full w-full overflow-auto">
            <Image src={img.url} alt={img.alt || title} fill sizes="96vw" className="object-contain" quality={90} />
          </div>
          {images.length > 1 && (
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-3">
              <button type="button" onClick={() => go(-1)} className="rounded-full bg-navy p-2.5 text-white" aria-label="Previous photo">
                <ChevronLeft className="size-5" />
              </button>
              <button type="button" onClick={() => go(1)} className="rounded-full bg-navy p-2.5 text-white" aria-label="Next photo">
                <ChevronRight className="size-5" />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
