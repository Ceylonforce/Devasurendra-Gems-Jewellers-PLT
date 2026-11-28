import { Card, CardContent } from "@/components/ui/card"
import { Award, BadgeCheck, CircleCheck, Gem, HandCoins, HeartHandshake, Wrench, Globe2 } from "lucide-react"

const features = [
  { icon: Award, title: "55+ Years of Trust", description: "Serving customers since 1971 with honesty, quality, and timeless craftsmanship." },
  { icon: BadgeCheck, title: "100% Authentic Jewellery", description: "Certified gold and gemstones with complete documentation for every purchase." },
  { icon: HeartHandshake, title: "Lifetime Guarantee", description: "Every jewellery item and gemstone is backed by our lifetime guarantee." },
  { icon: Wrench, title: "Free Lifetime Repairs", description: "Professional repairs at no additional cost throughout the lifetime of your purchase." },
  { icon: CircleCheck, title: "Easy Exchange & Upgrade", description: "Exchange your jewellery for equal value or upgrade whenever you are ready." },
  { icon: Gem, title: "Master Craftsmanship", description: "Handcrafted jewellery created with decades of experience and attention to detail." },
  { icon: HandCoins, title: "Complete Transparency", description: "Every purchase includes a detailed bill with complete item information." },
  { icon: Globe2, title: "Worldwide Delivery", description: "Delivering our jewellery and craftsmanship to customers around the world." },
]

export function Features() {
  return (
    <section id="why-dgj" className="relative overflow-hidden bg-zinc-950 py-24 text-white md:py-32">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_35%)]" />
      <div className="relative mx-auto max-w-6xl px-6">
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-zinc-400">Why choose DGJ</p>
          <h2 className="font-anton text-4xl uppercase tracking-tight md:text-6xl">More than jewellery. A legacy of trust.</h2>
          <p className="mt-6 text-base leading-7 text-zinc-400 md:text-lg">Since 1971, Devasurendra Gems & Jewellers has combined traditional craftsmanship, authentic gemstones, and genuine customer care to create jewellery that lasts for generations.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }, index) => (
            <Card key={title} className="group border-zinc-800 bg-zinc-900/70 text-white transition-all duration-500 hover:-translate-y-2 hover:border-zinc-500 hover:bg-zinc-800/80" style={{ animationDelay: `${index * 80}ms` }}>
              <CardContent className="flex h-full flex-col gap-8 p-6">
                <div className="flex size-12 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
                </div>
                <div className="mt-auto flex flex-col gap-3">
                  <h3 className="text-lg font-medium">{title}</h3>
                  <p className="text-sm leading-6 text-zinc-400">{description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export const Demo = () => <Features />
