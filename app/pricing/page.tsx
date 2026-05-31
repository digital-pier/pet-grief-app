import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Pricing — Shared Leash",
  description:
    "Crisis support is always free. Prepaid time packs that never expire — no subscriptions, no auto-renewals, no pressure.",
};

// ── Icons ─────────────────────────────────────────────────────────────────────

function PawIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <ellipse cx="14" cy="10" rx="5.5" ry="7" transform="rotate(-10 14 10)" />
      <ellipse cx="28" cy="8" rx="5" ry="6.5" transform="rotate(8 28 8)" />
      <ellipse cx="8" cy="22" rx="4.5" ry="6" transform="rotate(-20 8 22)" />
      <ellipse cx="38" cy="20" rx="4.5" ry="6" transform="rotate(20 38 20)" />
      <ellipse cx="23" cy="34" rx="13" ry="12" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M12 21s-7.5-4.6-9.5-9.2C1.1 8.5 3 5 6.4 5c2 0 3.6 1.1 4.5 2.7l1.1 1.8 1.1-1.8C14 6.1 15.6 5 17.6 5 21 5 22.9 8.5 21.5 11.8 19.5 16.4 12 21 12 21z" />
    </svg>
  );
}

// ── Time pack card ────────────────────────────────────────────────────────────

function TimePackCard({
  name,
  price,
  hours,
  perHour,
  tagline,
  feelsLike,
  cta,
  highlight = false,
  badge,
}: {
  name: string;
  price: string;
  hours: string;
  perHour: string;
  tagline: string;
  feelsLike: string;
  cta: ReactNode;
  highlight?: boolean;
  badge?: string;
}) {
  return (
    <div
      className={`relative flex flex-col rounded-3xl border p-8 ${
        highlight
          ? "bg-amber-900 border-amber-900 text-amber-50 shadow-lg lg:scale-[1.03]"
          : "bg-[#fdf6ee] border-amber-100"
      }`}
    >
      {badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-xs font-semibold tracking-wide uppercase px-3 py-1 rounded-full shadow-sm">
          {badge}
        </div>
      )}

      <div className="mb-6">
        <h3
          className={`text-xl font-semibold mb-2 ${
            highlight ? "text-amber-50" : "text-amber-900"
          }`}
        >
          {name}
        </h3>
        <div className="flex items-baseline gap-2 mb-1">
          <span
            className={`text-4xl font-bold ${
              highlight ? "text-white" : "text-amber-950"
            }`}
          >
            {price}
          </span>
          <span
            className={`text-sm ${
              highlight ? "text-amber-200" : "text-amber-700"
            }`}
          >
            one-time
          </span>
        </div>
        <p
          className={`text-base font-medium ${
            highlight ? "text-amber-100" : "text-amber-900"
          }`}
        >
          {hours}
          <span
            className={`font-normal ${
              highlight ? "text-amber-200" : "text-amber-700"
            }`}
          >
            {" "}
            · {perHour}
          </span>
        </p>
      </div>

      <p
        className={`text-sm leading-relaxed mb-6 ${
          highlight ? "text-amber-100" : "text-amber-800"
        }`}
      >
        {tagline}
      </p>

      <ul className="space-y-3 mb-8">
        {[
          "Time never expires — use it when you need it",
          "No subscription, no auto-renewal",
          "Pause anytime; idle time isn't counted",
          feelsLike,
        ].map((feature) => (
          <li key={feature} className="flex gap-3 text-sm leading-relaxed">
            <CheckIcon
              className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                highlight ? "text-amber-300" : "text-amber-600"
              }`}
            />
            <span className={highlight ? "text-amber-50" : "text-amber-900"}>
              {feature}
            </span>
          </li>
        ))}
      </ul>

      {cta}
    </div>
  );
}

function ctaClasses(highlight: boolean): string {
  return `mt-auto text-center text-base font-medium px-6 py-3.5 rounded-2xl transition-colors shadow-sm block focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500 ${
    highlight
      ? "bg-amber-500 hover:bg-amber-400 text-amber-950"
      : "bg-amber-600 hover:bg-amber-700 text-white"
  }`;
}

// ── FAQ ───────────────────────────────────────────────────────────────────────

function FaqItem({
  question,
  children,
}: {
  question: string;
  children: ReactNode;
}) {
  return (
    <details className="group bg-[#fdf6ee] border border-amber-100 rounded-2xl px-6 py-5 open:bg-white transition-colors">
      <summary className="flex items-center justify-between cursor-pointer list-none gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md">
        <span className="font-semibold text-amber-950 text-base">
          {question}
        </span>
        <span
          className="text-amber-600 text-2xl leading-none transition-transform group-open:rotate-45"
          aria-hidden="true"
        >
          +
        </span>
      </summary>
      <div className="mt-4 text-amber-800 text-sm leading-relaxed">
        {children}
      </div>
    </details>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#fdf6ee]">
      {/* Nav (mirrors existing site header) */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-sm border-b border-amber-100">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center" aria-label="Shared Leash home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sharedleash-logo.png"
              alt="SharedLeash"
              style={{ height: "60px", width: "auto" }}
              className="object-contain"
            />
          </Link>
          <div className="flex items-center gap-5">
            <Link
              href="/login"
              className="text-base font-medium text-amber-900 hover:text-amber-950 transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="text-base font-medium bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl transition-colors"
            >
              Join the Community
            </Link>
          </div>
        </div>
        <div
          role="alert"
          className="bg-amber-900 text-amber-50 text-center text-xs sm:text-sm font-semibold tracking-wide px-4 py-2.5 border-t border-amber-950"
        >
          ⚠️ THIS SITE IS CURRENTLY IN TESTING MODE — IT IS NOT AN ACTIVE
          BUSINESS
        </div>
      </nav>

      {/* Hero — lead with care, not money */}
      <section className="px-6 pt-40 pb-12 text-center bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]">
        <div className="max-w-3xl mx-auto">
          <span className="text-amber-800 text-sm font-semibold tracking-widest uppercase mb-6 block">
            How Shared Leash works
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-amber-950 leading-[1.1] mb-6">
            You came here looking for support, not a price chart.
          </h1>
          <p className="text-lg text-amber-800 leading-relaxed max-w-2xl mx-auto">
            Start free. Stay free for as long as you need. If Shared Leash helps,
            add time in small amounts — and only when you&apos;re ready. No
            subscriptions, no auto-renewals, no pressure to come back.
          </p>
        </div>
      </section>

      {/* Crisis support reassurance — top of page, prominent */}
      <section
        aria-labelledby="crisis-heading"
        className="px-6 pb-16 bg-gradient-to-b from-[#fce8d5] to-[#fdf6ee]"
      >
        <div className="max-w-3xl mx-auto">
          <div className="relative bg-white border-2 border-amber-300 rounded-3xl px-6 sm:px-10 py-8 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-11 h-11 rounded-full bg-amber-100 flex items-center justify-center">
                <HeartIcon className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h2
                  id="crisis-heading"
                  className="text-xl sm:text-2xl font-bold text-amber-950 mb-2"
                >
                  Crisis support is always free.
                </h2>
                <p className="text-amber-800 leading-relaxed">
                  If you&apos;re in a crisis moment, Shared Leash is here — at no
                  charge, never timed, never paused, never paywalled. This is
                  true on the free tier, after your monthly minutes are spent,
                  and whether or not you ever buy a time pack.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Free tier */}
      <section
        aria-labelledby="free-heading"
        className="px-6 pb-16 bg-[#fdf6ee]"
      >
        <div className="max-w-3xl mx-auto">
          <div className="bg-[#fdf6ee] border border-amber-200 rounded-3xl px-6 sm:px-10 py-10">
            <div className="text-amber-700 text-xs font-semibold tracking-widest uppercase mb-3">
              Always free
            </div>
            <h2
              id="free-heading"
              className="text-2xl sm:text-3xl font-bold text-amber-950 mb-4"
            >
              30 minutes of support every month.
            </h2>
            <p className="text-amber-800 leading-relaxed mb-6 max-w-2xl">
              Your free time refreshes at the start of each month. No credit
              card to begin. No trial that ends. If 30 minutes is all you ever
              need, that&apos;s completely fine.
            </p>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3 mb-8">
              {[
                "30 minutes a month, refreshed monthly",
                "No credit card to start",
                "Crisis support free, always — outside the timer",
                "Save your favorite messages and memories",
              ].map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-sm leading-relaxed text-amber-900"
                >
                  <CheckIcon className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {/* TODO(stripe): no checkout needed — free signup. Leaving as-is. */}
            <Link
              href="/register?tier=free"
              className="inline-block text-center text-base font-medium px-6 py-3.5 rounded-2xl transition-colors shadow-sm bg-amber-600 hover:bg-amber-700 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500"
            >
              Begin free
            </Link>
          </div>
        </div>
      </section>

      {/* Time packs */}
      <section
        aria-labelledby="packs-heading"
        className="px-6 pb-20 bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-amber-700 text-xs font-semibold tracking-widest uppercase mb-3 block">
              When you&apos;re ready for more time
            </span>
            <h2
              id="packs-heading"
              className="text-3xl sm:text-4xl font-bold text-amber-950 mb-4"
            >
              Prepaid time packs.
            </h2>
            <p className="text-amber-800 leading-relaxed">
              One-time purchases. Time never expires. Buy what fits where you
              are right now — that&apos;s it.
            </p>
          </div>

          <div className="grid gap-8 md:gap-6 lg:gap-8 md:grid-cols-3 items-stretch">
            <TimePackCard
              name="Quiet start"
              price="$10"
              hours="2 hours"
              perHour="$5.00/hr"
              tagline="A small amount of time, for when you&rsquo;re testing the water."
              feelsLike="Roughly a few longer conversations"
              cta={
                // TODO(stripe): wire to Stripe Checkout for the "quiet-start" pack
                <Link
                  href="/checkout?pack=quiet-start"
                  className={ctaClasses(false)}
                >
                  Add 2 hours
                </Link>
              }
            />
            <TimePackCard
              name="Companion"
              price="$20"
              hours="5 hours"
              perHour="$4.00/hr"
              tagline="A gentle middle ground — enough time to settle into a rhythm."
              feelsLike="Roughly several weeks of check-ins"
              cta={
                // TODO(stripe): wire to Stripe Checkout for the "companion" pack
                <Link
                  href="/checkout?pack=companion"
                  className={ctaClasses(true)}
                >
                  Add 5 hours
                </Link>
              }
              highlight
              badge="Most chosen"
            />
            <TimePackCard
              name="Always here"
              price="$40"
              hours="12 hours"
              perHour="$3.33/hr"
              tagline="A larger reserve, for the longer days and quieter nights."
              feelsLike="Roughly months of support, on your schedule"
              cta={
                // TODO(stripe): wire to Stripe Checkout for the "always-here" pack
                <Link
                  href="/checkout?pack=always-here"
                  className={ctaClasses(false)}
                >
                  Add 12 hours
                </Link>
              }
            />
          </div>

          <p className="text-center text-sm text-amber-700 mt-8">
            Any pack can be{" "}
            {/* TODO(stripe): point gifting flow at /checkout?pack=...&gift=1 once gifting is built */}
            <Link
              href="/checkout?gift=1"
              className="underline hover:text-amber-900 transition-colors"
            >
              purchased as a gift
            </Link>{" "}
            for someone walking through loss.
          </p>
        </div>
      </section>

      {/* Promises — restate the reassurances together */}
      <section
        aria-labelledby="promises-heading"
        className="px-6 py-20 bg-[#fdf6ee]"
      >
        <div className="max-w-4xl mx-auto">
          <h2
            id="promises-heading"
            className="text-3xl sm:text-4xl font-bold text-amber-950 mb-10 text-center"
          >
            What we promise.
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="bg-white border border-amber-100 rounded-2xl px-6 py-5">
              <h3 className="text-base font-semibold text-amber-950 mb-1.5">
                No subscriptions
              </h3>
              <p className="text-sm text-amber-800 leading-relaxed">
                Nothing on this page recurs. You will never be auto-renewed.
              </p>
            </div>
            <div className="bg-white border border-amber-100 rounded-2xl px-6 py-5">
              <h3 className="text-base font-semibold text-amber-950 mb-1.5">
                Time never expires
              </h3>
              <p className="text-sm text-amber-800 leading-relaxed">
                Hours you buy stay in your account for as long as you have one.
                Use them this week or next year.
              </p>
            </div>
            <div className="bg-white border border-amber-100 rounded-2xl px-6 py-5">
              <h3 className="text-base font-semibold text-amber-950 mb-1.5">
                You don&rsquo;t pay for silence
              </h3>
              <p className="text-sm text-amber-800 leading-relaxed">
                If you stop talking, the timer stops. Idle auto-pause means you
                only spend time you actually use.
              </p>
            </div>
            <div className="bg-white border border-amber-100 rounded-2xl px-6 py-5">
              <h3 className="text-base font-semibold text-amber-950 mb-1.5">
                Crisis support is free
              </h3>
              <p className="text-sm text-amber-800 leading-relaxed">
                Always. Outside the timer, outside any pack — never paywalled.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        aria-labelledby="faq-heading"
        className="px-6 py-20 bg-[#fce8d5]"
      >
        <div className="max-w-3xl mx-auto">
          <h2
            id="faq-heading"
            className="text-3xl sm:text-4xl font-bold text-amber-950 mb-10 text-center"
          >
            Questions, answered gently.
          </h2>
          <div className="space-y-4">
            <FaqItem question="Is this a subscription?">
              No. Nothing on this page recurs. The free tier is free with no
              card. Time packs are one-time purchases.
            </FaqItem>
            <FaqItem question="Does my purchased time expire?">
              No. Hours you buy never expire. They stay in your account for
              whenever you need them — this week, this winter, or years from
              now.
            </FaqItem>
            <FaqItem question="What happens after my 30 free minutes are used?">
              Your free minutes refresh at the start of each month. In the
              meantime, you can wait, or add a time pack only if you want to.
              Crisis support remains free either way.
            </FaqItem>
            <FaqItem question="What does &ldquo;idle auto-pause&rdquo; mean?">
              If you stop sending messages, the timer stops too. You only spend
              time when you&apos;re actively in a conversation — never for
              sitting quietly with the page open.
            </FaqItem>
            <FaqItem question="Can I buy a pack for someone else?">
              Yes. Any time pack can be purchased as a gift for someone walking
              through pet loss. They&apos;ll receive it privately and use it
              whenever they&apos;re ready.
            </FaqItem>
            <FaqItem question="Is Shared Leash therapy?">
              No. Shared Leash is an AI-powered emotional support companion and
              is not a replacement for licensed mental health care or crisis
              services. If you&apos;re in immediate danger, please contact your
              local emergency services.
            </FaqItem>
            <FaqItem question="How is my information handled?">
              Your conversations and memories are treated with care and handled
              according to our{" "}
              <Link
                href="/privacy"
                className="text-amber-700 underline hover:text-amber-900 transition-colors"
              >
                Privacy Policy
              </Link>
              .
            </FaqItem>
          </div>
        </div>
      </section>

      {/* Quiet closing */}
      <section className="relative px-6 py-24 text-center overflow-hidden bg-gradient-to-b from-[#fce8d5] to-[#fdf6ee]">
        <div className="relative max-w-xl mx-auto flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-amber-200 flex items-center justify-center mb-6">
            <PawIcon className="w-5 h-5 text-amber-700" />
          </div>
          <p className="text-2xl sm:text-3xl font-semibold text-amber-950 italic mb-8 leading-snug">
            &ldquo;Take your time. We&rsquo;ll be here.&rdquo;
          </p>
          <Link
            href="/register?tier=free"
            className="bg-amber-600 hover:bg-amber-700 text-white text-base font-medium px-8 py-4 rounded-2xl transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500"
          >
            Begin free
          </Link>
          <p className="text-amber-700 text-sm mt-4">
            No credit card. No subscription. No urgency.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#fdf6ee] border-t border-amber-100 px-6 py-8 text-center text-xs text-amber-700/70">
        <div className="flex justify-center gap-6 mb-2">
          <Link href="/terms" className="hover:text-amber-900 transition-colors">
            Terms of Service
          </Link>
          <Link
            href="/privacy"
            className="hover:text-amber-900 transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/pricing"
            className="hover:text-amber-900 transition-colors"
          >
            Pricing
          </Link>
        </div>
        <p>
          &copy; {new Date().getFullYear()} Shared Leash. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
