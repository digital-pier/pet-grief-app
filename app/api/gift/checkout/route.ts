export const dynamic = "force-dynamic";

import { headers } from "next/headers";
import { getStripe } from "@/lib/stripe";
import { getGiftPriceCents } from "@/lib/feature-flags";
import { rateLimit } from "@/lib/rate-limit";
import { sanitizeNote, sanitizeSingleLine } from "@/lib/gifts";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function appUrl(): string {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  return (
    hdrs.get("x-vercel-forwarded-for")?.split(",")[0].trim() ??
    hdrs.get("x-real-ip")?.trim() ??
    hdrs.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

export async function POST(request: Request) {
  const ip = await getClientIp();
  if (!rateLimit(`gift-checkout:${ip}`, 8, 15 * 60 * 1000)) {
    return Response.json(
      { error: "Too many checkout attempts. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const input = (body ?? {}) as Record<string, unknown>;
  const buyerName =
    typeof input.buyerName === "string" ? sanitizeSingleLine(input.buyerName, 80) : "";
  const giverDisplayName =
    typeof input.giverDisplayName === "string" && input.giverDisplayName.trim()
      ? sanitizeSingleLine(input.giverDisplayName, 80)
      : buyerName;
  const buyerEmail =
    typeof input.buyerEmail === "string" ? input.buyerEmail.trim().toLowerCase() : "";
  const giverNote =
    typeof input.giverNote === "string" ? sanitizeNote(input.giverNote, 400) : null;
  const deliveryMethod = input.deliveryMethod === "link" ? "link" : "email";
  const recipientEmail =
    deliveryMethod === "email" && typeof input.recipientEmail === "string"
      ? input.recipientEmail.trim().toLowerCase()
      : "";

  if (buyerName.length < 2) {
    return Response.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!EMAIL_RE.test(buyerEmail) || buyerEmail.length > 254) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (deliveryMethod === "email" && (!EMAIL_RE.test(recipientEmail) || recipientEmail.length > 254)) {
    return Response.json(
      { error: "Please enter a valid email address for your recipient." },
      { status: 400 },
    );
  }

  const configuredPriceId = process.env.STRIPE_GIFT_PRICE_ID?.trim();
  const giftPriceCents = getGiftPriceCents();

  const lineItem = configuredPriceId
    ? { price: configuredPriceId, quantity: 1 }
    : {
        price_data: {
          currency: "usd",
          unit_amount: giftPriceCents,
          product_data: {
            name: "Shared Leash Gift",
            description:
              "A one-time gift of Shared Leash — a compassionate AI companion for pet loss grief.",
          },
        },
        quantity: 1,
      };

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: buyerEmail,
      line_items: [lineItem],
      success_url: `${appUrl()}/give/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl()}/give?canceled=1`,
      metadata: {
        kind: "individual_gift",
        buyerName,
        buyerEmail,
        giverDisplayName,
        giverNote: giverNote ?? "",
        deliveryMethod,
        recipientEmail: deliveryMethod === "email" ? recipientEmail : "",
      },
    });

    if (!session.url) {
      console.error("[GIFT CHECKOUT] Stripe returned a session with no url");
      return Response.json({ error: "Could not start checkout." }, { status: 500 });
    }

    return Response.json({ url: session.url });
  } catch (err) {
    console.error("[GIFT CHECKOUT] Failed to create Stripe checkout session", err);
    return Response.json({ error: "Could not start checkout right now." }, { status: 500 });
  }
}
