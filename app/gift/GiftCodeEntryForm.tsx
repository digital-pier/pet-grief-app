"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function GiftCodeEntryForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const cleaned = code.toUpperCase().replace(/[\s-]+/g, "").trim();
    if (cleaned.length !== 8) {
      setError("Gift codes are 8 characters (for example, K7M9-P2WX). Please check your card or message.");
      return;
    }
    router.push(`/gift/${encodeURIComponent(cleaned)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="gift-code" className="block text-sm font-medium text-amber-800 mb-1.5 text-left">
          Gift code
        </label>
        <input
          id="gift-code"
          name="code"
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="XXXX-XXXX"
          autoComplete="off"
          spellCheck={false}
          maxLength={12}
          required
          className="w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center font-mono text-lg tracking-widest uppercase text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
      </div>

      {error && (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 leading-relaxed">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 text-sm transition-colors shadow-sm cursor-pointer"
      >
        Open my gift
      </button>
    </form>
  );
}
