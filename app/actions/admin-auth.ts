"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { createAdminVerification } from "@/lib/admin-session";
import { usersDb } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";

async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  return (
    hdrs.get("x-vercel-forwarded-for")?.split(",")[0].trim() ??
    hdrs.get("x-real-ip")?.trim() ??
    hdrs.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

export async function verifyAdminPassword(
  _state: { error?: string } | undefined,
  formData: FormData
): Promise<{ error: string }> {
  const password = (formData.get("password") as string | null) ?? "";

  const session = await getSession();
  if (!session) redirect("/login");

  const ip = await getClientIp();
  if (
    !rateLimit(`admin-auth:user:${session.userId}`, 5, 15 * 60 * 1000) ||
    !rateLimit(`admin-auth:ip:${ip}`, 10, 15 * 60 * 1000)
  ) {
    return { error: "Too many attempts. Please try again in 15 minutes." };
  }

  const { prisma } = await import("@/lib/prisma");
  const user = await prisma.user.findFirst({
    where: { id: session.userId, deletedAt: null },
  });
  if (!user?.isAdmin) redirect("/");

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return { error: "Account temporarily locked. Please try again later." };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    await usersDb.recordFailedLogin(user.id);
    return { error: "Incorrect password." };
  }

  await usersDb.clearFailedLogin(user.id);
  await createAdminVerification(session.userId);
  redirect("/admin");
}
