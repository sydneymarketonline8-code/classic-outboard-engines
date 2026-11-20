"use client";

import Link from "next/link";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-site max-w-xl py-24 text-center">
      <h1 className="text-2xl font-bold">Sorry, something went wrong</h1>
      <p className="mt-2 text-muted-foreground">Please try again. If you were sending an enquiry, you can also call or email us.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button type="button" onClick={reset} className="rounded-md border border-navy px-4 py-2.5 text-sm font-semibold">
          Try again
        </button>
        <Link href="/contact" className="btn-enquire">
          Contact us
        </Link>
      </div>
    </div>
  );
}
