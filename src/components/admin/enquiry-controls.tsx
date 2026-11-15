"use client";

import { useActionState, useTransition } from "react";
import { toast } from "sonner";
import type { EnquiryStatus } from "@prisma/client";
import { ENQUIRY_STATUS_LABELS, ENQUIRY_STATUS_VALUES } from "@/lib/labels";
import {
  deleteEnquiryAction,
  saveEnquiryNotesAction,
  updateEnquiryStatusAction,
  type FormState,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function EnquiryStatusSelect({ id, status }: { id: string; status: EnquiryStatus }) {
  const [pending, start] = useTransition();
  return (
    <div className="grid grid-cols-2 gap-2">
      {ENQUIRY_STATUS_VALUES.map((s) => (
        <Button
          key={s}
          type="button"
          size="sm"
          variant={s === status ? "default" : "outline"}
          disabled={pending}
          onClick={() =>
            start(async () => {
              await updateEnquiryStatusAction(id, s);
              toast.success(`Marked as ${ENQUIRY_STATUS_LABELS[s]}`);
            })
          }
        >
          {ENQUIRY_STATUS_LABELS[s]}
        </Button>
      ))}
    </div>
  );
}

export function EnquiryNotesForm({ id, notes }: { id: string; notes: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, fd) => {
    const r = await saveEnquiryNotesAction(prev, fd);
    if (r.ok) toast.success("Notes saved");
    return r;
  }, {});
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <Textarea name="ownerNotes" defaultValue={notes} rows={5} placeholder="Only visible to you. E.g. quoted 12 Mar, waiting on finance." />
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Saving…" : "Save notes"}
        </Button>
        {state.message && !state.ok && <span className="text-sm text-destructive">{state.message}</span>}
      </div>
    </form>
  );
}

export function DeleteEnquiryButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="text-destructive"
      disabled={pending}
      onClick={() => {
        if (confirm("Delete this enquiry permanently? Use the Spam status instead if you only want to hide it.")) {
          start(() => deleteEnquiryAction(id));
        }
      }}
    >
      Delete enquiry permanently
    </Button>
  );
}
