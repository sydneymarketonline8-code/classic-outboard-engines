import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { EnquiryListView } from "@/components/enquiry/enquiry-list-view";

export const metadata: Metadata = {
  title: "Your enquiry list",
  description: "Send one enquiry covering several engines.",
  robots: { index: false, follow: true },
};

export default function EnquiryListPage() {
  return (
    <div className="container-site py-8">
      <Breadcrumbs items={[{ name: "Enquiry list", path: "/enquiry-list" }]} />
      <header className="mb-8 mt-4 max-w-2xl">
        <h1 className="text-3xl font-extrabold">Your enquiry list</h1>
        <p className="mt-2 text-muted-foreground">
          Ask about several engines in one go. This is not a cart: nothing is reserved, no prices are totalled and no payment is taken. We
          reply with a written quote for each engine.
        </p>
      </header>
      <EnquiryListView />
    </div>
  );
}
