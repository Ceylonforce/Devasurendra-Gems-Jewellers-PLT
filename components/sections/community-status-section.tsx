'use client'

import dynamic from 'next/dynamic'
import { Gem, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react'
import type { OrbitItem, OrbitStat, OrbitTag } from '@/components/ui/builders-community-hero'

const CommunityOrbit = dynamic(() => import('@/components/ui/builders-community-hero'), {
  ssr: false,
  loading: () => (
    <div className="w-full min-h-[400px] bg-white dark:bg-[#0a0a0a]" />
  ),
})

const items: OrbitItem[] = [
  { kind: 'status', ring: 'outer', angle: 132, label: 'New collection unveiled' },
  { kind: 'card', ring: 'outer', angle: 112.6, src: '/images/zoom-emerald-necklace.jpg', alt: 'Emerald and diamond halo pendant necklace', badge: 24 },
  { kind: 'pill', ring: 'outer', angle: 90, icon: <Gem size={13} strokeWidth={2} />, label: 'Certified gemstones' },
  { kind: 'pill', ring: 'outer', angle: 67.6, icon: <Sparkles size={13} strokeWidth={2} />, label: 'Hand-finished' },
  { kind: 'avatar', ring: 'outer', angle: 50.9, src: '/images/040e36b1-d16f-474b-a712-a9979e6ab479.png', alt: 'Sculptural gold and black onyx pendant', color: '#141414' },
  { kind: 'pill', ring: 'outer', angle: 35.2, icon: <HeartHandshake size={13} strokeWidth={2} />, label: 'Trusted since 1971' },
  { kind: 'avatar', ring: 'inner', angle: 137.2, src: '/images/products/earrings-amethyst-and-zirconia-earrings.jpg', alt: 'Amethyst and zirconia halo stud earrings', color: '#141414' },
  { kind: 'pill', ring: 'inner', angle: 116.6, icon: <Sparkles size={13} strokeWidth={2} />, label: 'Made with care' },
  { kind: 'avatar', ring: 'inner', angle: 90, src: '/images/5b3bdb95-fac7-4d22-aa97-98b5d547b2db.png', alt: 'Pear-cut diamond halo solitaire ring', color: '#141414', size: 54 },
  { kind: 'card', ring: 'inner', angle: 63.3, src: '/images/zoom-sapphire-ring.jpg', alt: 'Royal blue sapphire and white gold diamond ring' },
  { kind: 'avatar', ring: 'inner', angle: 41.8, src: '/images/products/ruby-and-white-topaz-basket-weave-ring.png', alt: 'Ruby and white topaz basket-weave ring', color: '#141414', size: 54 },
]

const stats: OrbitStat[] = [
  { value: '50+', label: 'Years of trust' },
  { value: '10K+', label: 'Jewellery pieces' },
  { value: '100%', label: 'Authentic stones' },
]

const tags: OrbitTag[] = [
  { icon: <ShieldCheck strokeWidth={2} />, label: 'Certified quality' },
  { icon: <Gem strokeWidth={2} />, label: 'Explore gemstones', href: '#products' },
  { icon: <HeartHandshake strokeWidth={2} />, label: 'Personal guidance' },
]

export function CommunityStatusSection() {
  return <CommunityOrbit items={items} stats={stats} headline={<>Where every stone becomes<br className="hidden sm:block" /> part of your story</>} tags={tags} />
}
