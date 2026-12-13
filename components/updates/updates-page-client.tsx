"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Star,
  X,
} from "lucide-react";
import { Header } from "@/components/header";
import { FooterSection } from "@/components/sections/footer-section";
import {
  WhatsAppFeedbackForm,
  WhatsAppIcon,
} from "@/components/whatsapp-feedback";
import type { UpdateCategory, UpdatePost } from "@/lib/updates-data";
import { UPDATE_CATEGORIES } from "@/lib/updates-data";
import { buildServiceInquiryWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

type ReviewItem = {
  name: string;
  profession: string;
  description: string;
  avatar: string;
  rating?: number;
};

const STORE_MAP_QUERY = encodeURIComponent(
  "Devasurendra Gems and Jewellers, Lighthouse Street, Galle Fort, Sri Lanka"
);
const DEFAULT_GOOGLE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${STORE_MAP_QUERY}`;

const FALLBACK_REVIEWS: ReviewItem[] = [
  {
    name: "Anjali Perera",
    profession: "Verified customer",
    description:
      "The craftsmanship and attention to detail were exceptional. My engagement ring is even more beautiful than I imagined.",
    avatar: "/images/4312e1bb-e030-4528-b6df-8a6ea69fe384.png",
    rating: 5,
  },
  {
    name: "Rohan Fernando",
    profession: "Gemstone collector",
    description:
      "DGJ made choosing the perfect gemstone feel effortless. Their guidance, transparency, and service are unmatched.",
    avatar: "/images/b2401fa5-4eac-465f-b1f9-014aadc182ee.png",
    rating: 5,
  },
  {
    name: "Maya de Silva",
    profession: "Verified customer",
    description:
      "A trusted jeweller for our family across generations. Every piece feels timeless, personal, and beautifully made.",
    avatar: "/images/dd1b32a8-3722-4ea2-8808-10d53532809d.png",
    rating: 5,
  },
];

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
  );
}

export function UpdatesPageClient({
  initialUpdates,
}: {
  initialUpdates: UpdatePost[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | UpdateCategory
  >("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Live Google reviews state
  const [reviews, setReviews] = useState<ReviewItem[]>(FALLBACK_REVIEWS);
  const [googleRating, setGoogleRating] = useState<number | null>(5.0);
  const [reviewCount, setReviewCount] = useState<number | null>(449);
  const [googleMapsUri, setGoogleMapsUri] = useState<string>(
    DEFAULT_GOOGLE_MAPS_URL
  );

  useEffect(() => {
    let active = true;
    async function loadReviews() {
      try {
        const res = await fetch("/api/reviews");
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        if (typeof data.googleMapsUri === "string" && data.googleMapsUri) {
          setGoogleMapsUri(data.googleMapsUri);
        }
        if (typeof data.rating === "number") {
          setGoogleRating(data.rating);
        }
        if (typeof data.userRatingCount === "number") {
          setReviewCount(data.userRatingCount);
        }
        if (Array.isArray(data.reviews) && data.reviews.length > 0) {
          setReviews(data.reviews.slice(0, 6));
        }
      } catch {
        // Keep graceful fallback reviews
      }
    }
    loadReviews();
    return () => {
      active = false;
    };
  }, []);

  const filteredUpdates = useMemo(() => {
    if (selectedCategory === "All") return initialUpdates;
    return initialUpdates.filter((u) => u.category === selectedCategory);
  }, [initialUpdates, selectedCategory]);

  const activeLightboxItem =
    lightboxIndex !== null ? filteredUpdates[lightboxIndex] ?? null : null;

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredUpdates.length === 0) return null;
      return (prev - 1 + filteredUpdates.length) % filteredUpdates.length;
    });
  }, [filteredUpdates.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredUpdates.length === 0) return null;
      return (prev + 1) % filteredUpdates.length;
    });
  }, [filteredUpdates.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showPrev();
      else if (e.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main>
        {/* 1. Editorial Hero */}
        <section className="border-b border-foreground/15 px-6 pt-28 pb-14 md:px-12 md:pt-36 md:pb-20 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <p className="mb-4 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">
              Happy Customers &amp; Boutique Journal · Since 1971
            </p>
            <h1 className="font-anton max-w-4xl text-[clamp(3rem,8vw,6.75rem)] uppercase leading-[0.88] tracking-tight text-foreground">
              Updates &amp;
              <br />
              Happy Customers.
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-foreground/65 sm:text-base">
              Real moments from our Lighthouse Street boutique in Galle Fort — welcoming collectors, travellers, and families discovering Ceylon sapphires, bespoke rings, and handcrafted heirloom jewellery.
            </p>

            {/* Action & Trust Row */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-foreground/15 bg-foreground/[0.03] px-4 py-2.5 text-xs sm:text-sm">
                <GoogleMark />
                <span className="font-semibold text-foreground">
                  {(googleRating ?? 5.0).toFixed(1)}
                </span>
                <span className="flex items-center gap-0.5 text-[#c9a962]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-3.5 fill-[#c9a962]" />
                  ))}
                </span>
                {reviewCount ? (
                  <span className="text-foreground/60">
                    ({reviewCount}+ Google reviews)
                  </span>
                ) : null}
              </div>

              <a
                href="#share-story"
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90"
              >
                <Camera className="size-3.5" />
                <span>Share Your Moment</span>
              </a>

              <a
                href={googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                <span>Read Google Reviews</span>
                <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* 2. Happy Customers Photo Wall */}
        <section className="border-b border-foreground/15 px-6 py-16 md:px-12 md:py-24 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="mb-3 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">
                  Gallery Of Moments
                </p>
                <h2 className="font-anton text-[clamp(2.25rem,5vw,4rem)] uppercase leading-[0.92] tracking-tight">
                  Faces Behind Every Piece.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(["All", ...UPDATE_CATEGORIES] as const).map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setLightboxIndex(null);
                      }}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full border px-4 py-2 text-xs font-medium transition-all",
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-foreground/15 bg-foreground/[0.02] text-foreground/70 hover:border-foreground/35 hover:text-foreground"
                      )}
                    >
                      {cat}
                    </button>
                  );
                })}
                <span className="ml-1 rounded-full border border-[#c9a962]/35 bg-[#c9a962]/10 px-3 py-1.5 font-mono text-[11px] text-[#c9a962]">
                  {filteredUpdates.length}{" "}
                  {filteredUpdates.length === 1 ? "moment" : "moments"}
                </span>
              </div>
            </div>

            {filteredUpdates.length === 0 ? (
              <div className="mt-12 rounded-2xl border border-dashed border-foreground/20 p-12 text-center">
                <p className="text-sm text-foreground/60">
                  No updates in this category yet.
                </p>
              </div>
            ) : (
              <div className="mt-12 columns-1 gap-5 sm:columns-2 lg:columns-3">
                {filteredUpdates.map((item, idx) => (
                  <article
                    key={item.id}
                    className="group mb-5 break-inside-avoid overflow-hidden rounded-2xl border border-foreground/15 bg-foreground/[0.02] transition-all duration-300 hover:border-[#c9a962]/50 hover:bg-foreground/[0.04]"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`View ${item.title}`}
                      className="block w-full overflow-hidden bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a962]"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        loading={idx < 6 ? "eager" : "lazy"}
                        className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </button>

                    <div className="p-5">
                      <div className="mb-2.5 flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-[0.2em]">
                        <span className="text-[#c9a962]">{item.category}</span>
                        <span className="text-foreground/45">{item.date}</span>
                      </div>

                      <h3 className="text-base font-medium leading-snug tracking-tight text-foreground sm:text-lg">
                        {item.title}
                      </h3>

                      {item.caption ? (
                        <p className="mt-2 text-xs leading-relaxed text-foreground/65 sm:text-sm">
                          {item.caption}
                        </p>
                      ) : null}

                      <div className="mt-4 flex items-center justify-between border-t border-foreground/10 pt-3 text-[11px] text-foreground/55">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3 text-[#c9a962]" />
                          <span>{item.location}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(idx)}
                          className="inline-flex items-center gap-1 font-medium uppercase tracking-[0.14em] text-foreground/75 transition-colors hover:text-[#c9a962]"
                        >
                          <span>View</span>
                          <ArrowUpRight className="size-3" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 3. Verified Client Voices (Live Google Reviews) */}
        <section className="border-b border-foreground/15 px-6 py-16 md:px-12 md:py-24 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-3 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">
                  Verified Client Voices
                </p>
                <h2 className="font-anton text-[clamp(2rem,4.8vw,3.5rem)] uppercase leading-[0.92] tracking-tight">
                  Words From Our Guests.
                </h2>
              </div>
              <a
                href={googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-foreground/75 transition-colors hover:text-[#c9a962]"
              >
                <span>All Google Reviews</span>
                <ExternalLink className="size-3.5" />
              </a>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review, index) => (
                <article
                  key={`${review.name}-${index}`}
                  className="flex flex-col justify-between rounded-2xl border border-foreground/15 bg-foreground/[0.03] p-6"
                >
                  <div>
                    <div className="mb-3 flex items-center gap-1 text-[#c9a962]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "size-3.5",
                            i < Math.round(review.rating ?? 5)
                              ? "fill-[#c9a962]"
                              : "opacity-25"
                          )}
                        />
                      ))}
                    </div>
                    <p className="line-clamp-5 text-sm leading-relaxed text-foreground/80">
                      &ldquo;{review.description}&rdquo;
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-3 border-t border-foreground/10 pt-4">
                    <img
                      src={review.avatar}
                      alt={`${review.name} portrait`}
                      width={40}
                      height={40}
                      referrerPolicy="no-referrer"
                      className="size-10 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="text-sm font-medium text-foreground">
                        {review.name}
                      </h3>
                      <p className="text-xs text-foreground/50">
                        {review.profession}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Share Your Moment & Feedback via WhatsApp */}
        <section
          id="share-story"
          className="px-6 py-20 md:px-12 md:py-24 lg:px-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <p className="mb-3 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">
                Be Part Of Our Story
              </p>
              <h2 className="font-anton text-[clamp(2.25rem,5vw,4rem)] uppercase leading-[0.92] tracking-tight">
                Visited Our
                <br />
                Boutique?
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-foreground/65 sm:text-base">
                Send us a photo wearing your Devasurendra piece to be featured in our Happy Customers wall, or share your feedback directly via WhatsApp.
              </p>

              <div className="mt-6">
                <a
                  href={buildServiceInquiryWhatsAppUrl({
                    serviceName:
                      "Sharing a Happy Customer Photo for DGJ Updates",
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-background"
                >
                  <WhatsAppIcon className="size-4" />
                  <span>Send Us Your Photo on WhatsApp</span>
                </a>
              </div>

              <div className="mt-8 space-y-3 border-t border-foreground/15 pt-6 text-xs text-foreground/70 sm:text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#c9a962]" />
                  <span>
                    No 40 Lighthouse Street, Galle Fort, Galle, Sri Lanka
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="size-4 shrink-0 text-[#c9a962]" />
                  <span>Open Daily · 10:00 AM – 8:00 PM</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="size-4 shrink-0 text-[#c9a962]" />
                  <a href="tel:+94767686389" className="hover:underline">
                    +94 76 76 86 389
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <WhatsAppFeedbackForm />
            </div>
          </div>
        </section>
      </main>

      {/* Lightbox Viewer */}
      {activeLightboxItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onClick={closeLightbox}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close photo viewer"
            className="fixed top-5 right-5 z-20 flex size-11 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white transition hover:bg-white hover:text-black"
          >
            <X className="size-5" />
          </button>

          {filteredUpdates.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label="Previous photo"
                className="fixed left-4 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white transition hover:bg-white hover:text-black sm:left-6"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Next photo"
                className="fixed right-4 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white transition hover:bg-white hover:text-black sm:right-6"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          ) : null}

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-neutral-950 text-white shadow-2xl"
          >
            <div className="flex max-h-[68vh] items-center justify-center bg-black">
              <img
                src={activeLightboxItem.image}
                alt={activeLightboxItem.title}
                className="max-h-[68vh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="flex flex-col gap-3 border-t border-white/10 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
              <div>
                <div className="mb-1.5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em]">
                  <span className="text-[#c9a962]">
                    {activeLightboxItem.category}
                  </span>
                  <span className="text-white/45">
                    {activeLightboxItem.date}
                  </span>
                  <span className="text-white/45">
                    · {activeLightboxItem.location}
                  </span>
                </div>
                <h3 className="text-lg font-medium text-white sm:text-xl">
                  {activeLightboxItem.title}
                </h3>
                {activeLightboxItem.caption ? (
                  <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-white/70 sm:text-sm">
                    {activeLightboxItem.caption}
                  </p>
                ) : null}
              </div>

              <span className="shrink-0 font-mono text-xs text-white/50">
                {(lightboxIndex ?? 0) + 1} / {filteredUpdates.length}
              </span>
            </div>
          </div>
        </div>
      ) : null}

      <FooterSection />
    </div>
  );
}
