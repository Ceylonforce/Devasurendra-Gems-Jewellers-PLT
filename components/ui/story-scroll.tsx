'use client'

import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger)

function cx(...parts: Array<string | undefined | false | null>) {
  return parts.filter(Boolean).join(' ')
}

export function FlowSection({ children, className, innerClassName, style, ariaLabel }: {
  children: React.ReactNode
  className?: string
  innerClassName?: string
  style?: React.CSSProperties
  'ariaLabel'?: string
}) {
  return (
    <section data-flow-section aria-label={ariaLabel} className={cx('relative min-h-screen w-full overflow-hidden', className)}>
      <div
        data-flow-inner
        className={cx(
          'flow-art-container relative flex min-h-screen w-full flex-col justify-between gap-4 px-[6vw] pb-10 pt-24 md:gap-5 md:pb-12 md:pt-24 will-change-transform',
          innerClassName
        )}
        style={style}
      >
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
      const inner = section.querySelector<HTMLElement>('[data-flow-inner]')
      if (!inner) return

      // Incoming chapter: smooth depth scale + subtle corner-radius settle
      if (index > 0) {
        gsap.set(inner, {
          scale: 0.95,
          y: 40,
          borderRadius: '28px',
          transformOrigin: 'center top',
        })
        const enterTween = gsap.to(inner, {
          scale: 1,
          y: 0,
          borderRadius: '0px',
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'top 20%',
            scrub: 0.6,
          },
        })
        if (enterTween.scrollTrigger) triggers.push(enterTween.scrollTrigger)
      }

      // Staggered editorial content reveal inside each chapter
      const items = Array.from(inner.children) as HTMLElement[]
      if (items.length > 0) {
        const contentTween = gsap.fromTo(
          items,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: index === 0 ? 'top 95%' : 'top 65%',
              toggleActions: 'play none none reverse',
            },
          }
        )
        if (contentTween.scrollTrigger) triggers.push(contentTween.scrollTrigger)
      }

      // Outgoing chapter: pin and gently recede into background depth
      if (index < sections.length - 1) {
        const nextSection = sections[index + 1]
        triggers.push(
          ScrollTrigger.create({
            trigger: section,
            start: 'bottom bottom',
            end: 'bottom top',
            pin: true,
            pinSpacing: false,
          })
        )
        const recedeTween = gsap.to(inner, {
          scale: 0.93,
          opacity: 0.4,
          ease: 'none',
          scrollTrigger: {
            trigger: nextSection,
            start: 'top bottom',
            end: 'top top',
            scrub: 0.6,
          },
        })
        if (recedeTween.scrollTrigger) triggers.push(recedeTween.scrollTrigger)
      }
    })

    ScrollTrigger.refresh()
    return () => triggers.forEach((trigger) => trigger.kill())
  }, { scope: containerRef, dependencies: [React.Children.count(children), reducedMotion] })

  return <main ref={containerRef} aria-label={ariaLabel} className={cx('w-full overflow-x-hidden', className)}>{children}</main>
}
