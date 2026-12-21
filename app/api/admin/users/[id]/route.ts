import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getAdminVerification } from "@/lib/admin-session";
import { recordAdminAction } from "@/lib/admin-audit";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const verified = await getAdminVerification();
  if (!verified || verified.userId !== session.userId) {
    return NextResponse.json({ error: "Admin re-authentication required" }, { status: 403 });
  }

  const { prisma } = await import("@/lib/prisma");
  const currentUser = await prisma.user.findFirst({
    where: { id: session.userId, deletedAt: null },
  });
  if (!currentUser?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const targetId = parseInt(id, 10);
  if (isNaN(targetId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (target.isAdmin) return NextResponse.json({ error: "Cannot delete admin accounts" }, { status: 400 });
  if (target.deletedAt) return NextResponse.json({ error: "User already deleted" }, { status: 400 });

  await prisma.user.update({
    where: { id: targetId },
    data: { deletedAt: new Date() },
  });

  await recordAdminAction({
    adminUserId: currentUser.id,
    action: "DELETE_USER",
    targetType: "user",
    targetId: target.id,
    details: target.email,
  });

  return NextResponse.json({ ok: true });
}
