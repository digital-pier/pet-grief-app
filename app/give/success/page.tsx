export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import GiveSuccessClient from "./GiveSuccessClient";

export const metadata: Metadata = {
  title: "Gift Confirmed — Shared Leash",
  description: "Thank you for giving Shared Leash.",
};

export default async function GiveSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" aria-label="Shared Leash home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sharedleash-logo-transparent.png"
              alt="SharedLeash"
              style={{ height: "90px", width: "auto" }}
              className="mx-auto"
            />
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-8 text-center">
          {sessionId ? (
            <GiveSuccessClient sessionId={sessionId} />
          ) : (
            <div className="space-y-4">
              <h1 className="text-xl font-semibold text-amber-950">Thank you for your kindness</h1>
              <p className="text-sm text-amber-800 leading-relaxed">
                Check your email for your gift confirmation.
              </p>
              <Link
                href="/"
                className="inline-block rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-5 py-2.5 transition-colors"
              >
                Back to Shared Leash
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
