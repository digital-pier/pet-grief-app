import { randomBytes } from "node:crypto";
import type { GiftCodeStatus } from "@prisma/client";

// 32 unambiguous characters: excludes 0, O, 1, and I.
export const GIFT_CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const GIFT_CODE_LENGTH = 8;

export function generateGiftCode(
  bytesProvider: (size: number) => Uint8Array = (size) => randomBytes(size),
): string {
  const bytes = bytesProvider(GIFT_CODE_LENGTH);
  let out = "";
  for (let i = 0; i < GIFT_CODE_LENGTH; i++) {
    // 32 is a power of 2, so masking with 31 is completely uniform (zero modulo bias).
    out += GIFT_CODE_ALPHABET[bytes[i] & 31];
  }
  return out;
}

export function normalizeGiftCode(raw: string): string {
  return raw.toUpperCase().replace(/[\s-]+/g, "").trim();
}

export function formatGiftCode(code: string): string {
  const normalized = normalizeGiftCode(code);
  if (normalized.length !== GIFT_CODE_LENGTH) return normalized;
  return `${normalized.slice(0, 4)}-${normalized.slice(4)}`;
}

export function isValidGiftCodeFormat(raw: string): boolean {
  const normalized = normalizeGiftCode(raw);
  if (normalized.length !== GIFT_CODE_LENGTH) return false;
  for (const ch of normalized) {
    if (!GIFT_CODE_ALPHABET.includes(ch)) return false;
  }
  return true;
}

export function sanitizeSingleLine(raw: string, maxLength: number): string {
  return raw
    .replace(/[\r\n\t\x00-\x1f\x7f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeNote(raw: string | null | undefined, maxLength = 400): string | null {
  if (!raw) return null;
  const cleaned = raw
    .replace(/\r\n/g, "\n")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]+/g, "")
    .trim()
    .slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : null;
}

export function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r\n/g, " ").replace(/[\r\n]/g, " ");
  // Neutralize spreadsheet formula injection when opened in Excel/Sheets.
  const safe = /^[=+\-@\t]/.test(normalized) ? `'${normalized}` : normalized;
  if (/[",]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function generateUniqueGiftCodes(
  quantity: number,
  findExisting: (candidates: string[]) => Promise<string[]>,
  generator: () => string = generateGiftCode,
): Promise<string[]> {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive integer");
  }

  const collected = new Set<string>();
  const maxAttempts = Math.max(10, quantity * 5);
  let attempts = 0;

  while (collected.size < quantity) {
    attempts++;
    if (attempts > maxAttempts) {
      throw new Error("Unable to generate enough unique gift codes");
    }

    const needed = quantity - collected.size;
    const batch = new Set<string>();
    while (batch.size < needed) {
      const candidate = generator();
      if (!collected.has(candidate)) {
        batch.add(candidate);
      }
    }

    const batchArray = Array.from(batch);
    const existing = new Set(await findExisting(batchArray));
    for (const code of batchArray) {
      if (!existing.has(code) && collected.size < quantity) {
        collected.add(code);
      }
    }
  }

  return Array.from(collected);
}

export type RedeemGiftOutcome =
  | { outcome: "redeemed"; giverDisplayName: string; giverNote: string | null }
  | { outcome: "already_redeemed_by_user"; giverDisplayName: string; giverNote: string | null }
  | { outcome: "already_redeemed" }
  | { outcome: "void" }
  | { outcome: "invalid" };

export interface GiftCodeRecord {
  id: number;
  code: string;
  giverDisplayName: string;
  giverNote: string | null;
  status: GiftCodeStatus;
  redeemedByUserId: number | null;
}

export interface GiftRedemptionStore {
  findByCode(code: string): Promise<GiftCodeRecord | null>;
  claimAndLinkUser(args: {
    codeId: number;
    userId: number;
    giverDisplayName: string;
    now: Date;
  }): Promise<boolean>;
}

