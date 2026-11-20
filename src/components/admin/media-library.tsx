"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Copy, Link2, Loader2, Trash2, Upload, XCircle } from "lucide-react";
import { toast } from "sonner";
import { deleteMediaAction, listMediaAction, mediaUsageAction, type LinkResult, type MediaItem } from "@/app/admin/media-actions";
import { parseLinks, saveLinksInBatches, uploadFiles } from "@/lib/upload-client";
import { Button } from "@/components/ui/button";

const MAX_LINKS = 500;

function fmtBytes(n: number | null) {
  if (!n) return "";
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}

export function MediaLibrary({ initialItems, initialUsage, hasMore }: { initialItems: MediaItem[]; initialUsage: Record<string, number>; hasMore: boolean }) {
  const [items, setItems] = useState(initialItems);
  const [usage, setUsage] = useState(initialUsage);
  const [more, setMore] = useState(hasMore);
  const [q, setQ] = useState("");
  const [text, setText] = useState("");
  const [progress, setProgress] = useState<{ done: number; total: number; label: string } | null>(null);
  const [results, setResults] = useState<LinkResult[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const links = parseLinks(text);

  const prepend = (fresh: MediaItem[]) =>
    setItems((prev) => {
      const ids = new Set(prev.map((p) => p.id));
      return [...fresh.filter((f) => !ids.has(f.id)), ...prev];
    });

  async function bulkSave() {
    if (!links.length) return;
    if (links.length > MAX_LINKS) {
      toast.error(`Paste up to ${MAX_LINKS} links at a time (you pasted ${links.length}).`);
      return;
    }
    setResults(null);
    setProgress({ done: 0, total: links.length, label: "Saving links" });
    const all = await saveLinksInBatches(links, (_r, done, total) => setProgress({ done, total, label: "Saving links" }));
    const ordered = links.map((l) => all.find((r) => r.link === l)!).filter(Boolean);
    prepend(ordered.filter((r) => r.ok && r.item).map((r) => r.item!));
    setResults(ordered);
    setProgress(null);
    const failed = ordered.filter((r) => !r.ok);
    // Leave only the failed links in the box so they can be fixed and retried.
    setText(failed.map((f) => f.link).join("\n"));
    const saved = ordered.length - failed.length;
    if (saved) toast.success(`${saved} image${saved === 1 ? "" : "s"} saved to media`);
    if (failed.length) toast.error(`${failed.length} link${failed.length === 1 ? "" : "s"} failed. See the list below.`);
  }

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setProgress({ done: 0, total: files.length, label: "Uploading" });
    const { items: up, errors } = await uploadFiles(Array.from(files), (done, total) => setProgress({ done, total, label: "Uploading" }));
    prepend(up);
    setProgress(null);
    errors.forEach((e) => toast.error(e));
    if (up.length) toast.success(`${up.length} file${up.length === 1 ? "" : "s"} uploaded`);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function search(append: boolean) {
    const cursor = append ? items[items.length - 1]?.id : null;
    const res = await listMediaAction({ cursor, q });
    setItems((prev) => (append ? [...prev, ...res.items] : res.items));
    setMore(!!res.next);
    const u = await mediaUsageAction(res.items.map((i) => i.url));
    setUsage((prev) => ({ ...prev, ...u }));
  }

  async function remove(it: MediaItem) {
    const n = usage[it.url] ?? 0;
    const msg = n
      ? `This image is used on ${n} engine${n === 1 ? "" : "s"}. Deleting it removes it from ${n === 1 ? "that engine" : "those engines"} too. Delete?`
      : "Delete this image permanently?";
    if (!confirm(msg)) return;
    const r = await deleteMediaAction(it.id);
    if (r.ok) {
      setItems((prev) => prev.filter((p) => p.id !== it.id));
      toast.success(r.removedFromEngines ? `Deleted and removed from ${r.removedFromEngines} engine(s)` : "Deleted");
    }
  }

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-xl border bg-white p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <Link2 className="size-4" /> Bulk save from links
        </h2>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          disabled={!!progress}
          placeholder={"Paste image links: one per line, or separated by spaces, commas or |\nhttps://example.com/photos/f90-front.jpg\nhttps://example.com/photos/f90-side.jpg"}
          className="w-full rounded-md border p-3 font-mono text-xs"
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="enquire" disabled={!links.length || !!progress} onClick={bulkSave}>
            Save {links.length || ""} link{links.length === 1 ? "" : "s"} to media
          </Button>
          <Button type="button" variant="outline" disabled={!!progress} onClick={() => fileRef.current?.click()}>
            <Upload /> Upload files
          </Button>
          <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,image/gif" className="hidden" onChange={(e) => onFiles(e.target.files)} />
          <p className="text-xs text-muted-foreground">
            Each image is downloaded once and stored on your site, so nothing is hotlinked. Links already saved are reused, not downloaded twice. Only save photos you own or have permission to use.
          </p>
        </div>
        {progress && (
          <div className="space-y-1.5" aria-live="polite">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Loader2 className="size-4 animate-spin" /> {progress.label} {progress.done} of {progress.total}… keep this page open.
            </p>
            <div className="h-2 rounded-full bg-grey-100">
              <div className="h-2 rounded-full bg-marine transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
            </div>
          </div>
        )}
        {results && (
          <div className="rounded-lg border bg-grey-50 p-3 text-sm">
            <p className="mb-2 font-semibold">
              {results.filter((r) => r.ok).length} saved, {results.filter((r) => r.ok && r.reused).length} already in library,{" "}
              {results.filter((r) => !r.ok).length} failed
            </p>
            <ul className="max-h-60 space-y-1 overflow-y-auto">
              {results.map((r) => (
                <li key={r.link} className="flex gap-2">
                  {r.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" /> : <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />}
                  <span className="min-w-0">
                    <span className="block truncate font-mono text-xs">{r.link}</span>
                    {!r.ok && <span className="text-xs text-red-800">{r.error}</span>}
                    {r.ok && r.reused && <span className="text-xs text-muted-foreground">Already saved earlier</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <form
          className="flex max-w-md gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            search(false);
          }}
        >
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or original link…" className="h-9 flex-1 rounded-md border bg-white px-3 text-sm" />
          <Button type="submit" size="sm" variant="secondary">
            Search
          </Button>
        </form>
        {items.length === 0 ? (
          <p className="rounded-xl border bg-white p-8 text-center text-sm text-muted-foreground">No images yet.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {items.map((it) => (
              <li key={it.id} className="overflow-hidden rounded-lg border bg-white">
                <a href={it.url} target="_blank" rel="noopener noreferrer" className="relative block aspect-square bg-grey-50">
                  <Image src={it.url} alt={it.alt ?? ""} fill sizes="200px" className="object-contain p-1" />
                </a>
                <div className="space-y-1 p-2 text-xs">
                  <p className="truncate font-medium" title={it.alt ?? ""}>
                    {it.alt || "Untitled"}
                  </p>
                  <p className="text-muted-foreground">
                    {[it.width && it.height ? `${it.width}×${it.height}` : "", fmtBytes(it.bytes)].filter(Boolean).join(" · ")}
                    {usage[it.url] ? ` · on ${usage[it.url]} engine${usage[it.url] === 1 ? "" : "s"}` : ""}
                  </p>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2"
                      onClick={() => navigator.clipboard.writeText(it.url).then(() => toast.success("Link copied"))}
                    >
                      <Copy className="size-3.5" /> Copy link
                    </Button>
                    <Button type="button" size="icon" variant="ghost" className="ml-auto size-7 text-destructive" onClick={() => remove(it)} aria-label="Delete image">
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        {more && (
          <div className="text-center">
            <Button type="button" variant="outline" size="sm" onClick={() => search(true)}>
              Load more
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
