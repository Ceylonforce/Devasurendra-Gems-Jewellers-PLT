"use client"

import Image from "next/image"
import React from "react"
import { cn } from "@/lib/utils"

const cardContents = [
  {
    title: "55+ Years of Trust",
    description:
      "Serving customers since 1971 with honesty, quality, and timeless craftsmanship.",
  },
  {
    title: "100% Authentic Jewellery",
    description:
      "Certified gold and gemstones with complete documentation for every purchase.",
  },
  {
    title: "Lifetime Guarantee",
    description:
      "Every jewellery item and gemstone is backed by our lifetime guarantee.",
  },
  {
    title: "Free Lifetime Repairs",
    description:
      "Professional repairs at no additional cost throughout the lifetime of your purchase.",
  },
  {
    title: "Easy Exchange & Upgrade",
    description:
      "Exchange your jewellery for equal value or upgrade whenever you are ready.",
  },
  {
    title: "Master Craftsmanship",
    description:
      "Handcrafted jewellery created with decades of experience and attention to detail.",
  },
  {
    title: "Complete Transparency",
    description:
      "Every purchase includes a detailed bill with complete item information.",
  },
  {
    title: "Worldwide Delivery",
    description:
      "Delivering our jewellery and craftsmanship to customers around the world.",
  },
]


const PlusCard: React.FC<{
  className?: string
  title: string
  description: string
}> = ({
  className = "",
  title,
  description,
}) => {
  return (
    <div
      className={cn(
        "relative border border-dashed border-zinc-400 dark:border-zinc-700 rounded-lg p-6 bg-white dark:bg-zinc-950 min-h-[200px]",
        "flex flex-col justify-between",
        className
      )}
    >
      <CornerPlusIcons />
      {/* Content */}
      <div className="relative z-10 space-y-2">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {title}
        </h3>
        <p className="text-gray-700 dark:text-gray-300">{description}</p>
      </div>
    </div>
  )
}

const CornerPlusIcons = () => (
  <>
    <PlusIcon className="absolute -top-3 -left-3" />
    <PlusIcon className="absolute -top-3 -right-3" />
    <PlusIcon className="absolute -bottom-3 -left-3" />
    <PlusIcon className="absolute -bottom-3 -right-3" />
  </>
)

const PlusIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    width={24}
    height={24}
    strokeWidth="1"
    stroke="currentColor"
    className={`dark:text-white text-black size-6 ${className}`}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" />
  </svg>
)

export default function RuixenBentoCards() {
  return (
    <section className="bg-white dark:bg-black dark:bg-transparent border border-gray-200 dark:border-gray-800">
      <div className="mx-auto container border border-gray-200 dark:border-gray-800 py-12 border-t-0 px-4">
        {/* Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 auto-rows-auto gap-4">
          <PlusCard {...cardContents[0]} className="lg:col-span-3 lg:row-span-2" />
          <PlusCard {...cardContents[1]} className="lg:col-span-2 lg:row-span-2" />
          <PlusCard {...cardContents[2]} className="lg:col-span-1 lg:row-span-2" />
          <PlusCard {...cardContents[3]} className="lg:col-span-4 lg:row-span-1" />
          <PlusCard {...cardContents[4]} className="lg:col-span-2 lg:row-span-1" />
          <PlusCard {...cardContents[5]} className="lg:col-span-2 lg:row-span-1" />
          <PlusCard {...cardContents[6]} className="lg:col-span-2 lg:row-span-1" />
          <PlusCard {...cardContents[7]} className="lg:col-span-2 lg:row-span-1" />
        </div>

        {/* Section Footer Heading */}
        <div className="mx-auto mt-12 w-full max-w-3xl border-t border-dashed border-gray-300 dark:border-gray-700 px-4 pt-10 text-center">
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-black dark:text-white md:text-6xl">
            More than jewellery. A legacy of trust.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-gray-600 dark:text-gray-400 md:text-lg">
            Since 1971, Devasurendra Gems &amp; Jewellers has combined traditional craftsmanship, authentic gemstones, and genuine customer care to create jewellery that lasts for generations.
          </p>
        </div>
      </div>
    </section>
  )
}
