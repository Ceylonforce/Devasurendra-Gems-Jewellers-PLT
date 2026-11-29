import React from "react"
import type { Metadata } from 'next'
import { Inter, Cormorant_Garamond } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500"],
  style: ["italic"],
  variable: "--font-cormorant-garamond",
});

export const metadata: Metadata = {
  title: 'DGJ',
  description: 'DGJ — rare gemstones and timeless jewellery crafted for generations.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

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
    <html lang="en">
      <head>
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
      <body className={`${inter.variable} ${cormorantGaramond.variable} font-sans antialiased`}>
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
