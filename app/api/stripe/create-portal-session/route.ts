export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { decrypt } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getStripe } from "@/lib/stripe";

function appUrl(): string {
  return process.env.APP_URL || "http://localhost:3000";
}

export async function POST() {
  const cookieStore = await cookies();
  const session = await decrypt(cookieStore.get("session")?.value);
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!rateLimit(`portal:${session.userId}`, 5, 60 * 1000)) {
    return Response.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 },
    );
  }

  const user = await prisma.user.findFirst({
    where: { id: session.userId, deletedAt: null },
  });
  if (!user) {
    return Response.json({ error: "User not found" }, { status: 401 });
  }
  if (!user.emailVerified) {
    return Response.json({ error: "Email not verified" }, { status: 403 });
  }
  if (!user.stripeCustomerId) {
    return Response.json({ error: "No billing account" }, { status: 400 });
  }

  try {
    const portal = await getStripe().billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${appUrl()}/account`,
    });

    return Response.json({ url: portal.url });
  } catch (err) {
    console.error("[STRIPE PORTAL] Failed to create billing portal session", err);
    return Response.json({ error: "Failed to open billing portal" }, { status: 500 });
  }
}
