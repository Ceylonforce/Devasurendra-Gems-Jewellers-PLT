"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Moon, Sun } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { cn } from "@/lib/utils"

type AnimatedThemeTogglerProps = { className?: string }

export function AnimatedThemeToggler({ className }: AnimatedThemeTogglerProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem("theme")
    const enabled = stored ? stored === "dark" : document.documentElement.classList.contains("dark")
    setDarkMode(enabled)
    document.documentElement.classList.toggle("dark", enabled)
  }, [])

  const onToggle = useCallback(() => {
    if (!buttonRef.current) return
    const toggleTheme = () => {
      const toggled = !darkMode
      setDarkMode(toggled)
      document.documentElement.classList.toggle("dark", toggled)
      localStorage.setItem("theme", toggled ? "dark" : "light")
    }
    if ("startViewTransition" in document) {
      document.startViewTransition(() => flushSync(toggleTheme))
    } else {
      toggleTheme()
    }
  }, [darkMode])

  return (
    <button ref={buttonRef} onClick={onToggle} aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"} className={cn("group relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-foreground/15 bg-background/70 text-foreground shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/30 hover:bg-background hover:shadow-md", className)} type="button">
      <AnimatePresence mode="wait" initial={false}>
        {darkMode ? <motion.span key="sun" initial={{ opacity: 0, scale: .55, rotate: 25 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0 }} transition={{ duration: .33 }}><Sun className="h-4 w-4" /></motion.span> : <motion.span key="moon" initial={{ opacity: 0, scale: .55, rotate: -25 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0 }} transition={{ duration: .33 }}><Moon className="h-4 w-4" /></motion.span>}
      </AnimatePresence>
    </button>
  )
}

export default AnimatedThemeToggler
