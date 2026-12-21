import type { Metadata } from "next";
import Link from "next/link";
import GiftCodeEntryForm from "./GiftCodeEntryForm";

export const metadata: Metadata = {
  title: "Redeem a Gift — Shared Leash",
  description: "Open your Shared Leash gift — a compassionate AI companion for pet loss grief.",
};

export default function GiftEntryPage() {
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
          <p className="text-amber-700 text-sm mt-1">
            A compassionate AI companion for pet loss grief
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-8 text-center">
          <h1 className="text-2xl font-bold text-amber-950 mb-2">Enter your gift code</h1>
          <p className="text-sm text-amber-800 leading-relaxed mb-6">
            Someone wanted you to have a quiet, judgment-free space to talk whenever grief hits.
            Enter the code from your card or email below.
          </p>

          <GiftCodeEntryForm />

          <p className="text-xs text-amber-700 mt-6 leading-relaxed">
            Shared Leash is an <strong>AI companion</strong> — private, always available, and never
            shared with whoever gifted it to you.
          </p>

          <p className="text-sm text-amber-700 mt-5">
            Don&apos;t have a code?{" "}
            <Link href="/register" className="font-medium text-amber-900 underline">
              Start free anytime
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
