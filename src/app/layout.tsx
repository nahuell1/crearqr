import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { Analytics } from '@vercel/analytics/next';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './globals.css';
import { SITE } from '@/utils/qr-guides';
import { isPreview } from '@/utils/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  applicationName: 'CrearQR',
  verification: { google: 'gM0O1EHQZsCMT1RGU74D4eQIcB6JH4d4MwNpBQdYzmc' },
  robots: isPreview
    ? { index: false, follow: false }
    : { index: true, follow: true, googleBot: { 'max-image-preview': 'large' } },
  icons: {
    icon: [
      { url: '/marca.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#faf8f5' },
    { media: '(prefers-color-scheme: dark)', color: '#201d1e' },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR">
      <body className={GeistSans.className}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
