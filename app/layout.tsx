import React from "react"
import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: '--font-cormorant',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

const SITE_URL = 'https://www.devasurendrajewellers.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Devasurendra Gems & Jewellers | Fine Jewellery & Ceylon Sapphires in Galle Fort',
    template: '%s | Devasurendra Gems & Jewellers',
  },
  description:
    'Trusted family jewellers in Galle Fort, Sri Lanka since 1971. Discover certified Ceylon sapphires, natural gemstones, and handcrafted gold, diamond, and bespoke fine jewellery.',
  keywords: [
    'Devasurendra Gems and Jewellers',
    'DGJ Galle Fort',
    'Galle Fort jewellers',
    'Ceylon sapphires Sri Lanka',
    'fine jewellery Sri Lanka',
    'custom engagement rings Galle',
    'natural gemstones Sri Lanka',
    'Lighthouse Street Galle Fort',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Devasurendra Gems & Jewellers',
    title: 'Devasurendra Gems & Jewellers | Fine Jewellery & Ceylon Sapphires',
    description:
      'Trusted family jewellers in Galle Fort, Sri Lanka since 1971. Certified Ceylon sapphires and handcrafted fine jewellery.',
    images: [
      {
        url: '/images/hero-poster.jpg',
        width: 1920,
        height: 1080,
        alt: 'Devasurendra Gems & Jewellers — Galle Fort, Sri Lanka',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Devasurendra Gems & Jewellers | Galle Fort, Sri Lanka',
    description:
      'Trusted family jewellers in Galle Fort since 1971. Certified Ceylon sapphires and handcrafted fine jewellery.',
    images: ['/images/hero-poster.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        sizes: '32x32',
        type: 'image/png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        sizes: '32x32',
        type: 'image/png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-icon.png',
  },
}

const jewelryStoreSchema = {
  '@context': 'https://schema.org',
  '@type': 'JewelryStore',
  name: 'Devasurendra Gems & Jewellers (Pvt) Ltd',
  alternateName: 'DGJ',
  url: SITE_URL,
  image: `${SITE_URL}/images/hero-poster.jpg`,
  logo: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-N1Vl4bB8ckUFcUyFW9t68vL4fvcL40.png',
  description:
    'Family-run fine jewellers in Galle Fort, Sri Lanka since 1971, specialising in certified Ceylon sapphires, natural gemstones, and handcrafted bespoke jewellery.',
  foundingDate: '1971',
  telephone: ['+94767686389', '+94912230808'],
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'No 40 Lighthouse Street, Galle Fort',
    addressLocality: 'Galle',
    postalCode: '80000',
    addressCountry: 'LK',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 6.0270235,
    longitude: 80.216482,
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '10:00',
      closes: '20:00',
    },
  ],
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '5.0',
    reviewCount: '449',
  },
  sameAs: [
    'https://www.tiktok.com/@devasurendra.jewe?_r=1&_t=ZS-9BohcHRWxlt',
  ],
};

import { CurrencyProvider } from "@/lib/currency-context"
import { CartProvider } from "@/lib/cart-context"
import { CartDrawer } from "@/components/cart/cart-drawer"
import { CartAlertProvider } from "@/components/gem-cart-alert"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/images/dgj-logo-preloader.webp" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jewelryStoreSchema),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');document.documentElement.classList.toggle('dark',t!=='light');}catch(e){}})();`,
          }}
        />
        {/* Suppress third-party browser extension errors (e.g. MetaMask inpage.js) from triggering the Next.js dev overlay */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window === 'undefined') return;
                function isExtensionError(event) {
                  try {
                    var msg = (event && event.message) || (event && event.reason && (event.reason.message || event.reason)) || '';
                    var filename = (event && event.filename) || '';
                    var stack = (event && event.error && event.error.stack) || (event && event.reason && event.reason.stack) || '';
                    var str = (String(msg) + ' ' + String(filename) + ' ' + String(stack)).toLowerCase();
                    return str.indexOf('metamask') !== -1 || str.indexOf('chrome-extension://') !== -1 || str.indexOf('moz-extension://') !== -1 || str.indexOf('inpage.js') !== -1;
                  } catch(e) {
                    return false;
                  }
                }
                window.addEventListener('error', function(e) {
                  if (isExtensionError(e)) {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                  }
                }, true);
                window.addEventListener('unhandledrejection', function(e) {
                  if (isExtensionError(e)) {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                  }
                }, true);
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.variable} ${cormorant.variable} font-sans antialiased`}>
        <CurrencyProvider>
          <CartProvider>
            <CartAlertProvider checkoutHref="/products">
              {children}
              <CartDrawer />
            </CartAlertProvider>
          </CartProvider>
        </CurrencyProvider>
        <Analytics />
      </body>
    </html>
  )
}
