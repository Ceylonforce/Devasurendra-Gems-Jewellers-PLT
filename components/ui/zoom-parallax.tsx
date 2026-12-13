"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

interface ParallaxImage {
  src: string;
  alt: string;
}

interface ZoomParallaxProps {
  images: ParallaxImage[];
}

export function ZoomParallax({ images }: ZoomParallaxProps) {
  const container = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });

  const desktopScaleTargets = [4, 5, 6, 5, 6, 8, 9];
  const mobileScaleTargets = [2.2, 2.5, 2.8, 2.5, 2.8, 3.2, 3.5];
  // Scale index 0 from (1 / target) -> 1 at full layout resolution so browsers never upscale a tiny GPU bitmap by 4x
  const scales = desktopScaleTargets.map((_, index) => {
    const target = (isMobile ? mobileScaleTargets : desktopScaleTargets)[index];
    return useTransform(
      scrollYProgress,
      [0, 1],
      index === 0 ? [1 / target, 1] : [1, target]
    );
  });

  return (
    <div ref={container} className="relative h-[320vh] bg-background sm:h-[300vh]">
      <div className="sticky top-0 h-[100svh] min-h-[620px] overflow-hidden">
        {images.map(({ src, alt }, index) => (
          <motion.div
            key={`${src}-${index}`}
            style={{ scale: scales[index % scales.length] }}
            className={`absolute inset-0 flex h-full w-full items-center justify-center -translate-y-[3vh] sm:translate-y-0 ${
              index === 0 ? "z-0 [&>div]:!h-[62vh] [&>div]:!w-[110vw] sm:[&>div]:!h-[120vh] sm:[&>div]:!w-[128vw] md:[&>div]:!h-[120vh] md:[&>div]:!w-[112vw]" : "z-[1]"
            } ${
              index === 1 ? "[&>div]:!-top-[24vh] [&>div]:!left-[4vw] [&>div]:!h-[27vh] [&>div]:!w-[54vw] sm:[&>div]:!-top-[28vh] sm:[&>div]:!left-[5vw] sm:[&>div]:!h-[30vh] sm:[&>div]:!w-[35vw]" : ""
            } ${
              index === 2 ? "[&>div]:!-top-[3vh] [&>div]:!-left-[35vw] [&>div]:!h-[25vh] [&>div]:!w-[27vw] sm:[&>div]:!-top-[8vh] sm:[&>div]:!-left-[30vw] sm:[&>div]:!h-[45vh] sm:[&>div]:!w-[20vw]" : ""
            } ${
              index === 3 ? "[&>div]:!top-[0vh] [&>div]:!left-[35vw] [&>div]:!h-[27vh] [&>div]:!w-[27vw] sm:[&>div]:!left-[27.5vw] sm:[&>div]:!h-[30vh] sm:[&>div]:!w-[25vw]" : ""
            } ${
              index === 4 ? "[&>div]:!top-[21vh] [&>div]:!left-[1vw] [&>div]:!h-[22vh] [&>div]:!w-[33vw] sm:[&>div]:!top-[28vh] sm:[&>div]:!left-[5vw] sm:[&>div]:!h-[30vh] sm:[&>div]:!w-[20vw]" : ""
            } ${
              index === 5 ? "[&>div]:!top-[20.5vh] [&>div]:!-left-[33vw] [&>div]:!h-[22vh] [&>div]:!w-[32vw] sm:[&>div]:!top-[28vh] sm:[&>div]:!-left-[22.5vw] sm:[&>div]:!h-[30vh] sm:[&>div]:!w-[30vw]" : ""
            } ${
              index === 6 ? "[&>div]:!top-[20.5vh] [&>div]:!left-[34vw] [&>div]:!h-[21vh] [&>div]:!w-[28vw] sm:[&>div]:!top-[22vh] sm:[&>div]:!left-[25vw] sm:[&>div]:!h-[30vh] sm:[&>div]:!w-[15vw]" : ""
            }`}
          >
            <div className="relative h-[26vh] w-[42vw] shrink-0 overflow-hidden rounded-sm border border-foreground/10 bg-muted shadow-2xl sm:h-[30vh] sm:w-[32vw] md:h-[30vh] md:w-[28vw]">
              <img src={src} alt={alt} loading={index === 0 ? "eager" : "lazy"} className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
            </div>
          </motion.div>
        ))}
        <div className="pointer-events-none absolute inset-x-0 bottom-10 z-10 text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-white/70">A living collection of light</p>
        </div>
      </div>
    </div>
  );
}

const jewelryImages: ParallaxImage[] = [
  { src: "/images/zoom-sapphire-ring.jpg", alt: "Royal blue sapphire and diamond halo ring" },
  { src: "/images/products/earrings-amethyst-and-zirconia-earrings.jpg", alt: "Amethyst and zirconia halo stud earrings" },
  { src: "/images/zoom-emerald-necklace.jpg", alt: "Emerald and diamond halo pendant necklace" },
  { src: "/images/61af06cc-84d0-4031-a0ed-76fc43b1c1e1.png", alt: "Ruby tennis chain necklace" },
  { src: "/images/249083d2-c49c-4c06-a125-376284d90c42.png", alt: "Sapphire earrings" },
  { src: "/images/products/ruby-and-white-topaz-basket-weave-ring.png", alt: "Ruby and white topaz basket-weave ring" },
  { src: "/images/5b3bdb95-fac7-4d22-aa97-98b5d547b2db.png", alt: "Pearl jewellery collection" },
];

export function JewelryZoomParallax() {
  return <ZoomParallax images={jewelryImages} />;
}
