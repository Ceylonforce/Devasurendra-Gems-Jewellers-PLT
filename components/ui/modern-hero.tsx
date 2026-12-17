"use client"

import { useEffect, useState } from "react"
import { ArrowDown, Gem } from "lucide-react"

const splashImages = [
  { src: "/images/hero-side-1.jpg", className: "dgj-splash-image dgj-splash-image-one" },
  { src: "/images/mono-2.png", className: "dgj-splash-image dgj-splash-image-two" },
  { src: "/images/hero-side-3.webp", className: "dgj-splash-image dgj-splash-image-three" },
]

export function SmoothScrollHero() {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsVisible(false), 3200)
    return () => window.clearTimeout(timeout)
  }, [])

  if (!isVisible) return null

  return (
    <div className="dgj-splash" role="status" aria-label="Loading Devasurendra Gems and Jewellers">
      <div className="dgj-splash-noise" aria-hidden="true" />
      <div className="dgj-splash-images" aria-hidden="true">
        {splashImages.map((image) => (
          <img key={image.src} src={image.src} alt="" className={image.className} />
        ))}
      </div>
      <div className="dgj-splash-overlay" aria-hidden="true" />
      <div className="dgj-splash-content">
        <div className="dgj-splash-mark"><Gem aria-hidden="true" /></div>
        <p className="dgj-splash-kicker">Since 1971 · Hyderabad</p>
        <h1 className="dgj-splash-title">DGJ</h1>
        <p className="dgj-splash-subtitle">Devasurendra Gems &amp; Jewellers</p>
        <div className="dgj-splash-progress" aria-hidden="true"><span /></div>
      </div>
      <button className="dgj-splash-skip" type="button" onClick={() => setIsVisible(false)}>
        Enter collection <ArrowDown aria-hidden="true" />
      </button>
    </div>
  )
}

export default SmoothScrollHero

export function DemoOne() {
  return <SmoothScrollHero />
}

export { splashImages }
