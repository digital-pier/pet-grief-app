export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatGiftCode } from "@/lib/gifts";

// Returns ONLY fulfillment readiness and (for deliveryMethod === "link") the share URL.
// Never exposes redemption status, redeemedAt, or any recipient/user information.
export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id")?.trim() ?? "";
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
    return Response.json({ error: "Invalid session" }, { status: 400 });
  }

  const pack = await prisma.giftPack.findUnique({
    where: { stripeSessionId: sessionId },
    select: {
      deliveryMethod: true,
      codes: {
        select: { code: true },
        take: 1,
      },
    },
  });

  if (!pack || !pack.codes[0]) {
    return Response.json({ ready: false });
  }

  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  const code = pack.codes[0].code;

  if (pack.deliveryMethod === "link") {
    return Response.json({
      ready: true,
      deliveryMethod: "link",
      redeemUrl: `${appUrl}/gift/${code}`,
      formattedCode: formatGiftCode(code),
    });
  }

  return Response.json({
    ready: true,
    deliveryMethod: "email",
  });
}
