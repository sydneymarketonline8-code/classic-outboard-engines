"use client";

import { useActionState } from "react";
import { importCsvAction, type ImportResult } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function ImportForm() {
  const [state, action, pending] = useActionState<ImportResult, FormData>(importCsvAction, {});
  return (
    <div className="space-y-4">
      <form action={action} className="space-y-4 rounded-xl border bg-white p-6">
        <input type="file" name="file" accept=".csv,text/csv" required className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-navy file:px-3 file:py-2 file:text-white" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="publish" className="size-4 accent-[#FF6B1A]" />
          Publish imported engines immediately (otherwise they are saved as drafts)
        </label>
        <Button type="submit" variant="enquire" disabled={pending}>
          {pending ? "Importing…" : "Import CSV"}
        </Button>
      </form>
      {state.message && (
        <div className={`rounded-xl border p-4 text-sm ${state.ok ? "border-emerald-300 bg-emerald-50" : "border-marine/40 bg-marine-100"}`}>
          <p className="font-semibold">{state.message}</p>
          {state.rowErrors && state.rowErrors.length > 0 && (
            <ul className="mt-2 space-y-1">
              {state.rowErrors.map((r) => (
                <li key={r.row}>
                  Row {r.row}: {r.error}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
