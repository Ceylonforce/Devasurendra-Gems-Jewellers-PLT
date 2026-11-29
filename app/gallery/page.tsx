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
		{ src: '/images/4312e1bb-e030-4528-b6df-8a6ea69fe384.png', alt: 'Luxury Gemstone Ring' },
		{ src: '/images/b2401fa5-4eac-465f-b1f9-014aadc182ee.png', alt: 'Diamond Necklace' },
		{ src: '/images/dd1b32a8-3722-4ea2-8808-10d53532809d.png', alt: 'Emerald Bracelet' },
		{ src: '/images/61af06cc-84d0-4031-a0ed-76fc43b1c1e1.png', alt: 'Ruby Pendant' },
		{ src: '/images/249083d2-c49c-4c06-a125-376284d90c42.png', alt: 'Sapphire Earrings' },
		{ src: '/images/7638f650-8586-4403-8c13-141921a04f9d.png', alt: 'Gold Jewelry Set' },
		{ src: '/images/5b3bdb95-fac7-4d22-aa97-98b5d547b2db.png', alt: 'Pearl Collection' },
		{ src: '/images/634f7bae-77a5-49d0-a0ab-5271a6194e66.png', alt: 'Vintage Ring' },
		{ src: '/images/09ffa8fd-cdd1-453f-9aa2-d6c702a1f4b5.png', alt: 'Modern Bracelet' },
		{ src: '/images/040e36b1-d16f-474b-a712-a9979e6ab479.png', alt: 'Classic Necklace' },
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
