import Link from "next/link";
import { isLiveSessionsEnabled } from "@/lib/live/flags";
import { readLiveBrand } from "@/lib/live/brand";
import { visibleNav } from "@/lib/site";

export function SiteNav() {
  const brand = readLiveBrand();
  const nav = visibleNav(isLiveSessionsEnabled());
  return (
    <header className="site-header sticky top-0 z-50 border-b border-white/10 backdrop-blur-xl">
      <div className="mx-auto flex w-[min(1180px,92vw)] flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
        <Link href="/live" className="site-mark font-serif text-xl uppercase tracking-[.18em] text-babylon-gold">
          {brand.name}
        </Link>
        <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-babylon-muted" aria-label="Primary navigation">
          {nav.map(({ label, href }) => (
            <Link key={href} href={href} className="nav-link hover:text-babylon-ink">
              {label}
            </Link>
          ))}
          <a href={brand.url} className="nav-link hover:text-babylon-ink">
            {brand.name} site
          </a>
        </nav>
      </div>
    </header>
  );
}
