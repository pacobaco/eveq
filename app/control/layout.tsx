import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'Control',
  robots: { index: false, follow: false },
  manifest: '/control.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'eveq Control',
    statusBarStyle: 'black-translucent',
  },
  other: {
    'apple-mobile-web-app-capable': 'yes',
  },
  icons: {
    apple: '/icons/apple-touch-icon.png',
    icon: [
      { url: '/icons/eveq-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/eveq-512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0b0d12',
};

export default function ControlLayout({ children }: { children: React.ReactNode }) {
  return children;
}
