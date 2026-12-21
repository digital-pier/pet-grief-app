import Link from "next/link";
import type { ReactNode } from "react";
import LegacyCreditPacks from "./LegacyCreditPacks";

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

function FaqItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <details className="group bg-[#fdf6ee] border border-amber-100 rounded-2xl px-6 py-5 open:bg-white transition-colors">
      <summary className="flex items-center justify-between cursor-pointer list-none gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md">
        <span className="font-semibold text-amber-950 text-base">{question}</span>
        <span
          className="text-amber-600 text-2xl leading-none transition-transform group-open:rotate-45"
          aria-hidden="true"
        >
          +
        </span>
      </summary>
      <div className="mt-4 text-amber-800 text-sm leading-relaxed">{children}</div>
    </details>
  );
}

export interface PricingContentProps {
  giftPriceDisplay: string;
  clinicContactEmail: string;
  creditPacksEnabled: boolean;
}

export default function PricingContent({
  giftPriceDisplay,
  clinicContactEmail,
  creditPacksEnabled,
}: PricingContentProps) {
  const clinicMailto = `mailto:${clinicContactEmail}?subject=${encodeURIComponent(
    "Shared Leash veterinary clinic gift packs",
  )}`;

  return (
    <div className="min-h-screen bg-[#fdf6ee]">
      {/* Nav */}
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
              href="/gift"
              className="text-sm sm:text-base font-medium text-amber-900 hover:text-amber-950 transition-colors"
            >
              Redeem a gift
            </Link>
            <Link
              href="/give"
              className="text-sm sm:text-base font-medium bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl transition-colors"
            >
              Give as a gift
            </Link>
          </div>
        </div>
        <div
          role="alert"
          className="bg-amber-900 text-amber-50 text-center text-xs sm:text-sm font-semibold tracking-wide px-4 py-2.5 border-t border-amber-950"
        >
          ⚠️ THIS SITE IS CURRENTLY IN TESTING MODE — IT IS NOT AN ACTIVE BUSINESS
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-40 pb-12 text-center bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]">
        <div className="max-w-3xl mx-auto">
          <span className="text-amber-800 text-sm font-semibold tracking-widest uppercase mb-6 block">
            How Shared Leash works
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-amber-950 leading-[1.1] mb-6">
            Shared Leash is a gift.
            <br />
            The person grieving never pays.
          </h1>
          <p className="text-lg text-amber-800 leading-relaxed max-w-2xl mx-auto">
            Grief is hard enough without a paywall. Shared Leash is a compassionate{" "}
            <strong>AI companion</strong> for pet loss — given by a friend, a family member, or a
            veterinary clinic, and always free to start on your own.
          </p>
        </div>
      </section>

      {/* Crisis support — always free */}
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
                <h2 id="crisis-heading" className="text-xl sm:text-2xl font-bold text-amber-950 mb-2">
                  Crisis support is always free.
                </h2>
                <p className="text-amber-800 leading-relaxed">
                  If you&apos;re in a crisis moment, Shared Leash is here — never metered, never
                  paused, never gated. Always free for everyone, with or without a gift.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ways to give */}
      <section aria-labelledby="give-heading" className="px-6 pb-20 bg-[#fdf6ee]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-amber-700 text-xs font-semibold tracking-widest uppercase mb-3 block">
              Ways to give
            </span>
            <h2 id="give-heading" className="text-3xl sm:text-4xl font-bold text-amber-950 mb-4">
              Send comfort when flowers aren&apos;t enough.
            </h2>
            <p className="text-amber-800 leading-relaxed">
              Give someone walking through pet loss a quiet, private AI companion they can talk to
              at 2 a.m. or any hour they need.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 items-stretch">
            {/* Friends & family */}
            <div className="flex flex-col rounded-3xl border border-amber-200 bg-white p-8 shadow-sm">
              <div className="text-amber-700 text-xs font-semibold tracking-widest uppercase mb-2">
                Friends &amp; family
              </div>
              <h3 className="text-2xl font-bold text-amber-950 mb-2">Give a personal gift</h3>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-4xl font-bold text-amber-950">{giftPriceDisplay}</span>
                <span className="text-sm text-amber-700">one-time gift</span>
              </div>
              <p className="text-sm text-amber-800 leading-relaxed mb-6">
                Include your name and a personal note. We&apos;ll email it gently to your friend, or
                give you a private link to share in a text or sympathy card.
              </p>
              <ul className="space-y-3 mb-8 text-sm text-amber-900">
                {[
                  "One-time gift — no subscription, no renewal",
                  "Generous, unhurried access to an AI grief companion",
                  "Completely private: you never see conversations or usage",
                  "Your recipient is never asked for a credit card",
                ].map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed">
                    <CheckIcon className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/give"
                className="mt-auto text-center text-base font-medium px-6 py-3.5 rounded-2xl transition-colors shadow-sm bg-amber-600 hover:bg-amber-700 text-white"
              >
                Give as a gift
              </Link>
            </div>

            {/* Veterinary clinics */}
            <div className="flex flex-col rounded-3xl border border-amber-900 bg-amber-900 text-amber-50 p-8 shadow-lg">
              <div className="text-amber-300 text-xs font-semibold tracking-widest uppercase mb-2">
                Veterinary clinics &amp; practices
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Care that continues after the appointment
              </h3>
              <p className="text-sm text-amber-100 leading-relaxed mb-6 mt-2">
                Offer grieving families a printed card signed{" "}
                <em>&ldquo;Your friends at [Your Clinic]&rdquo;</em> with a simple code and QR link.
                No clinic portal to manage, and complete confidentiality for your clients.
              </p>
              <ul className="space-y-3 mb-8 text-sm text-amber-50">
                {[
                  "Issued in convenient packs of codes (starting at 25)",
                  "Printable sympathy-card inserts with QR codes",
                  "Simple clinic pilot billing handled directly with our team",
                  "Client privacy guaranteed — clinics never see conversations or who redeemed",
                ].map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed">
                    <CheckIcon className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href={clinicMailto}
                className="mt-auto text-center text-base font-medium px-6 py-3.5 rounded-2xl transition-colors shadow-sm bg-amber-500 hover:bg-amber-400 text-amber-950"
              >
                Request a clinic pack
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Legacy self-serve credit packs — strictly hidden unless ENABLE_CREDIT_PACKS=true */}
      {creditPacksEnabled && <LegacyCreditPacks />}

      {/* For anyone grieving right now (free tier + redeem) */}
      <section aria-labelledby="free-heading" className="px-6 py-20 bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white border border-amber-200 rounded-3xl px-6 sm:px-10 py-10 shadow-sm">
            <div className="text-amber-700 text-xs font-semibold tracking-widest uppercase mb-3">
              For anyone grieving right now
            </div>
            <h2 id="free-heading" className="text-2xl sm:text-3xl font-bold text-amber-950 mb-4">
              You don&apos;t need a gift to begin.
            </h2>
            <p className="text-amber-800 leading-relaxed mb-6">
              Anyone walking through pet loss can start using Shared Leash for free right away. No
              credit card, no trial countdown, and we will never ask you to pay.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/register"
                className="inline-block text-center text-base font-medium px-6 py-3.5 rounded-2xl transition-colors shadow-sm bg-amber-600 hover:bg-amber-700 text-white"
              >
                Begin free
              </Link>
              <Link
                href="/gift"
                className="inline-block text-center text-base font-medium px-6 py-3.5 rounded-2xl transition-colors border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950"
              >
                Have a gift code?
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="px-6 py-20 bg-[#fce8d5]">
        <div className="max-w-3xl mx-auto">
          <h2 id="faq-heading" className="text-3xl sm:text-4xl font-bold text-amber-950 mb-10 text-center">
            Questions, answered gently.
          </h2>
          <div className="space-y-4">
            <FaqItem question="Will the person grieving ever be asked to pay?">
              Never. Shared Leash is sustained by people and veterinary clinics who give it as a
              gift. Grieving users are never shown paywalls, renewal notices, or upgrade prompts.
            </FaqItem>
            <FaqItem question="Can the giver see conversations or know when the gift is used?">
              No. Conversations are completely private, and neither a friend nor a veterinary clinic
              is ever notified whether or when a gift is redeemed or used.
            </FaqItem>
            <FaqItem question="What is Shared Leash — is it a human therapist?">
              No. Shared Leash is a compassionate <strong>AI companion</strong> built specifically
              for pet loss grief. It is not a replacement for licensed mental health care or
              emergency services. If you are in immediate danger, please call or text 988 or contact
              local emergency services.
            </FaqItem>
            <FaqItem question="How is crisis support handled?">
              Crisis support is always free and unmetered for every user, regardless of whether they
              have a gift or have used their monthly free messages.
            </FaqItem>
            <FaqItem question="How is my information handled?">
              Your conversations and memories are treated with care and handled according to our{" "}
              <Link href="/privacy" className="text-amber-700 underline hover:text-amber-900">
                Privacy Policy
              </Link>
              .
            </FaqItem>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#fdf6ee] border-t border-amber-100 px-6 py-8 text-center text-xs text-amber-700/70">
        <div className="flex flex-wrap justify-center gap-6 mb-2">
          <Link href="/give" className="hover:text-amber-900 transition-colors">
            Give as a gift
          </Link>
          <Link href="/gift" className="hover:text-amber-900 transition-colors">
            Redeem a gift
          </Link>
          <Link href="/terms" className="hover:text-amber-900 transition-colors">
            Terms of Service
          </Link>
          <Link href="/privacy" className="hover:text-amber-900 transition-colors">
            Privacy Policy
          </Link>
        </div>
        <p>&copy; {new Date().getFullYear()} Shared Leash. All rights reserved.</p>
      </footer>
    </div>
  );
}
