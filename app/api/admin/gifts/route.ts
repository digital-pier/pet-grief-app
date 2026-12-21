export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-auth-guard";
import { recordAdminAction } from "@/lib/admin-audit";
import { generateUniqueGiftCodes, sanitizeNote, sanitizeSingleLine } from "@/lib/gifts";

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request, true);
  if (auth instanceof NextResponse) return auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const input = (body ?? {}) as Record<string, unknown>;
  const clinicName =
    typeof input.clinicName === "string" ? sanitizeSingleLine(input.clinicName, 100) : "";
  const rawDisplay =
    typeof input.giverDisplayName === "string"
      ? sanitizeSingleLine(input.giverDisplayName, 100)
      : "";
  const giverDisplayName = rawDisplay || `Your friends at ${clinicName}`;
  const giverNote =
    typeof input.giverNote === "string" ? sanitizeNote(input.giverNote, 400) : null;

  const rawQuantity = Number(input.quantity ?? 25);
  const quantity = Number.isInteger(rawQuantity) ? rawQuantity : NaN;

  if (clinicName.length < 2) {
    return NextResponse.json({ error: "Clinic name is required." }, { status: 400 });
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 500) {
    return NextResponse.json(
      { error: "Quantity must be a whole number between 1 and 500." },
      { status: 400 },
    );
  }

  const codes = await generateUniqueGiftCodes(quantity, async (candidates) => {
    const existing = await prisma.giftCode.findMany({
      where: { code: { in: candidates } },
      select: { code: true },
    });
    return existing.map((e) => e.code);
  });

  const pack = await prisma.giftPack.create({
    data: {
      source: "CLINIC",
      clinicName,
      quantity,
      codes: {
        create: codes.map((code) => ({
          code,
          giverDisplayName,
          giverNote,
          status: "UNREDEEMED",
        })),
      },
    },
    select: { id: true, clinicName: true, quantity: true, createdAt: true },
  });

  await recordAdminAction({
    adminUserId: auth.userId,
    action: "CREATE_CLINIC_PACK",
    targetType: "gift_pack",
    targetId: pack.id,
    details: `${clinicName} (${quantity} codes)`,
  });

  return NextResponse.json({ ok: true, pack }, { status: 201 });
}
