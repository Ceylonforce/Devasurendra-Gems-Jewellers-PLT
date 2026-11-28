"use client"

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"
import { type ReactNode, useEffect, useState } from "react"

interface LiquidGlassCursorProps {
  children: ReactNode
  size?: number
  className?: string
}

export default function LiquidGlassCursor({ children, size = 72, className = "" }: LiquidGlassCursorProps) {
  const [active, setActive] = useState(false)
  const [mounted, setMounted] = useState(false)
  const reduceMotion = useReducedMotion()
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, { stiffness: reduceMotion ? 900 : 260, damping: 28 })
  const y = useSpring(rawY, { stiffness: reduceMotion ? 900 : 260, damping: 28 })
  const opacity = useSpring(active ? 1 : 0, { stiffness: 260, damping: 24 })
  const lensX = useTransform(x, (value) => value - size / 2)
  const lensY = useTransform(y, (value) => value - size / 2)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div
      className={`relative ${className}`}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        rawX.set(event.clientX - rect.left)
        rawY.set(event.clientY - rect.top)
        setActive(true)
      }}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
    >
      {children}
      {mounted && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-[60] hidden rounded-full border border-white/45 bg-white/[0.12] shadow-[inset_2px_3px_10px_rgba(255,255,255,0.28),inset_-4px_-5px_12px_rgba(0,0,0,0.32),0_8px_24px_rgba(0,0,0,0.2)] backdrop-blur-[2px] md:block"
          style={{ x: lensX, y: lensY, width: size, height: size, opacity }}
        >
          <span className="absolute left-[18%] top-[14%] size-[22%] rounded-full bg-white/45 blur-[2px]" />
          <span className="absolute inset-[7%] rounded-full border border-white/20" />
        </motion.div>
      )}
    </div>
  )
}
