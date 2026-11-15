import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-site max-w-xl py-24 text-center">
      <p className="font-heading text-6xl font-extrabold text-marine">404</p>
      <h1 className="mt-4 text-2xl font-bold">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-muted-foreground">The engine may have sold or the link may be out of date.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/outboards" className="rounded-md border border-navy px-4 py-2.5 text-sm font-semibold">Browse engines</Link>
        <Link href="/contact" className="btn-enquire">Ask us</Link>
      </div>
    </div>
  );
}
