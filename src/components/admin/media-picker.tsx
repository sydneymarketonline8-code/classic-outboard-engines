"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Check, Loader2 } from "lucide-react";
import { listMediaAction, type MediaItem } from "@/app/admin/media-actions";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Dialog for choosing photos already saved in the media library. */
export function MediaPicker({
  open,
  onOpenChange,
  onPick,
  exclude = [],
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onPick: (items: MediaItem[]) => void;
  exclude?: string[];
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [picked, setPicked] = useState<Map<string, MediaItem>>(new Map());

  const load = useCallback(async (cursor: string | null, query: string, append: boolean) => {
    setLoading(true);
    try {
      const res = await listMediaAction({ cursor, q: query });
      setItems((prev) => (append ? [...prev, ...res.items] : res.items));
      setNext(res.next);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setPicked(new Map());
      load(null, "", false);
    }
  }, [open, load]);

  const toggle = (it: MediaItem) =>
    setPicked((prev) => {
      const m = new Map(prev);
      if (m.has(it.id)) m.delete(it.id);
      else m.set(it.id, it);
      return m;
    });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] max-w-4xl flex-col gap-4 sm:max-w-4xl">
        <DialogTitle>Choose from media library</DialogTitle>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            load(null, q, false);
          }}
        >
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or original link…" className="h-9 flex-1 rounded-md border px-3 text-sm" />
          <Button type="submit" size="sm" variant="secondary">
            Search
          </Button>
        </form>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {items.length === 0 && !loading ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No photos in the media library yet. Add some from Admin → Media.</p>
          ) : (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {items.map((it) => {
                const already = exclude.includes(it.url);
                const sel = picked.has(it.id);
                return (
                  <li key={it.id}>
                    <button
                      type="button"
                      disabled={already}
                      onClick={() => toggle(it)}
                      className={cn("relative block aspect-square w-full overflow-hidden rounded-lg border-2 bg-grey-50", sel ? "border-marine" : "border-transparent", already && "opacity-40")}
                      title={already ? "Already on this engine" : it.alt ?? ""}
                    >
                      <Image src={it.url} alt={it.alt ?? ""} fill sizes="160px" className="object-contain p-1" />
                      {sel && (
                        <span className="absolute right-1 top-1 rounded-full bg-marine p-0.5 text-white">
                          <Check className="size-3.5" />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {loading && <Loader2 className="mx-auto my-4 size-5 animate-spin text-muted-foreground" />}
          {next && !loading && (
            <div className="mt-3 text-center">
              <Button type="button" variant="outline" size="sm" onClick={() => load(next, q, true)}>
                Load more
              </Button>
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 border-t pt-3">
          <span className="mr-auto text-sm text-muted-foreground">{picked.size} selected</span>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="enquire"
            disabled={!picked.size}
            onClick={() => {
              onPick([...picked.values()]);
              onOpenChange(false);
            }}
          >
            Add {picked.size || ""} photo{picked.size === 1 ? "" : "s"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
