"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const titleLines = [
  { text: "DEVASURENDRA", overlay: "A" },
  { text: "JEWELLERS", overlay: "D" },
  { text: "(PVT) LTD", overlay: "S" },
];
const words = ["Devasurendra Jewellers (Pvt) Ltd", "ESTD 1971"];

const goldTextGradient = {
  background: "linear-gradient(132deg, #c9bd97 0%, #b79a5c 33%, #b07c21 66%, #d0c3af 100%)",
  color: "transparent",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

const sideImages = [
  {
    src: "/images/hero-side-1.jpg",
    alt: "Gold gemstone necklace on a dark velvet surface",
    position: "left",
    span: 1,
  },
  {
    src: "/images/hero-side-2.png",
    alt: "Sapphire and emerald jewellery details",
    position: "left",
    span: 1,
  },
  {
    src: "/images/hero-side-3.png",
    alt: "Diamond bracelet in a luxury jewellery setting",
    position: "right",
    span: 1,
  },
  {
    src: "/images/hero-side-4.png",
    alt: "Ruby earrings and gold rings",
    position: "right",
    span: 1,
  },
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [viewport, setViewport] = useState<"pending" | "mobile" | "desktop">("pending");
  const isMobile = viewport === "mobile";
  const isViewportReady = viewport !== "pending";

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setViewport(media.matches ? "mobile" : "desktop");
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let rafId: number | null = null;

    const updateScroll = () => {
      rafId = null;
      if (!sectionRef.current) return;

      const rect = sectionRef.current.getBoundingClientRect();
      const scrollableHeight = window.innerHeight * 2;
      const scrolled = -rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / scrollableHeight));

      setScrollProgress((prev) => (Math.abs(prev - progress) < 0.001 ? prev : progress));
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    updateScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  // Text fades out first (0 to 0.2)
  const textOpacity = Math.max(0, 1 - (scrollProgress / 0.2));

  // Desktop image transforms start after text fades (0.2 to 1)
  const imageProgress = Math.max(0, Math.min(1, (scrollProgress - 0.2) / 0.8));

  // Mobile 2-phase choreography:
  // Phase 1 (0.2 -> 0.48): hero video finishes and fades out cleanly
  // Phase 2 (0.42 -> 0.92): screen splits into two equal halves showing hero-side-0.png and hero-side-3.png
  const mobileVideoFade = Math.max(0, Math.min(1, (scrollProgress - 0.22) / 0.26));
  const easedMobileVideoFade = mobileVideoFade * mobileVideoFade * (3 - 2 * mobileVideoFade);
  const mobileVideoOpacity = 1 - easedMobileVideoFade;
  const mobileVideoScale = 1 + easedMobileVideoFade * 0.06;

  const mobileSplitRaw = Math.max(0, Math.min(1, (scrollProgress - 0.42) / 0.5));
  const mobileSplitProgress = mobileSplitRaw * mobileSplitRaw * (3 - 2 * mobileSplitRaw);
  const mobileSplitImageScale = 1.08 - mobileSplitProgress * 0.08;

  // Desktop smooth interpolations (5 horizontal columns)
  const gap = imageProgress * 8;
  const centerWidthStyle = `${100 - imageProgress * 80}%`; // Desktop: 100% to 20%
  const leftSideWidthStyle = `${imageProgress * 40}%`;
  const rightSideWidthStyle = `${imageProgress * 40}%`;
  const sideOpacity = imageProgress;
  const sideTranslateLeft = -100 + (imageProgress * 100); // -100% to 0%
  const sideTranslateRight = 100 - (imageProgress * 100); // 100% to 0%
  const borderRadius = 0;
  const sideTranslateY = -(imageProgress * 15);

  const rightVisibleImages = sideImages.filter((img) => img.position === "right");

  // Desktop crossfade from video to hero-side-0.png once center container narrows
  const rawCropFade = Math.max(0, Math.min(1, (imageProgress - 0.8) / 0.18));
  const croppedImageOpacity = rawCropFade * rawCropFade * (3 - 2 * rawCropFade);
  const isVideoHidden = isMobile ? mobileVideoOpacity <= 0.005 : croppedImageOpacity >= 0.999;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isViewportReady) return;

    if (isVideoHidden) {
      video.pause();
    } else if (video.paused) {
      video.play().catch(() => { });
    }
  }, [isVideoHidden, isViewportReady, viewport]);

  return (
    <section ref={sectionRef} className="relative bg-background">
      {/* Sticky container for scroll animation */}
      <div className="sticky top-0 h-lvh overflow-hidden bg-black">
        {isMobile ? (
          <div className="relative h-full w-full overflow-hidden">
            {/* Phase 1 (Mobile): Full-screen Hero Video & Title Animation */}
            <div
              className="absolute inset-0 z-20 overflow-hidden will-change-[opacity,transform]"
              style={{
                opacity: mobileVideoOpacity,
                visibility: isVideoHidden ? "hidden" : "visible",
              }}
            >
              <video
                key={viewport}
                ref={videoRef}
                data-hero-video="true"
                poster="/images/hero-poster-mobile.jpg"
                aria-label="Modern DGJ jewellery collection with gemstone details"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className="absolute inset-0 h-full w-full object-cover will-change-transform"
                style={{ transform: `scale(${mobileVideoScale})` }}
              >
                {isViewportReady && (
                  <>
                    <source
                      src="/images/hero-mono-mobile.av1.mp4?v=4"
                      type='video/mp4; codecs="av01.0.08M.08.0.111.01.01.01.0"'
                    />
                    <source
                      src="/images/hero-mono-mobile.hevc.mp4?v=4"
                      type='video/mp4; codecs="hvc1.1.6.L120.B0"'
                    />
                    <source
                      src="/images/hero-mono-mobile.mp4?v=4"
                      type='video/mp4; codecs="avc1.640028"'
                    />
                    <source src="/images/hero-mono-mobile.mp4?v=4" type="video/mp4" />
                  </>
                )}
              </video>
              <div
                className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4"
                style={{ opacity: textOpacity }}
              >
                <div className="flex w-[min(94vw,1200px)] flex-col items-center text-center">
                  <h1 aria-label={words[0]} className="flex w-full max-w-full flex-col items-center text-[clamp(1.65rem,8.7vw,9rem)] font-semibold uppercase leading-[0.88] tracking-[-0.075em] md:text-[clamp(2.75rem,8.7vw,9rem)]">
                    {titleLines.map((line, index) => (
                      <span
                        key={line.text}
                        className="relative block whitespace-nowrap pl-[0.1em] pr-[0.175em] py-[0.04em] -my-[0.04em] animate-[slideUp_0.8s_ease-out_forwards] opacity-0"
                        style={{
                          animationDelay: `${index * 0.08}s`,
                          transition: "all 1.5s",
                          transitionTimingFunction: "cubic-bezier(0.86, 0, 0.07, 1)",
                        }}
                      >
                        <span className="relative z-10 inline-block px-[0.1em]" style={goldTextGradient}>
                          {line.text}
                        </span>
                      </span>
                    ))}
                  </h1>
                  <p
                    className="mt-6 animate-[slideUp_0.8s_ease-out_0.45s_forwards] pl-[0.45em] text-[clamp(1rem,2vw,1.5rem)] font-medium uppercase tracking-[0.45em] opacity-0"
                    style={goldTextGradient}
                  >
                    {words[1]}
                  </p>
                </div>
              </div>
            </div>

            {/* Phase 2 (Mobile): Split screen vertically (left 50% / right 50%) after the hero animation */}
            <div className="absolute inset-0 z-10 grid h-full w-full grid-cols-2 gap-2 bg-black p-2">
              <div
                className="relative h-full w-full overflow-hidden rounded-xl will-change-[opacity,transform]"
                style={{
                  opacity: mobileSplitProgress,
                  transform: `translate3d(${(1 - mobileSplitProgress) * -18}%, 0, 0)`,
                }}
              >
                <Image
                  src="/images/hero-side-0.png"
                  alt="Modern DGJ jewellery collection with gemstone details"
                  fill
                  priority
                  className="object-cover object-center will-change-transform"
                  style={{ transform: `scale(${mobileSplitImageScale})` }}
                />
              </div>
              <div
                className="relative h-full w-full overflow-hidden rounded-xl will-change-[opacity,transform]"
                style={{
                  opacity: mobileSplitProgress,
                  transform: `translate3d(${(1 - mobileSplitProgress) * 18}%, 0, 0)`,
                }}
              >
                <Image
                  src="/images/hero-side-3.png"
                  alt="Ruby and diamond luxury ring"
                  fill
                  priority
                  className="object-cover object-center will-change-transform"
                  style={{ transform: `scale(${mobileSplitImageScale})` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            {/* Bento Grid Container (Desktop 5-column horizontal split) */}
            <div
              className="relative flex h-full w-full flex-row items-stretch justify-center"
              style={{ gap: `${gap}px` }}
            >

              {/* Left Column (Desktop) */}
              <div
                className="flex h-full flex-row will-change-transform"
                style={{
                  width: leftSideWidthStyle,
                  gap: `${gap}px`,
                  transform: `translateX(${sideTranslateLeft}%) translateY(${sideTranslateY}%)`,
                  opacity: sideOpacity,
                }}
              >
                {sideImages.filter(img => img.position === "left").map((img, idx) => (
                  <div
                    key={idx}
                    className="relative h-full overflow-hidden will-change-transform"
                    style={{
                      flex: img.span,
                      borderRadius: `${borderRadius}px`,
                    }}
                  >
                    <Image
                      src={img.src || "/placeholder.svg"}
                      alt={img.alt}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>

              {/* Main Hero Media - Center (Desktop) */}
              <div
                className="relative overflow-hidden will-change-transform"
                style={{
                  width: centerWidthStyle,
                  height: "100%",
                  flex: "0 0 auto",
                  borderRadius: `${borderRadius}px`,
                }}
              >
                <video
                  key={viewport}
                  ref={videoRef}
                  data-hero-video="true"
                  poster="/images/hero-poster.jpg"
                  aria-label="Modern DGJ jewellery collection with gemstone details"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="absolute inset-0 z-10 h-full w-full object-cover"
                  style={{
                    opacity: isVideoHidden ? 0 : 1,
                    visibility: isVideoHidden ? "hidden" : "visible",
                  }}
                >
                  {isViewportReady && (
                    <>
                      <source
                        src="/images/hero-mono.av1.mp4?v=3"
                        type='video/mp4; codecs="av01.0.08M.08.0.111.01.01.01.0"'
                      />
                      <source
                        src="/images/hero-mono.vp9.webm?v=3"
                        type='video/webm; codecs="vp9"'
                      />
                      <source
                        src="/images/hero-mono.mp4?v=3"
                        type='video/mp4; codecs="avc1.640028"'
                      />
                      <source src="/images/hero-mono.mp4?v=3" type="video/mp4" />
                    </>
                  )}
                </video>
                <Image
                  src="/images/hero-side-0.png"
                  alt="Modern DGJ jewellery collection with gemstone details"
                  fill
                  priority
                  className="pointer-events-none absolute inset-0 z-[15] object-cover object-center will-change-[opacity] transition-opacity duration-200 ease-out"
                  style={{ opacity: croppedImageOpacity }}
                />
                <div
                  className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4"
                  style={{ opacity: textOpacity }}
                >
                  <div className="flex w-[min(94vw,1200px)] flex-col items-center text-center">
                    <h1 aria-label={words[0]} className="flex w-full max-w-full flex-col items-center text-[clamp(1.65rem,8.7vw,9rem)] font-semibold uppercase leading-[0.88] tracking-[-0.075em] md:text-[clamp(2.75rem,8.7vw,9rem)]">
                      {titleLines.map((line, index) => (
                        <span
                          key={line.text}
                          className="relative block whitespace-nowrap pl-[0.1em] pr-[0.175em] py-[0.04em] -my-[0.04em] animate-[slideUp_0.8s_ease-out_forwards] opacity-0"
                          style={{
                            animationDelay: `${index * 0.08}s`,
                            transition: "all 1.5s",
                            transitionTimingFunction: "cubic-bezier(0.86, 0, 0.07, 1)",
                          }}
                        >
                          <span className="relative z-10 inline-block px-[0.1em]" style={goldTextGradient}>
                            {line.text}
                          </span>
                        </span>
                      ))}
                    </h1>
                    <p
                      className="mt-6 animate-[slideUp_0.8s_ease-out_0.45s_forwards] pl-[0.45em] text-[clamp(1rem,2vw,1.5rem)] font-medium uppercase tracking-[0.45em] opacity-0"
                      style={goldTextGradient}
                    >
                      {words[1]}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column (Desktop) */}
              <div
                className="flex h-full flex-row will-change-transform"
                style={{
                  width: rightSideWidthStyle,
                  gap: `${gap}px`,
                  transform: `translateX(${sideTranslateRight}%) translateY(${sideTranslateY}%)`,
                  opacity: sideOpacity,
                }}
              >
                {rightVisibleImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative h-full overflow-hidden will-change-transform"
                    style={{
                      flex: img.span,
                      borderRadius: `${borderRadius}px`,
                    }}
                  >
                    <Image
                      src={img.src || "/placeholder.svg"}
                      alt={img.alt}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}
      </div>

      {/* Scroll space to enable animation */}
      <div className="h-[200vh]" />
    </section>
  );
}
