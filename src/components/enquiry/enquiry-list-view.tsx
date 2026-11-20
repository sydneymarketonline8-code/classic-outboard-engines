"use client";

import Link from "next/link";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { useEnquiryList } from "@/lib/enquiry-list";
import { formatHp } from "@/lib/format";
import { EnquiryForm } from "./enquiry-form";
import { EnginePlaceholder } from "@/components/catalogue/engine-placeholder";

export function EnquiryListView() {
  const list = useEnquiryList();

  if (list.items.length === 0) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center">
        <h2 className="text-lg font-bold">Your enquiry list is empty</h2>
        <p className="mt-2 text-sm text-muted-foreground">Use &quot;Add to enquiry list&quot; on any engine page to build a list.</p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/outboards" className="rounded-md border border-navy px-4 py-2.5 text-sm font-semibold">
            Browse engines
          </Link>
          <Link href="/contact" className="btn-enquire">
            General enquiry
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <section aria-label="Engines in your list">
        <ul className="divide-y rounded-xl border bg-white">
          {list.items.map((i) => (
            <li key={i.id} className="flex items-center gap-4 p-4">
              <Link href={i.path} className="photo-frame relative size-20 shrink-0 overflow-hidden rounded-lg">
                {i.image ? <Image src={i.image} alt="" fill sizes="80px" className="object-contain p-1" /> : <EnginePlaceholder label="" />}
              </Link>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{i.brand}</p>
                <Link href={i.path} className="block truncate font-semibold hover:underline">
                  {i.title}
                </Link>
                <p className="text-sm text-muted-foreground">{formatHp(i.hp)}</p>
              </div>
              <button type="button" onClick={() => list.remove(i.id)} className="rounded-md p-2 text-muted-foreground hover:bg-grey-50 hover:text-destructive" aria-label={`Remove ${i.title}`}>
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={list.clear} className="mt-3 text-sm text-muted-foreground underline">
          Clear list
        </button>
      </section>
      <section aria-label="Send your enquiry" className="rounded-xl border bg-white p-5 sm:p-6">
        <h2 className="mb-4 text-xl font-bold">Send one enquiry for all {list.items.length}</h2>
        <EnquiryForm
          mode="list"
          engines={list.items.map((i) => ({ id: i.id, title: i.title, brand: i.brand, hp: i.hp }))}
          onRemoveEngine={list.remove}
        />
      </section>
    </div>
  );
}
