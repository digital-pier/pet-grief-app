export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-auth-guard";
import { recordAdminAction } from "@/lib/admin-audit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ codeId: string }> },
) {
  const auth = await requireAdminApi(request, true);
  if (auth instanceof NextResponse) return auth;

  const { codeId } = await params;
  const id = parseInt(codeId, 10);
  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid code id" }, { status: 400 });
  }

  const { count } = await prisma.giftCode.updateMany({
    where: { id, status: "UNREDEEMED" },
    data: { status: "VOID" },
  });

  if (count === 0) {
    return NextResponse.json(
      { error: "Only unredeemed codes can be voided." },
      { status: 409 },
    );
  }

  await recordAdminAction({
    adminUserId: auth.userId,
    action: "VOID_GIFT_CODE",
    targetType: "gift_code",
    targetId: id,
    details: "Voided unused gift code",
  });

  return NextResponse.json({ ok: true });
}
