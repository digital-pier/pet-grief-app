"use client";

import { useState } from "react";

interface Props {
  priceDisplay: string;
}

export default function GiveForm({ priceDisplay }: Props) {
  const [buyerName, setBuyerName] = useState("");
  const [giverDisplayName, setGiverDisplayName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [giverNote, setGiverNote] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"email" | "link">("email");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/gift/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName,
          giverDisplayName: giverDisplayName.trim() || buyerName.trim(),
          buyerEmail,
          giverNote: giverNote.trim() || undefined,
          deliveryMethod,
          recipientEmail: deliveryMethod === "email" ? recipientEmail : undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "We couldn't start checkout right now. Please try again.");
        setLoading(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="buyer-name" className="block text-sm font-medium text-amber-900 mb-1">
          Your name
        </label>
        <input
          id="buyer-name"
          name="buyerName"
          type="text"
          required
          maxLength={80}
          value={buyerName}
          onChange={(e) => setBuyerName(e.target.value)}
          placeholder="Alex"
          className="w-full rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
      </div>

      <div>
        <label htmlFor="giver-display" className="block text-sm font-medium text-amber-900 mb-1">
          How should we sign your gift?{" "}
          <span className="text-amber-600 font-normal">(optional)</span>
        </label>
        <input
          id="giver-display"
          name="giverDisplayName"
          type="text"
          maxLength={80}
          value={giverDisplayName}
          onChange={(e) => setGiverDisplayName(e.target.value)}
          placeholder={buyerName.trim() ? buyerName.trim() : "e.g. Alex, or Your friends in Book Club"}
          className="w-full rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
      </div>

      <div>
        <label htmlFor="buyer-email" className="block text-sm font-medium text-amber-900 mb-1">
          Your email <span className="text-amber-600 font-normal">(for your receipt)</span>
        </label>
        <input
          id="buyer-email"
          name="buyerEmail"
          type="email"
          required
          maxLength={254}
          value={buyerEmail}
          onChange={(e) => setBuyerEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
      </div>

      <div>
        <label htmlFor="giver-note" className="block text-sm font-medium text-amber-900 mb-1">
          A personal note <span className="text-amber-600 font-normal">(optional)</span>
        </label>
        <textarea
          id="giver-note"
          name="giverNote"
          rows={3}
          maxLength={400}
          value={giverNote}
          onChange={(e) => setGiverNote(e.target.value)}
          placeholder="Thinking of you and Barnaby. Take all the time you need."
          className="w-full rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300 resize-none"
        />
      </div>

      <fieldset className="space-y-2.5">
        <legend className="block text-sm font-medium text-amber-900 mb-1">
          How would you like to share this gift?
        </legend>

        <label className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-[#fdf6ee] p-4 cursor-pointer">
          <input
            type="radio"
            name="deliveryMethod"
            value="email"
            checked={deliveryMethod === "email"}
            onChange={() => setDeliveryMethod("email")}
            className="mt-1 accent-amber-600"
          />
          <div>
            <span className="block text-sm font-medium text-amber-950">
              Send it to them by email
            </span>
            <span className="block text-xs text-amber-700 mt-0.5">
              We&apos;ll send a gentle email with your name, note, and private gift link.
            </span>
          </div>
        </label>

        <label className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-[#fdf6ee] p-4 cursor-pointer">
          <input
            type="radio"
            name="deliveryMethod"
            value="link"
            checked={deliveryMethod === "link"}
            onChange={() => setDeliveryMethod("link")}
            className="mt-1 accent-amber-600"
          />
          <div>
            <span className="block text-sm font-medium text-amber-950">
              Give me a link to share myself
            </span>
            <span className="block text-xs text-amber-700 mt-0.5">
              We&apos;ll show your private gift link right after checkout (and email it to you too)
              so you can text it or write the code in a card.
            </span>
          </div>
        </label>
      </fieldset>

      {deliveryMethod === "email" && (
        <div>
          <label
            htmlFor="recipient-email"
            className="block text-sm font-medium text-amber-900 mb-1"
          >
            Recipient&apos;s email
          </label>
          <input
            id="recipient-email"
            name="recipientEmail"
            type="email"
            required
            maxLength={254}
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            placeholder="friend@example.com"
            className="w-full rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
          />
        </div>
      )}

      {error && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-2xl bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300 text-white font-medium py-3.5 text-base transition-colors shadow-sm cursor-pointer"
      >
        {loading ? "Opening secure checkout…" : `Give Shared Leash — ${priceDisplay} one-time`}
      </button>

      <p className="text-xs text-amber-700 text-center leading-relaxed">
        One-time gift. No recurring charges. Your recipient will never be asked to pay.
      </p>
    </form>
  );
}
