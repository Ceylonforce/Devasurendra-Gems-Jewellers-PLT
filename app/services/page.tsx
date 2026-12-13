import type { Metadata } from "next";
import { ServicesPageClient } from "@/components/services/services-page-client";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Bespoke jewellery design, repairs, restoration, stone setting, sizing, appraisals, lifetime warranty, and worldwide delivery at Devasurendra Gems & Jewellers, Galle Fort.",
  alternates: {
    canonical: "/services",
  },
};

export default function ServicesPage() {
  return <ServicesPageClient />;
}
