export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { createPrismaGiftRedemptionStore, redeemGiftCode } from "@/lib/gifts";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return Response.json({ error: "Invalid origin" }, { status: 403 });
  }

  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Please sign in to accept this gift." }, { status: 401 });
  }

  const user = await prisma.user.findFirst({
    where: { id: session.userId, deletedAt: null },
    select: { id: true, emailVerified: true },
  });
  if (!user) {
    return Response.json({ error: "Account not found." }, { status: 401 });
  }
  if (!user.emailVerified) {
    return Response.json({ error: "Please verify your email first." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const code = (body as { code?: unknown } | null)?.code;
  if (typeof code !== "string" || !code.trim()) {
    return Response.json({ error: "Please enter a gift code." }, { status: 400 });
  }

  const store = await createPrismaGiftRedemptionStore();
  const result = await redeemGiftCode(code, user.id, store);

  switch (result.outcome) {
    case "redeemed":
    case "already_redeemed_by_user":
      return Response.json({
        ok: true,
        outcome: result.outcome,
        giverDisplayName: result.giverDisplayName,
      });
    case "already_redeemed":
      return Response.json(
        {
          outcome: result.outcome,
          message: "This gift code has already been opened.",
        },
        { status: 409 },
      );
    case "void":
    case "invalid":
      return Response.json(
        {
          outcome: result.outcome,
          message: "We couldn't find an active gift for that code.",
        },
        { status: 404 },
      );
  }
}
