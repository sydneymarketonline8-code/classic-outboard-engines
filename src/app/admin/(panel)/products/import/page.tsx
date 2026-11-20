import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { ImportForm } from "@/components/admin/import-form";
import { Button } from "@/components/ui/button";
import { CSV_TEMPLATE_HEADER } from "@/lib/csv";

export const metadata = { title: "CSV import" };

// Each import batch runs as a Server Action on this route.
export const maxDuration = 60;

export default function ImportPage() {
  return (
    <div className="max-w-3xl space-y-5">
      <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Engines
      </Link>
      <h1 className="text-2xl font-bold">Import your stock list</h1>
      <div className="space-y-3 rounded-xl border bg-white p-6 text-sm leading-relaxed">
        <p>
          Upload a CSV exported from your own stock spreadsheet. Each row becomes an engine. You will see a preview of what was found before anything is saved. Rows are matched on the URL slug (generated
          from brand, model code and year), so re-importing the same file updates engines rather than duplicating them.
        </p>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li>
            Required columns: <code>brand</code>, <code>modelCode</code>, <code>horsepower</code>, <code>stroke</code>, <code>condition</code>,{" "}
            <code>description</code>.
          </li>
          <li>New brands are created automatically, never as authorised dealers.</li>
          <li>
            An empty <code>stockStatus</code> becomes &quot;Available to order&quot;, never &quot;In stock&quot;.
          </li>
          <li>
            Friendly values work: <code>4-stroke</code>, <code>long</code>, <code>20</code>, <code>power trim</code>, <code>reconditioned</code>,{" "}
            <code>in stock</code>.
          </li>
          <li>Common headings are understood too, e.g. Make, Model, SKU, HP, Shaft, Price, Stock.</li>
          <li>Prices such as &quot;$1,234&quot; are fine. Leave price blank, or write POA, to show &quot;Enquire for price&quot;.</li>
          <li>
            Photos: put image links in an <code>images</code> column, separated by <code>|</code>, spaces or new lines. Each photo is copied
            into your <Link href="/admin/media" className="underline">media library</Link>, so nothing is hotlinked. Re-importing does not
            download the same photo twice.
          </li>
        </ul>
        <Button asChild variant="outline" size="sm">
          <a href="/admin/products/import/template" download>
            <Download /> Download CSV template
          </a>
        </Button>
        <p className="text-xs text-muted-foreground">Columns: {CSV_TEMPLATE_HEADER.join(", ")}</p>
      </div>
      <ImportForm />
    </div>
  );
}
