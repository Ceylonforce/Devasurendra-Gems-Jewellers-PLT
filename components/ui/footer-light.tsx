'use client';

import React, { useState, useEffect } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
	FacebookIcon,
	InstagramIcon,
	LinkedinIcon,
	YoutubeIcon,
} from 'lucide-react';

interface FooterLink {
	title: string;
	href: string;
	icon?: React.ComponentType<{ className?: string }>;
}

function WhatsAppIcon({ className }: { className?: string }) {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
			aria-hidden="true"
		>
			<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
			<path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
		</svg>
	);
}

interface FooterSection {
	label: string;
	links: FooterLink[];
}

const footerLinks: FooterSection[] = [
	{
		label: 'Collections',
		links: [
			{ title: 'All Jewellery', href: '/products' },
			{ title: 'Gallery', href: '/gallery' },
			{ title: 'Featured Pieces', href: '/#products' },
		],
	},
	{
		label: 'Devasurendra',
		links: [
			{ title: 'Services', href: '/services' },
			{ title: 'Updates', href: '/updates' },
			{ title: 'Our Story', href: '/our-story' },
			{ title: 'About Us', href: '/#about' },
		],
	},
	{
		label: 'Social Links',
		links: [
			{ title: 'WhatsApp', href: 'https://wa.me/94767686389', icon: WhatsAppIcon },
			{ title: 'Facebook', href: '#', icon: FacebookIcon },
			{ title: 'Instagram', href: '#', icon: InstagramIcon },
			{ title: 'TikTok', href: 'https://www.tiktok.com/@devasurendra.jewe?_r=1&_t=ZS-9BohcHRWxlt', icon: YoutubeIcon },
		],
	},
];

export function FooterLight() {
	return (
		<footer className="relative mx-auto flex w-full max-w-6xl flex-col items-center justify-center rounded-t-[2.5rem] border-t border-white/10 bg-neutral-950 bg-[radial-gradient(35%_128px_at_50%_0%,rgba(255,255,255,0.08),transparent)] px-6 py-12 md:rounded-t-[3rem] lg:py-16">
			<div className="absolute top-0 left-1/2 h-px w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/30 blur" />

			<div className="grid w-full gap-8 xl:grid-cols-3 xl:gap-8">
				<AnimatedContainer className="space-y-4">
					<div className="flex flex-wrap items-center gap-4">
						<img
							src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-N1Vl4bB8ckUFcUyFW9t68vL4fvcL40.png"
							alt="Devasurendra Gems and Jewellers logo"
							className="h-11 w-auto object-contain"
						/>
						<span aria-hidden="true" className="h-7 w-px bg-white/20" />
						<img
							src="/images/ceylonforce-logo.png"
							alt="Ceylonforce logo"
							className="h-8 w-auto object-contain brightness-0 invert opacity-90"
						/>
					</div>
					<p className="mt-8 text-sm text-neutral-500 md:mt-0">
						© All rights reserved.
					</p>
				</AnimatedContainer>

				<div className="mt-10 grid grid-cols-3 gap-4 sm:gap-8 xl:col-span-2 xl:mt-0">
					{footerLinks.map((section, index) => (
						<AnimatedContainer key={section.label} delay={0.1 + index * 0.1}>
							<div className="mb-4 md:mb-0">
								<h3 className="text-xs font-medium text-neutral-200">{section.label}</h3>
								<ul className="mt-4 space-y-2 text-xs sm:text-sm text-neutral-400">
									{section.links.map((link) => (
										<li key={link.title}>
											<a
												href={link.href}
												className="inline-flex items-center transition-colors duration-300 hover:text-white"
											>
												{link.icon && <link.icon className="me-1 size-4" />}
												{link.title}
											</a>
										</li>
									))}
								</ul>
							</div>
						</AnimatedContainer>
					))}
				</div>
			</div>
		</footer>
	);
}

type ViewAnimationProps = {
	delay?: number;
	className?: ComponentProps<typeof motion.div>['className'];
	children: ReactNode;
};

function AnimatedContainer({ className, delay = 0.1, children }: ViewAnimationProps) {
	const shouldReduceMotion = useReducedMotion();
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	if (!mounted || shouldReduceMotion) {
		return <div className={className}>{children}</div>;
	}

	return (
		<motion.div
			initial={{ filter: 'blur(4px)', y: -8, opacity: 0 }}
			whileInView={{ filter: 'blur(0px)', y: 0, opacity: 1 }}
			viewport={{ once: true, amount: 0.2 }}
			transition={{ delay, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
			className={className}
		>
			{children}
		</motion.div>
	);
}
