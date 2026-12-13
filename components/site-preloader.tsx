"use client";

import { useEffect, useRef, useState } from "react";

// Persists across Next.js client-side route transitions, resets on full page load / refresh
let hasPlayedPreloader = false;

type Phase = "loading" | "revealing" | "opening" | "done";

export function SitePreloader() {
  const [phase, setPhase] = useState<Phase>(() => (hasPlayedPreloader ? "done" : "loading"));
  const [displayProgress, setDisplayProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetProgressRef = useRef(0);
  const displayProgressRef = useRef(0);
  const allReadyRef = useRef(false);
  const startedAtRef = useRef<number>(0);
  const reducedMotionRef = useRef(false);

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
    startedAtRef.current = performance.now();

    const weights = {
      fonts: 15,
      video: 45,
      images: 30,
      catalog: 10,
    };
    const progress = {
      fonts: 0,
      video: 0,
      images: 0,
      catalog: 0,
    };

    const syncTarget = () => {
      const total =
        progress.fonts * weights.fonts +
        progress.video * weights.video +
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

    // 2. Critical hero video (multi-codec <video data-hero-video="true">)
    let videoCleanup: (() => void) | null = null;
    const videoPromise = new Promise<void>((resolve) => {
      let settled = false;
      let videoTimeoutId = 0;
      let bindRaf = 0;
      let bindAttempts = 0;

      const done = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(videoTimeoutId);
        if (bindRaf) window.cancelAnimationFrame(bindRaf);
        videoCleanup?.();
        videoCleanup = null;
        if (!cancelled) {
          progress.video = 1;
          syncTarget();
        }
        resolve();
      };

      const getBufferedAhead = (video: HTMLVideoElement): number => {
        try {
          const current = video.currentTime || 0;
          for (let i = 0; i < video.buffered.length; i += 1) {
            const start = video.buffered.start(i);
            const end = video.buffered.end(i);
            if (current >= start - 0.1 && current <= end) {
              return end - current;
            }
          }
          return video.buffered.length > 0 ? video.buffered.end(0) : 0;
        } catch {
          return 0;
        }
      };

      const bindToVideo = () => {
        if (cancelled || settled) return;
        const videoEl = document.querySelector<HTMLVideoElement>('video[data-hero-video="true"]');
        const hasSources = Boolean(videoEl && videoEl.querySelectorAll("source").length > 0);

        if (!videoEl || !hasSources) {
          bindAttempts += 1;
          if (bindAttempts >= 20) {
            done();
            return;
          }
          bindRaf = window.requestAnimationFrame(bindToVideo);
          return;
        }

        const hasSmoothBuffer = () =>
          videoEl.readyState >= 4 ||
          (videoEl.readyState >= 3 && getBufferedAhead(videoEl) >= 3.5);

        if (hasSmoothBuffer()) {
          done();
          return;
        }

        const onProgress = () => {
          if (cancelled || settled) return;
          if (hasSmoothBuffer()) {
            done();
            return;
          }
          const ahead = getBufferedAhead(videoEl);
          if (ahead > 0) {
            progress.video = Math.max(progress.video, Math.min(0.92, ahead / 3.5));
            syncTarget();
          } else if (videoEl.readyState >= 2) {
            progress.video = Math.max(progress.video, 0.5);
            syncTarget();
          }
        };

        const onCanPlayThrough = () => done();
        const onError = () => done();

        const cleanup = () => {
          videoEl.removeEventListener("progress", onProgress);
          videoEl.removeEventListener("loadeddata", onProgress);
          videoEl.removeEventListener("canplay", onProgress);
          videoEl.removeEventListener("canplaythrough", onCanPlayThrough);
          videoEl.removeEventListener("error", onError);
        };
        videoCleanup = cleanup;

        videoEl.addEventListener("progress", onProgress);
        videoEl.addEventListener("loadeddata", onProgress);
        videoEl.addEventListener("canplay", onProgress);
        videoEl.addEventListener("canplaythrough", onCanPlayThrough);
        videoEl.addEventListener("error", onError);
      };

      bindRaf = window.requestAnimationFrame(bindToVideo);
      videoCleanup = () => window.cancelAnimationFrame(bindRaf);

      videoTimeoutId = window.setTimeout(done, 4500);
    });

    // 3. Critical hero split images (device-aware) + logo
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const criticalImageUrls = isMobile
      ? [
          "/images/dgj-logo-preloader.webp",
          "/images/hero-side-0.png",
          "/images/hero-side-3.png",
        ]
      : [
          "/images/dgj-logo-preloader.webp",
          "/images/hero-side-0.png",
          "/images/hero-side-1.jpg",
          "/images/hero-side-2.png",
          "/images/hero-side-3.png",
          "/images/hero-side-4.png",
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

    // Safety ceiling (5.5s max)
    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        targetProgressRef.current = 100;
        allReadyRef.current = true;
      }
    }, 5500);

    Promise.all([fontsPromise, videoPromise, imagesPromise, catalogPromise]).then(() => {
      if (!cancelled) {
        targetProgressRef.current = 100;
        allReadyRef.current = true;
        window.clearTimeout(safetyTimer);
      }
    });

    let rafId = 0;
    let revealTimer = 0;
    let doneTimer = 0;
    let revealTriggered = false;
    const MIN_VISIBLE_MS = 850;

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
        setPhase("revealing");

        const isReduced = reducedMotionRef.current;
        revealTimer = window.setTimeout(() => {
          if (cancelled) return;
          const heroVideo = document.querySelector<HTMLVideoElement>('video[data-hero-video="true"]');
          if (heroVideo && heroVideo.paused) {
            heroVideo.play().catch(() => {});
          }
          setPhase("opening");
          doneTimer = window.setTimeout(() => {
            if (cancelled) return;
            hasPlayedPreloader = true;
            setPhase("done");
          }, isReduced ? 260 : 780);
        }, isReduced ? 80 : 180);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      videoCleanup?.();
      window.clearTimeout(safetyTimer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(doneTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (phase === "done") return null;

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

        {/* Minimal Loading Percentage (pl-[0.32em] offsets trailing tracking) */}
        <p className="mt-6 pl-[0.32em] text-center text-[11px] font-medium uppercase tracking-[0.32em] tabular-nums text-neutral-500 dark:text-neutral-400">
          {roundedPct}%
        </p>
      </div>
    </div>
  );
}
