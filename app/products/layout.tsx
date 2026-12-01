import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Collection',
  description:
    'Explore handcrafted rings, necklaces, earrings, bracelets, and certified Ceylon gemstones from Devasurendra Gems & Jewellers in Galle Fort.',
  alternates: {
    canonical: '/products',
  },
}

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return children
}
