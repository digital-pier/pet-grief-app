import { NextRequest, NextResponse } from "next/server";
import { createSession, getSession } from "@/lib/session";
import { recordUserLogin } from "@/lib/activity";
import { isCreditPacksEnabled } from "@/lib/feature-flags";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/auth/verify-pending?error=invalid", request.url));
  }

  const { prisma } = await import("@/lib/prisma");
  const user = await prisma.user.findFirst({
    where: { emailVerificationToken: token, deletedAt: null },
    select: {
      id: true,
      email: true,
      emailVerificationExpiry: true,
      selectedTier: true,
      planTier: true,
    },
  });

  if (!user) {
    return NextResponse.redirect(new URL("/auth/verify-pending?error=invalid", request.url));
  }

  if (!user.emailVerificationExpiry || user.emailVerificationExpiry < new Date()) {
    return NextResponse.redirect(new URL("/auth/verify-pending?error=expired", request.url));
  }

  const now = new Date();
  const { count } = await prisma.user.updateMany({
    where: {
      id: user.id,
      emailVerificationToken: token,
      emailVerificationExpiry: { gt: now },
      deletedAt: null,
    },
    data: {
      emailVerified: now,
      emailVerificationToken: null,
      emailVerificationExpiry: null,
    },
  });

  if (count === 0) {
    return NextResponse.redirect(new URL("/auth/verify-pending?error=invalid", request.url));
  }

  // Defense against cross-account Login CSRF: if this browser is already logged
  // into a different user's account, don't silently replace their session.
  const existingSession = await getSession();
  if (existingSession && existingSession.userId !== user.id) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const ip =
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ??
    request.headers.get("x-real-ip")?.trim() ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    null;

  await recordUserLogin(user.id, "email_verify", ip);
  await createSession(user.id, user.email, now);

  const paidTiers = new Set(["companion", "support_plus"]);
  if (isCreditPacksEnabled() && paidTiers.has(user.selectedTier) && user.planTier === "free") {
    return NextResponse.redirect(
      new URL(`/checkout/start?tier=${user.selectedTier}`, request.url),
    );
  }

  return NextResponse.redirect(new URL("/", request.url));
}
