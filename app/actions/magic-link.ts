"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { consumeMagicLinkToken } from "@/lib/magic-link";
import { recordUserLogin } from "@/lib/activity";
import { createSession } from "@/lib/session";

export type MagicLinkConfirmState = { error?: string } | undefined;

export async function confirmMagicLink(
  _state: MagicLinkConfirmState,
  formData: FormData,
): Promise<MagicLinkConfirmState> {
  const token = (formData.get("token") as string | null) ?? "";
  if (!token) {
    return { error: "This sign-in link is missing or invalid. Please request a fresh one." };
  }

  const result = await consumeMagicLinkToken(token);
  if (!result.ok) {
    if (result.reason === "expired") {
      return { error: "This sign-in link has expired. Please request a fresh one — it only takes a moment." };
    }
    return { error: "This sign-in link has already been used or is no longer valid." };
  }

  const hdrs = await headers();
  const ip =
    hdrs.get("x-vercel-forwarded-for")?.split(",")[0].trim() ??
    hdrs.get("x-real-ip")?.trim() ??
    hdrs.get("x-forwarded-for")?.split(",")[0].trim() ??
    null;

  await recordUserLogin(result.user.id, "magic_link", ip);
  await createSession(result.user.id, result.user.email, result.user.emailVerified);
  redirect("/");
}
