"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import LiquidMorphFloatingMenu from "@/components/ui/liquid-morph-floating-menu";
import AnimatedThemeToggler from "@/components/ui/animated-theme-toggler";
import { useCart } from "@/lib/cart-context";

export function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const { totalCount, toggleCart } = useCart();

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.location.hash) {
        window.history.replaceState(null, "", "/");
      }
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="contents">
      <header
        className={`fixed top-4 left-1/2 z-50 hidden w-[94%] max-w-5xl -translate-x-1/2 transition-all duration-300 md:block ${
          isScrolled ? "rounded-full bg-background/85 backdrop-blur-md shadow-lg" : "bg-transparent"
        }`}
        style={{
          boxShadow: isScrolled
            ? "rgba(14, 63, 126, 0.06) 0px 0px 0px 1px, rgba(42, 51, 69, 0.06) 0px 1px 2px -0.5px, rgba(42, 51, 70, 0.06) 0px 3px 6px -1.5px, rgba(42, 51, 70, 0.06) 0px 6px 12px -3px"
            : "none",
        }}
      >
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 pl-5 transition-all duration-300">
          {/* Logo */}
          <Link
            href="/"
            onClick={handleLogoClick}
            aria-label="DGJ home"
            className="flex h-12 w-36 shrink-0 items-center justify-start transition-opacity duration-300 hover:opacity-80"
          >
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-N1Vl4bB8ckUFcUyFW9t68vL4fvcL40.png"
              alt="DGJ crown and diamond emblem"
              className="h-full w-full object-contain object-left"
            />
          </Link>

          {/* Navigation Links */}
          <nav className="hidden items-center gap-5 lg:gap-7 md:flex">
            <Link
              href="/products"
              className={`whitespace-nowrap text-xs font-medium uppercase tracking-widest transition-colors hover:text-foreground ${
                pathname.startsWith("/products")
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              Collection
            </Link>
            <Link
              href="/services"
              className={`whitespace-nowrap text-xs font-medium uppercase tracking-widest transition-colors hover:text-foreground ${
                pathname === "/services"
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              Services
            </Link>
            <Link
              href="/updates"
              className={`whitespace-nowrap text-xs font-medium uppercase tracking-widest transition-colors hover:text-foreground ${
                pathname === "/updates"
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              Updates
            </Link>
            <Link
              href="/gallery"
              className={`whitespace-nowrap text-xs font-medium uppercase tracking-widest transition-colors hover:text-foreground ${
                pathname === "/gallery"
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              Gallery
            </Link>
            <Link
              href="/our-story"
              className={`whitespace-nowrap text-xs font-medium uppercase tracking-widest transition-colors hover:text-foreground ${
                pathname === "/our-story"
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              Our Story
            </Link>
            <Link
              href="/#about"
              className="whitespace-nowrap text-xs font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
            >
              About
            </Link>
          </nav>

          {/* Right Action Controls: Theme, Cart */}
          <div className="hidden items-center gap-3 md:flex">
            {/* Theme Toggler */}
            <AnimatedThemeToggler />

            {/* Cart Button with Live Badge */}
            <button
              type="button"
              onClick={toggleCart}
              aria-label={`Shopping bag with ${totalCount} items`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-foreground/15 bg-background/80 text-foreground shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/30 hover:bg-background hover:shadow-md"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background animate-scale-in">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Menu + Quick Cart Button */}
      <LiquidMorphFloatingMenu />

      {/* Floating Mobile Controls for mobile screens */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2 md:hidden">
        <AnimatedThemeToggler />
        <button
          type="button"
          onClick={toggleCart}
          aria-label={`Shopping bag with ${totalCount} items`}
          className="relative flex h-12 w-12 items-center justify-center rounded-full bg-foreground text-background shadow-2xl transition-transform active:scale-95"
        >
          <ShoppingBag className="h-5 w-5" />
          {totalCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#a47735] px-1.5 text-[11px] font-bold text-white shadow">
              {totalCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
