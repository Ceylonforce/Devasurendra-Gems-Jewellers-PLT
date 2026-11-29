"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useCallback } from "react";

export function GallerySection() {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const rafRef = useRef<number | null>(null);

  const images = [
    { src: "/images/mono-1.png", alt: "Devasurendra signature gemstone craftsmanship" },
    { src: "/images/mono-2.png", alt: "Devasurendra handcrafted gold jewellery" },
    { src: "/images/mono-3.jpg", alt: "Blue sapphire pavé feather drop earrings" },
    { src: "/images/mono-4-wide.jpg", alt: "Royal blue sapphire and diamond gold ring" },
  ];

  const updateTransform = useCallback(() => {
    if (!galleryRef.current) return;
    
    const rect = galleryRef.current.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const sectionHeight = galleryRef.current.offsetHeight;
    
    // Calculate scroll progress through the section
    const scrollableRange = sectionHeight - windowHeight;
    const scrolled = -rect.top;
    const progress = Math.max(0, Math.min(1, scrolled / scrollableRange));
    
    setScrollProgress(progress);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(updateTransform);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    updateTransform();
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [updateTransform]);

  const isLastImage = images.length - 1;

  // First 75% of scroll stacks cards 1..3 cleanly; final 25% expands the 4th card smoothly to fullscreen
  const stackPhaseEnd = 0.75;
  const fullscreenProgress = Math.max(
    0,
    Math.min(1, (scrollProgress - stackPhaseEnd) / (1 - stackPhaseEnd))
  );
  // Ease in-out cubic for a fluid luxury expansion
  const easedFullscreenProgress =
    fullscreenProgress < 0.5
      ? 4 * fullscreenProgress * fullscreenProgress * fullscreenProgress
      : 1 - Math.pow(-2 * fullscreenProgress + 2, 3) / 2;

  const lastImageStackProgress = Math.max(
    0,
    Math.min(1, ((scrollProgress / stackPhaseEnd) * isLastImage) - (isLastImage - 1))
  );
  const lastTranslateY = (1 - lastImageStackProgress) * 100;
  const lastCardScale = 0.8 + lastImageStackProgress * 0.2;
  const lastBorderRadius = (1 - easedFullscreenProgress) * 16;
  const ringZoom = 1 + easedFullscreenProgress * 0.05;

  return (
    <section 
      id="gallery"
      ref={galleryRef}
      className="relative bg-black"
      style={{ minHeight: `${(images.length + 1) * 100}vh` }}
    >
      {/* Sticky container */}
      <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-center px-4">
        <div className="relative w-full max-w-5xl h-[76vh]">
          {images.slice(0, isLastImage).map((image, index) => {
            // Stack cards 1 and 2 across the first two-thirds of the stacking phase
            const stackStep = (scrollProgress / stackPhaseEnd) * isLastImage;
            const stackProgress = index === 0 ? 1 : Math.max(0, Math.min(1, stackStep - (index - 1)));
            
            // Images start below and move up to stack (first image starts visible)
            const translateY = index === 0 ? 0 : (1 - stackProgress) * 100;
            const scale = index === 0 ? 1 : 0.8 + (stackProgress * 0.2);
            const opacity = index === 0 ? 1 : stackProgress;
            
            return (
              <div
                key={index}
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  zIndex: index,
                  transform: `translate3d(0, ${translateY}%, 0) scale(${scale}) translateZ(0)`,
                  WebkitTransform: `translate3d(0, ${translateY}%, 0) scale(${scale}) translateZ(0)`,
                  opacity,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  willChange: 'transform, opacity',
                  WebkitFontSmoothing: 'antialiased',
                }}
              >
                <div className="relative w-full h-full overflow-hidden rounded-xl md:rounded-2xl">
                  <Image
                    src={image.src || "/placeholder.svg"}
                    alt={image.alt}
                    fill
                    className="object-cover"
                    priority={index < 3}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* 4th Image - Stacks cleanly then expands its frame to full viewport without cropping the ring */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{
            zIndex: isLastImage,
            transform: `translate3d(0, ${lastTranslateY}%, 0) scale(${lastCardScale}) translateZ(0)`,
            WebkitTransform: `translate3d(0, ${lastTranslateY}%, 0) scale(${lastCardScale}) translateZ(0)`,
            opacity: lastImageStackProgress,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            willChange: 'transform, opacity',
          }}
        >
          <div
            className="relative overflow-hidden bg-black"
            style={{
              width: `calc(min(100vw - 2rem, 64rem) + (100vw - min(100vw - 2rem, 64rem)) * ${easedFullscreenProgress})`,
              height: `calc(76vh + 24vh * ${easedFullscreenProgress})`,
              borderRadius: `${lastBorderRadius}px`,
            }}
          >
            <Image
              src={images[isLastImage].src}
              alt={images[isLastImage].alt}
              fill
              priority
              className="object-cover object-center"
              style={{
                transform: `scale(${ringZoom})`,
                willChange: 'transform',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
