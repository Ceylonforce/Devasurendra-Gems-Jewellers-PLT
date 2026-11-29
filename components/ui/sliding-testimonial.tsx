"use client"

import { useEffect, useState } from "react"

type TestimonialItem = {
  name: string
  profession: string
  description: string
  avatar: string
}

const fallbackTestimonials: TestimonialItem[] = [
  { name: "Anjali Perera", profession: "Verified customer", description: "The craftsmanship and attention to detail were exceptional. My engagement ring is even more beautiful than I imagined.", avatar: "/images/4312e1bb-e030-4528-b6df-8a6ea69fe384.png" },
  { name: "Rohan Fernando", profession: "Gemstone collector", description: "DGJ made choosing the perfect gemstone feel effortless. Their guidance, transparency, and service are unmatched.", avatar: "/images/b2401fa5-4eac-465f-b1f9-014aadc182ee.png" },
  { name: "Maya de Silva", profession: "Verified customer", description: "A trusted jeweller for our family across generations. Every piece feels timeless, personal, and beautifully made.", avatar: "/images/dd1b32a8-3722-4ea2-8808-10d53532809d.png" },
  { name: "Nimal Jayasinghe", profession: "Collector", description: "The DGJ team helped us find a rare stone that became the centrepiece of our collection.", avatar: "/images/61af06cc-84d0-4031-a0ed-76fc43b1c1e1.png" },
  { name: "Ishara Silva", profession: "Verified customer", description: "Every detail, from the consultation to the final presentation, felt thoughtful and truly personal.", avatar: "/images/249083d2-c49c-4c06-a125-376284d90c42.png" },
  { name: "Kavindu Perera", profession: "DGJ client", description: "A beautiful piece, honest advice, and service we can trust. DGJ is now our family jeweller.", avatar: "/images/7638f650-8586-4403-8c13-141921a04f9d.png" },
]

export default function FUITestimonialWithSlide() {
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(fallbackTestimonials)

  useEffect(() => {
    let active = true
    async function loadReviews() {
      try {
        const res = await fetch("/api/reviews")
        if (!res.ok) return
        const data = await res.json()
        if (active && Array.isArray(data.reviews) && data.reviews.length > 0) {
          setTestimonials(data.reviews)
        }
      } catch {
        // Keep fallback testimonials on network errors
      }
    }
    loadReviews()
    return () => {
      active = false
    }
  }, [])

  const duplicatedTestimonials = [...testimonials, ...testimonials]

  return (
    <section id="about" className="overflow-hidden border-y border-foreground/15 bg-background text-foreground">
      <div className="w-full px-4 py-20 sm:px-6 sm:py-24 md:px-12 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
            <p className="mb-4 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">The DGJ experience</p>
            <h2 className="font-anton text-[clamp(2.5rem,8vw,5.5rem)] uppercase leading-[0.92] tracking-tight">What our clients say.</h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-foreground/60 sm:text-base md:text-lg">Authentic stories from customers who trust DGJ with their most meaningful pieces.</p>
          </div>
          <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
            <div className="flex w-max gap-5 animate-x-slider motion-reduce:animate-none">
              {duplicatedTestimonials.map((testimonial, index) => (
                <article key={`${testimonial.name}-${index}`} className="flex w-[min(520px,calc(100vw-2rem))] shrink-0 flex-col rounded-2xl border border-foreground/15 bg-foreground/[0.03] shadow-sm transition-transform duration-500 hover:-translate-y-2 hover:bg-foreground/[0.06] sm:w-[min(600px,calc(100vw-3rem))]">
                  <p className="px-5 py-6 text-pretty text-lg font-light leading-relaxed tracking-tight sm:px-7 sm:py-8 sm:text-xl md:text-2xl">&ldquo;{testimonial.description}&rdquo;</p>
                  <div className="flex items-center gap-3 border-t border-foreground/10 px-5 py-4 sm:px-6">
                    <img src={testimonial.avatar} alt={`${testimonial.name} testimonial portrait`} width={48} height={48} referrerPolicy="no-referrer" className="size-11 rounded-full object-cover sm:size-12" />
                    <div><h3 className="text-sm font-medium sm:text-base">{testimonial.name}</h3><p className="mt-1 text-xs text-foreground/45 sm:text-sm">{testimonial.profession}</p></div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export { FUITestimonialWithSlide }
