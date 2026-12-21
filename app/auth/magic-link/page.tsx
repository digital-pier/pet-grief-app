export const dynamic = "force-dynamic";

import Link from "next/link";
import { peekMagicLinkToken } from "@/lib/magic-link";
import MagicLinkConfirmForm from "./MagicLinkConfirmForm";

export default async function MagicLinkPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const info = token ? await peekMagicLinkToken(token) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sharedleash-logo-transparent.png"
            alt="SharedLeash"
            style={{ height: "90px", width: "auto" }}
            className="mx-auto"
          />
          <p className="text-amber-700 text-sm mt-1">A gentle AI companion for pet loss grief</p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-8 text-center">
          {info?.valid && token ? (
            <>
              <h1 className="text-xl font-semibold text-amber-950 mb-3">
                {info.giverDisplayName
                  ? `A gift from ${info.giverDisplayName}`
                  : "Welcome back to Shared Leash"}
              </h1>
              {info.giverNote && (
                <blockquote className="text-sm text-amber-900 bg-[#fdf6ee] border-l-2 border-amber-400 rounded-xl px-4 py-3 mb-5 text-left leading-relaxed whitespace-pre-line">
                  {info.giverNote}
                </blockquote>
              )}
              <p className="text-sm text-amber-800 leading-relaxed mb-6">
                Shared Leash is a private, compassionate <strong>AI companion</strong> here
                whenever you want to talk. Click below to step into your space.
              </p>
              <MagicLinkConfirmForm
                token={token}
                buttonLabel={
                  info.giverDisplayName ? "Accept gift & open companion" : "Continue to Shared Leash"
                }
              />
              {info.giverDisplayName && (
                <p className="text-xs text-amber-700 mt-5 leading-relaxed">
                  {info.giverDisplayName} will never see your conversations or know whether or when
                  you open this gift.
                </p>
              )}
            </>
          ) : (
            <>
              <h1 className="text-xl font-semibold text-amber-950 mb-3">
                {info?.expired
                  ? "This sign-in link has expired"
                  : "This sign-in link is no longer active"}
              </h1>
              <p className="text-sm text-amber-800 leading-relaxed mb-6">
                Sign-in links are single-use and expire after 15 minutes to keep your space private.
                You can request a fresh link anytime.
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  href="/login"
                  className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium py-2.5 text-sm transition-colors"
                >
                  Request a fresh sign-in link
                </Link>
                <Link
                  href="/gift"
                  className="text-sm text-amber-800 hover:text-amber-950 underline"
                >
                  Enter a gift code
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
