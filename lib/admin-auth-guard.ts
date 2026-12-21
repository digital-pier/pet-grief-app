import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getAdminVerification } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";

export async function requireAdminPage(): Promise<{ userId: number }> {
  const session = await getSession();
  if (!session) redirect("/login");

  const currentUser = await prisma.user.findFirst({
    where: { id: session.userId, deletedAt: null },
    select: { id: true, isAdmin: true },
  });
  if (!currentUser?.isAdmin) redirect("/");

  const verified = await getAdminVerification();
  if (!verified || verified.userId !== session.userId) redirect("/admin/auth");

  return { userId: currentUser.id };
}

export async function requireAdminApi(
  request: NextRequest,
  checkOrigin = false,
): Promise<{ userId: number } | NextResponse> {
  if (checkOrigin) {
    const origin = request.headers.get("origin");
    if (origin && origin !== request.nextUrl.origin) {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const verified = await getAdminVerification();
  if (!verified || verified.userId !== session.userId) {
    return NextResponse.json({ error: "Admin re-authentication required" }, { status: 403 });
  }

  const currentUser = await prisma.user.findFirst({
    where: { id: session.userId, deletedAt: null },
    select: { id: true, isAdmin: true },
  });
  if (!currentUser?.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return { userId: currentUser.id };
}
