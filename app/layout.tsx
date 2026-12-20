import type { Metadata } from "next";
import { Cinzel, IBM_Plex_Mono, Source_Sans_3 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { headers } from "next/headers";
import "./globals.css";
import { OverlayShell } from "@/components/OverlayShell";
import { SiteNav } from "@/components/SiteNav";
import { brandCssVars, readLiveBrand } from "@/lib/live/brand";
import { isEmbedPath, isLiveOverlayPath } from "@/lib/live/overlay-path";

const display = Cinzel({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
  display: "swap",
  variable: "--font-display",
});

const overlay = Cinzel({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
  display: "swap",
  variable: "--font-overlay",
});

const body = Source_Sans_3({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  display: "swap",
  variable: "--font-body",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  display: "swap",
  variable: "--font-mono",
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const brand = readLiveBrand();
  return {
    metadataBase: new URL(brand.url),
    applicationName: `${brand.name} Live`,
    title: {
      default: `${brand.name} Live`,
      template: `%s | ${brand.name} Live`,
    },
    description: `Daily live sessions with ${brand.name}: player, Discord chat, archive, and lesson sheets.`,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const brand = readLiveBrand();
  const headerList = await headers();
  const pathname = headerList.get("x-live-pathname") || "";
  const overlayPath = isLiveOverlayPath(pathname);
  const embedPath = isEmbedPath(pathname);
  const vars = brandCssVars(brand);
  const fonts = `${display.variable} ${overlay.variable} ${body.variable} ${mono.variable}`;

  if (overlayPath) {
    return (
      <html lang="en" className={`${fonts} overlay-root`} style={vars}>
        <body className="overlay-body m-0 bg-transparent antialiased">
          <OverlayShell>{children}</OverlayShell>
          <Analytics />
        </body>
      </html>
    );
  }

  if (embedPath) {
    return (
      <html lang="en" className={`${fonts} embed-root`} style={vars}>
        <body className="embed-body min-h-screen bg-babylon-bg font-sans text-babylon-ink antialiased">
          {children}
          <Analytics />
        </body>
      </html>
    );
  }

  return (
    <html lang="en" className={fonts} style={vars}>
      <body className="min-h-screen bg-babylon-bg font-sans text-babylon-ink antialiased">
        <SiteNav />
        {children}
        <footer className="mt-16 pb-8">
          <div className="mx-auto w-[min(1180px,92vw)] pt-6 text-sm text-babylon-muted">
            <p>
              <a href={brand.url} className="underline outline-offset-2">
                {brand.name}
              </a>
            </p>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
