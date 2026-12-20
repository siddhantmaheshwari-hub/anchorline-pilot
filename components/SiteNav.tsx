"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/karthik", "Investment head"], ["/family", "Family"], ["/owner", "Owner"]] as const;

/** The mark is the anchor line itself: a bar held by its limit tick, as drawn throughout the site. */
const Mark = () => (
  <svg aria-hidden viewBox="0 0 28 28" className="h-7 w-7 shrink-0">
    <rect width="28" height="28" rx="7" fill="rgb(255 255 255 / 0.08)" />
    <rect x="6" y="13" width="12" height="3" rx="1.5" fill="#5fc0e4" />
    <rect x="20" y="8" width="2" height="13" rx="1" fill="#fff" />
  </svg>
);

export function SiteNav() {
  const path = usePathname();
  return (
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-3 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 text-[17px] font-semibold tracking-tight"><Mark />Anchorline Capital</Link>
        <p className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/85">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#f2c46d]" />Paper trading pilot · prices real, money not
        </p>
      </div>
      <nav aria-label="Views" className="-mx-1 flex gap-1">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
            className={`flex min-h-10 items-center rounded-full px-3.5 text-sm transition-colors ${path === href ? "bg-white/12 font-semibold text-white" : "text-white/75 hover:bg-white/6 hover:text-white"}`}>{label}</Link>
        ))}
      </nav>
    </div>
  );
}
