"use client"

import { useEffect, useState } from "react"
import { Clock, ExternalLink, MapPin, Navigation, Phone, Star } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { WhatsAppFeedbackForm, WhatsAppIcon } from "@/components/whatsapp-feedback"

type TestimonialItem = {
  name: string
  profession: string
  description: string
  avatar: string
  rating?: number
}

const STORE_NAME = "Devasurendra Gems & Jewellers"
const STORE_ADDRESS = "No 40 Lighthouse Street, Galle Fort, Galle, Sri Lanka"
const STORE_HOURS = "Open Daily · 10:00 AM – 8:00 PM"
const STORE_MOBILE = "+94 76 76 86 389"
const STORE_PHONE = "+94 91 22 30 808"
const STORE_MAP_QUERY = encodeURIComponent(
  "Devasurendra Gems and Jewellers, Lighthouse Street, Galle Fort, Sri Lanka"
)
const DEFAULT_GOOGLE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${STORE_MAP_QUERY}`
const GOOGLE_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${STORE_MAP_QUERY}`
const GOOGLE_MAP_EMBED_URL = `https://maps.google.com/maps?q=6.0270235,80.216482&t=&z=17&ie=UTF8&iwloc=near&output=embed`

const fallbackTestimonials: TestimonialItem[] = [
  { name: "Anjali Perera", profession: "Verified customer", description: "The craftsmanship and attention to detail were exceptional. My engagement ring is even more beautiful than I imagined.", avatar: "/images/4312e1bb-e030-4528-b6df-8a6ea69fe384.png" },
  { name: "Rohan Fernando", profession: "Gemstone collector", description: "DGJ made choosing the perfect gemstone feel effortless. Their guidance, transparency, and service are unmatched.", avatar: "/images/b2401fa5-4eac-465f-b1f9-014aadc182ee.png" },
  { name: "Maya de Silva", profession: "Verified customer", description: "A trusted jeweller for our family across generations. Every piece feels timeless, personal, and beautifully made.", avatar: "/images/dd1b32a8-3722-4ea2-8808-10d53532809d.png" },
  { name: "Nimal Jayasinghe", profession: "Collector", description: "The DGJ team helped us find a rare stone that became the centrepiece of our collection.", avatar: "/images/61af06cc-84d0-4031-a0ed-76fc43b1c1e1.png" },
  { name: "Ishara Silva", profession: "Verified customer", description: "Every detail, from the consultation to the final presentation, felt thoughtful and truly personal.", avatar: "/images/249083d2-c49c-4c06-a125-376284d90c42.png" },
  { name: "Kavindu Perera", profession: "DGJ client", description: "A beautiful piece, honest advice, and service we can trust. DGJ is now our family jeweller.", avatar: "/images/products/ruby-and-white-topaz-basket-weave-ring.png" },
]

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  )
}

