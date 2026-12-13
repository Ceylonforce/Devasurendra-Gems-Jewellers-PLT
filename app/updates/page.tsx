import type { Metadata } from "next";
import { getUpdates } from "@/lib/updates";
import { UpdatesPageClient } from "@/components/updates/updates-page-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Updates",
  description:
    "Happy customers, Galle Fort boutique moments, and bespoke jewellery stories from Devasurendra Gems & Jewellers since 1971.",
  alternates: {
    canonical: "/updates",
  },
};

export default async function UpdatesPage() {
  const updates = await getUpdates();
  return <UpdatesPageClient initialUpdates={updates} />;
}
