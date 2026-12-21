"use server";

import { randomUUID } from "crypto";
import { headers } from "next/headers";
import bcrypt from "bcryptjs";
import { usersDb } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";

export type PasswordResetFormState =
  | { success?: boolean; message?: string; errors?: { email?: string[]; password?: string[] } }
  | undefined;

const GENERIC_SUCCESS = "If an account with that email exists, we've sent a reset link.";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_PASSWORD_LENGTH = 72;

function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`;
  }
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
  if (!/[0-9]/.test(password)) return "Password must contain at least one number.";
  return null;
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

export async function requestPasswordReset(
  state: PasswordResetFormState,
  formData: FormData,
): Promise<PasswordResetFormState> {
  const ip = await getClientIp();
  if (!rateLimit(`pwd-reset:${ip}`, 3, 60 * 60 * 1000)) {
    return { success: true, message: GENERIC_SUCCESS };
  }

  const email = (formData.get("email") as string | null)?.trim().toLowerCase() ?? "";

  if (!EMAIL_RE.test(email)) {
    return { errors: { email: ["Please enter a valid email address."] } };
  }

  const user = await usersDb.findByEmail(email);
  if (!user) {
    return { success: true, message: GENERIC_SUCCESS };
  }

  const token = randomUUID();
  const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await usersDb.setResetToken(email, token, expiry);

  try {
    await sendPasswordResetEmail(email, token);
  } catch {
    return { message: "Failed to send reset email. Please try again later." };
  }

  return { success: true, message: GENERIC_SUCCESS };
}

export async function resetPassword(
  state: PasswordResetFormState,
  formData: FormData,
): Promise<PasswordResetFormState> {
  const ip = await getClientIp();
  if (!rateLimit(`pwd-reset-submit:${ip}`, 10, 15 * 60 * 1000)) {
    return { message: "Too many attempts. Please try again in 15 minutes." };
  }

  const token = (formData.get("token") as string | null) ?? "";
  const password = (formData.get("password") as string | null) ?? "";

  if (!token) {
    return { message: "Invalid or missing reset token." };
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return { errors: { password: [passwordError] } };
  }

  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.user.findFirst({
    where: { passwordResetToken: token, deletedAt: null },
    select: { id: true, passwordResetExpiry: true },
  });

  if (!row) {
    return { message: "This reset link is invalid or has already been used." };
  }

  if (!row.passwordResetExpiry || row.passwordResetExpiry < new Date()) {
    return { message: "This reset link has expired. Please request a new one." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  // Consume the token atomically so parallel requests cannot reuse it.
  const { count } = await prisma.user.updateMany({
    where: {
      id: row.id,
      passwordResetToken: token,
      passwordResetExpiry: { gt: new Date() },
      deletedAt: null,
    },
    data: {
      passwordHash,
      passwordResetToken: null,
      passwordResetExpiry: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });

  if (count === 0) {
    return { message: "This reset link is invalid or has already been used." };
  }

  return { success: true, message: "Password updated! You can now sign in with your new password." };
}
