"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

type MenuItem = {
  label: string;
  target: string;
};

const defaultItems: MenuItem[] = [
  { label: "Products", target: "/products" },
  { label: "Gallery", target: "/gallery" },
  { label: "Collections", target: "#gallery" },
  { label: "Our story", target: "/our-story" },
  { label: "About", target: "#about" },
];

function MenuButton({
  item,
  isOpen,
  index,
  onNavigate,
}: {
  item: MenuItem;
  isOpen: boolean;
  index: number;
  onNavigate: (target: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const animatingRef = useRef(false);
  const pendingLeaveRef = useRef(false);
  const chars = item.label.split("");
  const lockDuration = 30 * chars.length + 300;

  const handleEnter = useCallback(() => {
    pendingLeaveRef.current = false;
    if (hovered) return;
    setHovered(true);
    animatingRef.current = true;
    window.setTimeout(() => {
      animatingRef.current = false;
      if (pendingLeaveRef.current) {
        pendingLeaveRef.current = false;
        setHovered(false);
      }
    }, lockDuration);
  }, [hovered, lockDuration]);

  const handleLeave = useCallback(() => {
    if (animatingRef.current) pendingLeaveRef.current = true;
    else setHovered(false);
  }, []);

  return (
    <motion.button
      type="button"
      onClick={() => onNavigate(item.target)}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className="overflow-hidden text-[22px] uppercase leading-none text-[#f7f1ed]"
      style={{ fontFamily: "'Inter', sans-serif", letterSpacing: "-0.03em", height: "1em" }}
      animate={{ opacity: isOpen ? 1 : 0 }}
      transition={{ duration: 0.4, delay: isOpen ? 0.4 + 0.08 * index : 0, ease }}
    >
      <span className="flex justify-center">
        {chars.map((char, charIndex) => (
          <span key={`${char}-${charIndex}`} className="inline-block overflow-hidden" style={{ height: "1em" }}>
            <span
              className="flex flex-col"
              style={{
                transitionProperty: hovered ? "transform" : "none",
                transitionDuration: hovered ? "800ms" : "0ms",
                transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                transitionDelay: hovered ? `${30 * charIndex}ms` : "0ms",
                transform: hovered ? "translateY(-50%)" : "translateY(0%)",
              }}
            >
              <span className="block" style={{ height: "1em", lineHeight: "1em" }}>{char}</span>
              <span className="block" style={{ height: "1em", lineHeight: "1em" }} aria-hidden>{char}</span>
            </span>
          </span>
        ))}
      </span>
    </motion.button>
  );
}

export default function LiquidMorphFloatingMenu({ items = defaultItems }: { items?: MenuItem[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  const navigate = (target: string) => {
    if (target.startsWith("/")) {
      window.location.href = target;
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
      setIsOpen(false);
    }
  };

  return (
    <motion.div
      ref={containerRef}
      className="fixed left-1/2 top-4 z-[100] block -translate-x-1/2 md:hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
    >
      <motion.div
        className="relative flex flex-col overflow-hidden"
        onClick={() => !isOpen && setIsOpen(true)}
        animate={{ width: isOpen ? 286 : 166, height: isOpen ? 348 : 52, borderRadius: isOpen ? 32 : 72 }}
        whileHover={isOpen ? undefined : { scale: 1.05 }}
        transition={{ duration: 0.8, ease, height: { duration: isOpen ? 0.8 : 0.15 } }}
        style={{ fontFamily: "'Inter', sans-serif", letterSpacing: "-0.02em", cursor: isOpen ? "default" : "pointer" }}
      >
        <motion.div
          className="absolute inset-0 border border-white/35 bg-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.24)] backdrop-blur-2xl"
          animate={{ backgroundColor: isOpen || isScrolled ? "rgba(12,12,14,0.72)" : "rgba(255,255,255,0.18)", borderColor: isOpen || isScrolled ? "rgba(255,255,255,0.26)" : "rgba(255,255,255,0.42)" }}
          transition={{ duration: isOpen ? 0.1 : 0.3, ease }}
          style={{ borderRadius: "inherit", WebkitBackdropFilter: "blur(24px)" }}
        />
        <motion.div
          className="absolute left-1/2 bg-white/10 blur-2xl"
          style={{ width: "200%", height: "200%", borderRadius: "50%", x: "-50%" }}
          animate={{ bottom: isOpen ? "-20%" : "-200%" }}
          transition={{ duration: 0.8, ease, delay: isOpen ? 0.1 : 0 }}
        />
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 overflow-hidden" style={{ pointerEvents: isOpen ? "auto" : "none", opacity: isOpen ? 1 : 0 }}>
          {items.map((item, index) => <MenuButton key={item.target} item={item} isOpen={isOpen} index={index} onNavigate={navigate} />)}
        </div>
        <motion.div
          className="relative z-10 flex h-[52px] w-full shrink-0 cursor-pointer items-center justify-between"
          onClick={() => setIsOpen((open) => !open)}
          animate={{ paddingLeft: isOpen ? 24 : 20, paddingRight: isOpen ? 24 : 20, paddingBottom: isOpen ? 24 : 0 }}
          transition={{ duration: 0.8, ease }}
        >
          <div className="flex items-center gap-2">
            <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-LfmDX4yRRclB5jdON7jpEcy9qHDhY2.png" alt="DGJ logo" className="h-8 w-12 object-contain object-left" />
            <motion.span className="text-sm leading-none" animate={{ color: "#ffffff" }} transition={{ duration: 0.3, ease }}>Menu</motion.span>
          </div>
          <span className="relative flex size-6 items-center justify-center">
            <motion.span className="absolute block h-0.5 w-[18px] rounded-full" animate={{ rotate: isOpen ? 45 : 0, y: isOpen ? 0 : -3, backgroundColor: "#ffffff" }} transition={{ duration: 0.4, ease }} />
            <motion.span className="absolute block h-0.5 w-[18px] rounded-full" animate={{ rotate: isOpen ? -45 : 0, y: isOpen ? 0 : 3, backgroundColor: "#ffffff" }} transition={{ duration: 0.4, ease }} />
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
