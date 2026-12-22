import type { Metadata, Viewport } from 'next';
import { Bebas_Neue, Inter, JetBrains_Mono } from 'next/font/google';
import { content } from '@/data/content';
import { PortfolioProvider } from '@/components/portfolio-provider';
import { VisitorTracker } from '@/components/VisitorTracker';
import './globals.css';

const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const siteUrl = content.meta.siteUrl.replace(/\/+$/, '');

export const viewport: Viewport = {
  themeColor: '#07080A',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: content.profile.name,
  title: {
    default: content.meta.title,
    template: content.meta.titleTemplate,
  },
  description: content.meta.description,
  keywords: content.meta.keywords,
  authors: [{ name: content.profile.name, url: siteUrl }],
  creator: content.profile.name,
  publisher: content.profile.name,
  category: 'technology',
  referrer: 'origin-when-cross-origin',
  formatDetection: {
    telephone: false,
    address: false,
  },
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'profile',
    firstName: 'Afroz',
    lastName: 'Sheikh',
    url: siteUrl,
    title: content.meta.title,
    description: content.meta.description,
    siteName: content.profile.name,
    locale: content.meta.locale,
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: `${content.profile.name} — ${content.profile.role}`,
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: content.meta.title,
    description: content.meta.description,
    images: [
      {
        url: '/opengraph-image',
        alt: `${content.profile.name} — ${content.profile.role}`,
      },
    ],
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/manifest.webmanifest',
  ...(content.meta.googleSiteVerification
    ? { verification: { google: content.meta.googleSiteVerification } }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-bg font-sans text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded focus:bg-accent focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-medium focus:uppercase focus:tracking-widest focus:text-bg"
        >
          Skip to content
        </a>
        <PortfolioProvider>
          <VisitorTracker />
          {children}
        </PortfolioProvider>
      </body>
    </html>
  );
}
