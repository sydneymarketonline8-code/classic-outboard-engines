import Link from "next/link";
import Image from "next/image";
import type { ProductCard as ProductCardData } from "@/lib/products";
import { productPath } from "@/lib/products";
import { CONDITION_LABELS, SHAFT_LABELS, STROKE_LABELS } from "@/lib/labels";
import { formatHp, formatPrice } from "@/lib/format";
import { StockBadge } from "./stock-badge";
import { EnginePlaceholder } from "./engine-placeholder";
import { CardEnquireButton } from "./card-enquire-button";

export function ProductCard({ p, priority = false }: { p: ProductCardData; priority?: boolean }) {
  const href = productPath(p);
  const img = p.images[0];
  const price = formatPrice(p.price);
  const prev = p.previousPrice != null && p.price != null && p.previousPrice > p.price ? formatPrice(p.previousPrice) : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link href={href} className="photo-frame relative block aspect-[4/3]" tabIndex={-1} aria-hidden="true">
        {img ? (
          <Image
            src={img.url}
            alt={img.alt || `${p.brand.name} ${p.title}`}
            fill
            sizes="(min-width:1280px) 300px, (min-width:768px) 33vw, (min-width:640px) 50vw, 100vw"
            className="object-contain p-3 transition duration-300 group-hover:scale-[1.04]"
            priority={priority}
          />
        ) : (
          <EnginePlaceholder />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold shadow-sm">
          {CONDITION_LABELS[p.condition]}
        </span>
        {p.isSample && (
          <span className="absolute right-3 top-3 rounded bg-marine px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Sample</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{p.brand.name}</p>
          <h3 className="mt-0.5 font-heading text-lg font-bold leading-snug">
            <Link href={href} className="hover:underline">
              {p.title}
            </Link>
          </h3>
          <p className="text-xs text-muted-foreground">{p.modelCode}</p>
        </div>
        <ul className="flex flex-wrap gap-1.5 text-xs">
          <li className="rounded bg-navy px-2 py-1 font-bold text-white">{formatHp(p.horsepower)}</li>
          <li className="rounded bg-grey-100 px-2 py-1 font-medium">{STROKE_LABELS[p.stroke]}</li>
          {p.shaftLength && <li className="rounded bg-grey-100 px-2 py-1 font-medium">{SHAFT_LABELS[p.shaftLength]}</li>}
          {p.year && <li className="rounded bg-grey-100 px-2 py-1 font-medium">{p.year}</li>}
          {p.hours != null && p.condition !== "NEW" && <li className="rounded bg-grey-100 px-2 py-1 font-medium">{p.hours} hrs</li>}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            {price ? (
              <p className="font-heading text-xl font-extrabold">
                {price}
                {prev && <span className="ml-2 text-sm font-medium text-muted-foreground line-through">{prev}</span>}
              </p>
            ) : (
              <p className="font-heading text-base font-bold text-navy">Enquire for price</p>
            )}
            <StockBadge status={p.stockStatus} leadTime={p.leadTime} className="mt-1" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link href={href} className="inline-flex items-center justify-center rounded-md border border-navy px-3 py-2.5 text-sm font-semibold hover:bg-navy hover:text-white">
            View details
          </Link>
          <CardEnquireButton href={`${href}#enquire`} />
        </div>
      </div>
    </article>
  );
}
