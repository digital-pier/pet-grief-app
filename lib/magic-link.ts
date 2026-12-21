import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { usersDb } from "@/lib/db";
import { sendAdminRegistrationNotification } from "@/lib/email";
import {
  createPrismaGiftRedemptionStore,
  isValidGiftCodeFormat,
  normalizeGiftCode,
  redeemGiftCode,
  sanitizeSingleLine,
  type RedeemGiftOutcome,
} from "@/lib/gifts";

export const MAGIC_LINK_TTL_MS = 15 * 60 * 1000; // 15 minutes

export function hashMagicToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export async function createMagicLinkToken(args: {
  email: string;
  name?: string | null;
  giftCode?: string | null;
}): Promise<{ rawToken: string; expiresAt: Date }> {
  const email = args.email.trim().toLowerCase();
  const cleanName = args.name ? sanitizeSingleLine(args.name, 60) || null : null;
  const cleanGiftCode =
    args.giftCode && isValidGiftCodeFormat(args.giftCode)
      ? normalizeGiftCode(args.giftCode)
      : null;

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashMagicToken(rawToken);
  const expiresAt = new Date(Date.now() + MAGIC_LINK_TTL_MS);

  await prisma.magicLinkToken.create({
    data: {
      tokenHash,
      email,
      name: cleanName,
      giftCode: cleanGiftCode,
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

export async function peekMagicLinkToken(rawToken: string): Promise<{
  valid: boolean;
  expired: boolean;
  giftCode: string | null;
  giverDisplayName: string | null;
  giverNote: string | null;
}> {
  if (!rawToken || rawToken.length < 32 || rawToken.length > 128) {
    return { valid: false, expired: false, giftCode: null, giverDisplayName: null, giverNote: null };
  }

  const record = await prisma.magicLinkToken.findUnique({
    where: { tokenHash: hashMagicToken(rawToken) },
    select: { expiresAt: true, consumedAt: true, giftCode: true },
  });

  if (!record || record.consumedAt) {
    return { valid: false, expired: false, giftCode: null, giverDisplayName: null, giverNote: null };
  }

  if (record.expiresAt <= new Date()) {
    return { valid: false, expired: true, giftCode: null, giverDisplayName: null, giverNote: null };
  }

  let giverDisplayName: string | null = null;
  let giverNote: string | null = null;
  if (record.giftCode) {
    const gift = await prisma.giftCode.findUnique({
      where: { code: record.giftCode },
      select: { giverDisplayName: true, giverNote: true, status: true },
    });
    if (gift && gift.status === "UNREDEEMED") {
      giverDisplayName = gift.giverDisplayName;
      giverNote = gift.giverNote;
    }
  }

  return {
    valid: true,
    expired: false,
    giftCode: record.giftCode,
    giverDisplayName,
    giverNote,
  };
}

export type ConsumeMagicLinkResult =
  | {
      ok: true;
      user: { id: number; email: string; emailVerified: Date };
      giftOutcome: RedeemGiftOutcome | null;
    }
  | { ok: false; reason: "invalid" | "expired" };

export async function consumeMagicLinkToken(rawToken: string): Promise<ConsumeMagicLinkResult> {
  if (!rawToken || rawToken.length < 32 || rawToken.length > 128) {
    return { ok: false, reason: "invalid" };
  }

  const tokenHash = hashMagicToken(rawToken);
  const now = new Date();

  const existing = await prisma.magicLinkToken.findUnique({
    where: { tokenHash },
    select: { id: true, email: true, name: true, giftCode: true, expiresAt: true, consumedAt: true },
  });

  if (!existing || existing.consumedAt) {
    return { ok: false, reason: "invalid" };
  }

  if (existing.expiresAt <= now) {
    return { ok: false, reason: "expired" };
  }

  // Atomic single-use claim.
  const { count } = await prisma.magicLinkToken.updateMany({
    where: {
      id: existing.id,
      consumedAt: null,
      expiresAt: { gt: now },
    },
    data: { consumedAt: now },
  });

  if (count === 0) {
    return { ok: false, reason: "invalid" };
  }

  // Find or create the user account. Magic link proves email ownership, so mark verified.
  let userRow = await prisma.user.findFirst({
    where: { email: existing.email, deletedAt: null },
    select: { id: true, email: true, emailVerified: true },
  });

  if (!userRow) {
    const randomSecret = randomBytes(32).toString("hex");
    const passwordHash = await bcrypt.hash(randomSecret, 10);
    const defaultName =
      existing.name ||
      sanitizeSingleLine(existing.email.split("@")[0].replace(/[._+-]+/g, " "), 60) ||
      "Friend";

    const deleted = await usersDb.findDeletedByEmail(existing.email);
    const createdOrRevived = deleted
      ? await usersDb.revive(deleted.id, defaultName, passwordHash, "free")
      : await usersDb.create(defaultName, existing.email, passwordHash, "free");

    await prisma.user.update({
      where: { id: createdOrRevived.id },
      data: {
        emailVerified: now,
        emailVerificationToken: null,
        emailVerificationExpiry: null,
      },
    });

    userRow = { id: createdOrRevived.id, email: createdOrRevived.email, emailVerified: now };

    if (!existing.giftCode) {
      sendAdminRegistrationNotification(createdOrRevived.email, defaultName).catch(() => {});
    }
  } else {
    const verifiedAt = userRow.emailVerified ?? now;
    await prisma.user.update({
      where: { id: userRow.id },
      data: {
        emailVerified: verifiedAt,
        emailVerificationToken: null,
        emailVerificationExpiry: null,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
    userRow = { id: userRow.id, email: userRow.email, emailVerified: verifiedAt };
  }

  let giftOutcome: RedeemGiftOutcome | null = null;
  if (existing.giftCode) {
    const store = await createPrismaGiftRedemptionStore();
    giftOutcome = await redeemGiftCode(existing.giftCode, userRow.id, store);
  }

  return {
    ok: true,
    user: {
      id: userRow.id,
      email: userRow.email,
      emailVerified: userRow.emailVerified ?? now,
    },
    giftOutcome,
  };
}
