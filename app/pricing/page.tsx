export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import PricingContent from "@/app/components/PricingContent";
import {
  formatUsdFromCents,
  getClinicContactEmail,
  getGiftPriceCents,
  isCreditPacksEnabled,
} from "@/lib/feature-flags";

export const metadata: Metadata = {
  title: "How It Works & Gifting — Shared Leash",
  description:
    "Shared Leash is a gift. The person grieving never pays. Crisis support is always free.",
};

export default function PricingPage() {
  return (
    <PricingContent
      giftPriceDisplay={formatUsdFromCents(getGiftPriceCents())}
      clinicContactEmail={getClinicContactEmail()}
      creditPacksEnabled={isCreditPacksEnabled()}
    />
  );
}
