"use client";

import { useEffect, useState } from "react";
import { ListPlus, Check, MessageSquare, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useEnquiryList, type ListItem } from "@/lib/enquiry-list";
import { EnquiryForm, type EnquiryEngine } from "./enquiry-form";
import { siteConfig, whatsappUrl, absoluteUrl } from "@/lib/site-config";
import { engineName } from "@/lib/utils";

/**
 * Main "Enquire about this engine" CTA, the mobile sticky bar and the enquiry sheet
 * (side sheet on desktop, full-screen on mobile).
 */
export function ProductEnquiry({ engine, listItem, priceLabel }: { engine: EnquiryEngine; listItem: ListItem; priceLabel: string }) {
  const [open, setOpen] = useState(false);
  const list = useEnquiryList();

  // Cards link to `#enquire` so the form opens straight away.
  useEffect(() => {
    if (window.location.hash === "#enquire") setOpen(true);
  }, []);
  const inList = list.has(engine.id);

  return (
    <>
      <div className="space-y-2.5">
        <button type="button" className="btn-enquire w-full py-4 text-base" onClick={() => setOpen(true)}>
          <MessageSquare className="size-5" /> Enquire about this engine
        </button>
        <button
          type="button"
          onClick={() => {
            if (inList) {
              list.remove(engine.id);
              toast("Removed from your enquiry list");
            } else if (list.add(listItem)) {
              toast.success("Added to your enquiry list", { action: { label: "View list", onClick: () => (window.location.href = "/enquiry-list") } });
            } else {
              toast.error("Your enquiry list is full (10 engines).");
            }
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-navy px-4 py-3 text-sm font-semibold text-navy hover:bg-navy hover:text-white"
        >
          {inList ? <Check className="size-4" /> : <ListPlus className="size-4" />}
          {inList ? "In your enquiry list" : "Add to enquiry list"}
        </button>
        <a
          href={whatsappUrl(`Hi, I'm interested in the ${engineName(engine.brand, engine.title)} (${absoluteUrl(listItem.path)}). Is it available?`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-navy hover:underline"
        >
          <MessageCircle className="size-4 text-[#25D366]" /> Ask about it on WhatsApp
        </a>
        <p className="text-center text-xs text-muted-foreground">Free, no-obligation written quote. No payment online.</p>
      </div>

      {/* Mobile sticky enquiry bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(11,31,51,0.08)] backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {engineName(engine.brand, engine.title)}
            </p>
            <p className="text-xs text-muted-foreground">{priceLabel}</p>
          </div>
          <button type="button" className="btn-enquire shrink-0" onClick={() => setOpen(true)}>
            Enquire
          </button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="h-dvh w-full max-w-none gap-0 overflow-y-auto p-0 sm:max-w-lg">
          <SheetHeader className="sticky top-0 z-10 border-b bg-white px-5 py-4">
            <SheetTitle className="text-lg">Enquire about this engine</SheetTitle>
            <SheetDescription>We reply {siteConfig.enquiry.responseTime} with a written quote.</SheetDescription>
          </SheetHeader>
          <div className="px-5 py-5">
            <EnquiryForm engines={[engine]} mode="engine" compact onSuccess={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
