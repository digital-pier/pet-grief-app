export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatGiftCode, isValidGiftCodeFormat, normalizeGiftCode } from "@/lib/gifts";
import GiftRedeemClient from "./GiftRedeemClient";

export const metadata: Metadata = {
  title: "Your Gift — Shared Leash",
  description: "Open your gift of Shared Leash — a compassionate AI companion for pet loss grief.",
};

export default async function GiftRedeemPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code: rawCode } = await params;
  const session = await getSession();

  const activeUser = session
    ? await prisma.user.findFirst({
        where: { id: session.userId, deletedAt: null },
        select: { id: true, emailVerified: true },
      })
    : null;

  const isSignedIn = Boolean(activeUser && activeUser.emailVerified);

  const gift = isValidGiftCodeFormat(rawCode)
    ? await prisma.giftCode.findUnique({
        where: { code: normalizeGiftCode(rawCode) },
        select: {
          code: true,
          giverDisplayName: true,
          giverNote: true,
          status: true,
          redeemedByUserId: true,
        },
      })
    : null;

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
          {!gift || gift.status === "VOID" ? (
            <>
              <h1 className="text-xl font-semibold text-amber-950 mb-3">
                We couldn&apos;t find an active gift for that code
              </h1>
              <p className="text-sm text-amber-800 leading-relaxed mb-6">
                Please double-check the letters and numbers on your card or message. If you&apos;d
                like to talk right now, you can always start for free — no card needed.
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  href="/gift"
                  className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium py-2.5 text-sm transition-colors"
                >
                  Try entering the code again
                </Link>
                <Link href="/register" className="text-sm text-amber-800 underline">
                  Start free anytime
                </Link>
              </div>
            </>
          ) : gift.status === "REDEEMED" ? (
            activeUser && gift.redeemedByUserId === activeUser.id ? (
              <>
                <div className="text-xs font-semibold uppercase tracking-widest text-amber-700 mb-2">
                  Gift accepted
                </div>
                <h1 className="text-2xl font-bold text-amber-950 mb-3">
                  Your gift from {gift.giverDisplayName} is ready
                </h1>
                <p className="text-sm text-amber-800 leading-relaxed mb-6">
                  You&apos;ve already accepted this gift. Your private AI companion space is waiting
                  whenever you want to talk.
                </p>
                <Link
                  href="/"
                  className="inline-block w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 text-sm transition-colors"
                >
                  Open your companion
                </Link>
              </>
            ) : (
              <>
                <h1 className="text-xl font-semibold text-amber-950 mb-3">
                  This gift has already been opened
                </h1>
                <p className="text-sm text-amber-800 leading-relaxed mb-6">
                  If you already accepted it earlier, sign in with your email to return to your
                  conversations. Otherwise, you&apos;re always welcome to start free — grieving
                  users never pay.
                </p>
                <div className="flex flex-col gap-3">
                  <Link
                    href="/login"
                    className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium py-2.5 text-sm transition-colors"
                  >
                    Sign in to your space
                  </Link>
                  <Link href="/register" className="text-sm text-amber-800 underline">
                    Start free
                  </Link>
                </div>
              </>
            )
          ) : (
            <>
              <div className="text-xs font-semibold uppercase tracking-widest text-amber-700 mb-2">
                A gift for you · {formatGiftCode(gift.code)}
              </div>
              <h1 className="text-2xl font-bold text-amber-950 mb-3">
                From {gift.giverDisplayName}
              </h1>

              {gift.giverNote && (
                <blockquote className="text-sm text-amber-900 bg-[#fdf6ee] border-l-2 border-amber-400 rounded-xl px-4 py-3 mb-5 text-left leading-relaxed whitespace-pre-line">
                  {gift.giverNote}
                </blockquote>
              )}

              <p className="text-sm text-amber-800 leading-relaxed mb-6">
                {gift.giverDisplayName} wanted you to have a quiet, always-available place to talk
                about your pet. Shared Leash is a compassionate <strong>AI companion</strong> built
                specifically for pet loss grief — never a replacement for a human therapist, just a
                gentle space to be heard at any hour.
              </p>

              <GiftRedeemClient
                code={gift.code}
                giverDisplayName={gift.giverDisplayName}
                isSignedIn={isSignedIn}
              />

              <p className="text-xs text-amber-700 mt-6 leading-relaxed">
                <strong>Completely private:</strong> {gift.giverDisplayName} will never see your
                conversations, and will never know whether or when you open or use this gift.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
