"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { deleteProductAction, togglePublishAction } from "@/app/admin/actions";

export function PublishToggle({ id, published }: { id: string; published: boolean }) {
  const [pending, start] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(published);
  return (
    <Switch
      checked={optimistic}
      disabled={pending}
      aria-label={optimistic ? "Unpublish" : "Publish"}
      onCheckedChange={(v) =>
        start(async () => {
          setOptimistic(v);
          await togglePublishAction(id, v);
          toast.success(v ? "Published" : "Unpublished");
        })
      }
    />
  );
}

export function DeleteProductButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      className="text-destructive"
      disabled={pending}
      onClick={() => {
        if (confirm("Delete this engine permanently? Past enquiries keep their details but lose the link to it.")) {
          start(() => deleteProductAction(id));
        }
      }}
    >
      Delete engine
    </Button>
  );
}
