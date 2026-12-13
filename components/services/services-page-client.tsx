"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Clock,
  CreditCard,
  Gem,
  Globe,
  Hammer,
  MapPin,
  PenTool,
  Phone,
  RefreshCw,
  Ruler,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Header } from "@/components/header";
import { FooterSection } from "@/components/sections/footer-section";
import {
  WhatsAppFeedbackForm,
  WhatsAppIcon,
} from "@/components/whatsapp-feedback";
import { buildServiceInquiryWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

type ServiceCategory = "Bespoke & Creation" | "Repair & Care" | "Expertise";

interface AtelierService {
  index: string;
  title: string;
  category: ServiceCategory;
  description: string;
  icon: LucideIcon;
}

const SERVICE_CATEGORIES: Array<"All" | ServiceCategory> = [
  "All",
  "Bespoke & Creation",
  "Repair & Care",
  "Expertise",
];

const SERVICES: AtelierService[] = [
  {
    index: "01",
    title: "Custom Jewellery Designing & Manufacture",
    category: "Bespoke & Creation",
    description:
      "Handcrafted rings, pendants, and fine jewellery tailored to your vision with certified Ceylon gemstones and precious metals.",
    icon: Hammer,
  },
  {
    index: "02",
    title: "Jewellery Repair & Restoration",
    category: "Repair & Care",
    description:
      "Expert repair and restoration of damaged or antique heirlooms, preserving original beauty and sentimental value.",
    icon: Wrench,
  },
  {
    index: "03",
    title: "Stone Setting & Gemstone Replacement",
    category: "Bespoke & Creation",
    description:
      "Precision setting for loose gems and seamless replacement of lost or damaged stones with ethically sourced matches.",
    icon: Gem,
  },
  {
    index: "04",
    title: "Jewellery Redesigning",
    category: "Bespoke & Creation",
    description:
      "Reimagine unworn or vintage jewellery into contemporary pieces while honouring its story and materials.",
    icon: RefreshCw,
  },
  {
    index: "05",
    title: "Precision Sizing & Pearl Restringing",
    category: "Repair & Care",
    description:
      "Accurate ring and bracelet sizing for effortless comfort alongside delicate hand-knotted pearl restringing.",
    icon: Ruler,
  },
  {
    index: "06",
    title: "Cleaning, Polishing & Plating",
    category: "Repair & Care",
    description:
      "Professional cleaning, hand polishing, and durable plating to keep your jewellery radiant like new.",
    icon: Sparkles,
  },
  {
    index: "07",
    title: "Jewellery Appraisal & Certification",
    category: "Expertise",
    description:
      "Accurate, transparent valuations and authenticity documentation for gemstones and precious metals.",
    icon: SearchCheck,
  },
  {
    index: "08",
    title: "Custom Engraving",
    category: "Expertise",
    description:
      "Intricate, meaningful personalization with dates, initials, or motifs crafted onto your cherished pieces.",
    icon: PenTool,
  },
];

const BESPOKE_STEPS = [
  {
    step: "01",
    title: "Consult",
    detail: "Share your occasion, inspiration, and budget with our Galle Fort specialists.",
  },
  {
    step: "02",
    title: "Select Stone & Design",
    detail: "Handpick certified Ceylon sapphires or natural gems and refine the proportions.",
  },
  {
    step: "03",
    title: "Handcrafted Finish",
    detail: "Master artisans forge, set, and polish your heirloom to lifetime standards.",
  },
];

const PROMISE_PILLARS = [
  {
    title: "Lifetime Warranty",
    description:
      "Every piece crafted or sold by Devasurendra is backed by our lifetime guarantee on authenticity and workmanship.",
    icon: ShieldCheck,
  },
  {
    title: "Island-Wide & Worldwide Delivery",
    description:
      "Reliable island-wide courier service across Sri Lanka and secure, insured international shipping worldwide.",
    icon: Globe,
  },
  {
    title: "Card Payments & Full Transparency",
    description:
      "All major credit and debit cards accepted with detailed documentation for every gemstone and precious metal weight.",
    icon: CreditCard,
  },
];

const HERO_STRIP = [
  "Since 1971 · Galle Fort",
  "Lifetime Guarantee",
  "Complimentary Care",
  "Worldwide Delivery",
];

export function ServicesPageClient() {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ServiceCategory
  >("All");

  const filteredServices = useMemo(() => {
    if (selectedCategory === "All") return SERVICES;
    return SERVICES.filter((service) => service.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main>
        {/* 1. Editorial Hero */}
        <section className="border-b border-foreground/15 px-6 pt-28 pb-14 md:px-12 md:pt-36 md:pb-20 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <p className="mb-4 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">
              Atelier &amp; Client Care · Since 1971
            </p>
            <h1 className="font-anton max-w-4xl text-[clamp(3rem,8vw,6.75rem)] uppercase leading-[0.88] tracking-tight text-foreground">
              Services Crafted
              <br />
              To Endure.
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-foreground/65 sm:text-base">
              Inside our Lighthouse Street workshop in Galle Fort, master jewellers and gemmologists care for every piece — from bespoke engagement commissions and stone setting to lifetime restoration and certified appraisals.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={buildServiceInquiryWhatsAppUrl({
                  serviceName: "Personal Jewellery Consultation",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90"
              >
                <WhatsAppIcon className="size-4" />
                <span>Book a Consultation</span>
              </a>
              <a
                href="#feedback"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                <span>Share Feedback</span>
                <ArrowUpRight className="size-3.5" />
              </a>
            </div>

            <div className="mt-14 grid grid-cols-2 border-t border-foreground/15 sm:grid-cols-4">
              {HERO_STRIP.map((item) => (
                <div
                  key={item}
                  className="border-b border-foreground/10 py-4 pr-4 text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/70 sm:border-b-0 sm:border-r sm:pl-4 sm:first:pl-0 sm:last:border-r-0"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Core Services Grid */}
        <section className="border-b border-foreground/15 px-6 py-20 md:px-12 md:py-24 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="mb-3 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">
                  Services We Provide
                </p>
                <h2 className="font-anton text-[clamp(2.25rem,5vw,4rem)] uppercase leading-[0.92] tracking-tight">
                  From Bench To Legacy.
                </h2>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Filter services by category"
              >
                {SERVICE_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full border px-4 py-2 text-xs font-medium transition-all",
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-foreground/15 bg-foreground/[0.02] text-foreground/70 hover:border-foreground/35 hover:text-foreground"
                      )}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredServices.map((service) => {
                const Icon = service.icon;
                return (
                  <article
                    key={service.index}
                    className="group flex flex-col justify-between rounded-2xl border border-foreground/15 bg-foreground/[0.02] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#c9a962]/50 hover:bg-foreground/[0.04]"
                  >
                    <div>
                      <div className="mb-6 flex items-center justify-between">
                        <span className="font-mono text-xs tracking-widest text-[#c9a962]">
                          {service.index}
                        </span>
                        <span className="flex size-9 items-center justify-center rounded-full border border-foreground/15 bg-background text-foreground/80 transition-colors group-hover:border-[#c9a962]/50 group-hover:text-[#c9a962]">
                          <Icon className="size-4" />
                        </span>
                      </div>

                      <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.22em] text-foreground/45">
                        {service.category}
                      </p>
                      <h3 className="text-lg font-medium leading-snug tracking-tight text-foreground">
                        {service.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-foreground/65">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-foreground/10 pt-4">
                      <a
                        href={buildServiceInquiryWhatsAppUrl({
                          serviceName: service.title,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-foreground/80 transition-colors hover:text-[#c9a962]"
                      >
                        <span>Inquire on WhatsApp</span>
                        <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Bespoke Engagement & Custom Commission Spotlight */}
        <section className="border-b border-foreground/15 px-6 py-20 md:px-12 md:py-24 lg:px-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-foreground/15 bg-muted">
                <Image
                  src="/images/zoom-sapphire-ring.jpg"
                  alt="Custom Ceylon sapphire and diamond ring handcrafted by Devasurendra Gems & Jewellers"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white">
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/80">
                    Bespoke Atelier
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3 py-1 text-[11px] backdrop-blur-md">
                    <Award className="size-3 text-[#c9a962]" />
                    <span>Galle Fort</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="mb-3 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">
                Custom Jewellery Designing
              </p>
              <h2 className="font-anton text-[clamp(2.25rem,5.5vw,4.25rem)] uppercase leading-[0.9] tracking-tight">
                Customize Your Dream Engagement Ring.
              </h2>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-foreground/65 sm:text-base">
                Create a one-of-a-kind piece tailored to your personal style. Our skilled artisans guide you from selecting certified Ceylon gemstones to shaping intricate metalwork — crafting meaningful keepsakes and bespoke engagement rings made to last generations.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 border-y border-foreground/15 py-6 sm:grid-cols-3">
                {BESPOKE_STEPS.map((item) => (
                  <div key={item.step} className="space-y-1.5">
                    <p className="font-mono text-xs tracking-widest text-[#c9a962]">
                      {item.step} — {item.title}
                    </p>
                    <p className="text-xs leading-relaxed text-foreground/65 sm:text-sm">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={buildServiceInquiryWhatsAppUrl({
                    serviceName: "Custom Jewellery & Dream Engagement Ring Design",
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-90"
                >
                  <WhatsAppIcon className="size-4" />
                  <span>Start a Custom Design</span>
                </a>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-foreground/75 transition-colors hover:text-foreground"
                >
                  <span>Browse Existing Pieces</span>
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Our Promise & Live Gold Price Inquiry */}
        <section className="border-b border-foreground/15 px-6 py-20 md:px-12 md:py-24 lg:px-20">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 max-w-2xl">
              <p className="mb-3 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">
                Our Promise
              </p>
              <h2 className="font-anton text-[clamp(2rem,4.8vw,3.5rem)] uppercase leading-[0.92] tracking-tight">
                Honesty In Every Carat.
              </h2>
              <p className="mt-4 text-sm leading-7 text-foreground/65 sm:text-base">
                Every custom commission, repair, and collection piece is delivered with ethically sourced gemstones, transparent pricing, and attentive aftercare.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {PROMISE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-foreground/15 bg-foreground/[0.03] p-6 sm:p-7"
                  >
                    <div className="mb-5 flex size-10 items-center justify-center rounded-full border border-[#c9a962]/35 bg-[#c9a962]/10 text-[#c9a962]">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="text-lg font-medium tracking-tight text-foreground">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-foreground/65">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Live Gold Price Inquiry Callout */}
            <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#c9a962]/35 bg-foreground/[0.03] p-6 sm:p-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-[#c9a962]">
                  Gold &amp; Gemstone Valuation
                </p>
                <h3 className="mt-1.5 text-xl font-medium tracking-tight text-foreground sm:text-2xl">
                  Contact Us for Today&apos;s Gold Prices
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/65">
                  Due to daily gold market fluctuations, reach out directly for accurate, real-time pricing on 22k &amp; 18k gold jewellery and bespoke commissions.
                </p>
              </div>
              <a
                href={buildServiceInquiryWhatsAppUrl({
                  serviceName: "Current Gold & Gemstone Pricing",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-foreground/25 bg-background px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                <WhatsAppIcon className="size-4" />
                <span>Check Today&apos;s Gold Rate</span>
              </a>
            </div>
          </div>
        </section>

        {/* 5. Client Feedback via WhatsApp */}
        <section
          id="feedback"
          className="px-6 py-20 md:px-12 md:py-24 lg:px-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <p className="mb-3 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-foreground/50 sm:text-xs">
                Client Care &amp; Reviews
              </p>
              <h2 className="font-anton text-[clamp(2.25rem,5vw,4rem)] uppercase leading-[0.92] tracking-tight">
                Share Your
                <br />
                Feedback.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-foreground/65 sm:text-base">
                Your experience matters to our family. Send your thoughts, service feedback, or suggestions directly to our Galle Fort team via WhatsApp.
              </p>

              <div className="mt-8 space-y-3 border-t border-foreground/15 pt-6 text-xs text-foreground/70 sm:text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#c9a962]" />
                  <span>No 40 Lighthouse Street, Galle Fort, Galle, Sri Lanka</span>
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

      <FooterSection />
    </div>
  );
}
