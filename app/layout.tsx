import type { Metadata } from 'next';
import { Cinzel, IBM_Plex_Mono, Source_Sans_3, Source_Serif_4 } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { headers } from 'next/headers';
import Link from 'next/link';
import './globals.css';
import { brandCssVars, readBrand } from 'eveq/brand';
import { isLiveOverlayPath } from 'eveq/server';
import { visibleNav } from '@/lib/nav';
import { isLiveSessionsEnabled } from 'eveq/server';

const sans = Source_Sans_3({
  subsets: ['latin', 'latin-ext'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-body',
});

const serif = Source_Serif_4({
  subsets: ['latin', 'latin-ext'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-serif-fallback',
});

const cinzel = Cinzel({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '700'],
  display: 'swap',
  variable: '--font-cinzel',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: '400',
  display: 'swap',
  variable: '--font-mono',
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const brand = readBrand();
  return {
    metadataBase: new URL(brand.url),
    applicationName: 'eveq',
    title: {
      default: brand.title || 'eveq',
      template: `%s | ${brand.name}`,
    },
    description: brand.description,
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'dark',
} as const;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const brand = readBrand();
  const headerList = await headers();
  const pathname = headerList.get('x-pathname') || headerList.get('next-url') || '';
  const overlay = isLiveOverlayPath(pathname);
  const embed = pathname.startsWith('/embed');
  const displayVar = brand.theme.displayFont === 'cinzel' ? cinzel.variable : serif.variable;
  const vars = {
    ...brandCssVars(brand.theme),
    '--font-display': brand.theme.displayFont === 'cinzel' ? 'var(--font-cinzel)' : 'var(--font-serif-fallback)',
    '--font-overlay': brand.theme.displayFont === 'cinzel' ? 'var(--font-cinzel)' : 'var(--font-serif-fallback)',
  } as React.CSSProperties;

  if (overlay) {
    return (
      <html lang="en" className={`${cinzel.variable} ${serif.variable}`} style={vars}>
        <body className="overlay-body m-0 bg-transparent text-eveq-accent antialiased" style={{ background: 'transparent' }}>
          {children}
          <Analytics />
        </body>
      </html>
    );
  }

  if (embed) {
    return (
      <html lang="en" className={`${sans.variable} ${displayVar} ${mono.variable} ${cinzel.variable}`} style={vars}>
        <body className="embed-body min-h-screen bg-eveq-bg font-sans text-eveq-ink antialiased">
          {children}
          <Analytics />
        </body>
      </html>
    );
  }

  const nav = visibleNav(isLiveSessionsEnabled());

  return (
    <html lang="en" className={`${sans.variable} ${displayVar} ${mono.variable} ${cinzel.variable}`} style={vars}>
      <body className="min-h-screen bg-eveq-bg font-sans text-eveq-ink antialiased">
        <header className="border-b border-white/10">
          <div className="mx-auto flex w-[min(1180px,92vw)] items-center justify-between py-4">
            <Link href="/" className="font-serif text-xl tracking-[-.04em]">
              {brand.name}
            </Link>
            <nav className="flex gap-4 text-sm text-eveq-muted">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="hover:text-eveq-ink">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        {children}
        <footer className="mt-16 pb-8">
          <div className="mx-auto w-[min(1000px,92vw)] text-sm text-eveq-muted">
            <p>
              eveq live sessions
              {brand.url ? (
                <>
                  {' · '}
                  <a href={brand.url} className="underline outline-offset-2">
                    {brand.name}
                  </a>
                </>
              ) : null}
            </p>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
