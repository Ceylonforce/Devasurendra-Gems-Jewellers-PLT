"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const services = [
  {
    id: 1,
    name: "World Wide Delivery",
    description: "Secure, insured shipping of your gems and jewellery to over 100 countries",
    video: "/videos/service-worldwide-delivery.mp4?v=2",
    poster: "/images/zoom-emerald-necklace.jpg",
  },
  {
    id: 2,
    name: "Life Time Guarantee",
    description: "Every piece is certified authentic and backed by our lifetime quality promise",
    video: "/videos/service-lifetime-guarantee.mp4?v=2",
    poster: "/images/zoom-sapphire-ring.jpg",
  },
  {
    id: 3,
    name: "Free Product Service",
    description: "Complimentary cleaning, polishing, and resizing to keep your jewellery brilliant",
    video: "/videos/service-free-product-service.mp4?v=2",
    poster: "/images/mono-3.jpg",
  },
];

export function CollectionSection() {
  return (
    <section id="accessories" className="bg-background">
      {/* Section Title */}
      <div className="flex flex-wrap items-end justify-between gap-4 px-6 py-20 md:px-12 lg:px-20 md:py-10">
        <h2 className="text-3xl font-medium tracking-tight text-foreground md:text-4xl">
          Our Services
        </h2>
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <span>Explore All Services</span>
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>

      {/* Services Grid/Carousel */}
      <div className="pb-24">
        {/* Mobile: Horizontal Carousel */}
        <div className="flex gap-6 overflow-x-auto px-6 pb-4 md:hidden snap-x snap-mandatory scrollbar-hide">
          {services.map((service) => (
            <div key={service.id} className="group flex-shrink-0 w-[75vw] snap-center">
              {/* Video */}
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-black">
                <video
                  src={service.video}
                  poster={service.poster}
                  aria-label={service.name}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Content */}
              <div className="py-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium leading-snug text-foreground">
                      {service.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {service.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop: Grid */}
        <div className="hidden md:grid md:grid-cols-3 gap-8 md:px-12 lg:px-20">
          {services.map((service) => (
            <div key={service.id} className="group">
              {/* Video */}
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-black">
                <video
                  src={service.video}
                  poster={service.poster}
                  aria-label={service.name}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Content */}
              <div className="py-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium leading-snug text-foreground">
                      {service.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {service.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