export async function redeemGiftCode(
  rawCode: string,
  userId: number,
  store: GiftRedemptionStore,
): Promise<RedeemGiftOutcome> {
  if (!isValidGiftCodeFormat(rawCode)) {
    return { outcome: "invalid" };
  }

  const normalized = normalizeGiftCode(rawCode);
  const record = await store.findByCode(normalized);

  if (!record) {
    return { outcome: "invalid" };
  }

  if (record.status === "VOID") {
    return { outcome: "void" };
  }

  if (record.status === "REDEEMED") {
    if (record.redeemedByUserId === userId) {
      return {
        outcome: "already_redeemed_by_user",
        giverDisplayName: record.giverDisplayName,
        giverNote: record.giverNote,
      };
    }
    return { outcome: "already_redeemed" };
  }

  const claimed = await store.claimAndLinkUser({
    codeId: record.id,
    userId,
    giverDisplayName: record.giverDisplayName,
    now: new Date(),
  });

  if (!claimed) {
    // Re-check in case the same user clicked twice concurrently.
    const refreshed = await store.findByCode(normalized);
    if (refreshed?.status === "REDEEMED" && refreshed.redeemedByUserId === userId) {
      return {
        outcome: "already_redeemed_by_user",
        giverDisplayName: refreshed.giverDisplayName,
        giverNote: refreshed.giverNote,
      };
    }
    if (refreshed?.status === "VOID") {
      return { outcome: "void" };
    }
    return { outcome: "already_redeemed" };
  }

  return {
    outcome: "redeemed",
    giverDisplayName: record.giverDisplayName,
    giverNote: record.giverNote,
  };
}

export async function createPrismaGiftRedemptionStore(): Promise<GiftRedemptionStore> {
  const { prisma } = await import("@/lib/prisma");
  return {
    async findByCode(code: string) {
      return prisma.giftCode.findUnique({
        where: { code },
        select: {
          id: true,
          code: true,
          giverDisplayName: true,
          giverNote: true,
          status: true,
          redeemedByUserId: true,
        },
      });
    },
    async claimAndLinkUser({ codeId, userId, giverDisplayName, now }) {
      return prisma.$transaction(async (tx) => {
        const updated = await tx.giftCode.updateMany({
          where: { id: codeId, status: "UNREDEEMED" },
          data: {
            status: "REDEEMED",
            redeemedByUserId: userId,
            redeemedAt: now,
          },
        });
        if (updated.count === 0) return false;

        await tx.user.update({
          where: { id: userId },
          data: {
            isGifted: true,
            giverDisplayName,
            approvedAt: now,
          },
        });
        return true;
      });
    },
  };
}

export interface IndividualGiftCheckoutPayload {
  id: string;
  mode: string | null;
  payment_status: string | null;
  metadata?: Record<string, string | undefined> | null;
}

export interface GiftFulfillmentStore {
  findPackByStripeSessionId(sessionId: string): Promise<{ id: number; code: string } | null>;
  findExistingCodes(candidates: string[]): Promise<string[]>;
  createIndividualGift(args: {
    stripeSessionId: string;
    buyerName: string;
    buyerEmail: string;
    deliveryMethod: "email" | "link";
    recipientEmail: string | null;
    giverDisplayName: string;
    giverNote: string | null;
    code: string;
  }): Promise<{ packId: number; code: string } | "duplicate">;
}

export interface GiftFulfillmentMailer {
  sendGiftRecipientEmail(args: {
    recipientEmail: string;
    giverDisplayName: string;
    giverNote: string | null;
    redeemUrl: string;
    formattedCode: string;
  }): Promise<void>;
  sendGiftBuyerConfirmationEmail(args: {
    buyerEmail: string;
    buyerName: string;
    deliveryMethod: "email" | "link";
    redeemUrl?: string;
    formattedCode?: string;
  }): Promise<void>;
}

export type GiftFulfillmentResult =
  | { handled: false; reason: "not_gift" | "unpaid" }
  | { handled: true; duplicate: true; packId: number; code: string }
  | { handled: true; duplicate: false; packId: number; code: string };