export default function FUITestimonialWithSlide() {
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(fallbackTestimonials)
  const [googleRating, setGoogleRating] = useState<number | null>(null)
  const [reviewCount, setReviewCount] = useState<number | null>(null)
  const [googleMapsUri, setGoogleMapsUri] = useState<string>(DEFAULT_GOOGLE_MAPS_URL)

  useEffect(() => {
    let active = true
    async function loadReviews() {
      try {
        const res = await fetch("/api/reviews")
        if (!res.ok) return
        const data = await res.json()
        if (!active) return
        if (typeof data.googleMapsUri === "string" && data.googleMapsUri) {
          setGoogleMapsUri(data.googleMapsUri)
        }
        if (typeof data.rating === "number") {
          setGoogleRating(data.rating)
        }
        if (typeof data.userRatingCount === "number") {
          setReviewCount(data.userRatingCount)
        }
        if (Array.isArray(data.reviews) && data.reviews.length > 0) {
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
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Google Maps Reviews & Client Stories */}
            <div className="min-w-0 lg:col-span-7">
              <div className="mb-8 sm:mb-10">
                <p className="mb-4 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">
                  The DGJ experience
                </p>
                <h2 className="font-anton text-[clamp(2.5rem,7vw,5rem)] uppercase leading-[0.92] tracking-tight">
                  What our clients say.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-foreground/60 sm:text-base">
                  Authentic stories and Google Maps reviews from customers who trust DGJ with their most meaningful pieces.
                </p>

                {/* Google Reviews Summary Bar */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-foreground/15 bg-foreground/[0.03] px-4 py-2 text-xs sm:text-sm">
                    <GoogleMark />
                    {googleRating !== null ? (
                      <>
                        <span className="font-semibold text-foreground">{googleRating.toFixed(1)}</span>
                        <span className="flex items-center gap-0.5 text-amber-500" aria-label={`${googleRating} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`size-3.5 ${i < Math.round(googleRating) ? "fill-amber-500" : "opacity-30"}`}
                            />
                          ))}
                        </span>
                        {reviewCount ? (
                          <span className="text-foreground/60">({reviewCount} Google reviews)</span>
                        ) : null}
                      </>
                    ) : (
                      <span className="text-foreground/75">Google Maps Verified Store</span>
                    )}
                  </div>

                  <a
                    href={googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-foreground/20 px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background sm:text-sm"
                  >
                    <span>Read Google Reviews</span>
                    <ExternalLink className="size-3.5" />
                  </a>

                  <Dialog>
                    <DialogTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90 sm:text-sm"
                      >
                        <WhatsAppIcon className="size-3.5" />
                        <span>Send Feedback via WhatsApp</span>
                      </button>
                    </DialogTrigger>
                    <DialogContent className="rounded-2xl border-foreground/15 bg-background text-foreground sm:max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="text-lg font-medium tracking-tight">
                          Share Your Feedback
                        </DialogTitle>
                        <DialogDescription className="text-xs text-foreground/60 sm:text-sm">
                          Send your review or experience directly to our Galle Fort team via WhatsApp.
                        </DialogDescription>
                      </DialogHeader>
                      <WhatsAppFeedbackForm compact />
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div className="relative overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
                <div className="flex w-max gap-5 animate-x-slider hover:[animation-play-state:paused] motion-reduce:animate-none">
                  {duplicatedTestimonials.map((testimonial, index) => (
                    <article
                      key={`${testimonial.name}-${index}`}
                      className="flex h-[230px] w-[min(360px,calc(100vw-3rem))] shrink-0 flex-col justify-between rounded-2xl border border-foreground/15 bg-foreground/[0.03] shadow-sm transition-transform duration-500 hover:-translate-y-1.5 hover:bg-foreground/[0.06] sm:h-[250px] sm:w-[min(420px,calc(100vw-4rem))]"
                    >
                      <div className="overflow-hidden px-5 py-5 sm:px-6 sm:py-5">
                        {typeof testimonial.rating === "number" && (
                          <div className="mb-2.5 flex items-center gap-1 text-amber-500" aria-label={`${testimonial.rating} stars`}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`size-3.5 ${i < Math.round(testimonial.rating ?? 5) ? "fill-amber-500" : "opacity-25"}`}
                              />
                            ))}
                          </div>
                        )}
                        <p className="line-clamp-4 text-pretty text-sm font-light leading-relaxed tracking-tight sm:text-base">
                          &ldquo;{testimonial.description}&rdquo;
                        </p>
                      </div>
                      <div className="flex items-center gap-3 border-t border-foreground/10 px-5 py-4 sm:px-6">
                        <img
                          src={testimonial.avatar}
                          alt={`${testimonial.name} testimonial portrait`}
                          width={48}
                          height={48}
                          referrerPolicy="no-referrer"
                          className="size-10 rounded-full object-cover sm:size-11"
                        />
                        <div>
                          <h3 className="text-sm font-medium sm:text-base">{testimonial.name}</h3>
                          <p className="mt-0.5 text-xs text-foreground/50">{testimonial.profession}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Store Location with Actual Interactive Google Map */}
            <aside id="location" className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-foreground/15 bg-foreground/[0.03] shadow-sm">
                <div className="relative h-[340px] w-full border-b border-foreground/10 bg-muted sm:h-[380px] lg:h-[400px]">
                  <iframe
                    title="Devasurendra Gems & Jewellers on Google Maps"
                    src={GOOGLE_MAP_EMBED_URL}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div>
                    <p className="text-[0.65rem] font-medium uppercase tracking-[0.3em] text-foreground/50">
                      Visit Our Boutique
                    </p>
                    <h3 className="mt-1.5 text-lg font-semibold tracking-tight sm:text-xl">
                      {STORE_NAME}
                    </h3>
                  </div>

                  <div className="space-y-2.5 text-xs text-foreground/75 sm:text-sm">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-foreground/60" />
                      <span>{STORE_ADDRESS}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Clock className="size-4 shrink-0 text-foreground/60" />
                      <span>{STORE_HOURS}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 size-4 shrink-0 text-foreground/60" />
                      <div className="flex flex-col gap-1">
                        <a href="tel:+94767686389" className="hover:underline">
                          {STORE_MOBILE}
                        </a>
                        <a href="tel:+94912230808" className="hover:underline">
                          {STORE_PHONE}
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <a
                      href={GOOGLE_DIRECTIONS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-90 sm:text-sm"
                    >
                      <Navigation className="size-3.5" />
                      <span>Get Directions</span>
                    </a>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  )
}

export { FUITestimonialWithSlide }
