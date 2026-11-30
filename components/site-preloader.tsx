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

  // Respect prefers-reduced-motion without restarting the loader effect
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

    // 2. Critical hero video (/images/hero-mono.mp4)
    let videoCleanup: (() => void) | null = null;
    const videoPromise = new Promise<void>((resolve) => {
      let settled = false;
      let videoTimeoutId = 0;

      const done = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(videoTimeoutId);
        videoCleanup?.();
        videoCleanup = null;
        if (!cancelled) {
          progress.video = 1;
          syncTarget();
        }
        resolve();
      };

      const bindToVideo = () => {
        if (cancelled || settled) return;
        const existingVideo = document.querySelector<HTMLVideoElement>('video[src*="hero-mono.mp4"]');
        const videoEl = existingVideo ?? document.createElement("video");
        if (!existingVideo) {
          videoEl.preload = "auto";
          videoEl.muted = true;
          videoEl.playsInline = true;
          videoEl.src = "/images/hero-mono.mp4";
        }

        if (videoEl.readyState >= 3) {
          done();
          return;
        }

        const onProgress = () => {
          if (cancelled || settled) return;
          try {
            if (videoEl.buffered.length > 0 && videoEl.duration > 0) {
              const bufferedFrac = Math.min(0.92, videoEl.buffered.end(0) / Math.min(videoEl.duration, 4));
              progress.video = Math.max(progress.video, bufferedFrac);
              syncTarget();
            } else if (videoEl.readyState >= 2) {
              progress.video = Math.max(progress.video, 0.75);
              syncTarget();
            }
          } catch {
            // Ignore buffered read errors
          }
        };

        const onCanPlay = () => done();
        const onError = () => done();

        const cleanup = () => {
          videoEl.removeEventListener("progress", onProgress);
          videoEl.removeEventListener("loadeddata", onProgress);
          videoEl.removeEventListener("canplay", onCanPlay);
          videoEl.removeEventListener("canplaythrough", onCanPlay);
          videoEl.removeEventListener("error", onError);
        };
        videoCleanup = cleanup;

        videoEl.addEventListener("progress", onProgress);
        videoEl.addEventListener("loadeddata", onProgress);
        videoEl.addEventListener("canplay", onCanPlay);
        videoEl.addEventListener("canplaythrough", onCanPlay);
        videoEl.addEventListener("error", onError);

        if (!existingVideo) {
          videoEl.load();
        }
      };

      const bindRaf = window.requestAnimationFrame(bindToVideo);
      videoCleanup = () => window.cancelAnimationFrame(bindRaf);

      videoTimeoutId = window.setTimeout(done, 4500);
    });

    // 3. Critical hero split images (device-aware) + preloader assets
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const criticalImageUrls = isMobile
      ? [
          "/images/dgj-logo-preloader.webp",
          "/images/curtain-left.webp",
          "/images/curtain-right.webp",
          "/images/hero-side-0.png",
          "/images/hero-side-3.png",
        ]
      : [
          "/images/dgj-logo-preloader.webp",
          "/images/curtain-left.webp",
          "/images/curtain-right.webp",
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
    const MIN_VISIBLE_MS = 950;

    const tick = () => {
      if (cancelled) return;

      const elapsed = performance.now() - startedAtRef.current;
      const warmFloor = Math.min(16, (elapsed / 420) * 16);
      const desired = Math.max(targetProgressRef.current, allReadyRef.current ? 100 : warmFloor);

      const diff = desired - displayProgressRef.current;
      const step = allReadyRef.current && elapsed >= MIN_VISIBLE_MS ? Math.max(diff * 0.15, 1.35) : diff * 0.09;
      displayProgressRef.current = Math.min(100, displayProgressRef.current + Math.max(0, step));

      setDisplayProgress(displayProgressRef.current);

      if (allReadyRef.current && displayProgressRef.current >= 99.6 && elapsed >= MIN_VISIBLE_MS && !revealTriggered) {
        revealTriggered = true;
        setDisplayProgress(100);
        setPhase("revealing");

        const isReduced = reducedMotionRef.current;
        revealTimer = window.setTimeout(() => {
          if (cancelled) return;
          const heroVideo = document.querySelector<HTMLVideoElement>('video[src*="hero-mono.mp4"]');
          if (heroVideo && heroVideo.paused) {
            heroVideo.play().catch(() => {});
          }
          setPhase("opening");
          doneTimer = window.setTimeout(() => {
            if (cancelled) return;
            hasPlayedPreloader = true;
            setPhase("done");
          }, isReduced ? 360 : 1120);
        }, isReduced ? 110 : 320);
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
      className={`fixed inset-0 z-[200] select-none overflow-hidden ${
        isOpening ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Deep Obsidian Stage Backdrop behind the Parted Velvet Curtains */}
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-opacity ease-out"
        style={{
          background:
            "radial-gradient(ellipse 40% 32% at 50% 0%, rgba(214, 162, 68, 0.16) 0%, rgba(72, 46, 12, 0.06) 44%, #060403 100%)",
          opacity: isOpening ? 0 : 1,
          transitionDuration: reducedMotion ? "360ms" : "780ms",
          transitionDelay: isOpening ? "140ms" : "0ms",
        }}
      />

      {/* Left Photorealistic Velvet Curtain Drape */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[50.8%] will-change-transform"
        style={{
          transform: !reducedMotion && isOpening ? "translate3d(-104%, 0, 0)" : "translate3d(0, 0, 0)",
          opacity: reducedMotion && isOpening ? 0 : 1,
          transition: reducedMotion
            ? "opacity 360ms ease-out"
            : "transform 1080ms cubic-bezier(0.76, 0, 0.24, 1)",
        }}
      >
        <img
          src="/images/curtain-left.webp"
          alt=""
          loading="eager"
          fetchPriority="high"
          className="h-full w-full object-fill"
        />
      </div>

      {/* Right Photorealistic Velvet Curtain Drape */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-[50.8%] will-change-transform"
        style={{
          transform: !reducedMotion && isOpening ? "translate3d(104%, 0, 0)" : "translate3d(0, 0, 0)",
          opacity: reducedMotion && isOpening ? 0 : 1,
          transition: reducedMotion
            ? "opacity 360ms ease-out"
            : "transform 1080ms cubic-bezier(0.76, 0, 0.24, 1)",
        }}
      >
        <img
          src="/images/curtain-right.webp"
          alt=""
          loading="eager"
          fetchPriority="high"
          className="h-full w-full object-fill"
        />
      </div>

      {/* Centered Official Logo & Inlaid Brushed-Gold Loading Bar */}
      <div
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 transition-opacity duration-400 ease-out"
        style={{ opacity: isRevealing || isOpening ? 0 : 1 }}
      >
        <img
          src="/images/dgj-logo-preloader.webp"
          alt="Devasurendra Jewellers emblem"
          loading="eager"
          fetchPriority="high"
          className="mt-8 h-auto w-[185px] object-contain sm:mt-12 sm:w-[250px]"
        />

        {/* Inlaid Brushed-Gold Architectural Rail with Diamond Finials */}
        <div className="mt-12 flex w-[min(74vw,340px)] items-center gap-2.5 sm:mt-14">
          {/* Left Diamond Finial */}
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rotate-45 border border-[#c9a962]/70 transition-colors duration-300"
            style={{
              backgroundColor: pct > 0 ? "#dfc17c" : "#0b0804",
            }}
          />

          {/* Recessed Bevel Track */}
          <div className="relative h-[7px] flex-1 rounded-full border border-[#c9a962]/35 bg-[#0a0704]/90 p-[1.5px]">
            <div
              className="h-full rounded-full"
              style={{
                width: `${pct}%`,
                background:
                  "linear-gradient(90deg, #7c5618 0%, #b88c38 38%, #e4c67a 80%, #f7e6b7 100%)",
                boxShadow: "inset 0 1px 0 rgba(255, 248, 224, 0.45)",
              }}
            />
          </div>

          {/* Right Diamond Finial */}
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rotate-45 border border-[#c9a962]/70 transition-colors duration-300"
            style={{
              backgroundColor: pct >= 99.5 ? "#f3dca1" : "#0b0804",
            }}
          />
        </div>
      </div>
    </div>
  );
}
