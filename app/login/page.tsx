"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { login } from "@/app/actions/auth";

export default function LoginPage() {
  const [mode, setMode] = useState<"magic" | "password">("magic");
  const [state, action, pending] = useActionState(login, undefined);
  const [magicEmail, setMagicEmail] = useState("");
  const [magicStatus, setMagicStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [magicError, setMagicError] = useState<string | null>(null);

  async function handleMagicSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMagicError(null);
    setMagicStatus("sending");
    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: magicEmail }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMagicError(data.error ?? "Could not send sign-in link. Please try again.");
        setMagicStatus("error");
        return;
      }
      setMagicStatus("sent");
    } catch {
      setMagicError("Network error. Please try again.");
      setMagicStatus("error");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <img
            src="/sharedleash-logo-transparent.png"
            alt="SharedLeash"
            style={{ height: "100px", width: "auto" }}
            className="mx-auto"
          />
          <p className="text-amber-700 text-sm mt-1">A gentle space to grieve and remember</p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-8">
          <h2 className="text-xl font-semibold text-amber-900 mb-4">Welcome back</h2>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-amber-50 border border-amber-100 mb-5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setMode("magic")}
              className={`py-2 rounded-lg transition-colors cursor-pointer ${
                mode === "magic"
                  ? "bg-white text-amber-950 shadow-sm"
                  : "text-amber-700 hover:text-amber-900"
              }`}
            >
              Email link
            </button>
            <button
              type="button"
              onClick={() => setMode("password")}
              className={`py-2 rounded-lg transition-colors cursor-pointer ${
                mode === "password"
                  ? "bg-white text-amber-950 shadow-sm"
                  : "text-amber-700 hover:text-amber-900"
              }`}
            >
              Password
            </button>
          </div>

          {mode === "magic" ? (
            magicStatus === "sent" ? (
              <div className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-2xl p-4 leading-relaxed">
                <p className="font-semibold mb-1">Check your email</p>
                <p className="text-amber-800">
                  We sent a one-time sign-in link to <span className="font-medium">{magicEmail}</span>.
                  It expires in 15 minutes.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMagicStatus("idle");
                    setMagicError(null);
                  }}
                  className="mt-3 text-xs font-medium text-amber-900 underline cursor-pointer"
                >
                  Use a different email
                </button>
              </div>
            ) : (
              <form onSubmit={handleMagicSubmit} className="flex flex-col gap-4">
                <div>
                  <label htmlFor="magic-email" className="block text-sm font-medium text-amber-800 mb-1">
                    Email
                  </label>
                  <input
                    id="magic-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={magicEmail}
                    onChange={(e) => setMagicEmail(e.target.value)}
                    className="w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
                    placeholder="you@example.com"
                  />
                </div>

                {magicError && (
                  <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-2">
                    {magicError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={magicStatus === "sending"}
                  className="w-full mt-1 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300 text-white font-medium py-2.5 text-sm transition-colors cursor-pointer"
                >
                  {magicStatus === "sending" ? "Sending link…" : "Send sign-in link"}
                </button>
                <p className="text-xs text-amber-700 text-center leading-relaxed">
                  No password needed. We&apos;ll email you a private link to open your space.
                </p>
              </form>
            )
          ) : (
            <form action={action} className="flex flex-col gap-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-amber-800 mb-1">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-amber-800 mb-1">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950 placeholder:text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
                  placeholder="••••••••"
                />
              </div>

              {state?.message && (
                <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-2">
                  {state.message}
                </p>
              )}

              <button
                type="submit"
                disabled={pending}
                className="w-full mt-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300 text-white font-medium py-2.5 text-sm transition-colors cursor-pointer"
              >
                {pending ? "Signing in…" : "Sign in"}
              </button>

              <p className="text-center text-sm">
                <Link href="/forgot-password" className="text-amber-700 hover:underline">
                  Forgot your password?
                </Link>
              </p>
            </form>
          )}

          <div className="text-center text-sm text-amber-700 mt-6 space-y-2">
            <p>
              Have a gift code?{" "}
              <Link href="/gift" className="font-medium text-amber-900 hover:underline">
                Redeem it here
              </Link>
            </p>
            <p>
              New here?{" "}
              <Link href="/register" className="font-medium text-amber-900 hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
