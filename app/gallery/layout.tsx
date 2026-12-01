import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Gallery',
  description:
    'Browse the fine jewellery and rare gemstone showcase by Devasurendra Gems & Jewellers, Galle Fort, Sri Lanka.',
  alternates: {
    canonical: '/gallery',
  },
}

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return children
}
