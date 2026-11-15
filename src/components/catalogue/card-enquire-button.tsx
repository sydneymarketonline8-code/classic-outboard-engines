import Link from "next/link";

/** Card "Enquire" CTA. Opens the product page with the enquiry sheet already open. */
export function CardEnquireButton({ href }: { href: string }) {
  return (
    <Link href={href} className="btn-enquire px-3 py-2.5">
      Enquire
    </Link>
  );
}
