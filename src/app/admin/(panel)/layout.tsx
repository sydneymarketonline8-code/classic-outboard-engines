import Link from "next/link";
import type { Metadata } from "next";
import { LayoutDashboard, Inbox, Package, Tags, Upload, ExternalLink, LogOut, Images } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "../actions";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, badge: true },
  { href: "/admin/products", label: "Engines", icon: Package },
  { href: "/admin/products/import", label: "CSV import", icon: Upload },
  { href: "/admin/media", label: "Media", icon: Images },
  { href: "/admin/brands", label: "Brands", icon: Tags },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const newCount = await prisma.enquiry.count({ where: { status: "NEW" } });

  return (
    <div className="min-h-dvh bg-grey-50 lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-navy text-white lg:sticky lg:top-0 lg:h-dvh">
        <div className="flex items-center justify-between px-4 py-4 lg:block">
          <Link href="/admin" aria-label="Admin home">
            <Logo inverted />
          </Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-3 lg:flex-col lg:overflow-visible lg:pb-0">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-white/85 hover:bg-navy-800 hover:text-white"
            >
              <n.icon className="size-4" />
              {n.label}
              {n.badge && newCount > 0 && (
                <span className="ml-auto rounded-full bg-marine px-2 text-xs font-semibold text-white">{newCount}</span>
              )}
            </Link>
          ))}
          <Link
            href="/"
            target="_blank"
            className="flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm text-white/70 hover:bg-navy-800 hover:text-white lg:mt-4"
          >
            <ExternalLink className="size-4" /> View site
          </Link>
        </nav>
        <div className="hidden border-t border-navy-700 px-4 py-4 text-xs text-white/70 lg:absolute lg:bottom-0 lg:block lg:w-full">
          <p className="truncate">{session?.user?.email}</p>
          <form action={logoutAction}>
            <button className="mt-2 inline-flex items-center gap-1.5 text-white/80 hover:text-white">
              <LogOut className="size-3.5" /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
    </div>
  );
}
