import Link from "next/link";
import type { ReactNode } from "react";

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
        <h3 className={`text-xl font-semibold mb-2 ${highlight ? "text-amber-50" : "text-amber-900"}`}>
          {name}
        </h3>
        <div className="flex items-baseline gap-2 mb-1">
          <span className={`text-4xl font-bold ${highlight ? "text-white" : "text-amber-950"}`}>
            {price}
          </span>
          <span className={`text-sm ${highlight ? "text-amber-200" : "text-amber-700"}`}>
            one-time
          </span>
        </div>
        <p className={`text-base font-medium ${highlight ? "text-amber-100" : "text-amber-900"}`}>
          {hours}
          <span className={`font-normal ${highlight ? "text-amber-200" : "text-amber-700"}`}>
            {" "}
            · {perHour}
          </span>
        </p>
      </div>

      <p className={`text-sm leading-relaxed mb-6 ${highlight ? "text-amber-100" : "text-amber-800"}`}>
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
            <span className={highlight ? "text-amber-50" : "text-amber-900"}>{feature}</span>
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

/**
 * Legacy self-serve credit pack cards, preserved behind ENABLE_CREDIT_PACKS.
 * Never rendered for users when ENABLE_CREDIT_PACKS=false.
 */
export default function LegacyCreditPacks() {
  return (
    <section
      aria-labelledby="packs-heading"
      data-testid="legacy-credit-packs"
      className="px-6 pb-20 bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-amber-700 text-xs font-semibold tracking-widest uppercase mb-3 block">
            When you&apos;re ready for more time
          </span>
          <h2 id="packs-heading" className="text-3xl sm:text-4xl font-bold text-amber-950 mb-4">
            Prepaid time packs.
          </h2>
          <p className="text-amber-800 leading-relaxed">
            One-time purchases. Time never expires.
          </p>
        </div>

        <div className="grid gap-8 md:gap-6 lg:gap-8 md:grid-cols-3 items-stretch">
          <TimePackCard
            name="Quiet start"
            price="$10"
            hours="2 hours"
            perHour="$5.00/hr"
            tagline="A small amount of time, for when you're testing the water."
            feelsLike="Roughly a few longer conversations"
            cta={
              <Link href="/checkout?pack=quiet-start" className={ctaClasses(false)}>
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
              <Link href="/checkout?pack=companion" className={ctaClasses(true)}>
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
              <Link href="/checkout?pack=always-here" className={ctaClasses(false)}>
                Add 12 hours
              </Link>
            }
          />
        </div>
      </div>
    </section>
  );
}
