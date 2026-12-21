export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { formatUsdFromCents, getGiftPriceCents } from "@/lib/feature-flags";
import GiveForm from "./GiveForm";

export const metadata: Metadata = {
  title: "Give Shared Leash — A Gift for Someone Grieving a Pet",
  description:
    "Give someone grieving a beloved pet access to Shared Leash — a compassionate AI companion for pet loss grief. One-time gift, completely private.",
};

export default function GivePage({
  searchParams,
}: {
  searchParams: Promise<{ canceled?: string }>;
}) {
  const priceDisplay = formatUsdFromCents(getGiftPriceCents());

  return (
    <GivePageInner priceDisplay={priceDisplay} searchParams={searchParams} />
  );
}

async function GivePageInner({
  priceDisplay,
  searchParams,
}: {
  priceDisplay: string;
  searchParams: Promise<{ canceled?: string }>;
}) {
  const { canceled } = await searchParams;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]">
      <nav className="bg-white/80 backdrop-blur-sm border-b border-amber-100">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center" aria-label="Shared Leash home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sharedleash-logo.png"
              alt="SharedLeash"
              style={{ height: "54px", width: "auto" }}
              className="object-contain"
            />
          </Link>
          <div className="flex items-center gap-5 text-sm">
            <Link href="/pricing" className="text-amber-800 hover:text-amber-950 font-medium">
              How it works
            </Link>
            <Link href="/gift" className="text-amber-800 hover:text-amber-950 font-medium">
              Redeem a gift
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <span className="text-amber-700 text-xs font-semibold tracking-widest uppercase block mb-3">
            Give as a gift
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-amber-950 leading-tight mb-4">
            A quiet place for someone walking through pet loss.
          </h1>
          <p className="text-amber-800 text-base leading-relaxed max-w-xl mx-auto">
            Shared Leash is a compassionate <strong>AI companion</strong> built specifically for
            pet loss grief — available at 2 a.m. or whenever words feel heavy. One-time gift of{" "}
            <strong className="text-amber-950">{priceDisplay}</strong>. The person grieving never
            pays.
          </p>
        </div>

        {canceled === "1" && (
          <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 px-5 py-4 text-sm text-amber-900 text-center">
            No worries — checkout wasn&apos;t completed and your card wasn&apos;t charged. Take your
            time whenever you&apos;re ready.
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-6 sm:p-8">
          <GiveForm priceDisplay={priceDisplay} />
        </div>

        <div className="mt-8 rounded-2xl bg-white/70 border border-amber-100 p-6 text-sm text-amber-800 space-y-2.5 leading-relaxed">
          <p className="font-semibold text-amber-950">What to know before you give</p>
          <p>
            • <strong>AI companion:</strong> Shared Leash is an AI-powered emotional support
            companion, not a licensed therapist or medical service.
          </p>
          <p>
            • <strong>Complete privacy:</strong> You will never see their conversations, and we
            will never notify you whether or when they open or use the gift.
          </p>
          <p>
            • <strong>No pressure, no expiration:</strong> They can open the gift whenever they
            feel ready, with no credit card and no renewal.
          </p>
        </div>
      </main>
    </div>
  );
}