export async function fulfillIndividualGiftCheckout(
  session: IndividualGiftCheckoutPayload,
  store: GiftFulfillmentStore,
  mailer: GiftFulfillmentMailer,
  appUrl: string,
  codeGenerator: () => string = generateGiftCode,
): Promise<GiftFulfillmentResult> {
  if (session.mode !== "payment" || session.metadata?.kind !== "individual_gift") {
    return { handled: false, reason: "not_gift" };
  }

  // Never create a gift code before payment succeeds.
  if (session.payment_status !== "paid") {
    return { handled: false, reason: "unpaid" };
  }

  const existing = await store.findPackByStripeSessionId(session.id);
  if (existing) {
    return { handled: true, duplicate: true, packId: existing.id, code: existing.code };
  }

  const buyerName = sanitizeSingleLine(session.metadata.buyerName ?? "A friend", 80) || "A friend";
  const buyerEmail = sanitizeSingleLine(session.metadata.buyerEmail ?? "", 254).toLowerCase();
  const giverDisplayName =
    sanitizeSingleLine(session.metadata.giverDisplayName ?? buyerName, 80) || buyerName;
  const giverNote = sanitizeNote(session.metadata.giverNote, 400);
  const deliveryMethod: "email" | "link" =
    session.metadata.deliveryMethod === "email" ? "email" : "link";
  const recipientEmail =
    deliveryMethod === "email"
      ? sanitizeSingleLine(session.metadata.recipientEmail ?? "", 254).toLowerCase() || null
      : null;

  const [code] = await generateUniqueGiftCodes(
    1,
    (candidates) => store.findExistingCodes(candidates),
    codeGenerator,
  );

  const created = await store.createIndividualGift({
    stripeSessionId: session.id,
    buyerName,
    buyerEmail,
    deliveryMethod,
    recipientEmail,
    giverDisplayName,
    giverNote,
    code,
  });

  if (created === "duplicate") {
    const raced = await store.findPackByStripeSessionId(session.id);
    return {
      handled: true,
      duplicate: true,
      packId: raced?.id ?? 0,
      code: raced?.code ?? code,
    };
  }

  const baseUrl = appUrl.replace(/\/+$/, "");
  const formattedCode = formatGiftCode(created.code);
  const redeemUrl = `${baseUrl}/gift/${created.code}`;

  if (deliveryMethod === "email" && recipientEmail) {
    await mailer.sendGiftRecipientEmail({
      recipientEmail,
      giverDisplayName,
      giverNote,
      redeemUrl,
      formattedCode,
    });
  }

  if (buyerEmail) {
    await mailer.sendGiftBuyerConfirmationEmail({
      buyerEmail,
      buyerName,
      deliveryMethod,
      redeemUrl: deliveryMethod === "link" ? redeemUrl : undefined,
      formattedCode: deliveryMethod === "link" ? formattedCode : undefined,
    });
  }

  return { handled: true, duplicate: false, packId: created.packId, code: created.code };
}

export async function createPrismaGiftFulfillmentStore(): Promise<GiftFulfillmentStore> {
  const { prisma } = await import("@/lib/prisma");
  return {
    async findPackByStripeSessionId(sessionId: string) {
      const pack = await prisma.giftPack.findUnique({
        where: { stripeSessionId: sessionId },
        select: {
          id: true,
          codes: { select: { code: true }, take: 1 },
        },
      });
      if (!pack || !pack.codes[0]) return null;
      return { id: pack.id, code: pack.codes[0].code };
    },
    async findExistingCodes(candidates: string[]) {
      const rows = await prisma.giftCode.findMany({
        where: { code: { in: candidates } },
        select: { code: true },
      });
      return rows.map((r) => r.code);
    },
    async createIndividualGift(args) {
      try {
        const pack = await prisma.giftPack.create({
          data: {
            source: "INDIVIDUAL",
            buyerName: args.buyerName,
            buyerEmail: args.buyerEmail || null,
            deliveryMethod: args.deliveryMethod,
            recipientEmail: args.recipientEmail,
            quantity: 1,
            stripeSessionId: args.stripeSessionId,
            codes: {
              create: {
                code: args.code,
                giverDisplayName: args.giverDisplayName,
                giverNote: args.giverNote,
                status: "UNREDEEMED",
              },
            },
          },
          select: { id: true },
        });
        return { packId: pack.id, code: args.code };
      } catch (err: unknown) {
        const code = (err as { code?: string } | null)?.code;
        if (code === "P2002") return "duplicate";
        throw err;
      }
    },
  };
}
