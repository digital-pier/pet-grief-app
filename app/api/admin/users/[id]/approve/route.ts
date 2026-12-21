export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-auth-guard";
import { recordAdminAction } from "@/lib/admin-audit";
import { sendAccountApprovedEmail } from "@/lib/email";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(request, true);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const targetId = parseInt(id, 10);
  if (isNaN(targetId)) {
    return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  }

  const target = await prisma.user.findFirst({
    where: { id: targetId, deletedAt: null },
    select: { id: true, name: true, email: true, approvedAt: true },
  });
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (!target.approvedAt) {
    await prisma.user.update({
      where: { id: targetId },
      data: { approvedAt: new Date() },
    });

    await recordAdminAction({
      adminUserId: auth.userId,
      action: "APPROVE_USER",
      targetType: "user",
      targetId: target.id,
      details: target.email,
    });

    sendAccountApprovedEmail(target.email, target.name).catch((err) => {
      console.error("[APPROVAL EMAIL ERROR]", err);
    });
  }

  return NextResponse.json({ ok: true });
}
