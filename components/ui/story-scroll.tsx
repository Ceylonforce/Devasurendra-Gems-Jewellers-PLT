'use client'

import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger)

function cx(...parts: Array<string | undefined | false | null>) {
  return parts.filter(Boolean).join(' ')
}

export function FlowSection({ children, className, style, ariaLabel }: {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
  'ariaLabel'?: string
}) {
  return (
    <section data-flow-section aria-label={ariaLabel} className={cx('relative min-h-screen w-full overflow-hidden', className)}>
      <div data-flow-inner className="flow-art-container relative flex min-h-screen w-full flex-col justify-between gap-4 px-[6vw] pb-10 pt-24 md:gap-5 md:pb-12 md:pt-24 will-change-transform" style={{ transformOrigin: 'bottom left', ...style }}>
        {children}
      </div>
    </section>
  )
}

export default function FlowArt({ children, className, ariaLabel = 'DGJ our story' }: { children: React.ReactNode; className?: string; ariaLabel?: string }) {
  const containerRef = useRef<HTMLElement>(null)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useGSAP(() => {
    if (!containerRef.current || reducedMotion) return
    const sections = Array.from(containerRef.current.querySelectorAll<HTMLElement>('[data-flow-section]'))
    const triggers: ScrollTrigger[] = []

    sections.forEach((section, index) => {
      gsap.set(section, { zIndex: index + 1 })
      const inner = section.querySelector<HTMLElement>('.flow-art-container')
      if (!inner) return
      if (index > 0) {
        gsap.set(inner, { rotation: 18, transformOrigin: 'bottom left' })
        const tween = gsap.to(inner, { rotation: 0, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 25%', scrub: true } })
        if (tween.scrollTrigger) triggers.push(tween.scrollTrigger)
      }
      if (index < sections.length - 1) {
        triggers.push(ScrollTrigger.create({ trigger: section, start: 'bottom bottom', end: 'bottom top', pin: true, pinSpacing: false }))
      }
    })
    ScrollTrigger.refresh()
    return () => triggers.forEach((trigger) => trigger.kill())
  }, { scope: containerRef, dependencies: [React.Children.count(children), reducedMotion] })

  return <main ref={containerRef} aria-label={ariaLabel} className={cx('w-full overflow-x-hidden', className)}>{children}</main>
}
