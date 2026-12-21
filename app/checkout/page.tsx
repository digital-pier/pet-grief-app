// TODO(stripe): replace this stub with real Stripe Checkout — read `pack`
// (and `gift`) and create a Checkout Session for the matching one-time SKU.
// Today this page just confirms the pricing-page CTAs are passing the right
// values so we can wire the real flow next.

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isCreditPacksEnabled } from "@/lib/feature-flags";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout — Shared Leash",
  description: "Confirm your selection.",
};

type PackKey = "quiet-start" | "companion" | "always-here";

const PACKS: Record<PackKey, { name: string; detail: string }> = {
  "quiet-start": { name: "Quiet start", detail: "2 hours · $10" },
  companion: { name: "Companion", detail: "5 hours · $20" },
  "always-here": { name: "Always here", detail: "12 hours · $40" },
};

function isPackKey(value: string | undefined): value is PackKey {
  return value === "quiet-start" || value === "companion" || value === "always-here";
}

export default async function CheckoutStubPage({
  searchParams,
}: {
  searchParams: Promise<{ pack?: string; gift?: string }>;
}) {
  if (!isCreditPacksEnabled()) {
    redirect("/pricing");
  }
  const { pack, gift } = await searchParams;
  const isGift = gift === "1";
  const validPack = isPackKey(pack) ? PACKS[pack] : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-amber-100 p-8 text-center">
        <div className="text-amber-700 text-xs font-semibold tracking-widest uppercase mb-3">
          Checkout preview
        </div>

        {validPack ? (
          <>
            <h1 className="text-2xl font-bold text-amber-950 mb-2">
              {validPack.name}
              {isGift && " (gift)"} — coming soon
            </h1>
            <p className="text-sm text-amber-800 leading-relaxed mb-2">
              {validPack.detail}
            </p>
            <p className="text-xs text-amber-700 mb-6 font-mono break-all">
              pack=<span className="font-semibold">{pack}</span>
              {isGift && (
                <>
                  {" · "}gift=<span className="font-semibold">1</span>
                </>
              )}
            </p>
          </>
        ) : isGift ? (
          <>
            <h1 className="text-2xl font-bold text-amber-950 mb-2">
              Gift checkout — coming soon
            </h1>
            <p className="text-sm text-amber-800 leading-relaxed mb-6">
              No pack selected yet. The gifting flow will let you choose a pack
              for someone else here.
            </p>
            <p className="text-xs text-amber-700 mb-6 font-mono">
              gift=<span className="font-semibold">1</span>
            </p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-amber-950 mb-2">
              Checkout
            </h1>
            <p className="text-sm text-amber-800 leading-relaxed mb-6">
              No pack selected.{" "}
              {pack && (
                <>
                  Received an unknown <code className="font-mono">pack</code>{" "}
                  value:{" "}
                  <span className="font-mono font-semibold">{pack}</span>.{" "}
                </>
              )}
              Choose one from the pricing page.
            </p>
          </>
        )}

        <p className="text-xs text-amber-700 mb-6 leading-relaxed">
          This is a placeholder page. Real Stripe Checkout will be wired up next
          — your card will not be charged here.
        </p>

        <Link
          href="/pricing"
          className="inline-block text-center text-base font-medium px-6 py-3 rounded-2xl transition-colors shadow-sm bg-amber-600 hover:bg-amber-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500"
        >
          Back to pricing
        </Link>
      </div>
    </div>
  );
}
