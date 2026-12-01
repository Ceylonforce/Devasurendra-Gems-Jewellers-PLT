import type { Metadata } from 'next'
import Link from 'next/link'
import FlowArt, { FlowSection } from '@/components/ui/story-scroll'
import { MenuToggleIcon } from '@/components/ui/menu-toggle-icon'

export const metadata: Metadata = {
  title: 'Our Story',
  description:
    'Since 1971, Devasurendra Gems & Jewellers in Galle Fort has paired traditional Sri Lankan craftsmanship with authentic gemstones.',
  alternates: {
    canonical: '/our-story',
  },
}

const detailClass = 'text-[clamp(.9rem,1.25vw,1.05rem)] leading-relaxed opacity-75'
const heroTitleClass = 'font-anton text-[clamp(3.25rem,min(11vw,12vh),10.5rem)] uppercase leading-[.86] tracking-tight'
const leadTextClass = 'max-w-[52ch] text-[clamp(1rem,2vw,1.75rem)] leading-relaxed'

export default function OurStoryPage() {
  return (
    <div className="bg-[#101010] text-white">
      <Link
        href="/"
        aria-label="DGJ Home"
        className="fixed left-6 top-6 z-50 flex items-center rounded-full border border-border bg-background px-3.5 py-2 shadow-sm transition hover:scale-105"
      >
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-N1Vl4bB8ckUFcUyFW9t68vL4fvcL40.png"
          alt="DGJ crown emblem"
          className="h-7 w-auto object-contain"
        />
      </Link>
      <Link
        href="/#hero"
        aria-label="Close Our Story and return home"
        className="group fixed right-6 top-6 z-50 grid size-14 place-items-center rounded-full border border-white/30 bg-black/40 text-white shadow-lg shadow-black/20 backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:border-white hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        <MenuToggleIcon
          open
          className="size-8 transition-transform duration-500 group-hover:rotate-0"
          duration={500}
          aria-hidden="true"
        />
        <span className="sr-only">Close Our Story</span>
      </Link>
      <FlowArt>
        <FlowSection ariaLabel="Who we are" style={{ background: '#e8e4dc', color: '#111' }}>
          <p className="text-xs font-bold uppercase tracking-[.2em]">01 — Who we are</p>
          <div className="border-y border-black/30 py-5 md:py-[2vw]"><h1 className={heroTitleClass}>Crafted<br />With<br />Purpose</h1></div>
          <p className={`mt-auto ${leadTextClass}`}>Since 1971, Devasurendra Gems &amp; Jewellers has paired traditional craftsmanship with authentic gemstones and genuine care to create jewellery that lasts for generations.</p>
        </FlowSection>

        <FlowSection ariaLabel="Our mission" style={{ background: '#111', color: '#fff' }}>
          <p className="text-xs font-bold uppercase tracking-[.2em]">02 — Our mission</p>
          <div className="border-y border-white/30 py-5 md:py-[2vw]"><h2 className={heroTitleClass}>Rare<br />By<br />Nature</h2></div>
          <p className={leadTextClass}>We source remarkable stones, honour the hands that shape them, and make every DGJ experience personal, transparent, and enduring.</p>
          <div className="grid gap-6 border-t border-white/30 pt-6 md:grid-cols-3 md:gap-8"><div><p className="mb-2 text-sm font-bold uppercase tracking-wider">Authenticity</p><p className={detailClass}>Every gemstone is selected for its character, quality, and provenance.</p></div><div><p className="mb-2 text-sm font-bold uppercase tracking-wider">Craft</p><p className={detailClass}>Master artisans bring precision and patience to every setting.</p></div><div><p className="mb-2 text-sm font-bold uppercase tracking-wider">Trust</p><p className={detailClass}>Clear guidance and honest service, before and after every purchase.</p></div></div>
        </FlowSection>

        <FlowSection ariaLabel="How we work" style={{ background: '#c9a66b', color: '#111' }}>
          <p className="text-xs font-bold uppercase tracking-[.2em]">03 — How we work</p>
          <div className="border-y border-black/30 py-5 md:py-[2vw]"><h2 className={heroTitleClass}>From<br />Stone<br />To Story</h2></div>
          <div className="grid gap-6 border-b border-black/30 pb-6 md:grid-cols-3 md:gap-8"><div><p className="mb-2 text-sm font-bold uppercase tracking-wider">01 — Discover</p><p className={detailClass}>We listen to your occasion, your style, and the meaning you want to carry.</p></div><div><p className="mb-2 text-sm font-bold uppercase tracking-wider">02 — Design</p><p className={detailClass}>Our specialists guide you toward a piece that feels unmistakably yours.</p></div><div><p className="mb-2 text-sm font-bold uppercase tracking-wider">03 — Deliver</p><p className={detailClass}>Carefully finished, beautifully presented, and made to be treasured.</p></div></div>
        </FlowSection>

        <FlowSection ariaLabel="Our vision" style={{ background: '#f6f4ef', color: '#111' }}>
          <p className="text-xs font-bold uppercase tracking-[.2em]">04 — Our vision</p>
          <div className="border-y border-black/30 py-5 md:py-[2vw]"><h2 className={heroTitleClass}>Made<br />To<br />Endure</h2></div>
          <p className={leadTextClass}>The finest jewellery is never only about today. It becomes part of a family story, passed from one generation to the next.</p>
          <div className="grid gap-6 border-t border-black/30 pt-6 md:grid-cols-3 md:gap-8"><div><p className="mb-2 font-anton text-4xl">1971</p><p className={detailClass}>Our story begins with a commitment to quality.</p></div><div><p className="mb-2 font-anton text-4xl">50+</p><p className={detailClass}>Years of expertise across gems and fine jewellery.</p></div><div><p className="mb-2 font-anton text-4xl">100%</p><p className={detailClass}>A personal, honest approach to every client.</p></div></div>
        </FlowSection>

        <FlowSection ariaLabel="Visit DGJ" style={{ background: '#111', color: '#fff' }}>
          <p className="text-xs font-bold uppercase tracking-[.2em]">05 — Begin your story</p>
          <div className="border-y border-white/30 py-5 md:py-[2vw]"><h2 className={heroTitleClass}>Find<br />Your<br />Forever</h2></div>
          <p className={`mt-auto ${leadTextClass}`}>Visit DGJ and let us help you choose a piece with meaning, made to become part of your story.</p>
          <Link href="/#reserve" className="w-fit rounded-full border border-white/40 px-6 py-3 text-sm uppercase tracking-[.16em] transition hover:bg-white hover:text-black">Contact DGJ</Link>
        </FlowSection>
      </FlowArt>
    </div>
  )
}
