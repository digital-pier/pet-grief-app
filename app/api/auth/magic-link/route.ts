import { headers } from "next/headers";
import { rateLimit } from "@/lib/rate-limit";
import { createMagicLinkToken } from "@/lib/magic-link";
import { sendMagicLinkEmail } from "@/lib/email";
import { isValidGiftCodeFormat, normalizeGiftCode, sanitizeSingleLine } from "@/lib/gifts";
import { prisma } from "@/lib/prisma";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
  if (!rateLimit(`magic-link:ip:${ip}`, 10, 15 * 60 * 1000)) {
    return Response.json(
      { error: "Please wait a few minutes before requesting another sign-in link." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const rawEmail = (body as { email?: unknown } | null)?.email;
  const rawName = (body as { name?: unknown } | null)?.name;
  const rawGiftCode = (body as { giftCode?: unknown } | null)?.giftCode;

  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  if (!rateLimit(`magic-link:email:${email}`, 3, 15 * 60 * 1000)) {
    return Response.json({ ok: true });
  }

  const name = typeof rawName === "string" ? sanitizeSingleLine(rawName, 60) : null;
  let giftCode: string | null = null;
  let giverDisplayName: string | null = null;

  if (typeof rawGiftCode === "string" && rawGiftCode.trim()) {
    if (!isValidGiftCodeFormat(rawGiftCode)) {
      return Response.json({ error: "That gift code doesn't look right." }, { status: 400 });
    }
    const normalized = normalizeGiftCode(rawGiftCode);
    const gift = await prisma.giftCode.findUnique({
      where: { code: normalized },
      select: { status: true, giverDisplayName: true },
    });
    if (!gift || gift.status !== "UNREDEEMED") {
      return Response.json(
        { error: "That gift code is no longer available to redeem." },
        { status: 400 },
      );
    }
    giftCode = normalized;
    giverDisplayName = gift.giverDisplayName;
  }

  const { rawToken } = await createMagicLinkToken({ email, name, giftCode });
  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  const magicLinkUrl = `${appUrl}/auth/magic-link?token=${encodeURIComponent(rawToken)}`;

  try {
    await sendMagicLinkEmail({ email, magicLinkUrl, giverDisplayName });
  } catch (err) {
    console.error("[MAGIC LINK EMAIL ERROR]", err);
    return Response.json(
      { error: "We couldn't send the sign-in email right now. Please try again in a moment." },
      { status: 500 },
    );
  }

  return Response.json({ ok: true });
}
