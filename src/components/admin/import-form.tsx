"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, FileUp, Loader2 } from "lucide-react";
import { finishImportAction, importRowsAction, type ImportBatchResult } from "@/app/admin/actions";
import { attachLinksToProductAction } from "@/app/admin/media-actions";
import { csvToRecords, extractLinks, parseCsv } from "@/lib/csv";
import { Button } from "@/components/ui/button";

type Rec = { row: number; data: Record<string, string> };

type State =
  | { phase: "idle" }
  | { phase: "ready"; fileName: string; records: Rec[]; columns: string[]; ignored: string[]; missing: string[]; photoLinks: number }
  | { phase: "importing"; done: number; total: number; label: string }
  | {
      phase: "done";
      created: number;
      updated: number;
      total: number;
      photosAdded: number;
      photosSkipped: number;
      rowErrors: { row: number; error: string }[];
      stopped?: string;
    };

const BATCH = 25;
const MAX_ROWS = 5000;
const MAX_BYTES = 20 * 1024 * 1024;
const REQUIRED = ["brand", "modelCode", "horsepower", "stroke", "condition", "description"];

export function ImportForm() {
  const [state, setState] = useState<State>({ phase: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [publish, setPublish] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    setError(null);
    setState({ phase: "idle" });
    if (!file) return;
    try {
      if (file.size > MAX_BYTES) throw new Error("That file is over 20 MB. Split it into smaller CSV files.");
      const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
      if (head[0] === 0x50 && head[1] === 0x4b) {
        throw new Error("That looks like an Excel file (.xlsx). In Excel choose File → Save As → CSV UTF-8, then upload the .csv file.");
      }
      const text = await file.text();
      const rows = parseCsv(text);
      if (rows.length < 2) throw new Error("The file has a header row but no engines under it.");
      const { header, records } = csvToRecords(rows);
      if (records.length === 0) throw new Error("No rows with data were found.");
      if (records.length > MAX_ROWS) throw new Error(`The file has ${records.length} rows. Import up to ${MAX_ROWS} at a time.`);
      const columns = header.filter((h): h is string => !!h);
      const ignored = rows[0].filter((_, i) => !header[i]).map((h) => h.trim()).filter(Boolean);
      const missing = REQUIRED.filter((r) => !columns.includes(r));
      const photoLinks = records.reduce((n, r) => n + extractLinks(r.data.images).length, 0);
      setState({ phase: "ready", fileName: file.name, records, columns, ignored, missing, photoLinks });
    } catch (e) {
      setError((e as Error).message || "Could not read that file.");
    }
  }

  async function runImport() {
    if (state.phase !== "ready") return;
    const { records } = state;
    let created = 0;
    let updated = 0;
    const rowErrors: { row: number; error: string }[] = [];
    let stopped: string | undefined;
    const imageJobs: ImportBatchResult["imageJobs"] = [];
    setState({ phase: "importing", done: 0, total: records.length, label: "Saving engines" });

    for (let i = 0; i < records.length; i += BATCH) {
      const batch = records.slice(i, i + BATCH);
      let res = null;
      for (let attempt = 0; attempt < 2 && !res; attempt++) {
        try {
          res = await importRowsAction(batch, publish);
        } catch (e) {
          if (attempt === 1) stopped = `Import stopped at row ${batch[0].row}: ${(e as Error).message || "the server did not respond"}. Rows before it were saved. Fix the problem and import the file again; existing engines will be updated, not duplicated.`;
        }
      }
      if (!res) break;
      created += res.created;
      updated += res.updated;
      rowErrors.push(...res.rowErrors);
      imageJobs.push(...(res.imageJobs ?? []));
      setState({ phase: "importing", done: Math.min(i + BATCH, records.length), total: records.length, label: "Saving engines" });
    }

    // Photos: each link is copied into the media library and added to its engine. 3 engines at a time.
    let photosAdded = 0;
    let photosSkipped = 0;
    if (!stopped && imageJobs.length) {
      let next = 0;
      let done = 0;
      setState({ phase: "importing", done: 0, total: imageJobs.length, label: "Copying photos for engines" });
      const worker = async () => {
        while (next < imageJobs.length) {
          const job = imageJobs[next++];
          try {
            const r = await attachLinksToProductAction(job.productId, job.links);
            photosAdded += r.added;
            photosSkipped += r.skipped;
            r.errors.forEach((e) => rowErrors.push({ row: job.row, error: `photo ${e.link}: ${e.error}` }));
          } catch (e) {
            rowErrors.push({ row: job.row, error: `photos: ${(e as Error).message || "the server did not respond"}` });
          }
          setState({ phase: "importing", done: ++done, total: imageJobs.length, label: "Copying photos for engines" });
        }
      };
      await Promise.all([worker(), worker(), worker()]);
    }

    try {
      await finishImportAction();
    } catch {
      // Pages still refresh within the hour.
    }
    setState({ phase: "done", created, updated, total: records.length, photosAdded, photosSkipped, rowErrors: rowErrors.sort((a, b) => a.row - b.row), stopped });
    if (inputRef.current) inputRef.current.value = "";
  }

  const busy = state.phase === "importing";

  return (
    <div className="space-y-4">
      <div className="space-y-4 rounded-xl border bg-white p-6">
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 text-center text-sm hover:border-navy">
          <FileUp className="size-6 text-muted-foreground" />
          <span className="font-semibold">Choose your CSV file</span>
          <span className="text-xs text-muted-foreground">Comma, semicolon or tab separated. Excel: Save As → CSV UTF-8.</span>
          <input ref={inputRef} type="file" accept=".csv,.txt,text/csv" className="sr-only" disabled={busy} onChange={(e) => onFile(e.target.files?.[0])} />
        </label>

        {error && (
          <p role="alert" className="flex gap-2 rounded-md border border-destructive/30 bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
          </p>
        )}

        {state.phase === "ready" && (
          <div className="space-y-3 text-sm">
            <p>
              <strong>{state.fileName}</strong>: {state.records.length} engine{state.records.length === 1 ? "" : "s"} found.
            </p>
            <p className="text-muted-foreground">Columns recognised: {state.columns.join(", ") || "none"}</p>
            {state.ignored.length > 0 && <p className="text-muted-foreground">Ignored columns: {state.ignored.join(", ")}</p>}
            {state.photoLinks > 0 && (
              <p className="text-muted-foreground">
                {state.photoLinks} photo link{state.photoLinks === 1 ? "" : "s"} found. Each photo is copied into your media library and added to its engine. Only use photos you own or have permission to use.
              </p>
            )}
            {state.missing.length > 0 && (
              <p className="rounded-md border border-marine/40 bg-marine-100 p-3">
                Missing required columns: <strong>{state.missing.join(", ")}</strong>. Rows without these will be skipped and listed after the import. The CSV template above shows the expected headings.
              </p>
            )}
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} className="size-4 accent-[#FF6B1A]" />
              Publish imported engines immediately (otherwise they are saved as drafts)
            </label>
            <Button type="button" variant="enquire" onClick={runImport}>
              Import {state.records.length} engine{state.records.length === 1 ? "" : "s"}
            </Button>
          </div>
        )}

        {state.phase === "importing" && (
          <div className="space-y-2 text-sm" aria-live="polite">
            <p className="flex items-center gap-2 font-semibold">
              <Loader2 className="size-4 animate-spin" /> {state.label}: {state.done} of {state.total}… keep this page open.
            </p>
            <div className="h-2 rounded-full bg-grey-100">
              <div className="h-2 rounded-full bg-marine transition-all" style={{ width: `${(state.done / state.total) * 100}%` }} />
            </div>
          </div>
        )}
      </div>

      {state.phase === "done" && (
        <div className={`space-y-2 rounded-xl border p-4 text-sm ${state.rowErrors.length || state.stopped ? "border-marine/40 bg-marine-100" : "border-emerald-300 bg-emerald-50"}`}>
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="size-4 text-emerald-600" />
            {state.created} new engine{state.created === 1 ? "" : "s"} added, {state.updated} updated
            {(state.photosAdded > 0 || state.photosSkipped > 0) && `, ${state.photosAdded} photo${state.photosAdded === 1 ? "" : "s"} added`}
            {state.photosSkipped > 0 && ` (${state.photosSkipped} already on the engine)`}
            {state.rowErrors.length > 0 && `, ${state.rowErrors.length} problem${state.rowErrors.length === 1 ? "" : "s"} listed below`}.
          </p>
          {state.stopped && <p className="text-red-800">{state.stopped}</p>}
          {state.rowErrors.length > 0 && (
            <ul className="max-h-72 space-y-1 overflow-y-auto">
              {state.rowErrors.slice(0, 200).map((r) => (
                <li key={`${r.row}-${r.error}`}>
                  Row {r.row}: {r.error}
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/products" className="inline-block font-semibold underline">
            Go to engines
          </Link>
        </div>
      )}
    </div>
  );
}
