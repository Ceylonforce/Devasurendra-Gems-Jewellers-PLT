'use client';

import InfiniteGallery from "@/components/ui/3d-gallery-photography";
import { useRouter } from "next/navigation";
import { MenuToggleIcon } from "@/components/ui/menu-toggle-icon";
import { MorphingText } from "@/components/ui/liquid-text";
import React from "react";

export default function GalleryPage() {
	const router = useRouter();
	const [open, setOpen] = React.useState(false);

	const jewelryImages = [
		{ src: '/images/products/rings-blue-sapphire-and-moissanite-ring-4.jpg', alt: 'Blue Sapphire & Moissanite Ring' },
		{ src: '/images/products/rings-ruby-and-zirconia-ring-1.jpg', alt: 'Ruby & Zirconia Ring' },
		{ src: '/images/products/necklaces-14-kt-yellow-gold-blue-sapphire-diamond-pendant.jpg', alt: '14 Kt Yellow Gold Blue Sapphire & Diamond Pendant' },
		{ src: '/images/products/earrings-blue-sapphire-and-white-sapphire-earrings.jpg', alt: 'Blue Sapphire & White Sapphire Earrings' },
		{ src: '/images/products/bracelets-blue-sapphire-and-diamond-breclet.jpg', alt: 'Blue Sapphire & Diamond Bracelet' },
		{ src: '/images/products/rings-blue-sapphire-and-moissanite-ring-6.jpg', alt: 'Blue Sapphire & Moissanite Halo Ring' },
		{ src: '/images/products/rings-baguette-set-eternity-ring-ruby-and-white-topazz.png', alt: 'Baguette-Set Eternity Ring - Ruby & White Topaz' },
		{ src: '/images/products/necklaces-teal-sapphire-and-whitsappire-pendant.jpg', alt: 'Teal Sapphire & White Sapphire Pendant' },
		{ src: '/images/products/earrings-blue-sapphire-and-blue-topaz-earrings.jpg', alt: 'Blue Sapphire & Blue Topaz Earrings' },
		{ src: '/images/products/bracelets-blue-sapphire-and-white-sapphire-bracelet.jpg', alt: 'Blue Sapphire & White Sapphire Bracelet' },
		{ src: '/images/products/rings-blue-sapphire-and-zirconia-ring-4.jpg', alt: 'Blue Sapphire & Zirconia Ring' },
		{ src: '/images/products/rings-ruby-and-zirconia-ring-13.png', alt: 'Ruby & Zirconia Floral Ring' },
	];

	return (
		<main className="min-h-screen h-full w-full bg-background">
			<InfiniteGallery
				images={jewelryImages}
				speed={1.2}
				zSpacing={3}
				visibleCount={12}
				falloff={{ near: 0.8, far: 14 }}
				className="h-screen w-full rounded-lg overflow-hidden"
			/>
				<div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-4 text-center text-white mix-blend-exclusion">
					<MorphingText
						texts={["Devasurendra", "Gems", "And", "Jewellers"]}
						className="h-20 max-w-4xl text-4xl md:h-28 md:text-7xl"
					/>
				</div>

			<button
				onClick={() => {
					setOpen(!open);
					if (!open) {
						setTimeout(() => router.back(), 200);
					}
				}}
				className="fixed top-6 right-6 z-50 rounded-full border border-border bg-background/80 p-2.5 text-foreground shadow-sm backdrop-blur-md hover:opacity-80 transition-opacity"
				aria-label="Close gallery"
			>
				<MenuToggleIcon open={open} className="size-7 text-foreground" duration={300} />
			</button>

			<div className="pointer-events-none text-center fixed bottom-10 left-0 right-0 font-mono uppercase text-[11px] font-semibold text-foreground/80">
				<p>Use mouse wheel, arrow keys, or touch to navigate</p>
				<p className="opacity-60">
					Auto-play resumes after 3 seconds of inactivity
				</p>
			</div>
		</main>
	);
}
