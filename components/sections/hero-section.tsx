"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const titleLines = [
  { text: "DEVASURENDRA", overlay: "A" },
  { text: "GEMS AND", overlay: "D" },
  { text: "JEWELLERS", overlay: "S" },
];
const words = ["Devasurendra Gems and Jewellers", "ESTD 1971"];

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
    src: "/images/hero-side-4.jpg",
    alt: "Ruby earrings and gold rings",
    position: "right",
    span: 1,
  },
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      
      const rect = sectionRef.current.getBoundingClientRect();
      const scrollableHeight = window.innerHeight * 2;
      const scrolled = -rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / scrollableHeight));
      
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Text fades out first (0 to 0.2)
  const textOpacity = Math.max(0, 1 - (scrollProgress / 0.2));
  
  // Image transforms start after text fades (0.2 to 1)
  const imageProgress = Math.max(0, Math.min(1, (scrollProgress - 0.2) / 0.8));
  
  // Smooth interpolations - More balanced distribution
  const centerWidth = 100 - (imageProgress * 80); // 100% to 20% (same as each side image)
  const centerHeight = 100; // Always 100% height
  const sideWidth = imageProgress * 40; // 0% to 40% (20% per image, 2 images = 40%)
  const sideOpacity = imageProgress;
  const sideTranslateLeft = -100 + (imageProgress * 100); // -100% to 0%
  const sideTranslateRight = 100 - (imageProgress * 100); // 100% to 0%
  const borderRadius = 0; // No border radius
  const gap = imageProgress * 8; // 0px to 8px
  
  // Vertical offset for side columns to move them up on mobile
  const sideTranslateY = -(imageProgress * 15); // Move up by 15% when fully expanded

  // Smoothly crossfade from video to hero-side-0.jpg once the center container narrows more
  const rawCropFade = Math.max(0, Math.min(1, (imageProgress - 0.8) / 0.18));
  const croppedImageOpacity = rawCropFade * rawCropFade * (3 - 2 * rawCropFade);
  const isVideoHidden = croppedImageOpacity >= 0.999;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isVideoHidden) {
      video.pause();
    } else if (video.paused) {
      video.play().catch(() => {});
    }
  }, [isVideoHidden]);

  return (
    <section ref={sectionRef} className="relative bg-background">
      {/* Sticky container for scroll animation */}
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="flex h-full w-full items-center justify-center">
          {/* Bento Grid Container */}
          <div 
            className="relative flex h-full w-full items-stretch justify-center"
            style={{ gap: `${gap}px` }}
          >
            
            {/* Left Column */}
            <div 
              className="flex h-full flex-row will-change-transform"
              style={{
                width: `${sideWidth}%`,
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

            {/* Main Hero Media - Center */}
            <div 
              className="relative overflow-hidden will-change-transform"
              style={{
                width: `${centerWidth}%`,
                height: `${centerHeight}%`,
                flex: "0 0 auto",
                borderRadius: `${borderRadius}px`,
              }}
            >
              <video
                ref={videoRef}
                src="/images/hero-mono.mp4"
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
              />
              <Image
                src="/images/hero-side-0.jpg"
                alt="Modern DGJ jewellery collection with gemstone details"
                fill
                priority
                className="pointer-events-none absolute inset-0 z-[15] object-cover will-change-[opacity] transition-opacity duration-200 ease-out"
                style={{ opacity: croppedImageOpacity }}
              />
              <div
                className="pointer-events-none absolute inset-0 z-20 flex items-start justify-center pt-[25%] md:pt-[10%]"
                style={{ opacity: textOpacity }}
              >
                <div className="flex w-[min(94vw,1200px)] flex-col items-center text-center">
                  <h1 aria-label={words[0]} className="flex w-full max-w-full flex-col items-center text-[clamp(1.65rem,8.7vw,9rem)] font-semibold uppercase leading-[0.88] tracking-[-0.075em] md:text-[clamp(2.75rem,8.7vw,9rem)]">
                    {titleLines.map((line, index) => (
                      <span
                        key={line.text}
                        className="relative block whitespace-nowrap pl-[0.1em] pr-[0.175em] py-[0.04em] -my-[0.04em] animate-[slideUp_0.8s_ease-out_forwards] opacity-0"
                        style={{
                          ...goldTextGradient,
                          animationDelay: `${index * 0.08}s`,
                          transition: "all 1.5s",
                          transitionTimingFunction: "cubic-bezier(0.86, 0, 0.07, 1)",
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 select-none text-[1.15em] font-light leading-none tracking-[-0.12em] text-[#e3c978]/45 md:text-[1.5em]"
                        >
                          {line.overlay}
                        </span>
                        <span className="relative z-10">{line.text}</span>
                      </span>
                    ))}
                  </h1>
                  <p
                    className="mt-6 animate-[slideUp_0.8s_ease-out_0.45s_forwards] text-[clamp(0.7rem,1.2vw,1rem)] font-medium uppercase tracking-[0.45em] opacity-0"
                    style={goldTextGradient}
                  >
                    {words[1]}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div 
              className="flex h-full flex-row will-change-transform"
              style={{
                width: `${sideWidth}%`,
                gap: `${gap}px`,
                transform: `translateX(${sideTranslateRight}%) translateY(${sideTranslateY}%)`,
                opacity: sideOpacity,
              }}
            >
              {sideImages.filter(img => img.position === "right").map((img, idx) => (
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
      </div>

      {/* Tagline Section - Fixed at bottom */}
      <div 
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 px-4 pb-10 sm:px-6 sm:pb-12 md:px-12 md:pb-16 lg:px-20 lg:pb-20"
        style={{ opacity: textOpacity }}
      >
        <p className="dgj-hero-tagline mx-auto max-w-5xl">
          Rare stones, timeless craft
          <br />
          made for generations.
        </p>
      </div>

      {/* Scroll space to enable animation */}
      <div className="h-[200vh]" />
    </section>
  );
}
