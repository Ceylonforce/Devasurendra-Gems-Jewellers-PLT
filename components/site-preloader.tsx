"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  needsDeviceMotionPermission,
  requestDeviceMotionPermission,
} from "@/components/ui/golden-sparkle-canvas";

// Persists across Next.js client-side route transitions, resets on full page load / refresh
let hasPlayedPreloader = false;

type Phase = "loading" | "ready" | "revealing" | "opening" | "done";

export function SitePreloader() {
  const [phase, setPhase] = useState<Phase>(() => (hasPlayedPreloader ? "done" : "loading"));
  const [displayProgress, setDisplayProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetProgressRef = useRef(0);
  const displayProgressRef = useRef(0);
  const allReadyRef = useRef(false);
  const startedAtRef = useRef<number>(0);
  const reducedMotionRef = useRef(false);
  const revealTimerRef = useRef(0);
  const doneTimerRef = useRef(0);
  const cancelledRef = useRef(false);
  const enteringRef = useRef(false);

  const startRevealSequence = useCallback(() => {
    if (cancelledRef.current) return;
    setPhase("revealing");

    const isReduced = reducedMotionRef.current;
    revealTimerRef.current = window.setTimeout(() => {
      if (cancelledRef.current) return;
      setPhase("opening");
      doneTimerRef.current = window.setTimeout(() => {
        if (cancelledRef.current) return;
        hasPlayedPreloader = true;
        setPhase("done");
      }, isReduced ? 260 : 780);
    }, isReduced ? 80 : 180);
  }, []);

  const handleExplore = async () => {
    if (enteringRef.current) return;
    enteringRef.current = true;

    // Call requestPermission synchronously inside the button tap gesture for iOS Safari
    const permissionPromise = requestDeviceMotionPermission();
    await permissionPromise.catch(() => {});

    startRevealSequence();
  };

  // Lock page scroll while preloader is active
  useEffect(() => {
    if (phase === "done") return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [phase]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedMotionRef.current = mq.matches;
      setReducedMotion(mq.matches);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Track essential above-the-fold resources + smooth progress interpolation
  useEffect(() => {
    if (hasPlayedPreloader) {
      setPhase("done");
      return;
    }

    let cancelled = false;
    cancelledRef.current = false;
    startedAtRef.current = performance.now();

    const weights = {
      fonts: 20,
      images: 55,
      catalog: 25,
    };
    const progress = {
      fonts: 0,
      images: 0,
      catalog: 0,
    };

    const syncTarget = () => {
      const total =
        progress.fonts * weights.fonts +
        progress.images * weights.images +
        progress.catalog * weights.catalog;
      targetProgressRef.current = Math.min(100, Math.max(targetProgressRef.current, total));
    };

    // 1. Web fonts
    const fontsPromise = (async () => {
      try {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
      } catch {
        // Ignore font API errors
      } finally {
        if (!cancelled) {
          progress.fonts = 1;
          syncTarget();
        }
      }
    })();

    // 2. Critical hero split images (device-aware WebP) + logo
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const criticalImageUrls = isMobile
      ? [
          "/images/dgj-logo-preloader.webp",
          "/images/hero-side-0.webp",
          "/images/hero-side-3.webp",
        ]
      : [
          "/images/dgj-logo-preloader.webp",
          "/images/hero-side-0.webp",
          "/images/hero-side-1.jpg",
          "/images/hero-side-2.webp",
          "/images/hero-side-3.webp",
          "/images/hero-side-4.webp",
        ];

    let loadedImages = 0;
    const imagesPromise = Promise.all(
      criticalImageUrls.map(
        (url) =>
          new Promise<void>((resolve) => {
            const img = new window.Image();
            const finish = () => {
              loadedImages += 1;
              if (!cancelled) {
                progress.images = loadedImages / criticalImageUrls.length;
                syncTarget();
              }
              resolve();
            };
            img.onload = () => {
              if (typeof img.decode === "function") {
                img.decode().catch(() => {}).finally(finish);
              } else {
                finish();
              }
            };
            img.onerror = finish;
            img.src = url;
          })
      )
    );

    // 4. Warm catalog endpoints
    const catalogPromise = Promise.allSettled([
      fetch("/api/home-collection"),
      fetch("/api/products"),
    ]).finally(() => {
      if (!cancelled) {
        progress.catalog = 1;
        syncTarget();
      }
    });

    // Safety ceiling (2.8s max)
    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        targetProgressRef.current = 100;
        allReadyRef.current = true;
      }
    }, 2800);

    Promise.all([fontsPromise, imagesPromise, catalogPromise]).then(() => {
      if (!cancelled) {
        targetProgressRef.current = 100;
        allReadyRef.current = true;
        window.clearTimeout(safetyTimer);
      }
    });

    let rafId = 0;
    let revealTriggered = false;
    const MIN_VISIBLE_MS = 650;

    const tick = () => {
      if (cancelled) return;

      const elapsed = performance.now() - startedAtRef.current;
      const warmFloor = Math.min(18, (elapsed / 400) * 18);
      const desired = Math.max(targetProgressRef.current, allReadyRef.current ? 100 : warmFloor);

      const diff = desired - displayProgressRef.current;
      const step =
        allReadyRef.current && elapsed >= MIN_VISIBLE_MS
          ? Math.max(diff * 0.16, 1.5)
          : diff * 0.09;
      displayProgressRef.current = Math.min(100, displayProgressRef.current + Math.max(0, step));

      setDisplayProgress(displayProgressRef.current);

      if (allReadyRef.current && displayProgressRef.current >= 99.6 && elapsed >= MIN_VISIBLE_MS && !revealTriggered) {
        revealTriggered = true;
        setDisplayProgress(100);

        const requiresIosMotionTap =
          !reducedMotionRef.current &&
          window.isSecureContext &&
          needsDeviceMotionPermission();

        if (requiresIosMotionTap) {
          setPhase("ready");
        } else {
          startRevealSequence();
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelledRef.current = true;
      window.clearTimeout(safetyTimer);
      window.clearTimeout(revealTimerRef.current);
      window.clearTimeout(doneTimerRef.current);
      window.cancelAnimationFrame(rafId);
    };
  }, [startRevealSequence]);

  if (phase === "done") return null;

  const isReady = phase === "ready";
  const isRevealing = phase === "revealing";
  const isOpening = phase === "opening";
  const pct = Math.min(100, Math.max(0, displayProgress));
  const roundedPct = Math.round(pct);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading Devasurendra Jewellers, ${roundedPct} percent`}
      className={`fixed inset-0 z-[200] flex h-lvh w-screen flex-col items-center justify-center select-none overflow-hidden bg-white text-neutral-900 dark:bg-black dark:text-white will-change-transform ${
        isOpening ? "pointer-events-none" : "pointer-events-auto"
      }`}
      style={{
        transform:
          !reducedMotion && isOpening
            ? "translate3d(0, -100%, 0)"
            : "translate3d(0, 0, 0)",
        opacity: reducedMotion && isOpening ? 0 : 1,
        transition: reducedMotion
          ? "opacity 260ms ease-out"
          : "transform 760ms cubic-bezier(0.76, 0, 0.24, 1)",
      }}
    >
      <style jsx>{`
        @keyframes dgjShimmer {
          0% {
            transform: translate3d(-120%, 0, 0);
          }
          100% {
            transform: translate3d(120%, 0, 0);
          }
        }
        .dgj-shimmer-sweep {
          animation: dgjShimmer 1.45s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>

      {/* Centered Logo with YouTube-style Shimmer + Percentage */}
      <div
        className={`relative z-10 flex w-full flex-col items-center justify-center px-6 text-center transition-opacity duration-200 ease-out ${
          isRevealing ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="relative mx-auto w-[170px] overflow-hidden sm:w-[220px]">
          {/* Base muted skeleton logo */}
          <img
            src="/images/dgj-logo-preloader.webp"
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            className="block h-auto w-full object-contain opacity-20 grayscale"
          />

          {/* Progressive gold color fill */}
          <img
            src="/images/dgj-logo-preloader.webp"
            alt="Devasurendra Jewellers emblem"
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 block h-auto w-full object-contain"
            style={{
              clipPath: `inset(${100 - pct}% 0 0 0)`,
              transition: "clip-path 120ms linear",
            }}
          />

          {/* YouTube-style diagonal shimmer sweep masked to the logo */}
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{
                WebkitMaskImage: "url('/images/dgj-logo-preloader.webp')",
                maskImage: "url('/images/dgj-logo-preloader.webp')",
                WebkitMaskSize: "contain",
                maskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
                maskPosition: "center",
              }}
            >
              <div
                className="dgj-shimmer-sweep h-full w-full will-change-transform"
                style={{
                  background:
                    "linear-gradient(105deg, transparent 25%, rgba(255,255,255,0.65) 50%, transparent 75%)",
                }}
              />
            </div>
          )}
        </div>

        {/* Minimal Loading Percentage OR iOS Explore Reveal Button */}
        {isReady ? (
          <div className="mt-7 flex flex-col items-center gap-3 animate-fade-in">
            <button
              type="button"
              onClick={handleExplore}
              className="group inline-flex items-center gap-2.5 rounded-full border border-[#c9a962]/55 bg-transparent px-7 py-3 text-[11px] font-medium uppercase tracking-[0.28em] text-neutral-900 dark:text-[#f5e1a4] transition-all hover:border-[#c9a962] hover:bg-[#c9a962]/10 active:scale-95"
            >
              <span className="pl-[0.28em]">Explore</span>
              <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
            <p className="pl-[0.24em] text-[9px] uppercase tracking-[0.24em] text-neutral-400 dark:text-neutral-500">
              Interactive Motion Experience
            </p>
          </div>
        ) : (
          <p className="mt-6 pl-[0.32em] text-center text-[11px] font-medium uppercase tracking-[0.32em] tabular-nums text-neutral-500 dark:text-neutral-400">
            {roundedPct}%
          </p>
        )}
      </div>
    </div>
  );
}
