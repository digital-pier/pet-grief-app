"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Props {
  sessionId: string;
}

type StatusState =
  | { kind: "loading" }
  | { kind: "email" }
  | { kind: "link"; redeemUrl: string; formattedCode: string }
  | { kind: "timeout" };

export default function GiveSuccessClient({ sessionId }: Props) {
  const [state, setState] = useState<StatusState>({ kind: "loading" });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const started = Date.now();
    const maxMs = 30_000;

    async function poll() {
      if (cancelled) return;
      try {
        const res = await fetch(
          `/api/gift/checkout-status?session_id=${encodeURIComponent(sessionId)}`,
          { cache: "no-store" },
        );
        if (res.ok) {
          const data = (await res.json()) as {
            ready?: boolean;
            deliveryMethod?: "email" | "link";
            redeemUrl?: string;
            formattedCode?: string;
          };
          if (data.ready && !cancelled) {
            if (data.deliveryMethod === "link" && data.redeemUrl && data.formattedCode) {
              setState({
                kind: "link",
                redeemUrl: data.redeemUrl,
                formattedCode: data.formattedCode,
              });
            } else {
              setState({ kind: "email" });
            }
            return;
          }
        }
      } catch {
        // Retry on next tick.
      }

      if (Date.now() - started >= maxMs) {
        if (!cancelled) setState({ kind: "timeout" });
        return;
      }
      setTimeout(poll, 1_500);
    }

    poll();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable
    }
  }

  if (state.kind === "loading") {
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <span
          aria-hidden="true"
          className="inline-block h-6 w-6 rounded-full border-2 border-amber-300 border-t-amber-700 animate-spin"
        />
        <h1 className="text-xl font-semibold text-amber-950">Preparing your gift…</h1>
        <p className="text-sm text-amber-700">This only takes a few seconds.</p>
      </div>
    );
  }

  if (state.kind === "timeout") {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold text-amber-950">Thank you for your gift</h1>
        <p className="text-sm text-amber-800 leading-relaxed">
          Your payment went through and we&apos;re finishing up your gift details. We&apos;ll send
          your confirmation (and gift link, if you chose to share it yourself) to your email shortly.
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-5 py-2.5 transition-colors"
        >
          Back to Shared Leash
        </Link>
      </div>
    );
  }

  if (state.kind === "link") {
    return (
      <div className="space-y-5">
        <div className="text-xs font-semibold uppercase tracking-widest text-amber-700">
          Gift ready to share
        </div>
        <h1 className="text-2xl font-bold text-amber-950">Thank you for giving Shared Leash</h1>
        <p className="text-sm text-amber-800 leading-relaxed">
          Share this private link whenever the moment feels right. We also emailed a copy to you.
        </p>

        <div className="bg-[#fdf6ee] border border-amber-200 rounded-2xl p-4 text-left space-y-3">
          <div className="font-mono text-xs text-amber-950 break-all">{state.redeemUrl}</div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-amber-700">
              Code: <strong className="font-mono text-amber-950">{state.formattedCode}</strong>
            </span>
            <button
              type="button"
              onClick={() => copyLink(state.redeemUrl)}
              className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium px-4 py-2 transition-colors cursor-pointer"
            >
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        </div>

        <p className="text-xs text-amber-700 leading-relaxed">
          To protect your recipient&apos;s privacy, you won&apos;t receive notifications about
          whether or when this gift is opened or used.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-xs font-semibold uppercase tracking-widest text-amber-700">
        Gift sent
      </div>
      <h1 className="text-2xl font-bold text-amber-950">Your gift is on its way</h1>
      <p className="text-sm text-amber-800 leading-relaxed">
        We&apos;ve emailed your gift and note to your recipient, and sent a receipt to your inbox.
        Shared Leash is an AI companion ready whenever they need a gentle space to talk.
      </p>
      <p className="text-xs text-amber-700 leading-relaxed pt-1">
        To protect their privacy, you won&apos;t receive notifications about whether or when they
        open or use the gift.
      </p>
      <div className="pt-2">
        <Link
          href="/"
          className="inline-block rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-5 py-2.5 transition-colors"
        >
          Back to Shared Leash
        </Link>
      </div>
    </div>
  );
}
