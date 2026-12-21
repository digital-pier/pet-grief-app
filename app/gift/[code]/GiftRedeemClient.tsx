"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  code: string;
  giverDisplayName: string;
  isSignedIn: boolean;
}

export default function GiftRedeemClient({ code, giverDisplayName, isSignedIn }: Props) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function handleAcceptSignedIn() {
    setStatus("submitting");
    setMessage(null);
    try {
      const res = await fetch("/api/gift/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        outcome?: string;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setMessage(
          data.message ??
            data.error ??
            "We couldn't open this gift right now. Please try again in a moment.",
        );
        setStatus("error");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setMessage("We had trouble connecting. Please try again in a moment.");
      setStatus("error");
    }
  }

  async function handleMagicLinkSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setMessage(null);
    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: name.trim() || undefined,
          giftCode: code,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMessage(data.error ?? "We couldn't send your sign-in link right now. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("sent");
    } catch {
      setMessage("We had trouble connecting. Please try again in a moment.");
      setStatus("error");
    }
  }

  if (isSignedIn) {
    return (
      <div className="flex flex-col gap-4">
        {message && (
          <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 leading-relaxed">
            {message}
          </p>
        )}
        <button
          type="button"
          onClick={handleAcceptSignedIn}
          disabled={status === "submitting"}
          className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300 text-white font-medium py-3 text-sm transition-colors shadow-sm cursor-pointer"
        >
          {status === "submitting" ? "Opening your space…" : "Accept this gift"}
        </button>
      </div>
    );
  }

  if (status === "sent") {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-left space-y-2">
        <p className="text-sm font-semibold text-amber-950">Check your email</p>
        <p className="text-sm text-amber-800 leading-relaxed">
          We sent a private, one-time sign-in link to{" "}
          <span className="font-medium text-amber-950">{email}</span>. Open it whenever you&apos;re
          ready to accept your gift from {giverDisplayName} — no password needed.
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setMessage(null);
          }}
          className="text-xs font-medium text-amber-900 underline cursor-pointer pt-1"
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleMagicLinkSubmit} className="flex flex-col gap-4 text-left">
      <div>
        <label htmlFor="redeem-name" className="block text-sm font-medium text-amber-800 mb-1">
          What should we call you? <span className="text-amber-600 font-normal">(optional)</span>
        </label>
        <input
          id="redeem-name"
          name="name"
          type="text"
          maxLength={60}
          autoComplete="given-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your first name"
          className="w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
      </div>

      <div>
        <label htmlFor="redeem-email" className="block text-sm font-medium text-amber-800 mb-1">
          Your email
        </label>
        <input
          id="redeem-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
      </div>

      {message && (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 leading-relaxed">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300 text-white font-medium py-3 text-sm transition-colors shadow-sm cursor-pointer"
      >
        {status === "submitting" ? "Sending your link…" : "Send me a sign-in link"}
      </button>

      <p className="text-xs text-amber-700 text-center leading-relaxed">
        No password needed, and you&apos;ll never be asked for a credit card.
      </p>
    </form>
  );
}
