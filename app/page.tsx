import { Header } from "@/components/header";
import { HeroSection } from "@/components/sections/hero-section";
import { FeaturedProductsSection } from "@/components/sections/featured-products-section";
import { TechnologySection } from "@/components/sections/technology-section";
import { GallerySection } from "@/components/sections/gallery-section";
import { CollectionSection } from "@/components/sections/collection-section";
import RuixenBentoCards from "@/components/blocks/ruixen-bento-cards";
import { EditorialSection } from "@/components/sections/editorial-section";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { PhilosophySection } from "@/components/sections/philosophy-section";
import { FooterSection } from "@/components/sections/footer-section";
import { CommunityStatusSection } from "@/components/sections/community-status-section";
import LiquidGlassCursor from "@/components/ui/liquid-glass-cursor";
import { JewelryZoomParallax } from "@/components/ui/zoom-parallax";
import { SitePreloader } from "@/components/site-preloader";

export default function Home() {
  return (
    <>
      <SitePreloader />
      <LiquidGlassCursor size={72} className="min-h-screen bg-background">
        <main className="min-h-screen bg-background">
        <Header />
        <HeroSection />
        <PhilosophySection />
        <FeaturedProductsSection />
        <TechnologySection />
        <GallerySection />
        <CollectionSection />
        <JewelryZoomParallax />
        <RuixenBentoCards />
        <CommunityStatusSection />
        <EditorialSection />
        <TestimonialsSection />
        <FooterSection />
        </main>
      </LiquidGlassCursor>
    </>
  );
}
