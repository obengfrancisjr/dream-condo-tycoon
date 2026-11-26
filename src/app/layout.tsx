/** Dream Condo Tycoon - Root Layout */

import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Dream Condo Tycoon',
  description: 'Gestisci il tuo condominio da sogno - Tycoon stile Kairosoft per mobile',
  keywords: ['tycoon', 'simulation', 'building', 'management', 'kairosoft', 'dream house days', 'mobile game'],
  authors: [{ name: 'Francis' }],
  creator: 'Francis',
  publisher: 'Francis',
  robots: 'index, follow',
  openGraph: {
    title: 'Dream Condo Tycoon',
    description: 'Gestisci il tuo condominio da sogno - Tycoon stile Kairosoft',
    type: 'website',
    locale: 'it_IT',
    siteName: 'Dream Condo Tycoon',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dream Condo Tycoon',
    description: 'Gestisci il tuo condominio da sogno',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  themeColor: '#1e293b',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Dream Condo Tycoon',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: '#1e293b',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@400;500;600;700&display=swap" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@400;500;600;700&display=swap" media="print" onLoad="this.media='all'" />
      </head>
      <body className="h-full m-0 bg-slate-950 text-white antialiased select-none">
        {children}
      </body>
    </html>
  );
}